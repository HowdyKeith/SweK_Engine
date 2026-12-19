// WebGLEngine/brain/lplc2Population-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node brain/lplc2Population-selfcheck.mjs
//
// THE GATE OF brain/lplc2Population.mjs AND tools/ship/takeLplc2Population.mjs (Part 42 of brain/FLY_RETINOTOPY_RF_WIP.md, registered first). No registered loom is run here.
//   1  THE CONSTANTS   as registered: 5 degrees a column, 75 degrees counted, a 240 frame, 1 ms, the holds, 10 to 90 degrees, the four r/v; the reading's lines
//   2  THE PLACES      the turn by 45 degrees on fixtures; the real file: 91 right cells, 77 counted, the mean position, and the measured sub-field axes along the frame's axes after the turn
//   3  THE LOOM        the timeline (holds, 2 atan(rv / |t|), the ends) and the drawn disc (its area, its symmetry, dark inside and grey outside)
//   4  THE WINDOW      a cell's 90 x 90 window: the right pixels, refused off the frame or off whole pixels
//   5  THE CELL        THE SINGLE CELL UNCHANGED: one cell at the centre of the 240 frame on S7 embedded in it gives respond()'s trace for S7 exactly; the population sums its counted cells only
//   6  THE READING     peakOf (in motion, in a hold), fitPeaks on exact points (theta* 42, the delay 19 ms, R^2 1), readPopulation's three readings
//   7  THE COMMAND     export-free; the dry run names the file; --read before the file refused; an unknown option refused
//   8  PART 44         the even 1 ms grid; the coupling IS Ache's model with Ache's V_LPLC2 put back; the population replaces that term only, at its own time, smoothed; the scale; the margin; the reading; --gf
//   9  PART 50       placeCellsCalibrated on fixtures (the azimuthal equidistant frame about the centre: due north and south, a true great-circle angle, the reach); the size reading; on Part 48's run only the
//                    counts seen before Part 50 (88 placed, 3 outside; the counted number is NOT printed); the command's --calibrated
//  10  PART 52       the left placement about a given centre (fixtures); its refusals; on Part 48's run only the counts seen before Part 52 (93 placed, 1 outside); the command's --side L, and its write's guards
//                    (the refit, the centre inside and on the left) held by their source, since the gate has no Zhao map
//  11  PART 55       Ache's position and the pitch bracket as registered; the size and pitch readings at their edges; the placement about the loom's centre (fixtures); the command's --ache
//  12  PART 57       the fly's margin and the three readings at their edges; the fly's values as committed (Figure 4B); the command's --gf --ache, its write held by its source
//  13  PART 59       the delay is Ache's measured d1; the delayed coupling is the trace 19 frames later (other terms off), Part 44's at 0; the command's --delay
//  14  PART 61       the grid (1.62 off it: the registration's sentence corrected); the parts ARE the coupling and Ache's model; the fit, its ties, leave one out; the readings; the command's --refit
//  16  PART 65       the rules as registered; one synthetic cell's offsets, RMS and components; the model's medians and sqrt 2 rule; the reading; the data as fetched; the command's --geometry, its write held by its source
//  17  PART 67       the opposing set and rules; one synthetic cell's weighted field, the type filter, nulls; the model's median; the reading; the data as fetched; the command's --territory
//  18  PART 69       the built cell's values from the committed runs; refusals; the command's --gf --ache --built, its write held by its source
//  19  PART 70       the rule as registered; the arms from Part 66's medians and on fixtures; the pair average; equal arms ARE the isotropic cell; lopsided arms masks' own discs; the readings; the command's --lopsided
//  20  PART 73       the cell from the committed runs IS Part 70's run's per-arm cell; refusals; the command's --gf --ache --lopsided, its write held by its own block's source
//  21  PART 75       the fractions; slerpDir on fixtures and the real path (its ends ARE Parts 50 and 69's placements); sameFrames; the reading at its edges; the command's --where
//  22  PART 76       discAt IS masks' rule; measured arms; perCellArms on fixtures and the committed cells; runLoom's cellOf (shared IS cell, mixed IS the sum); the readings; the command's --per-cell
//  23  PART 77       edgeInDisc and lc4Gain on fixtures; placeLc4 on the committed data; the population, its scale and its delayed term; lc4Of with Ache's own term IS the default; the readings; --lc4
//  24  PART 81       discFrameAt IS discFrame at one degree; subLattice; runLoomFine on a pixel-doubled frame IS runLoom; the reading's edges; the command's --fine
//  25  PART 82       mulberry32; splitCounts keeps every count; pearson and Spearman-Brown; reliability; both readings' edges; the command's --split-half
//  26  PART 85       the readings' edges; the command's --gf --per-cell, its write held by its own block's source
//  27  PART 87       the fly's values; both readings' edges; median; the command's --speed
//  28  PART 88       placeCellsUnrounded rounds to Parts 50 and 55's; windowAt's weights; runLoomAt on the grid IS runLoom; the reading's edges; the command's --unrounded
//  29  PART 89       mirrorDir; the replication reading; the left data as fetched; the left path; the command's --gf --per-cell --side L, its write held by its own block's source
//  30  PART 93       readMoves93; leftCellsUnder; the left LPi data as fetched; the command's --left-field and --left-runner-up; the shared route of Parts 93 to 96
//  31  PART 94       mirrorArms; poolCal; the command's --pooled
//  32  PART 95       the grid; quantile; the readings' edges; the command's --grid
//  33  PART 96       the figure as read; sigmoid96 IS equation 7; its scale and delayed term; the command's --lc4-sigmoid
//  34  PART 102      the reading's edge; the command's --grid --lc4-sigmoid, its traces kept and its populations checked against Part 95's
//  35  PART 103      swapArms103; the reading's edges; the medians mirrored; the command's --swap-medians
//  36  PART 104      von Reyn's Table S1 as read, and Ache's constants in it; the eight units; equation 7 as rendered and in Part 96's form; the unit check; the delayed term; the command's --table-s1
//  37  PART 108      the reading's edges; the median cell IS Part 70's per-arm cell; the command's --median-cells, its like-for-like check against Parts 80 and 91
//  38  PART 110      the measures and readings on fixtures; the Hungarian method against brute force; the mirrored pairing on fixtures and Part 48's counts; the command's --placements
//  39  PART 112      (the note's Part 114 since the merge of 2026-12-06; the code keeps 112) both readings' edges; the two-by-two; the exchange plan on fixtures and Part 48's run; THE MIRROR pixel for pixel; the command's --exchange and --crossed-medians
//  40  PART 116      the arm rule and the reading's four words on Part 66's medians and fixtures; the angle off an arm; the share as the fly's; the reproduction check; the DRA count and the right cells on a fixture map; the command's --orientation
//  41  PART 118      one cell's measures (Part 70's rule) on a fixture and the committed cells' borrowed layers; the spread; the comparison and KS D; the words; most layers; the two sides compared on fixtures; the command's --cell-geometry
//  43  PART 123      the shuffle (Fisher-Yates, mulberry32) on fixtures and an independent copy; an arrangement; both readings' edges; a side's seeds, the overlap, Spearman's rho, the near cells' reach; the command's --shuffled, its identity check before any seed
//  44  PART 125      the deviations exchanged (offsets, radii, both) on a fixture, a cell as its own partner on real cells, zeroing; the four readings' edges; the command's --deviations: dry runs, refusals, the write and the read from their source, a read before the runs
//  45  PART 127      is the left's difference the reconstruction: the lines as registered; the ratio, status and rho words at their edges; the answer's five branches; a control cell's side; the whole read on
//                   a fixture (medians, the placed share, rho against the radius, the reach and the absolute deviation, the control by side and type, the ROI ratios) and its refusals; the command's --reconstruction
//  46  PART 129      is "Prelim" LPLC2's alone: the lines as registered; the share, cost and answer words at their edges; the whole read on a fixture (sides, shares, labels, the groups of 20,
//                   r_P, the variants of (IV)) and its refusals; the command's --t4t5-status
//  47  PART 131      von Reyn's other two delays: the lines as registered; the arms from the committed table; the coupled run on fixtures (Ache's own size term as the population: the base IS Ache's
//                   published model, (b) IS it with i2 at delta4, (a) with the size term at whole frames); the published model the same for every arm; Ache's own model with the arm's delays; a spike
//                   moved by the arm's frames; the refusals; the command's --vonreyn-delays: the dry run, refusals, the write and the read from their source, a read before the run
//  48  PART 133      the grids with von Reyn's i2 delay: the lines as registered; one grid position re-coupled on a fixture (Ache's own size term as the population: the Part 102 check IS Ache's
//                   published model, (B0) IS it with LC4 at delta2, (B) with i2 at delta4 too); Ache's published model in all three; the refusals; the errors compared position by position; the
//                   command's --grid --vonreyn-i2: the dry run, refusals, the write (every position checked against Part 102's rows, Ache's against Part 132's) and the read from their source
//  49  PART 134      an LC4-driven inhibitor in place of V_i2: the lines as registered; the four forms on a fixture (base IS gfWithPopulation to the bit and Ache's model, none and w Ache's with W_i2 0
//                   and W_LC4 - g, lci by a constant and a one-frame spike); g by the budget on fixtures; the refusals; readings 3 and 4 at their edges; the command's --lc4-inhibitor: the dry run,
//                   refusals, the write (Part 106 (b)'s population, s_v and peaks, Part 132's (b)) and the read from their source
//  50  PART 122      discs that pop on: the constants as registered; the timeline (20 blank frames, then the disc held 200 ms) and the stimulus as Ache's model sees it (each component on
//                   at the frame its delay names, dtheta/dt over the onset frame only); popOnRun IS runLoom on that timeline; gfPopOn on a fixture (base IS Ache's published model; none, sub,
//                   div and wL 0 Ache's with their weights); the shares; the half size and readings 1 and 2 at their edges; the fly's numbers as committed (Figure S3B); the command's
//                   --pop-on: the dry run, refusals, the write (Part 102's grid, Part 121's gain checked, the r/v 10 ms loom checked frame for frame) and the read from their source
//  51  PART 138      LPLC2's share of the looming peak: the constants as registered; loomShares138 on a fixture (each form's control IS gfWithPvlp011's, its silenced peak the same form with
//                   W_LPLC2 0 and so the population removed, the constants handed in used for both; Ache's published model with and without W_LPLC2, over the loom's whole
//                   grid); the refusals; the common r/v; readings 1, 2 and 3 at their edges; the fly's numbers as committed (Figure 2E); the command's --loom-share: the dry run, refusals, the checks (Part 102's grid,
//                   Part 97's and Part 121's), the write (Part 121's gain and peak times, Part 97's base) and the read from their source
// 2026-12-13 -- PART 133 (section 48): 40 mutants, 40 red by name, each on a gate that printed its pass/fail line: G1 the side read L 1 | G2 (B) on the base's arm 1 | G3 (B0) on (b)'s arm 1 | G4 the
// Part 102 check with LC4 at delta2 1 | G5 the Part 102 check undelayed 1 | G6 the arms' size delay not checked 1 | G7 the base's i2 not checked 1 | G8 the LC4 terms not checked 1 | G9 the position
// not checked 1 | G10 the median change the mean 1 | G11 a tie counted better 1 | G12 old - new 1 | G13 the lengths not checked 1 | H1 --grid not required 1 | H2 --lc4-sigmoid accepted 1 | H3 --side
// accepted 1 | H4 --read with --write accepted 1 | H5 the dry run names Part 131 1 | H6 the dry run without Part 132's file 1 | H7 LC4 at Ache's d1 1 | H8 the Part 102 check skipped 1 | H9 Ache's
// position checked on the base only 1 | H10 the rows compared by time only 1 | H11 the right side only 1 | H12 (B) and (B0) swapped in the write 1 | H13 run more than once 1 | H14 the grid's delay
// not checked 1 | H15 a grid without Ache's position accepted 1 | H16 the arms written swapped 1 | H17 the read's position check skipped 1 | H18 the left read 1 | H19 (B) read from (B0)'s rows 1 |
// H20 Part 107 from the run 1 | H21 the comparison on (B0) 1 | H22 closer on the 90th 1 | H23 as the fly on (B0)'s count 1 | H24 the size on (B0)'s median 1 | H25 the moved positions against (B0) 1 |
// H26 the sides line not printed 1 | H27 theta* from Part 107's rows 1.
// 2026-12-13 -- PART 134 (section 49): 53 mutants, 53 red by name, each on a gate that printed its pass/fail line: L1 the budget on r/v 80 2 | L2 the line 2 ms 2 | L3 g on r/v 10 frames 1 | L4 the
// budget's sign 1 | L5 the budget without W_i2 2 | L6 g inverted 1 | L7 a late term of 0 accepted 1 | L8 lci on the LC4 term at delta2 1 | L9 lci added 1 | L10 lci keeps V_i2 1 | L11 w keeps V_i2 2 |
// L12 none keeps V_i2 2 | L13 base without V_i2 2 | L14 the delay 0 by default 2 | L15 no LC4 term accepted 1 | L16 w's g not checked 1 | L17 a negative g accepted 1 | L18 not smoothed 3 | L19 the
// trace length not checked 1 | L20 reading 3 strict 1 | L21 reading 4 without abs 1 | L22 reading 4 strict 1 | L23 reading 3 takes NaN 1 | L24 w not a form 4 | L25 lci without a late term accepted 1
// | L26 a negative delay accepted 1 | L27 g 0 by default 1 | U1 --per-cell not required 1 | U2 --grid accepted 1 | U3 the dry run names Part 131 1 | U4 the loom off Ache's elevation 1 | U5 the frames
// not checked 1 | U6 s_v not checked 1 | U7 the sigmoid not checked 1 | U8 the scale not checked 1 | U9 delta2 and delta4 swapped 1 | U10 the late term at delta2 1 | U11 g on the LC4 term at delta2 1
// | U12 the size term undelayed 1 | U13 (b) on arm (c) 1 | U14 the base not checked 1 | U15 (b) not checked 1 | U16 run more than once 1 | U17 the read's base check skipped 1 | U18 reading 3 against
// W 1 | U19 reading 4 against the base 1 | U20 reading 1 on the base 1 | U21 reading 2 on W 1 | U22 Ache's time from LCI 1 | U23 the reported forms not printed 1 | U24 the fastest loom of W in LCI's
// place 1 | U25 --read with --write accepted 1 | U26 the base written from Ache's arm 1. FIRST PASS (the gate's own error): L24 (w not a form) made two fixture rows read w[1].v and base[i].v of a
// refused run outside a guard, so the gate threw before its pass/fail line; both rows now guard every run they read, and L24 re-run is red on 4 rows with the line printed.
// 2026-12-14 -- PART 122 (section 50): 80 mutants, 80 red by name, each on a gate that printed its pass/fail line: P1 a size 45 for 60 3 | P2 held 150 ms 7 | P3 reading 1's line 0.25 2 | P4 reading
// 2's line 0.3 2 | P5 the disc a frame late 2 | P6 the clock a frame early 2 | P7 the step's edge at 0 1 | P8 dtheta/dt over two frames 1 | P9 dtheta/dt halved 1 | P10 popOnRun drops cellOf 1 | P11
// an unknown form accepted 1 | P12 DIV multiplies 1 | P13 SUB adds 1 | P14 V_i1 in every form 2 | P15 the base without V_i1 2 | P16 wL ignored 2 | P17 not smoothed 5 | P18 the delay 0 by default 4 |
// P19 the population a frame further back 3 | P20 LC4 unweighted 5 | P21 V_i2 dropped 4 | P22 Ache's components a ms late 3 | P23 no LC4 term accepted 1 | P24 div's b not checked 1 | P25 sub's a
// above 1 accepted 1 | P26 wL not checked 1 | P27 the trace length not checked 1 | P28 a negative delay accepted 1 | P29 silenced at half weight 1 | P30 the share reversed 1 | P31 the base silenced
// as none 1 | P32 the half size strict 1 | P33 a half size at a largest of 0 1 | P34 reading 1's line strict 1 | P35 reading 1 two steps 1 | P36 one half size against none not parted 1 | P37 the
// difference without abs 1 | P38 the share count not checked 3 | P39 the error without abs 1 | P40 the error a sum 1 | P41 reading 2 without PART 1 | P42 reading 2 strict 1 | P43 reading 2 swapped 1
// | P44 reading 2 takes NaN 1 | P45 a 180 degree disc accepted 1 | P46 no blank frame 10 | T1 --per-cell not required 1 | T2 other flags accepted 1 | T3 --side accepted 1 | T4 --read with --write
// accepted 1 | T5 the dry run without the fly's file 1 | T6 the dry run names Part 121 1 | T7 the grid off Ache's elevation 1 | T8 the scale not checked 1 | T9 the sizes not checked 1 | T10 the gain
// not checked 1 | T11 the gain on r/v 80 1 | T12 the placement off Ache's azimuth 1 | T13 the identity by count only 1 | T14 the identity on r/v 20 1 | T15 the pop-on without each cell's own 1 | T16
// LC4 on half the disc 1 | T17 b and a swapped 1 | T18 the write undelayed 1 | T19 run more than once 1 | T20 the figure's sha not recorded 1 | T21 the read's recompute skipped 1 | T22 the read
// recomputes undelayed 1 | T23 the fly's share reversed 1 | T24 reading 1 against the base 1 | T25 reading 2's errors swapped 1 | T26 reading 2 without reading 1 1 | T27 the error against the control
// 1 | T28 the figure's sha not checked 1 | T29 the flag not known 2 | T30 NONE not reported 1 | T31 the control peaks not reported 1 | F1 a control value 1 | F2 a silenced value 1 | F3 the
// supplement's sha 1. FIRST PASS 77 of 80: P7 (the step's edge at 0) lived -- on the grid's own frame times no delay lands on a float edge, so it was equivalent there; a row now asks a time a float
// below a whole-millisecond delay to come on, which is what the quarter frame is for. P31 (the base silenced as none) lived -- on the fixture the silenced peak is LC4's frame at 19 ms, before V_i1
// comes on at 38; a fixture with no LC4 term now asks the base's silenced peak to follow V_i1. P46 (no blank frame) threw the gate outside its rows (the fixtures were built unguarded), so it did not
// count; the fixtures are now built under a catch and every row that reads them guarded. All three red on the re-run (1, 1 and 10 rows).
// 2026-12-15 -- PART 138 (section 51): 107 mutants, 107 red by name, each on a gate that printed its pass/fail line: M1 r/v 160 for 80 4 | M2 reading 1's line 0.25 2 | M3 reading 2's line 0.3 2 | M4
// reading 3's line 0.4 2 | M5 two r/v in common enough 3 | M6 the constants not frozen 1 | M7 b not checked 1 | M8 a negative b accepted 1 | M9 a above 1 accepted 1 | M10 no LC4 term accepted 1 | M11
// silenced keeps W_LPLC2 3 | M12 silenced on Ache's constants 1 | M13 control on Ache's constants 1 | M14 silenced with LPLC2 on 3 | M15 the share reversed 2 | M16 the LC4 term dropped 3 | M17 the
// delay not passed 2 | M18 the delay 0 by default 2 | M19 the base dropped 3 | M20 Ache's control silenced 1 | M21 Ache's silenced with LPLC2 1 | M22 Ache's step doubled 1 | M23 Ache's run a frame
// short 1 | M24 Ache's loom to 180 deg 5 | M25 Ache's share reversed 1 | M26 Ache's control a frame late 1 | M27 common r/v to 1e-8 1 | M28 one r/v short accepted 1 | M29 the figure's order 1 | M30
// the lists not checked 1 | M31 two shares enough 1 | M32 NaN shares accepted 1 | M33 the counts not matched 3 | M34 reading 1 strict 1 | M35 reading 1 without abs 1 | M36 reading 1 on reading 2's
// line 1 | M37 where always the first 1 | M38 the error without abs 1 | M39 the error over n - 1 1 | M40 reading 2 without PART 1 | M41 DIV NEARER strict 1 | M42 SUB NEARER strict 1 | M43 reading 2
// on reading 1's line 1 | M44 NaN errors accepted 1 | M45 reading 3's AS strict 1 | M46 BELOW at exactly the line 1 | M47 IN PART read AS 1 | M48 reading 3 fly less model 1 | M49 reading 3 on reading
// 1's line 1 | T1 the flag not known 2 | T2 --pvlp011 accepted 1 | T3 --side accepted 1 | T4 --per-cell not required 1 | T5 --read with --write accepted 1 | T6 the dry run names Part 122 1 | T7
// another out file 1 | T8 the left grid 2 | T9 the position by azimuth only 3 | T10 the sigmoid not checked 1 | T11 s_v not checked 1 | T12 Part 121's scale not checked 1 | T13 Part 121's delay not
// checked 1 | T14 the r/v not checked 1 | T15 the figure's sha not checked 1 | T16 the figure's registration not checked 1 | T17 too few in common run anyway 1 | T18 the gain on r/v 80 3 | T19 SUB's
// a not checked 1 | T20 the loom to Ache's default size 1 | T21 the run undelayed 1 | T22 b and a swapped 1 | T23 every r/v on the 40 ms trace 1 | T24 the base's time not checked 1 | T25 Ache's time
// not checked 1 | T26 the forms' times not checked 1 | T27 written without the check 1 | T28 computed before the refusal 1 | T29 run more than once 1 | T30 the gain written as computed 1 | T31 the
// common r/v not written 1 | T32 silenced not recomputed 1 | T33 Ache's not recomputed 1 | T34 the read's a not checked 1 | T35 the read's delay not checked 1 | T36 the read's figure not checked 1 |
// T37 the read's common r/v not checked 1 | T38 the read's times not checked 1 | T39 every row read 1 | T40 the fly matched loosely 1 | T41 the fly's share reversed 1 | T42 reading 1 against the base
// 1 | T43 reading 3 on NONE 1 | T44 reading 2's errors swapped 1 | T45 reading 2 without reading 1 1 | T46 the error against the control 1 | T47 Ache's not among them 1 | T48 Ache's not reported 1 |
// T49 the read's refusal unnamed 1 | F1 a control value 1 | F2 a silenced value 1 | F3 the article's sha 3 | F4 page 4 1 | F5 registered as Part 122 3 | F6 an SEM 0 1 | F7 e_read 0.02 1 | F8 the
// licence dropped 1 | F9 r/v 160 for 80 1. FIRST PASS 104 of 107: M23 (Ache's run a frame short) and M26 (Ache's control a frame late) lived -- on the fixtures Ache's peak falls mid-run, so neither
// end of the grid was asked; a row now runs Ache's model with LPLC2 alone, 200 ms late (its peak the last frame), and with LPLC2 alone and reversed (its peak the first), each against gfResponse over
// every frame. M19 (the base dropped) failed one row and then threw the gate outside its rows (rows 3 and 4 read every form unguarded), so it did not count; those rows are now read under a catch. All
// three red on the re-run (3, 1 and 1 rows).
// 2026-12-09 -- PART 131 (section 47): 46 mutants, 46 red by name, each on a gate that printed its pass/fail line: V1 the own lag 5 ms 5 | V2 (a') read 1 | V3 delta1 not in seconds 5 |
// V4 the whole path delta1 plus the lag 4 | V5 the base at delta1 4 | V6 (a) with i2 at delta4 3 | V7 (b) at delta1 4 | V8 (c') with Ache's i2 2 | V9 (a') at delta1 3 | V10 delta4 not checked 1 |
// V11 a whole path of 0 accepted 1 | V12 a delay of 0 or under accepted 1 | V13 the arms not frozen 1 | V14 i2's delay not in the constants 2 | V15 the size term at 19 ms in every arm 2 | V16 the
// published model on the arm's constants 1 | V17 Ache's own size term at its own delay 1 | V18 Ache's own i2 at its own delay 1 | V19 Ache's own size term at whole frames 1 | V20 frames by floor 1 |
// V21 an i2 delay not checked 1 | V22 a missing LC4 term not refused 1 | V23 acheArm the coupled peak 1 | V24 achePeak the arm's own 1 | T1 --table-s1 accepted 1 | T2 --side accepted 1 | T3
// --gf --per-cell not required 1 | T4 --read with --write accepted 1 | T5 the dry run names Part 104 1 | T6 the dry run without Part 106's file 1 | T7 the frames not checked before the write 1 | T8 s_v
// not checked 1 | T9 the base not checked against Part 106 1 | T10 LC4 at Ache's d1 1 | T11 the delays typed, not read from the table 1 | T12 the loom off Ache's position 1 | T13 run more than once
// 1 | T14 the read's check skipped 1 | T15 the reported arms read 1 | T16 what follows on (a) 1 | T17 readings against Ache's own model with the arm's delays 1 | T18 that model reported as the coupled
// 1 | T19 the base checked against Part 97's file 1 | T20 the reported arms not printed 1 | T21 the scale not the run's 1 | T22 the block taken only with --read 1. FIRST RUN OF SECTION 47 (the gate's
// own error): the acheArm row asked (a)'s acheArm (11.9 ms) to differ from its coupled peak (12 frames) at r/v 10 ms, where the peak comes after the disc stops at 90 degrees and both delays see the same
// size; the clause was moved to r/v 40 ms. One clause was added to the read row before the pass: each arm's rows straight from the file, so the readings are against Ache's PUBLISHED model (T17).
// 2026-12-08 -- PART 129 (section 46): 42 mutants, 42 red by name, each on a gate that printed its pass/fail line: Q1 mostly at 0.6 2 | Q2 not at 0.2 2 | Q3 groups of 19 5 | Q4 groups of 21 5 | Q5
// fewer at 0.8 3 | Q6 more at 1.2 2 | Q7 the label Roughly traced 7 | Q8 MOSTLY strict 1 | Q9 NOT strict 1 | Q10 a share over 1 accepted 1 | Q11 none read as ALIKE 2 | Q12 (III)'s FEWER and MORE
// swapped 3 | Q13 (IV) NOT and MOSTLY swapped 2 | Q14 (IV) the cost never read 2 | Q15 an unknown (I) accepted 1 | Q16 an unknown (III) accepted 1 | Q17 like for like not checked 1 | Q18 the ids
// compared unsorted 1 | Q19 an index outside the lists accepted 1 | Q20 a type index not checked 1 | Q21 a side without control accepted 1 | Q22 the ties kept 2 | Q23 the other side's input 4 | Q24
// the sides swapped 6 | Q25 (I) on the right's share 1 | Q26 a group by its prelim cells alone 4 | Q27 a group by its other cells alone 4 | Q28 the ratio inverted 3 | Q29 r_P the mean 1 | Q30 r_P the
// first pair's 2 | Q31 (II) the right against itself 1 | Q32 a missing label not (none) 1 | Q33 the statuses tallied from the labels 1 | Q34 an empty type's share not none 1 | Q35 prelim as not
// Roughly traced 1 | Q36 --t4t5-status with any flag 1 | Q37 the dry run Part 128's 1 | Q38 the refusal without the fetch 1 | Q39 NOT LIKE FOR LIKE thrown on 1 | Q40 the status file elsewhere 3 | Q41
// the control from the sub-field file 2 | Q42 (IV) not printed 1. On the first pass Q18 (the ids compared unsorted) read 0 red: the fixture's status file listed the cells in the control's order, but
// the fetch sorts by bodyId and the control is in type order, so an unsorted compare would refuse the real read. A row with the status file reversed was added and Q18 run again: 1 red. One fixture
// was added while the mutants were written, before the pass: a third qualifying group, so that r_P's median and mean differ (Q29).
// 2026-12-07 -- PART 127 (section 45): 66 mutants, 66 red by name, each on a gate that printed its pass/fail line: E1 fewer at 0.8 2 | E2 more at 1.2 2 | E3 points at 15 2 | E4 track at 0.5 2 | E5
// none at 0.3 2 | E6 the 10th at the 25th 2 | E7 the 90th at the 75th 2 | E8 no T5d 10 | E9 FEWER strict 1 | E10 MORE strict 1 | E11 a ratio under 0 accepted 1 | E12 (I)'s FEWER and MORE words
// swapped 4 | E13 (II)'s FEWER and MORE words swapped 3 | E14 a missing label not (none) 1 | E15 shares as counts 3 | E16 ALIKE inclusive 1 | E17 the first label named, not the largest 3 | E18 the
// shares' difference signed 2 | E19 the right's labels only 1 | E20 TRACK strict 1 | E21 INVERSELY strict 1 | E22 THEY DO NOT inclusive 1 | E23 THEY DO NOT one-sided 1 | E24 a rho beyond 1 accepted 1
// | E25 MORE read as NOT THE INPUT COUNTS 1 | E26 (V) without the left's TRACK 2 | E27 (V) on the right's rho 1 | E28 the control's MORE as FEWER TOO 1 | E29 an unknown (I) accepted 1 | E30 an
// unknown (II) accepted 1 | E31 a tie the right's 4 | E32 the control's other side's post 8 | E33 the ties kept 9 | E34 the left out all counted as T4a 1 | E35 a type index not checked 1 | E36 a side
// without control accepted 1 | E37 the control's types not checked 1 | E38 the geometry's cells not compared 1 | E39 the sub-field cells not compared 1 | E40 the ids compared unsorted 1 | E41 a LOP
// input of 0 accepted 1 | E42 the right's input from LOP(L) 10 | E43 the right's LO from LO(L) 10 | E44 the layers' radii not checked 1 | E45 the radius layer 1's alone 1 | E46 the deviation about
// layer 1's median 1 | E47 the deviation signed 1 | E48 the medians the other side's 1 | E49 the reach's rho on the radius 1 | E50 the placed share the mean 1 | E51 the placed sites the first count 1
// | E52 the placed share over post 1 | E53 the 10th at the 90th 1 | E54 r_I right over left 3 | E55 r_C right over left 3 | E56 the ROI ratios right over left 1 | E57 the ROIs' pre left out 1 | E58
// (III) the right against itself 1 | E59 --reconstruction with any flag 1 | E60 the dry run Part 126's 1 | E61 the refusal without the fetch 1 | E62 NOT LIKE FOR LIKE thrown on 1 | E63 the sub-field
// files swapped 1 | E64 the geometry Part 66's run 2 | E65 (V) not printed 1 | E66 the fetched file elsewhere 3. On the first pass E8, E32, E33, E42 and E43 printed FAIL rows but the gate threw
// before its pass/fail line (the (V) variants' reads stood outside a row), so they were not counted; those reads now go through TRY127 and the five were run again: all red. Three fixtures were added
// while the mutants were written, before the pass: a label on the left only with the largest difference (E19), the same cells in another order (E40), and placed shares that differ cell by cell (E50,
// the mean).
// 2026-12-07 -- PART 125 (section 44): 57 mutants, 56 red by name and 1 declared equivalent, each on a gate that printed its pass/fail line: D1 half at 0.6 2 | D2 a quarter at 0.3 2 | D3 (IV)
//  most at 0.7 2 | D4 (IV) least at 0.3 2 | D5 no variant B 4 | D6 O keeps the offset 3 | D7 R keeps the radius 2 | D8 the offset deviation's sign 3 | D9 the offset deviation about the own median 1 |
//  D10 the radius deviation about the own median 1 | D11 the partner's offset, not its deviation 1 | D12 the partner's layer 1 | D13 nothing taken to 0 1 | D14 a radius under 0 not counted 1 | D15 any
//  variant accepted 1 | D16 a value not a number accepted 1 | D17 CARRY on either side 1 | D18 THEY DO NOT on either side 1 | D19 CARRY strict 1 | D20 the quarter inclusive 1 | D21 no gap accepted 1 |
//  D22 the variant not named 1 | D23 (IV) without NO PART 1 | D24 OFFSETS without the radii's check 1 | D25 RADII without the offsets' check 1 | D26 the offsets called the radii 1 | D27 (IV) a missing
//  move accepted 1 | D28 the right's partner from the wrong map 1 | D29 the partner not mirrored 1 | D30 the partner's medians not mirrored 1 | D31 the partner's medians the own side's 1 | D32 the own
//  medians swapped 1 | D33 the left's medians from the right's model 1 | D34 every variant run as B 1 | D35 Ache's position only 1 | D36 the filled partners not counted 1 | D37 registered as Part 123
//  1 | D38 run twice 1 | D39 a read before the left's run 1 | D40 like for like without the pairing 1 | D41 like for like without the counted 1 | D42 NOT LIKE FOR LIKE still read 1 | D43 a variant
//  with no fit still read 1 | D44 G reversed 1 | D45 the right's move reversed 1 | D46 the mean move the right's alone 1 | D47 (I) on the offsets 1 | D48 (II) on the radii 1 | D49 (IV) the parts
//  swapped 1 | D50 the sides' own swapped 1 | D51 --shuffled not refused 1 | D52 --side R accepted EQUIVALENT | D53 a read with --side 1 | D54 the zeroed not summed 1 | D55 the left's own arms from
//  the right's model 1 | D56 no field 1 | D57 the fill not the leftover 1. D52 (the block's own --side check removed) is EQUIVALENT: the command's line 59 refuses any --side but L without
//  --calibrated, and the block refuses --calibrated, so the block's check is never reached; --side R and --side X are both refused there, status 2. The pass ran twice: the first counted FAIL rows
//  alone; the harness now also asks for the gate's pass/fail line, and the second pass gave the same counts.
// 2026-12-07 -- PART 123 (section 43): 72 mutants, 71 red by name and 1 declared equivalent: U1 seeds 1 to 9 3 | U2 seeds 0 to 9 2 | U3 half at 0.6 2 | U4 a quarter at 0.3 3 | U5 three quarters at 0.7 2 |
//  U6 near at 25 2 | U7 the slots unsorted 2 | U8 the slots sorted as strings 1 | U9 Fisher-Yates from the start 2 | U10 Sattolo (j below i) 2 | U11 the seed plus 1 2 | U12 the exchange half done 2 | U13
//  a repeated id not refused 1 | U14 one id accepted 1 | U15 a fractional seed accepted 1 | U16 unsorted slots an arrangement 1 | U17 a repeated cell an arrangement EQUIVALENT | U18 a foreign cell an
//  arrangement 1 | U19 (I) MATTERS on both sides 1 | U20 (I) MATTERS strict 1 | U21 (I) HARDLY on either side 1 | U22 (I) HARDLY inclusive 1 | U23 (I) a negative range accepted 1 | U24 (I) no gap accepted
//  1 | U25 (II) G' reversed 1 | U26 (II) CLOSES strict 1 | U27 (II) STAYS strict 1 | U28 (II) CLOSES at half 1 | U29 (II) no gap accepted 1 | U30 the seeds' median the mean 1 | U31 the range from the own
//  1 | U32 a tie counted above 1 | U33 the overlap strict 1 | U34 the overlap reversed 1 | U35 a tie the first rank 1 | U36 Pearson on the values 1 | U37 the near line strict 1 | U38 the slot's own cell's
//  reach 1 | U39 a cell without a reach not refused 1 | U40 --exchange accepted 1 | U41 the files swapped 1 | U42 the loom at fraction 0.75 1 | U43 the left placed as the right 1 | U44 the left's path
//  from the right's centre 1 | U45 the slots unsorted in the file 1 | U46 the slots' distance rounded 1 | U47 the left's cells mirrored 1 | U48 the right's measured variant 1 | U49 the default field 1 |
//  U50 the identity check skipped 1 | U51 the identity check without the coupled peaks 1 | U52 the identity check to 5 ms 1 | U53 the identity check exits 0 1 | U54 the own at fraction 0 1 | U55 the seeds
//  from 2 2 | U56 every slot its own cell 1 | U57 the fixed cells miscounted 1 | U58 run twice 1 | U59 registered as Part 122 1 | U60 the like-for-like without the arrangement 1 | U61 the like-for-like
//  without the seeds' order 1 | U62 NOT LIKE FOR LIKE still read 1 | U63 G reversed 1 | U64 (I) on the medians 1 | U65 (II) left against right 1 | U66 the own from the identity run 1 | U67 the right's
//  reach on the left's medians 1 | U68 rho on the coupled 1 | U69 the own's near reach from seed 1 1 | U70 a read before the left's run 1 | U71 --read with --side accepted 1 | U72 the dry run without the
//  seeds 1. On the first pass U70 read 0 red: the only fixture has neither run file, so the right's refusal came first. The read's two-file check is now held by its block's source, and U70 was run again:
//  1 red. U17 (isArrangement123 without its repeated-cell test) is EQUIVALENT: with the lengths equal and every cell one of the ids, a repeat leaves an id out, and the closing size check returns false.
//  Two fixtures were added while the mutants were written, before the pass: ids of different digit counts (U8, a string sort) and values not linear in their ranks (U36, Pearson on the values); both are
//  red on them.
// 2026-12-06 -- PART 118 (section 41): 54 mutants, every one red by name: S1 the 10 % line at 15 % 2 | S2 KS D at 0.25 2 | S3 most layers 2 of 4 3 | S4 the 5th percentile 2 | S5 the 95th percentile 2 |
//   S6 SMALLER and LARGER swapped 2 | S7 VARY LESS and MORE swapped 1 | S8 REACHES LESS and FARTHER swapped 1 | S9 VARIES LESS and MORE swapped 1 | S10 the measured variant 1 | S11 the reach without the
//   radius 1 | S12 the mean reach over three 1 | S13 the azimuth lopsidedness reversed 1 | S14 the elevation lopsidedness reversed 1 | S15 the borrowed layers dropped 2 | S16 the median the 40th
//   percentile 2 | S17 the width from the median 1 | S18 an empty sample not refused 1 | S19 the medians' word on the widths 2 | S20 the medians' word right against left 3 | S21 the widths' word on the
//   medians 2 | S22 differ strict 1 | S23 the words' order 2 | S24 an unknown word read ALIKE 1 | S25 LESS on three strict 1 | S25b FARTHER on three strict 1 | S26 FARTHER on two 1 | S27 three words
//   accepted 1 | S28 an empty side not refused 1 | S29 the layers right against left 2 | S30 the mean reach right against left 2 | S31 the mean reach on layer 1 1 | S32 the lopsidedness left against left
//   1 | S33 the borrowed of the right's count 1 | S34 the size on the width 1 | S35 the variation on the median 1 | S36 (c1) on the offsets 1 | S37 (c1) without layer 4 1 | S38 (c2) on the medians 1 | S39
//   --orientation accepted 1 | S40 --side accepted 1 | S41 --eyemap accepted 1 | S42 the dry run without Part 118 1 | S43 the left against the right's medians 1 | S44 the right placed at the left's loom 1
//   | S45 the left placed as the right 1 | S46 the control at fraction 0 1 | S47 the control without the count 1 | S48 the run registered as Part 116 1 | S49 run twice 1 | S50 the read right against left
//   1 | S51 the counted not filtered 1 | S52 the reading on the counted 1 | S53 the like-for-like check without the left 1. On the first pass S33, S36 and S37 read 0 red: the fixtures' sides were the same
//   size, their offsets and reach scaled together, and no fixture had layer 4 decide the reading. A row was added (offsets 0.85 with each reach kept; layers 1, 2 and 4 at 0.85; a left of 3 cells), and the
//   three were run again: red by name. Part 118's most-layers line is written apart from readMost110's, so Part 110's anchors stay unique (all 605 anchors unique).
// 2026-12-06 -- PART 116 (section 40): 52 mutants, every one red by name: R1 R0 at (-18, -21) 2 | R2 the fly's layers 1 and 2 swapped 3 | R3 the tolerance 1e-6 2 | R4 a tie goes to y 1 | R5 zero is -
//   1 | R6 north's sign ignored 3 | R7 a non-finite component not refused 1 | R8 AS THE FLY'S on three layers 1 | R9 TURNED on layers 1 and 2 alone 1 | R10 MIRRORED on any layer's axis 1 | R11 a
//   missing layer not refused 1 | R12 TURNED read MIRRORED 1 | R13 the angle in radians 1 | R14 up and down exchanged in the angle 1 | R15 a zero offset not refused 1 | R16 the share counts unused
//   layers 1 | R17 the share counts the other arms 1 | R18 the reproduction without east 1 | R19 the reproduction to 1e-8 1 | R20 the reproduction without the body id 1 | R21 the reproduction without
//   the outside sites 1 | R22 the reproduction without a layer's use 1 | R23 the DRA on any column 1 | R24 the DRA distance to any column 1 | R25 the cover counts off the map 1 | R26 the DRA count
//   without the symmetry 1 | R27 the right cells mirrored 1 | R28 the right cells the left's 1 | R29 the fit not held to the record 1 | R30 the fit from the left's DRA 1 | R31 R0 the symmetry R0S 1 |
//   R32 R0's shift reversed 1 | R33 the directions mirrored 1 | R34 the left's sub-fields 1 | R35 the centre mirrored 1 | R36 the DRA from the left's landmarks 1 | R37 both under R0S 1 | R38 the
//   geometry control against itself 1 | R39 the DRA control without the cover 1 | R40 one control enough 1 | R41 the cells control against the left's 1 | R42 the 90th percentile the median 1 | R43
//   R0's cells not kept 1 | R44 the read's R0S cells the run's R0 1 | R45 the R0 reading on the control 1 | R46 the angle off the arm taken 1 | R47 --orientation with --placements accepted 1 | R48
//   --side accepted 1 | R49 the dry run without Part 116 1 | R50 an eyemap inside the repository accepted 1 | R51 the run registered as Part 114 1 | R52 the move measured against itself 1. On the
//   first pass R8 read 0 red: no fixture had layer 4 alone off the fly's arm. The reading's row gained one (layer 4 up: MIRRORED), and R8 to R12 were run again: red by name. Part 116's arm rule repeats armsFromLayers' line, so Part 70's L3 and L4 became
//   ambiguous and were re-anchored on armsFromLayers' own text, each red again by name (L3 1, L4 9).
// 2026-12-06 -- PART 112 (section 39): 36 mutants, every one red by name: Q1 half at 0.6 2 | Q2 quarter at 0.3 2 | Q3 three quarters at 0.7 2 | Q4 a quarter at 0.3 for (II) 2 | Q5
//   CARRIES on either side 1 | Q6 IT DOES NOT at a quarter 1 | Q7 the left's move reversed 1 | Q8 the placement's effect the shape's 2 | Q9 the interaction's sign 1 | Q10 SHAPE strict 1 |
//   Q11 PLACEMENT strict 1 | Q12 the fill the farthest right cell 1 | Q13 the fill against the unmirrored left cell 1 | Q14 a right cell outside the map as a fill 2 | Q15 the fill not
//   placed 2 | Q16 (A) not mirrored 1 | Q17 (B) not mirrored 1 | Q18 (B) the slot's own body 1 | Q19 (B') keeps the filled slots 1 | Q20 the exchange's left placed as the right 1 | Q21
//   (A) the default field 1 | Q22 no slot filled 1 | Q23 (I)'s reading's arguments swapped 1 | Q24 (I)'s like-for-like not acted on 1 | Q25 (I)'s own medians from the run itself 1 |
//   Q26 (I)'s counted not checked 1 | Q27 (II) each side's own median cell 1 | Q28 (II) not mirrored 1 | Q29 (II) the left's path to the right's Ache 1 | Q30 (II)'s Part 108 medians
//   from the crossed runs 1 | Q31 (II)'s reading's arguments swapped 1 | Q32 (II)'s like-for-like not acted on 1 | Q33 the exchange's dry run without Part 112 1 | Q34 --exchange with
//   --placements accepted 1 | Q35 the mirror exchanges +y and -y too 2 | Q36 (II) the default field 1. On the first pass Q25 and Q30 read 0 red: the read rows did not pin where each
//   side's own medians come from. Both rows now do, and Q23 to Q26 and Q30 to Q32 were run again: red by name. Part 112's blocks repeat earlier lines, so eight earlier anchors became
//   ambiguous and were re-anchored on their own blocks' text, each red again by name: Part 103's N6, N7 and N14; Part 108's M8, M9 and M15; Part 110's P27 and P30.
// 2026-12-06 -- PART 110 (section 38): 34 mutants, every one red by name: P1 the 10 % line at 15 % 2 | P2 D at 0.25 2 | P3 2 of 5 positions 2 | P4 the edge at 40 1 | P5 a cell its
//   own neighbour 1 | P6 the uncounted in the spacing 1 | P7 the first band without 0 1 | P8 the band's area a disc 1 | P9 the uncounted in the bands 1 | P10 D normalised by one sample 1 |
//   P11 LOWER strict 1 | P12 HIGHER strict 1 | P13 NEARER and FARTHER swapped 1 | P14 D strict 1 | P15 HIGHER counted low 1 | P16 the first two words swapped 1 | P17 the potentials'
//   sign 1 | P18 no augmenting path 1 | P19 the left not mirrored 1 | P20 the right's cells outside the map paired 2 | P21 the pair's sides swapped 1 | P22 the paired listed as left
//   over 2 | P23 the left placed as the right 1 | P24 the right's path from the left centre 1 | P25 5 degrees a column for every cell 1 | P26 the left-over from the left's Ache 1 | P27
//   the like-for-like check not acted on 1 | P28 the loom's sides swapped 1 | P29 density on the degrees a column 1 | P30 the counted not checked 1 | P31 --gf accepted 1 | P32 the dry
//   run without Part 110 1 | P33 the spacing over every placed cell 1 | P34 the words crossed 1. On the first pass P9 crashed the gate (its fixture threw outside any row), so the
//   section's fixtures are built through TRY110 and a throw fails its row; P5 to P9 and P17 to P22 were run again and are red by name. Every earlier mutant's anchor is still unique.
// 2026-12-01 -- PART 108 (section 37): 17 mutants, every one red by name (first pass): M1 placement at 0.70 2 | M2 variation at 0.30 2 | M3 placement strict 1 | M4 variation strict 1 | M5 a
//   reversed gap as its size 1 | M6 the own gap not checked 1 | M7 the left given the right's medians 1 | M8 each cell its own shape (variation kept) 1 | M9 no field 1 | M10 the left placed
//   as the right 1 | M11 the like-for-like check not acted on 1 | M12 the right against the isotropic cell 1 | M13 the reading's arguments swapped 1 | M14 the upper quartile for the median
//   1 | M15 the left's path from the right's centre 1 | M16 the left's counted not checked 1 | M17 the own medians from the swap runs 1. Part 108's block repeats Part 103's path line, so
//   N14 (Part 103) was re-anchored on its own block's preceding line (red).
// 2026-12-01 -- PART 104 (section 36): 21 mutants, every one red by name (first pass): T1 ceiling 0.20 2 | T2 ceiling strict 1 | T3 equation 7 without its minus 1 | T4 Part 96's form, C14's
//   sign 1 | T5 Part 96's form, C13 times k 1 | T6 radians/s inverted 2 | T7 edge twice 1 | T8 the worst unit picked 1 | T9 the delay ignored (Ache's) 1 | T10 the resting value kept 1 | T11
//   the block's delay Ache's 1 | T12 (c) from the free scale 1 | T13 (c) run whatever (a) reads 1 | T14 s_v dropped from (b) 1 | T15 the population not checked 1 | T16 (c) not checked
//   against (a) 1 | T17 the position moved 1 | T18 the unit check on the figure's points' own fit 1 | T19 the table's delta2 Ache's 2 | T20 (c) LPLC2 without Part 59's delay 1 | T21 Ache's
//   own model without the term 1. Part 104's block repeats Part 96's line for Ache's own model, so C15 (Part 96) was re-anchored on its own block's "r.scale, {" (red).
// 2026-12-01 -- PARTS 102 AND 103 (sections 34 and 35): 15 mutants, every one red by name (first pass): N1 most at 12 2 | N2 most strict 1 | N3 no clamp at 0 1 | N4 the medians the wrong
//   way 1 | N5 the radius not exchanged 1 | N6 one side enough to carry 1 | N7 one side enough for none 1 | N8 the grid's LC4 linear 1 | N9 the traces dropped 1 | N10 the populations not
//   checked 1 | N11 IN PART counted as the fly 1 | N12 the other's medians not mirrored 1 | N13 the own medians the other's 1 | N14 the left path from the right centre 1 | N15 the
//   reading's sides swapped 1. The reading's row first held a fixture with a gap of 16 under a name saying 8 (the gate's own error; corrected), and the ownMed line was pinned before
//   any mutant ran. C12 and C13 (Part 95), repeated by Part 102's block, were re-anchored (each red).
// 2026-12-01 -- PARTS 93 TO 96 (sections 30 to 33): 31 mutants, every one red by name: M1 moves at 4 2 | M2 moves at exactly 5 1 | M3 the left not mirrored 1 | M4 y swapped too 1 | M5 x not
//   swapped 1 | M6 the azimuth not negated 1 | M7 no check of bodies on both sides 1 | M8 the grid's top elevation 26 1 | M9 the left grid not mirrored 1 | M10 quantile not interpolated 1 |
//   M11 closer at exactly 12.4 1 | M12 the sides within 4 2 | M13 the sigmoid falling 1 | M14 s_v at r/v 80 1 | M15 the resting value kept 1 | M16 the term undelayed 1 | C1 the shared delay
//   dropped 1 | C2 the shared scale at r/v 80 1 | C3 every LPi type 1 | C4 the left field not used 1 | C5 the runner-up the fit 1 | C6 the angles check dropped 1 | C7 the runner-up placed by
//   the fit's cells 1 | C8 the left placed as the right 1 | C9 the reference at the centre 1 | C10 the pooled left not mirrored 1 | C11 the pool the right alone 1 | C12 the left grid with
//   right cells 1 | C13 the grid's median the population's 1 | C14 Ache's linear term kept 1 | C15 Ache's model with the population 1. FIRST PASS: C6 and C13 WENT 0 RED (the rows held
//   the refusal's words, not its condition, and the reading, not what its median is of); both rows now hold them. L11 (Part 70) and E5, E6, E11 (Part 89), made ambiguous by the new
//   blocks, were re-anchored (each red).
// 2026-12-01 -- PART 89 (section 29): 11 mutants, every one red by name (first pass): E1 Ache's mirrored at -40 2 | E2 x mirrored, not y 1 | E3 either reading enough 1 | E4 the right fit 1 |
//   E5 the sites not mirrored 1 | E6 the right's medians 1 | E7 the right placement 1 | E8 from the right centre 1 | E9 the right data 2 | E10 the guard lets any side through 2 | E11 the
//   size at the centre 1. The left block repeats Part 52's refit check and Part 85's lines: Part 52's row matched the new copy of its refusal (now its own wording), LC2, H5, H6, H8 and
//   H9 were re-anchored, and LC3's anchor was gone (the --side guard now lets --gf --per-cell --side L through); each red again.
// 2026-12-01 -- PARTS 87 AND 88 (sections 27 and 28): 20 mutants, every one red by name (first pass): V1 the fly's cell 0.5 2 | V2 the fly's population 30 / 70 2 | V3 the allowance 0.2 3 |
//   V4 weaker and stronger swapped 1 | V5 the population against the cell 1 | V6 the even median the upper middle 1 | V7 q at r/v 20 1 | V8 the single cell isotropic 1 | V9 f over r/v 320's
//   height 1 | V10 reading B on the mean 1 | U1 the unrounded rounded 1 | U2 two weights swapped 1 | U3 dv from dh 1 | U4 runLoomAt rounds 1 | U5 runLoomAt's cellOf ignored 1 | U6 the half
//   0.6 1 | U7 the placement rounded 1 | U8 runLoom, not runLoomAt 1 | U9 the per-cell reference the per-arm's 1 | U10 the per-cell read against the isotropic 1.
//   The new functions repeat earlier lines (placeCellsUnrounded the placement's, runLoomAt the runner's, UNROUND88 FINE81's numbers, the --unrounded block Part 85's builder): an
//   anchor scan over every set found 13 made ambiguous (Q1, Q2, Q4, Q5, Q8, Q9, Q10, L4, N5, N6, F8, F9, H4); each re-anchored to its own function's line and red again. Their rows test
//   the functions' behaviour, so none was hiding; only the mutants could not be applied.
// 2026-12-01 -- PART 85 (section 26): 10 mutants, every one red by name (first pass): H1 the fly at 47.3 3 | H2 the band's edge out 1 | H3 one position enough 1 | H4 the measured variant 1 |
//   H5 the scale at r/v 80 1 | H6 no delay 1 | H7 every position centred 1 | H8 the fly's rows at the centre 1 | H9 the size reading on the centre 1 | H10 --lc4 not refused 1. Part 85's block
//   repeats Part 76's and Part 82's lines: P12, P14 (Part 76) and S14 (Part 82) were re-anchored to their own lines (each red), and Part 76's rows now read Part 76's block alone (Part 77's
//   had come to sit inside its slice). Parts 69, 73, 75, 77 and 81's sets re-run on this code: every one red.
// 2026-12-01 -- PARTS 81 AND 82 (sections 24 and 25): 29 mutants, every one red by name: F1 one degree a pixel 2 | F2 an offset twice 1 | F3 the radius not scaled 1 | F4 i and j swapped 1 | F5 one
//   lattice only 1 | F6 summed, not averaged 1 | F7 dv from dh 1 | F8 the half 0.6 2 | F9 the floor 0.75 2 | F10 the coarse lattice 1 | F11 the per-arm spread read 1 | F12 the coarse check the
//   fine 1 | F13 cellOf ignored on the fine lattice 1 | F14 a missing cell not refused on the fine lattice 1 | S1 seed 83 2 | S2 the generator's constant 1 | S3 not half 1 | S4 zero parts
//   kept 1 | S5 pearson uncentred 2 | S6 no Spearman-Brown 1 | S7 a half's unused layer counted 1 | S8 MOSTLY REAL strict 1 | S9 one half enough 1 | S10 re-seeded per cell 1 | S11 the
//   measured variant 1 | S12 the refit check dropped 1 | S13 the jitter the per-arm's 1 | S14 the whole at Ache's 1 | S15 an --eyemap in the repository allowed 1. F13 and F14 were added
//   with a row for runLoomFine's cellOf (no row used it) before they ran. The --fine block repeats --where's lines and runLoomFine repeats runLoom's: W9, W11, P8 and P9 (Parts 75-76)
//   were re-anchored to their own lines (each red); Parts 52, 65 and 67's sets re-run, every one red.
// 2026-12-01 -- PART 77 (section 23): 18 mutants, every one red by name (final pass): C1 the radius rule 1 3 | C2 the local scale ignored 1 | C3 the positions rounded 1 | C4 the cells outside
//   kept 4 | C6 a circle inside counts none 2 | C7 the cosine rule's sign 3 | C8 over the radius, not the diameter 1 | C9 every cell counted 1 | C10 the edge at theta, not theta / 2 2 |
//   C11 the velocity left out 2 | C12 s4 at r/v 10 1 | C13 no delay in the LC4 term 1 | C14 lc4Of ignored 1 | C15 the fastest loom's margin doubled 1 | C16 Part 69's LPLC2 traces 2 | C17 the
//   LC4 cells about the centre 1 | C18 the LPLC2 term undelayed 1 | C19 the scale check dropped 1. C4 CRASHED THE GATE TWICE FIRST (the placement, then its first cell, read outside any
//   row; both now held). C12 at r/v 80 went 0 red and is EQUIVALENT: r/v 40 and 80's last moving frames land on the same size (89.71 degrees), so s4 is the same; at r/v 10 (88.30) it is red.
//   The s4 row first asserted s4 = C1 / G(90) (Part 77's derivation), which holds only to 0.08 %: the last moving frame is short of 90 (the row was wrong, not the code; it now asks
//   C1 / G(theta there) exactly). The median-radius row first asked 20.2 (Part 77's registration): that is the upper middle of 52; the median is 20.1. A north flipped in placeLc4 is not
//   a mutant: G reads distances only. Parts 59, 69 and 73's sets re-run on this code: every one red.
// 2026-12-01 -- PARTS 75 AND 76 (sections 21 and 22): 28 mutants, every one red by name (final pass): W1 the fractions by fifths 2 | W2 the line 3 2 | W3 linear, not on the sphere 1 | W4 the
//   ends computed 1 | W5 the frame not compared 1 | W6 the centre's alone strict 1 | W7 an equal step a rise 1 | W8 the ends among the middles 1 | W9 both cells per-arm 1 | W10 the ends not
//   checked 1 | W11 the path from Ache's 1 | W12 the end against the pair-averaged 1 | P1 the disc's edge left out 1 | P2 the centre half a pixel off 2 | P3 x and y swapped 1 | P4 an unused
//   layer kept 1 | P5 the radius the RMS 1 | P6 north flipped 1 | P7 the median not named 2 | P8 cellOf ignored 1 | P9 a missing cell not refused 1 | P10 moves at exactly 2 1 | P11 the fly's
//   band 4 2 | P12 the field the radius 1 | P13 the rule twice 1 | P14 the Ache reference the isotropic 1 | P15 both positions at Ache's 1 | P16 the reading on the measured variant 1.
//   FIRST PASS: W4 WENT 0 RED (the fixture's ends came back exact through the sphere; 33.3 and 10.1 do not, and are now asked); W8 CRASHED THE GATE (the reading's calls sat outside a row;
//   now held); P1 WENT 0 RED (no pixel lay on a disc's edge; one now does). The row on --per-cell --where expected its block's refusal; --where's block comes first (the gate's own error). P14's
//   reference files had no row; one was added before any mutant ran.
// 2026-12-01 -- THE EARLIER SETS RE-RUN on this code (Parts 50 to 73): every mutant red by name, after these repairs. Copied blocks had hidden some:
//   L18 (Part 70) went 0 red when Part 76's block repeated its field call; BC1-BC4 (Part 69) had their anchors repeated by Part 73's block and their row read the whole file; GC1 (Part 65)
//   went 0 red behind Part 67's copy of the refit check, since Part 67; LC2 (Part 52) behind Part 65's, since Part 65; FC1 and FC2 (Part 57) behind Part 61's copies, since Part 61. Each row
//   now reads its own block or its own wording, and FC5 (the delay dropped from Part 57's coupling) was added for the row's new pin. Q9, Q13, LC1, D1, D2, G2 and G9 had anchors made
//   ambiguous by later code and were re-anchored (each red); FC4's and N2's anchors were gone (the code had changed) and were re-anchored (each red). N10 stays declared equivalent.
// 2026-12-01 -- PART 73 (section 20): 11 mutants, every one red by name (first pass): G1 the pairs averaged 1 | G2 no per-layer check 1 | G3 the all-LPi field 2 | G4 the isotropic built cell 1 |
//   G5 the centred loom 1 | G6 no delay 1 | G7 the scale at r/v 80 1 | G8 read against Part 60's run 1 | G9 --built not refused 1 | G10 --calibrated caught by this block 1 | G11 the dry run names
//   Part 70's file 1. The write's rows read this block's own source (sliced from the command), since its lines are Part 69's but for the cell, so a whole-file match could pass on Part 69's.
// 2026-12-01 -- PART 70 (section 19): 18 mutants, every one red by name (final pass): L1 the radius rule 1 3 | L2 moves at 3 2 | L3 a tie goes to y 1 | L4 the side flipped 3 | L5 the offset the
//   component 2 | L6 no two-on-one-arm check 1 | L7 one shared object 1 | L8 the pairs mixed 1 | L9 the arms' radius ignored 2 | L10 every arm the +x disc 2 | L11 moves at exactly 2 1 |
//   L12 the fly's band 4 2 | L13 read against the all-LPi run 1 | L14 the per-arm cell pair-averaged 1 | L15 the reading on the pair-averaged cell 1 | L16 --side not refused 1 | L17 the loom at
//   Ache's position 1 | L18 the field the radius 1. L3 CRASHED THE GATE FIRST (the gate's own error: the fixture call sat outside any row, so its throw was no FAIL row); the call is now caught
//   and the row fails on it. Before L17 ran, its row was seen to match the same placement call in Parts 65 and 67's blocks; it now matches this block's line with the variants after it.
// 2026-12-01 -- PART 69 (section 18): 9 mutants, every one red by name (final pass): B1 the all-LPi field 1 | B2 the RMS radius 1 | B3 no offset check 1 | BC1 the centred loom 1 | BC2 Part 41's cell 1 |
//   BC3 no delay 1 | BC4 the scale at r/v 80 1 | BC5 --built with --delay 1 | BC6 the dry run names Part 60's file 2. BC2 WENT 0 RED FIRST (the source row matched the same call in Parts 65 and 67's
//   blocks); it now matches the built path's own line. BC1-BC4 are held by the write's source.
// 2026-11-30 -- PART 67 (section 17): 15 mutants, every one red by name (final pass): T1 LPi3412 counted as opposing 1 | T2 field = RMS 2 | T3 large cells weigh more 2 | T4 synapses ignored 2 |
//   T5 the type filter ignored 3 | T6 the mean absolute angle 2 | T7 the field a mean 1 | T8 nulls not left out 1 | T9 the fly's band at 4 1 | T10 outside sites not counted 1 | TC1 the refit check
//   dropped 1 | TC2 Part 5's geometry 1 | TC3 the opposing set only 1 | TC4 --territory alone 1 | TC5 the dry run names Part 65's file 2. T7 WENT 0 RED FIRST (10, 20, 30: mean and median alike); a
//   skewed case was added.
// 2026-11-30 -- PART 65 (section 16): 15 mutants, every one red by name (final pass): G1 the minimum 20 sites 3 | G2 radius = RMS 2 | G3 the centre unweighted 1 | G4 the RMS about the cell's centre 1 |
//   G5 the mean absolute angle 1 | G6 east without the y flip 1 | G7 the offset median as a mean 1 | G8 unused layers counted 2 | G9 the fly's band at 4 2 | G10 outside sites not counted 1 | GC1 the
//   right-fit check dropped 1 | GC2 one variant only 1 | GC3 the measured offset not passed 1 | GC4 --geometry alone 1 | GC5 an --eyemap inside the repository 1. G3, G7, G10 AND GC1 WENT 0 RED
//   FIRST (symmetric weights; offsets whose mean was their median; no row on the outside count; a source row matching the message, not the condition): a row each was added or tightened.
// 2026-11-30 -- PART 63 (section 15): 15 mutants, 14 red by name: N1 the factors 0.5 and 1.5 2 | N2 the radius knob ignored 2 | N3 the field knob ignored 1 | N4 the weights swapped 1 | N5 layer 1's
//   parameters ignored 1 | N6 the cell ignored 1 | N7 the elasticity unnormalised 1 | N8 the reading's 0.5 at 0.4 1 | N9 the reading's twice dropped 1 | N11 ranked by signed e 1 | NC1 the baseline rule
//   dropped 1 (held by its source) | NC2 layer 1's knobs sent to the cell 1 | NC3 --knobs alone 1 | NC4 the dry run names Part 51's file 2. N10 (null elasticities not filtered) is DECLARED EQUIVALENT:
//   Math.abs(null) is 0, so a null ranks last and never blocks the twice-the-next test; every reading is the same.
// FIRST RUN OF SECTION 15 (the gate's own error): a row asked a sub-field moved to offset 12.5 to keep its pixel count; a disc centred on a half pixel covers a different count (698 against 716). It now asks the
//   centroid to move out 2.5 degrees.
//  15  PART 63       the knobs as registered; with none, Part 41's cell; each knob reaches its place; runLoom's cell and layer 1; the elasticity and the reading; the command's --knobs, its baseline rule held by its source
// 2026-11-30 -- PART 61 (section 14): 15 mutants, every one red by name: R1 the grid to 3 1 | R2 the parts unsmoothed 2 | R3 the population's parts undelayed 1 | R4 R without W_i1 2 | R5 the last largest 1 |
//   R6 absolute error 1 | R7 ties to the larger distance 1 | R8 the held-out r/v in its own fit 1 | R9 the error's sign 1 | R10 closer when equal 1 | R11 the readings swapped 1 | RC1 the population's write
//   undelayed 1 | RC2 Ache's write with the population 1 | RC3 --refit with --delay 1 | RC4 the dry run names Part 59's file 2. R5 WENT 0 RED FIRST (no fixture tied at its peak); a flat-topped row was added.
//   A DECORATIVE CLAUSE (an `|| true` in the leave-one-out row) was found while writing it and replaced by a real one. FOUND WHILE WRITING SECTION 14, BEFORE ANY RUN: Part 61 says Ache's 1.45 and 1.62 lie
//   on the 0.05 grid; 1.62 does not (32.4 steps). The grid stands as registered; the ties still go toward (1.45, 1.62) by distance.
// 2026-11-30 -- PART 59 (section 13): 9 mutants, every one red by name: D1 the delay advances 1 | D2 padded with 0 1 | D3 the frames floored 1 | D4 the delay d3 3 | D5 a negative delay accepted 1 |
//   DC1 the write without the delay 1 (held by its source) | DC2 --delay writes Part 57's file 2 | DC3 --delay alone allowed 1 | DC4 --delay sets no delay 2. D3 WENT 0 RED FIRST (0.019 / 0.001 floors to 19 as
//   well: for the registered 19 ms the two agree); a row with 7.6 ms (8 frames rounded, 7 floored) was added.
// 2026-11-30 -- PART 57 (section 12): 14 mutants, every one red by name on the first pass: F1 the margin's floor 10 ms 2 | F2 the margin a quarter 2 | F3 the read error dropped 1 | F4 within strict 1 |
//   F5 NOT at one far out 1 | F6 far out at the margin 1 | F7 the read error's sign unchecked 1 | F8 closer when equal 1 | F9 closer by signed error 1 | FC1 the write on elevation -9 1 | FC2 the scale
//   at r/v 80 1 | FC3 the fly's file not required 1 | FC4 the dry run names Part 45's file 2 | FC5 --ache alone allowed 2. FC1-FC3 are held by the write's source (the gate does not couple).
// FIRST RUN OF SECTION 12 (the gate's own error): the 'all within' fixture put a 21 ms difference against a 6 ms margin; corrected, and the at-the-margin case built from flyMargin itself.
// 2026-11-30 -- PART 55 (section 11): 12 mutants, every one red by name on the first pass: A1 the bracket not about 11 2 | A2 against Part 43's 38.2 2 | A3 the size band strict 1 | A4 the pitch ignores
//   the reading 1 | A5 the pitch span strict 1 | A6 any number of fits 1 | A7 the size read without theta* 1 | AC1 --ache alone 1 | AC2 --ache on the left 1 | AC3 --ache with --gf 1 | AC4 placed about
//   the population's centre 1 (held by its source) | AC5 the --ache dry run names Part 50's file 2.
// 2026-11-30 -- PART 52 (section 10): 13 mutants, every one red by name: L1 the side filter ignores the side 2 | L2 the left without its centre 1 | L3 any side 1 | L4 the given centre ignored 1 | LC1 an --eyemap
//   inside the repository (left) 1 | LC2 the refit check removed 1 | LC3 --side without --calibrated 1 | LC4 the left dry run names the right file 2 | LC5 the left centre not mirrored 1 | LC6 the
//   left-side guard removed 1 | LC7 --side X 1 | LC8 --side L --write without --eyemap 1 | LC9 --side L with --gf 1 (LC9's row added in this pass: the left --gf refusal had none). Part 50's 17 re-run
//   against the side-taking placement: all red (Q6, Q7, Q8 and QC1 re-anchored). LC2, LC5 and LC6 are held by their source (the gate has no Zhao map).
// 2026-11-30 -- PART 50 (section 9): 17 mutants, every one red by name on the first pass: Q1 east and north swapped 3 | Q2 rho as the azimuth difference 1 | Q3 not rounded 4 | Q4 counted by the rounded place 1 |
//   Q5 outside cells placed 3 | Q6 the lobula records too 1 | Q7 left cells too 2 | Q8 an outside centre accepted 1 | Q9 north with the wrong sign 2 | Q10 the reach strict 1 | Q11 the size band 4 degrees 1 |
//   Q12 the size against 42 1 | Q13 the size read without theta* 1 | Q14 the size band one-sided 1 | QC1 --calibrated with --gf 1 | QC2 --calibrated reads Part 42's file 1 | QC3 --read with --write 1.
// 2026-11-30 -- PART 44 (section 8): 12 mutants, every one red by name on the first pass: H1 the hold's old 2 ms gap 3 | H2 Ache's d2 added to the population 1 | H3 the population without Ache's weight 2 |
//   H4 Ache's LPLC2 term kept as well 1 | H5 the inhibitions left out 2 | H6 no smoothing 3 | H7 the scale doubled 1 | H8 the margin's floor 10 ms 2 | H9 the margin a quarter 2 | H10 NOT at one far out 1 |
//   H11 far out at the margin 1 | H12 the reference on its own grid 1. FOUND WHILE WRITING PART 44'S CODE (before any run): frameTime left a 2 ms gap at tStart (the first hold's last frame, which shows the
//   disc at tStart, was timed tStart - 1 ms); corrected; Part 43's four peaks were all in motion, so its read is unchanged (re-read after the fix: the same numbers).
// CORRECTED 2026-11-30 AT PART 43'S READ: fitPeaks' delay had the wrong sign (-b; a lag after theta* is +b), and the exact-points row was built with the same wrong sign, so it passed; both fixed, and a
//   mutant of the sign (D: delay -b) goes red on that row now. No reading used the delay.
// SABOTAGED 2026-11-30, 18 mutants of brain/lplc2Population.mjs, each alone on a backup copy and restored, every one red by name (final pass): G1 4 degrees a column 4 | G2 the turn the other way 1 | G3 no turn 1 |
//   G4 the lobula centroid 1 | G5 both sides placed 3 | G6 a reach of 70 2 | G7 no first hold 3 | G8 the radius drawn as the diameter 1 | G9 the disc's edge not partly covered 1 | G10 the window a pixel off 1 |
//   G11 the index pairing 1 | G12 uncounted cells summed 1 | G13 the peak timed a frame late 1 | G14 theta* from atan(-a) 1 | G15 the band to 65 2 | G16 R^2 at 0.9 2 | G17 the step 10 ms 4 | G18 layer 1 at its
//   own 10 ms 1. G9 AND G18 WENT 0 RED FIRST (a disc without partial coverage keeps its area and symmetry; every row handed in its own model); a row each was added (the disc against Part 5's drawing, pixel
//   for pixel; runLoom's own model against a 1 ms and a 10 ms one). FIRST RUN (the gate's own error): the timeline row asked the last moving frame to be above 89 degrees, but near contact the disc grows about
//   3 degrees a ms (88.3 at r/v 20 ms); it asks that the next step would pass 90. NOT GATED: the command's --write and --read on a real run (only its refusals and dry run).
// 2026-12-05 PART 110 (section 38): 7 mutants of lplc2Population.mjs, every one red by name (final pass): Q01 the base without V_i1 3 | Q02 DIV multiplies 1 | Q03 the budget in LC4's weight 1 |
//   Q04 b without the budget's own share 1 | Q05 the population undelayed 2 | Q06 the budget at r/v 20 1 | Q07 SUB adds 1. Q06 FIRST THREW THE GATE OUTSIDE ANY ROW (red, not by name); the gain is now
//   computed under a catch and a row pins the budget's r/v.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as P from "./lplc2Population.mjs";
import * as L from "./lplc2Subunits.mjs";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as GF from "./flyGfLoomModel.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const DATA = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json"), "utf8"));

console.log("lplc2Population-selfcheck -- Part 42's population\n");
console.log("1. THE CONSTANTS");
ok("!! as registered: 5 degrees a column, cells within 75 degrees counted, a 240 degree frame, 1 ms a frame, 20 ms and 150 ms holds, 10 to 90 degrees, r/v 10, 20, 40, 80 ms, a 90 pixel window", holds(() => P.POP.degPerCol === 5 && P.POP.reach === 75 && P.POP.frame === 240 && P.POP.step === 0.001
    && P.POP.preS === 0.02 && P.POP.postS === 0.15 && P.POP.theta0 === 10 && P.POP.theta1 === 90 && J(P.POP.rvs) === J([0.01, 0.02, 0.04, 0.08]) && P.POP.window === 90));
ok("!! the reading's lines: R^2 0.95 (A SIZE ENCODER), 0.8 (NOT), theta* between 30 and 60 degrees", holds(() => P.READING.r2 === 0.95 && P.READING.r2Not === 0.8 && J(P.READING.band) === J([30, 60])));

console.log("\n2. THE PLACES");
{
    const fx = { cells: [{ type: "LPLC2", side: "R", bodyId: 1, lop: { x: 11, y: 11 } }, { type: "LPLC2", side: "R", bodyId: 2, lop: { x: 9, y: 11 } }, { type: "LPLC2", side: "R", bodyId: 3, lop: { x: 10, y: 8 } },
        { type: "LPLC2", side: "L", bodyId: 4, lop: { x: 50, y: 50 } }, { type: "LC4", side: "R", bodyId: 5, lop: { x: 50, y: 50 } }, { type: "LPLC2", side: "R", bodyId: 6 }] };
    const pc = P.placeCells(fx);
    // mean (10, 10): (+1, +1) -> (sqrt 2 x 5, 0) = (7.07, 0) -> (7, 0); (-1, +1) -> (0, 7.07) -> (0, 7); (0, -2) -> (-7.07, -7.07) -> (-7, -7)
    ok("!! the turn: a cell at lattice (+1, +1) from the mean goes to (7, 0) degrees, (-1, +1) to (0, 7), (0, -2) to (-7, -7); only right LPLC2 cells with a lobula-plate centroid are placed", pc.length === 3 && J(pc.map((c) => [c.bodyId, c.x, c.y])) === J([[1, 7, 0], [2, 0, 7], [3, -7, -7]]) && near(pc[0].d, 5 * Math.SQRT2, 1e-12), J(pc));
    ok("!! a cell farther than the reach is placed but not counted; no cell at all is refused by name", P.placeCells(fx, { reach: 8 }).map((c) => c.counted).join() === "true,true,false" && /no R LPLC2 cell/.test((() => { try { P.placeCells({ cells: [] }); return ""; } catch (e) { return e.message; } })()));
    const real = P.placeCells(DATA), R = DATA.cells.filter((c) => c.type === "LPLC2" && c.side === "R"), mx = R.reduce((a, c) => a + c.lop.x, 0) / R.length, my = R.reduce((a, c) => a + c.lop.y, 0) / R.length;
    ok("!! THE REAL POPULATION: 91 right cells placed, 77 counted, around the mean lobula-plate position (18.84, 20.97)", real.length === 91 && real.filter((c) => c.counted).length === 77 && near(mx, 18.84, 0.005) && near(my, 20.97, 0.005), J({ n: real.length, counted: real.filter((c) => c.counted).length, mx, my }));
    const turn = (o) => [(o.dx + o.dy) / Math.SQRT2, (o.dy - o.dx) / Math.SQRT2], ang = (v) => (Math.atan2(v[1], v[0]) * 180) / Math.PI, Lm = DATA.layerOffsetsMean.R;
    const a = { 1: ang(turn(Lm[1])), 2: ang(turn(Lm[2])), 3: ang(turn(Lm[3])), 4: ang(turn(Lm[4])) };
    ok("!! AFTER THE TURN THE MEASURED SUB-FIELDS LIE ALONG THE FRAME'S AXES (Part 1's mean offsets, right cells): layer 3 within 10 degrees of +x, 4 of -x, 1 of +y, 2 of -y", Math.abs(a[3]) < 10 && 180 - Math.abs(a[4]) < 10 && Math.abs(a[1] - 90) < 10 && Math.abs(a[2] + 90) < 10, J(a));
}

console.log("\n3. THE LOOM");
{
    const tl = P.loomTimeline(0.02), th = [...Array(tl.n).keys()].map((k) => tl.theta(k));
    ok("!! the timeline: 20 frames held at 10 degrees, the motion 2 atan(rv / |t|) every ms from t = -rv / tan 5 degrees, increasing, the last moving frame at most 90 and the next step past it (near contact the disc grows about 3 degrees a ms), then 150 frames held at 90", tl.pre === 20 && tl.post === 150 && th.slice(0, 20).every((x) => x === 10) && th.slice(-150).every((x) => x === 90)
        && th.slice(20, 20 + tl.move).every((x, i, a) => i === 0 || x > a[i - 1]) && th[20 + tl.move - 1] <= 90 && (2 * Math.atan(0.02 / -(tl.tStart + (tl.move + 1) * 0.001)) * 180) / Math.PI > 90 && near(tl.theta(20), (2 * Math.atan(0.02 / -(tl.tStart + 0.001)) * 180) / Math.PI, 1e-12) && near(tl.tStart, -0.02 / Math.tan((5 * Math.PI) / 180), 1e-15), J({ pre: tl.pre, move: tl.move, post: tl.post }));
    ok("the timeline's length grows with r/v (274, 378, 587, 1004 frames) and a bad r/v is refused", P.POP.rvs.map((rv) => P.loomTimeline(rv).n).join() === "274,378,587,1004" && /a positive number of seconds/.test((() => { try { P.loomTimeline(0); return ""; } catch (e) { return e.message; } })()));
    const f = P.discFrame(40), dark = f.data.reduce((s, v) => s + (0.5 - v) / 0.5, 0), at = (x, y) => f.data[(y + 119.5) * 240 + (x + 119.5)];
    ok("!! the disc: area pi r^2 within a rim of 0.6 px, dark at its centre and grey well outside, the same under x -> -x and x <-> y, on a 240 frame", f.w === 240 && Math.abs(dark - Math.PI * 400) <= 2 * Math.PI * 20 * 0.6 && at(0.5, 0.5) === 0 && at(30.5, 0.5) === 0.5 && at(19.5, 0.5) === 0
        && f.data.every((v, i) => { const x = i % 240, y = Math.floor(i / 240); return v === f.data[y * 240 + (239 - x)] && v === f.data[x * 240 + y]; }), String(Math.round(dark)));
}

{
    // G9 went 0 red on the row above (a disc drawn without partial coverage keeps the area and the symmetry): the disc is Part 5's drawing, pixel for pixel, where the two frames overlap
    const f = P.discFrame(31), g = L.draw((x, y) => x * x + y * y <= 15.5 * 15.5); let worst = 0, partial = 0;
    for (let y = 0; y < 90; y++) for (let x = 0; x < 90; x++) { const a = f.data[(y + 75) * 240 + x + 75], b = g.data[y * 90 + x]; worst = Math.max(worst, Math.abs(a - b)); if (a > 0 && a < 0.5) partial++; }
    ok("!! the disc is drawn as Part 5 draws (lplc2Subunits.draw, 4 x 4 coverage): a 31 degree disc matches it pixel for pixel over the 90 frame it fits in, its edge pixels partly covered", worst < 1e-7 && partial > 50, J({ worst, partial }));
}

console.log("\n4. THE WINDOW");
{
    const W = 240, dh = new Float64Array(W * W), dv = new Float64Array(W * W); for (let i = 0; i < W * W; i++) { dh[i] = i; dv[i] = -i; }
    const w = P.windowOf(dh, dv, 10, -20);
    // the cell's centre (10, -20) is the pixel corner after frame pixel 129 (x 9.5) and before 130 (x 10.5); the window's pixel 44 is at -0.5 from it, so the window starts at frame pixel 130 - 45 = 85 (x) and 100 - 45 = 55 (y)
    ok("!! a cell's window: its pixel (44, 44) is the frame pixel half a degree up-left of the cell's centre, so the window of the cell at (10, -20) starts at frame pixel (85, 55); dh and dv copied", w.dh[0] === 55 * W + 85 && w.dh[44 * 90 + 44] === (55 + 44) * W + 85 + 44 && w.dv[89 * 90 + 89] === -((55 + 89) * W + 85 + 89) && w.dh.length === 8100);
    ok("a window off the frame or off whole pixels is refused by name", [() => P.windowOf(dh, dv, 76, 0), () => P.windowOf(dh, dv, 0.5, 0), () => P.windowOf(dh, dv, 0, -76)].every((f) => /not inside the 240 frame/.test((() => { try { f(); return ""; } catch (e) { return e.message; } })())) && !!P.windowOf(dh, dv, 75, -75));
}

console.log("\n5. THE CELL");
{
    // S7's first 400 frames (the disc to radius 20.5) drawn by lplc2Subunits on its own 90 frame, embedded in the 240 frame at offset 75: the population of ONE cell at (0, 0), run at the single cell's 10 ms, must give respond()'s trace exactly
    const S7 = L.stimulus("S7").frames.slice(0, 400), embed = (f) => { const g = FE.blank(240, 240, 0.5); for (let y = 0; y < 90; y++) for (let x = 0; x < 90; x++) g.data[(y + 75) * 240 + x + 75] = f.data[y * 90 + x]; return g; };
    const tl = { n: S7.length, theta: () => 0, t: () => null }, model = FE.createModel({ w: 240, h: 240, units: [{ x: 120, y: 120 }], keepMaps: true });
    const pop = P.runLoom(0.02, [{ x: 0, y: 0, counted: true }], { model, frameOf: (k) => embed(S7[k]), timeline: tl }), { M, opts } = P.cellOptions(), one = L.respond(S7, M, opts);
    const maxRel = pop.trace.reduce((m, v, i) => Math.max(m, Math.abs(v - one.trace[i]) / Math.max(1, Math.abs(one.trace[i]))), 0);
    ok("!! THE SINGLE CELL UNCHANGED: one cell at the centre of the 240 frame, on S7 embedded in it, gives the single cell's respond() trace (Part 41's form) on all 400 frames, and the disc is seen (the trace is not all 0)", maxRel < 1e-9 && one.trace.some((v) => v > 0) && pop.trace.length === 400, J({ maxRel, peak: Math.max(...one.trace).toPrecision(4) }));
    ok("!! the cell is Part 41's: cos^2 arms, Part 19's inward term at 1, the tangential term at 1 on the CENTRE pairing", opts.tuning === "cos2" && opts.lpi.weight === 1 && opts.tangential.weight === 1 && opts.tangential.pairing === "centre" && opts.lpi.territories === opts.tangential.territories);
    const two = P.runLoom(0.02, [{ x: 0, y: 0, counted: true }, { x: 0, y: 0, counted: true }, { x: 5, y: 5, counted: false }], { model: FE.createModel({ w: 240, h: 240, units: [{ x: 120, y: 120 }], keepMaps: true }), frameOf: (k) => embed(S7[k]), timeline: { n: 400, theta: () => 0, t: () => null } });
    ok("!! the population SUMS its counted cells and leaves the others out: two cells at the centre and one uncounted give twice the one cell's trace", two.trace.every((v, i) => Math.abs(v - 2 * pop.trace[i]) <= 1e-9 * Math.max(1, v)) && two.counted === 2);
}

{
    // G18 went 0 red (every row above hands in its own model): runLoom's own model is layer 1 at 1 ms a frame -- 30 frames of a growing disc, with no model given, against one made here at step 0.001 and one at the default 10 ms
    const tl = { n: 30, theta: (k) => 20 + k, t: () => null }, cell = [{ x: 0, y: 0, counted: true }], fr = (k) => P.discFrame(20 + k);
    const own = P.runLoom(0.02, cell, { frameOf: fr, timeline: tl }), at1 = P.runLoom(0.02, cell, { frameOf: fr, timeline: tl, model: FE.createModel({ w: 240, h: 240, units: [{ x: 120, y: 120 }], params: { step: 0.001 }, keepMaps: true }) });
    const at10 = P.runLoom(0.02, cell, { frameOf: fr, timeline: tl, model: FE.createModel({ w: 240, h: 240, units: [{ x: 120, y: 120 }], keepMaps: true }) });
    ok("!! runLoom's own layer 1 runs at 1 ms a frame: with no model given its trace is a 1 ms model's, not a 10 ms model's", J(own.trace) === J(at1.trace) && J(own.trace) !== J(at10.trace) && own.trace.some((v) => v > 0));
}

console.log("\n6. THE READING");
{
    const tl = P.loomTimeline(0.04), mk = (k) => ({ trace: Array.from({ length: tl.n }, (_, i) => (i === k ? 5 : 1)), theta: Array.from({ length: tl.n }, (_, i) => tl.theta(i)) });
    const inM = P.peakOf(mk(tl.pre + 99), 0.04), inH = P.peakOf(mk(tl.pre + tl.move + 9), 0.04), first = P.peakOf(mk(3), 0.04);
    ok("!! peakOf: a peak at the 100th moving frame is timed tStart + 100 ms and sized by that frame; one 10 frames into the last hold tStart + (move + 10) ms, flagged not in motion; one in the first hold before tStart",
        near(inM.tPeak, tl.tStart + 0.1, 1e-12) && inM.inMotion && near(inM.theta, tl.theta(tl.pre + 99)) && near(inH.tPeak, tl.tStart + (tl.move + 10) * 0.001, 1e-12) && !inH.inMotion && inH.theta === 90 && first.tPeak < tl.tStart && !first.inMotion && inM.height === 5);
    const exact = P.POP.rvs.map((rv) => ({ rv, tPeak: -rv / Math.tan((21 * Math.PI) / 180) + 0.019 })), f = P.fitPeaks(exact);   // + 0.019: 19 ms AFTER the disc reaches 42 degrees (the row was built with - 0.019 until Part 43's read, the same wrong sign as the code)
    ok("!! fitPeaks on exact points of a cell that peaks 19 ms after the disc reaches 42 degrees: theta* 42, the delay 19 ms, R^2 1, a = -1 / tan 21 degrees", near(f.thetaStar, 42, 1e-9) && near(f.delay, 0.019, 1e-12) && near(f.r2, 1, 1e-12) && near(f.a, -1 / Math.tan((21 * Math.PI) / 180), 1e-9), J(f));
    const rp = (o) => P.readPopulation({ a: -1, r2: 0.97, thetaStar: 45, ...o });
    ok("!! readPopulation: A SIZE ENCODER at R^2 0.95 and above, a below 0, theta* 30 to 60; NOT below R^2 0.8 or a at 0 or above; else IN PART", rp({}) === "A SIZE ENCODER" && rp({ r2: 0.95 }) === "A SIZE ENCODER" && rp({ r2: 0.94 }) === "IN PART" && rp({ thetaStar: 61 }) === "IN PART" && rp({ thetaStar: 30 }) === "A SIZE ENCODER"
        && rp({ thetaStar: 29.9 }) === "IN PART" && rp({ r2: 0.79 }) === "NOT A SIZE ENCODER" && rp({ a: 0, thetaStar: null }) === "NOT A SIZE ENCODER" && rp({ a: 0.5, thetaStar: null, r2: 0.99 }) === "NOT A SIZE ENCODER");
}

console.log("\n7. THE COMMAND");
{
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), exists = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationRun.json"));
    const dry = run(), again = exists ? run("--write") : run("--read"), unk = run("--bogus");
    ok("the command is export-free; the dry run names brain/lplc2PopulationRun.json; " + (exists ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused") + "; an unknown option refused",
        () => !/^export\s/m.test(src) && dry.status === 0 && /lplc2PopulationRun\.json/.test(dry.stdout) && again.status === 2 && (exists ? /REFUSED/.test(again.stderr) : /does not exist/.test(again.stderr)) && unk.status === 2, J([dry.status, again.status, unk.status]));
}
console.log("\n8. PART 44: THE POPULATION IN PLACE OF ACHE'S V_LPLC2");
{
    const GF = await import("./flyGfLoomModel.mjs");
    const tl = P.loomTimeline(0.02), ts = [...Array(tl.n).keys()].map((k) => P.frameTime(tl, k));
    ok("!! the frames' times are an even 1 ms grid: the first hold's last frame at tStart (the disc at 10 degrees), the first moving frame 1 ms later, the last hold on from the last moving frame (a 2 ms gap at tStart was corrected in Part 44's code)",
        ts.every((t, k) => k === 0 || Math.abs(t - ts[k - 1] - 0.001) < 1e-12) && ts[tl.pre - 1] === tl.tStart && Math.abs(ts[tl.pre] - tl.tStart - 0.001) < 1e-15 && Math.abs(ts[0] - (tl.tStart - 0.019)) < 1e-12);
    const stim = GF.loomStimulus(0.02, { theta0: 10, theta1: 90 }), zero = new Array(tl.n).fill(0);
    const same = P.gfWithPopulation(0.02, zero, 1, { lplc2Of: (t) => GF.components(stim, t).lplc2 }), maxd = same.v.reduce((m, v, i) => Math.max(m, Math.abs(v - same.ache.v[i])), 0);
    ok("!! WITH ACHE'S OWN V_LPLC2 PUT BACK, the coupling IS Ache's model: the same potential as gfResponse on the same 1 ms grid at every frame, the same peak", maxd < 1e-12 && same.t.length === same.ache.t.length && same.peak.t === same.achePeak.t && Math.abs(same.peak.v - same.achePeak.v) < 1e-12, J({ maxd, peak: same.peak, ache: same.achePeak }));
    const off = P.gfWithPopulation(0.02, zero, 1), noL = GF.gfResponse(stim, { t0: off.t[0], t1: off.t.at(-1) + 1e-9, dt: 0.001, weights: { W_LPLC2: 0 } }), maxo = off.v.reduce((m, v, i) => Math.max(m, Math.abs(v - noL.v[i])), 0);
    ok("!! the population replaces V_LPLC2 ONLY: a population that never responds leaves Ache's model with its LPLC2 weight 0 (LC4 and the two inhibitions as published)", maxo < 1e-12, String(maxo));
    const bump = zero.map((_, k) => (k === tl.pre + 100 ? 2 : 0)), b = P.gfWithPopulation(0.02, bump, 3), K = GF.CONSTANTS, k0 = tl.pre + 100;
    ok("!! s P enters with Ache's LPLC2 weight at the frame's own time, no delay added, and is smoothed over three frames: a population pulse of 2 at one frame, s 3, adds W_LPLC2 x 6 / 3 to that frame and its two neighbours, nothing else",
        [-1, 0, 1].every((d) => Math.abs(b.v[k0 + d] - off.v[k0 + d] - (K.W_LPLC2 * 6) / 3) < 1e-12) && Math.abs(b.v[k0 + 2] - off.v[k0 + 2]) < 1e-12 && Math.abs(b.v[k0 - 2] - off.v[k0 - 2]) < 1e-12);
    ok("a trace of the wrong length is refused by name", /the trace has 5 frames/.test((() => { try { P.gfWithPopulation(0.02, [0, 0, 0, 0, 0], 1); return ""; } catch (e) { return e.message; } })()));
    ok("!! the scale makes the population's r/v 40 ms peak Ache's C2, 1.7 mV", Math.abs(P.gfScale(2e12) * 2e12 - 1.7) < 1e-12 && GF.CONSTANTS.C2 === 1.7);
    ok("!! the margin: the larger of 5 ms and a fifth of Ache's peak time (5 ms at -2.3 ms, 5.92 at -29.6, 36.8 at -183.8)", P.GF_READING.floor === 0.005 && P.GF_READING.share === 0.2 && P.gfMargin(-0.0023) === 0.005 && Math.abs(P.gfMargin(-0.0296) - 0.00592) < 1e-12 && Math.abs(P.gfMargin(-0.1838) - 0.03676) < 1e-12);
    const rg = (d) => P.readGf([[0.01, -0.0023], [0.02, -0.0296], [0.04, -0.0814], [0.08, -0.1838]].map(([rv, tAche], i) => ({ rv, tAche, tPop: tAche + d[i] })));
    ok("!! readGf: AS ACHE'S MODEL with every r/v inside its margin; NOT with two or more outside twice it; else IN PART (one far out, or two just outside)",
        rg([0.004, -0.005, 0.016, -0.036]) === "AS ACHE'S MODEL" && rg([0.0051, 0, 0, 0]) === "IN PART" && rg([0.011, 0, 0, 0]) === "IN PART" && rg([0.011, -0.012, 0, 0]) === "NOT AS ACHE'S MODEL" && rg([0.006, -0.007, 0, 0]) === "IN PART",
        [rg([0.004, -0.005, 0.016, -0.036]), rg([0.011, -0.012, 0, 0]), rg([0.006, -0.007, 0, 0])].join(" / "));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), ex = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGf.json"));
    const dry = run("--gf"), again = ex ? run("--gf", "--write") : run("--gf", "--read");
    ok("the command's --gf: the dry run names brain/lplc2PopulationGf.json; " + (ex ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry.status === 0 && /lplc2PopulationGf\.json/.test(dry.stdout) && again.status === 2 && (ex ? /REFUSED/.test(again.stderr) : /does not exist/.test(again.stderr)), J([dry.status, again.status]));
}
console.log("\n9. PART 50: THE POPULATION AT ITS CALIBRATED ANGLES");
{
    const cell = (bodyId, az, el, o = {}) => ({ bodyId, type: "LPLC2", side: "R", at: "lop", az, el, inside: true, ...o });
    const cal = (centre, cells) => ({ population: { centre: { inside: true, ...centre } }, cells });
    const A = P.placeCellsCalibrated(cal({ az: 0, el: 0 }, [cell(1, 10, 0), cell(2, 0, 10), cell(3, -10, 0), cell(4, 0, -20.4), cell(5, 30, 40, { inside: false }), cell(6, 5, 5, { side: "L" }), cell(7, 5, 5, { type: "LC4", at: "lo" }), cell(8, 5, 5, { at: "lo" })]));
    ok("!! about a centre at (0, 0): azimuth 10 is x 10, elevation 10 is y 10, azimuth -10 is x -10, elevation -20.4 is y -20 (whole degrees, d unrounded); an outside cell named, not placed; left, LC4 and lobula records ignored",
        holds(() => J(A.cells.map((c) => [c.bodyId, c.x, c.y])) === J([[1, 10, 0], [2, 0, 10], [3, -10, 0], [4, 0, -20]]) && near(A.cells[3].d, 20.4, 1e-9) && J(A.outside) === J([5]) && A.cells.every((c) => c.counted)), J(A));
    const c0 = { az: 62, el: 4.6 }, B = P.placeCellsCalibrated(cal(c0, [cell(1, 62, 24.6), cell(2, 62, -15.4), cell(3, 92, 4.6), cell(4, 62, 4.6)]));
    ok("!! about Part 49's centre: 20 degrees due north is (0, 20), due south (0, -20); a cell 30 degrees of azimuth east sits on the x axis's side at its TRUE angle (rho = the great-circle angle, not 30); the centre itself at (0, 0)",
        holds(() => { const [n1, s1, e1, z] = B.cells, rho = Math.acos(Math.cos(4.6 * Math.PI / 180) ** 2 * Math.cos(30 * Math.PI / 180) + Math.sin(4.6 * Math.PI / 180) ** 2) * 180 / Math.PI;
            return n1.x === 0 && n1.y === 20 && s1.x === 0 && s1.y === -20 && near(e1.d, rho, 1e-9) && e1.d < 30 && e1.x === Math.round(e1.d * Math.cos(Math.atan2(e1.y, e1.x))) && e1.x > 29 && Math.abs(e1.y) <= 1 && z.x === 0 && z.y === 0 && near(z.d, 0, 1e-6); }), J(B.cells));
    const R = P.placeCellsCalibrated(cal({ az: 0, el: 0 }, [cell(1, 75, 0), cell(2, 75.01, 0)]));
    ok("!! the reach: 75 degrees from the centre counted, 75.01 not (by the unrounded angle)", R.cells[0].counted === true && R.cells[1].counted === false && R.cells[1].x === 75, J(R.cells));
    ok("!! a missing or outside centre refused by name; no cell inside refused by name", /centre is missing or outside/.test((() => { try { P.placeCellsCalibrated(cal({ az: 0, el: 0, inside: false }, [cell(1, 1, 1)])); return ""; } catch (e) { return e.message; } })())
        && /no right LPLC2 cell inside/.test((() => { try { P.placeCellsCalibrated(cal({ az: 0, el: 0 }, [cell(1, 1, 1, { inside: false })])); return ""; } catch (e) { return e.message; } })()));
    ok("!! the size against Part 43: 33.2 and 43.2 HELD, 33.19 and 43.21 MOVED, no theta* NOT READ", P.readSize50({ a: -1, thetaStar: 33.2 }) === "THE SIZE HELD" && P.readSize50({ a: -1, thetaStar: 43.2 }) === "THE SIZE HELD"
        && P.readSize50({ a: -1, thetaStar: 33.19 }) === "THE SIZE MOVED" && P.readSize50({ a: -1, thetaStar: 43.21 }) === "THE SIZE MOVED" && /^NOT READ/.test(P.readSize50({ a: 0.5, thetaStar: null })) && J(P.SIZE50) === J({ part43: 38.2, tol: 5 }));
    const calFile = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), CAL = JSON.parse(fs.readFileSync(calFile, "utf8")), Pr = P.placeCellsCalibrated(CAL);
    // THE COUNTED NUMBER IS NOT PRINTED HERE: Part 50 registered it as not seen before the run.
    ok("!! ON PART 48'S RUN: 88 of the 91 right LPLC2 cells placed, 3 outside the map (both seen before Part 50); every counted cell's 90 x 90 window inside the 240 frame on whole pixels",
        Pr.cells.length === 88 && Pr.outside.length === 3 && Pr.cells.filter((c) => c.counted).every((c) => Number.isInteger(c.x) && Number.isInteger(c.y) && Math.abs(c.x) <= 75 && Math.abs(c.y) <= 75), "88 placed, 3 outside");
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationCalibratedRun.json"));
    const dry = run("--calibrated"), rd = run("--calibrated", "--read"), gf = run("--calibrated", "--gf"), both = run("--calibrated", "--read", "--write");
    ok("!! the command's --calibrated: the dry run names brain/lplc2PopulationCalibratedRun.json; " + (has ? "--read prints both readings" : "--read before the run is refused") + "; with --gf, or --read with --write, refused",
        dry.status === 0 && /lplc2PopulationCalibratedRun\.json/.test(dry.stdout) && (has ? rd.status === 0 && /READING \(Part 42's\)/.test(rd.stdout) && /READING \(the size against Part 43\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr))
        && gf.status === 2 && /together/.test(gf.stderr) && both.status === 2 && /together/.test(both.stderr), J([dry.status, rd.status, gf.status, both.status]));
}
console.log("\n10. PART 52: THE LEFT POPULATION AT ITS CALIBRATED ANGLES");
{
    const cell = (bodyId, az, el, o = {}) => ({ bodyId, type: "LPLC2", side: "L", at: "lop", az, el, inside: true, ...o });
    const cal = { population: { centre: { az: 62, el: 4.6, inside: true } }, cells: [cell(1, -62, 24.6), cell(2, -72, 4.6), cell(3, -62, 4.6), cell(4, -50, 0, { inside: false }), cell(5, 62, 24.6, { side: "R" })] };
    const A = P.placeCellsCalibrated(cal, { side: "L", centre: { az: -62, el: 4.6, inside: true } });
    ok("!! the left side about its own given centre: 20 degrees north is (0, 20), 10 degrees of azimuth toward the fly's left is on the -x side, the centre (0, 0); the outside left cell named; the right cell ignored",
        holds(() => J(A.cells.map((c) => c.bodyId)) === J([1, 2, 3]) && A.cells[0].x === 0 && A.cells[0].y === 20 && A.cells[1].x < -9 && A.cells[1].x >= -10 && A.cells[1].y === 0 && A.cells[2].x === 0 && A.cells[2].y === 0 && J(A.outside) === J([4])), J(A));
    ok("!! the left side without its centre refused by name (Part 48 records only the right one); a side that is not R or L refused", /needs its centre given/.test((() => { try { P.placeCellsCalibrated(cal, { side: "L" }); return ""; } catch (e) { return e.message; } })())
        && /side is R or L/.test((() => { try { P.placeCellsCalibrated(cal, { side: "X", centre: { az: 0, el: 0, inside: true } }); return ""; } catch (e) { return e.message; } })()));
    ok("!! the right side is still Part 50's (no side given: the run's own centre)", holds(() => J(P.placeCellsCalibrated(cal).cells.map((c) => c.bodyId)) === J([5])));
    const CAL = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8")), PL = P.placeCellsCalibrated(CAL, { side: "L", centre: { az: -62, el: 4.6, inside: true } });
    // A STAND-IN CENTRE, for the counts only (seen before Part 52); the counted number is NOT printed.
    ok("!! ON PART 48'S RUN, the left: 93 of the 94 left LPLC2 cells placed, 1 outside the map (seen before Part 52)", PL.cells.length === 93 && PL.outside.length === 1, "93 placed, 1 outside");
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"));
    const dry = run("--calibrated", "--side", "L"), bad = run("--calibrated", "--side", "X"), lone = run("--side", "L"), w1 = run("--calibrated", "--side", "L", "--write"), w2 = run("--calibrated", "--side", "L", "--write", "--eyemap", path.join("vendor", "male-cns", "eye-lattice-landmarks.json"));
    ok("!! --calibrated --side L: the dry run names brain/lplc2PopulationCalibratedLeftRun.json; --side X refused; --side without --calibrated refused", dry.status === 0 && /lplc2PopulationCalibratedLeftRun\.json/.test(dry.stdout) && bad.status === 2 && /--side X/.test(bad.stderr) && lone.status === 2 && /go with --calibrated/.test(lone.stderr));
    ok("!! --side L --write without --eyemap refused, and with an --eyemap inside this repository refused (before and after the run exists)", w1.status === 2 && /needs --eyemap/.test(w1.stderr) && w2.status === 2 && /inside this repository/.test(w2.stderr), (w1.stderr + " | " + w2.stderr).trim().slice(0, 200));
    const gfL = run("--calibrated", "--side", "L", "--gf");
    ok("!! --calibrated --side L with --gf refused (Part 52 registered no Giant Fiber coupling)", gfL.status === 2 && /together/.test(gfL.stderr) && /Part 52/.test(gfL.stderr));
    const rd = run("--calibrated", "--side", "L", "--read");
    ok(has ? "!! --side L --read prints both readings" : "!! --side L --read before the run is refused", has ? rd.status === 0 && /READING \(Part 42's\)/.test(rd.stdout) && /READING \(the size against Part 43\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the left write REFUSES unless the recomputed left fit is Part 48's recorded one, unless the centre is inside, and unless the centre is on the left (azimuth below 0: a lost mirror)", /rec = cal\.sides\.L\.fit;\n    if \(!A\.fit \|\| A\.fit\.g !== rec\.g \|\| A\.fit\.t\[0\] !== rec\.t\[0\] \|\| A\.fit\.t\[1\] !== rec\.t\[1\]\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: the recomputed left fit \(\$\{A\.fit \?/.test(src)
        && /is not Part 48's recorded/.test(src) && /if \(!centre\.inside\)/.test(src) && /if \(!\(centre\.az < 0\)\)/.test(src) && /C\.cellAngles\(map, A, \[cx, cy\], true\)/.test(src));
}
console.log("\n11. PART 55: THE LOOM AT ACHE'S POSITION");
{
    ok("!! as registered: azimuth 50, elevation 11, 20 degrees either side (-9, 11, 31), theta* against the centred 38.5 within 5", holds(() => P.ACHE55.az === 50 && P.ACHE55.el === 11 && P.ACHE55.pitch === 20
        && J(P.ACHE55.elevations) === J([P.ACHE55.el - P.ACHE55.pitch, P.ACHE55.el, P.ACHE55.el + P.ACHE55.pitch]) && P.ACHE55.centred === 38.5 && P.ACHE55.tol === 5));
    ok("!! the size off-centre: 33.5 and 43.5 HELD, 33.49 and 43.51 MOVED, no theta* NOT READ", P.readSize55({ a: -1, thetaStar: 33.5 }) === "THE SIZE HELD OFF-CENTRE" && P.readSize55({ a: -1, thetaStar: 43.5 }) === "THE SIZE HELD OFF-CENTRE"
        && P.readSize55({ a: -1, thetaStar: 33.49 }) === "THE SIZE MOVED OFF-CENTRE" && P.readSize55({ a: -1, thetaStar: 43.51 }) === "THE SIZE MOVED OFF-CENTRE" && /^NOT READ/.test(P.readSize55({ a: 1, thetaStar: null })));
    const fit = (t, o = {}) => ({ r2: 0.99, a: -2.8, thetaStar: t, ...o });
    ok("!! the pitch: three size encoders spanning exactly 5 degrees ROBUST; 5.01 SENSITIVE; one IN PART (R^2 0.9) SENSITIVE; one outside 30-60 SENSITIVE; not three fits refused", P.readPitch55([fit(36), fit(41), fit(38)]) === "ROBUST TO THE PITCH"
        && P.readPitch55([fit(36), fit(41.01), fit(38)]) === "PITCH-SENSITIVE" && P.readPitch55([fit(36), fit(38, { r2: 0.9 }), fit(38)]) === "PITCH-SENSITIVE" && P.readPitch55([fit(36), fit(38), fit(29)]) === "PITCH-SENSITIVE"
        && /one fit per elevation/.test((() => { try { P.readPitch55([fit(36)]); return ""; } catch (e) { return e.message; } })()));
    const cell = (bodyId, az, el) => ({ bodyId, type: "LPLC2", side: "R", at: "lop", az, el, inside: true });
    const cal = { population: { centre: { az: 62, el: 4.6, inside: true } }, cells: [cell(1, 50, 31), cell(2, 62, 4.6), cell(3, 50, -66)] };
    const A = P.placeCellsCalibrated(cal, { centre: { az: 50, el: 11, inside: true } });
    ok("!! about the LOOM's centre (50, 11): a cell at (50, 31) is (0, 20); the population's centre itself is off-centre (13.5 degrees away); a cell 77 degrees from the loom's centre is not counted", holds(() => A.cells[0].x === 0 && A.cells[0].y === 20
        && near(A.cells[1].d, 13.5, 0.05) && A.cells[1].x > 0 && A.cells[2].counted === false && near(A.cells[2].d, 77, 1e-9)), J(A.cells));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationAcheRun.json"));
    const dry = run("--calibrated", "--ache"), lone = run("--ache"), left = run("--calibrated", "--ache", "--side", "L"), gf = run("--calibrated", "--ache", "--gf"), rd = run("--calibrated", "--ache", "--read");
    ok("!! --calibrated --ache: the dry run names brain/lplc2PopulationAcheRun.json and the three elevations; --ache alone, with --side L, or with --gf refused", dry.status === 0 && /lplc2PopulationAcheRun\.json/.test(dry.stdout) && /-9, 11, 31/.test(dry.stdout)
        && lone.status === 2 && /goes with --calibrated/.test(lone.stderr) && left.status === 2 && /right side's/.test(left.stderr) && gf.status === 2 && /Part 55/.test(gf.stderr), J([dry.status, lone.status, left.status, gf.status]));
    const srcA = fs.readFileSync(cmd, "utf8");
    ok("!! the write places the cells about the LOOM's centre at each registered elevation (held by its source: the gate does not fly)", /for \(const el of A5\.elevations\) \{\n\s+const centre = \{ az: A5\.az, el, inside: true \}, placed = P\.placeCellsCalibrated\(cal, \{ centre \}\)/.test(srcA));
    ok(has ? "!! --ache --read prints the three readings" : "!! --ache --read before the run is refused", has ? rd.status === 0 && /READING \(Part 42's, at Ache's elevation 11\)/.test(rd.stdout) && /READING \(the size against the centred loom/.test(rd.stdout) && /READING \(across elevations/.test(rd.stdout)
        : rd.status === 2 && /does not exist/.test(rd.stderr));
}
console.log("\n12. PART 57: THE POPULATION'S GIANT FIBER AT ACHE'S POSITION, AGAINST THE FLY");
{
    ok("!! the fly's margin as registered: the larger of 5 ms and a fifth of |t_fly|, plus the read error (100 ms with 1 ms read error: 21 ms; 2 ms: 6 ms)", holds(() => P.FLY57.floor === 0.005 && P.FLY57.share === 0.2
        && near(P.flyMargin(-0.1, 0.001), 0.021, 1e-12) && near(P.flyMargin(-0.002, 0.001), 0.006, 1e-12) && near(P.flyMargin(0.03, 0), 0.006, 1e-12)));
    const R = (d) => d.map(([tGF, tFly]) => ({ tGF, tFly, tAche: tFly }));
    ok("!! the fly's reading: all within AS THE FLY (exactly at the margin counts); two beyond twice NOT AS THE FLY; one beyond twice IN PART; a negative read error refused", P.readFly57(R([[-0.010, -0.005], [-0.1, -0.1]]), 0.001) === "AS THE FLY"
        && P.readFly57(R([[P.flyMargin(0, 0.001), 0], [0, 0]]), 0.001) === "AS THE FLY" && P.readFly57(R([[P.flyMargin(0, 0.001) + 1e-9, 0], [0, 0]]), 0.001) === "IN PART" && P.readFly57(R([[-0.1 - 0.043, -0.1], [0.02, 0], [0, 0]]), 0.001) === "NOT AS THE FLY"
        && P.readFly57(R([[-0.1 - 0.043, -0.1], [0.008, 0], [0, 0]]), 0.001) === "IN PART" && /read error/.test((() => { try { P.readFly57([], -1); return ""; } catch (e) { return e.message; } })()));
    ok("!! closer: the coupled GF's mean |error| below Ache's model's is CLOSER; equal is NOT CLOSER", P.readCloser57([{ tGF: -0.01, tAche: -0.02, tFly: 0 }]) === "CLOSER TO THE FLY THAN ACHE'S MODEL"
        && P.readCloser57([{ tGF: -0.01, tAche: 0.01, tFly: 0 }]) === "NOT CLOSER" && P.readCloser57([{ tGF: -0.03, tAche: -0.02, tFly: 0 }]) === "NOT CLOSER");
    const F = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019Fig4b.json"), "utf8"));
    ok("!! THE FLY'S VALUES as taken off Figure 4B (committed before the coupling): r/v 10, 20, 40, 80 ms at -2.039, -17.782, -64.138, -162.976 ms; e_read 1 ms (the y fit's residual under it); each circle over its r/v; the paper credited",
        J(F.points.map((q) => q.rv)) === J([0.01, 0.02, 0.04, 0.08]) && F.points.every((q, i) => near(q.tPeakMs, [-2.039, -17.782, -64.138, -162.976][i], 1e-9) && Math.abs(q.rvRead - q.rv * 1000) < 0.1)
        && F.eRead === 1 && F.frame.y_fit_max_residual_ms < 1 && /10\.1016\/j\.cub\.2019\.01\.079/.test(F.citation) && /CC BY 4\.0/.test(F.citation) && F.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 57", J(F.points.map((q) => q.tPeakMs)));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfAche.json"));
    const dry = run("--gf", "--ache"), lone = run("--ache"), cal = run("--gf", "--ache", "--calibrated"), rd = run("--gf", "--ache", "--read");
    ok("!! --gf --ache: the dry run names brain/lplc2PopulationGfAche.json and the fly's file; --ache alone refused; with --calibrated it is Part 55's, which refuses --gf", dry.status === 0 && /lplc2PopulationGfAche\.json/.test(dry.stdout) && /ache2019Fig4b\.json/.test(dry.stdout)
        && lone.status === 2 && /goes with --calibrated/.test(lone.stderr) && cal.status === 2 && /Part 55/.test(cal.stderr), J([dry.status, lone.status, cal.status]));
    ok(has ? "!! --gf --ache --read prints the three readings" : "!! --gf --ache --read before the run is refused", has ? rd.status === 0 && /READING \(against the fly\)/.test(rd.stdout) && /READING \(against Ache's model/.test(rd.stdout) && /READING \(closer\)/.test(rd.stdout)
        : rd.status === 2 && /does not exist/.test(rd.stderr));
    const blk57 = src.slice(src.indexOf('if (cli.flags.has("--gf") && cli.flags.has("--ache") && !cli.flags.has("--calibrated")) {   // PART 57'), src.indexOf('if (cli.flags.has("--ache") && !cli.flags.has("--calibrated")) { console.error'));   // Part 61's block repeats these lines: read Part 57's own
    ok("!! the write is Part 44's coupling on the ELEVATION-11 traces, one scale from their r/v 40 ms peak, refusing without the fly's file (held by Part 57's own block: the gate does not couple)",
        blk57.length > 0 && /pos = run\.positions\.find\(\(q\) => q\.centre\.el === P\.ACHE55\.el\)/.test(blk57) && /p40 = pos\.peaks\.find\(\(p\) => p\.rv === 0\.04\), scale = P\.gfScale\(p40\.height\)/.test(blk57) && /P\.gfWithPopulation\(p\.rv, p\.trace, scale, \{ delay \}\)/.test(blk57)
        && /if \(!fs\.existsSync\(flyIn\)\)/.test(blk57));
}
console.log("\n13. PART 59: A TRANSMISSION DELAY BETWEEN THE POPULATION AND THE GIANT FIBER");
{
    ok("!! the delay is Ache's MEASURED d1, 19 ms (not a fitted number)", holds(() => P.DELAY59 === GF.CONSTANTS.d1 && P.DELAY59 === 0.019));
    const tl = P.loomTimeline(0.01), trace = Array.from({ length: tl.n }, (_, k) => (k === 30 ? 2 : k < 5 ? 0.5 : 0)), K0 = { ...GF.CONSTANTS, W_LC4: 0, W_i1: 0, W_i2: 0, smoothSeconds: 0 };
    const a = P.gfWithPopulation(0.01, trace, 1, { K: K0 }), b = P.gfWithPopulation(0.01, trace, 1, { K: K0, delay: P.DELAY59 });
    ok("!! with the other terms off and no smoothing, the delayed coupling IS the trace 19 frames later (W_LPLC2 s P(t - 19 ms)); the first 19 frames take the trace's first value", holds(() => {
        const W = GF.CONSTANTS.W_LPLC2; return near(a.v[30], W * 2, 1e-12) && near(b.v[49], W * 2, 1e-12) && near(b.v[30], 0, 1e-12) && b.v.slice(0, 19).every((x) => near(x, W * 0.5, 1e-12)) && near(b.v[19], W * 0.5, 1e-12) && near(b.v[24], 0, 1e-12);
    }), J({ a30: a.v[30], b49: b.v[49], b0: b.v[0], b24: b.v[24] }));
    const r8 = P.gfWithPopulation(0.01, trace, 1, { K: K0, delay: 0.0076 });
    ok("!! a delay is rounded to the nearest frame: 7.6 ms is 8 frames (the impulse at frame 30 lands at 38)", holds(() => near(r8.v[38], GF.CONSTANTS.W_LPLC2 * 2, 1e-12) && near(r8.v[37], 0, 1e-12)), J({ v37: r8.v[37], v38: r8.v[38] }));
    ok("!! no delay is Part 44's coupling exactly (delay 0 the default); a negative delay refused", holds(() => { const c = P.gfWithPopulation(0.01, trace, 1, { K: K0, delay: 0 }); return c.v.every((x, i) => x === a.v[i]); })
        && /the delay is seconds >= 0/.test((() => { try { P.gfWithPopulation(0.01, trace, 1, { delay: -0.001 }); return ""; } catch (e) { return e.message; } })()));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfAcheDelay.json"));
    const dry = run("--gf", "--ache", "--delay"), lone = run("--delay"), rd = run("--gf", "--ache", "--delay", "--read");
    ok("!! --gf --ache --delay: the dry run names brain/lplc2PopulationGfAcheDelay.json and 19 ms; --delay alone refused", dry.status === 0 && /lplc2PopulationGfAcheDelay\.json/.test(dry.stdout) && /delayed 19 ms/.test(dry.stdout) && lone.status === 2 && /--delay goes with --gf --ache/.test(lone.stderr));
    ok(has ? "!! --gf --ache --delay --read prints the three readings and the delay" : "!! --gf --ache --delay --read before the run is refused", has ? rd.status === 0 && /delayed 19\.0 ms/.test(rd.stdout) && /READING \(against the fly\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write passes the delay to the coupling and records it (held by its source)", /P\.gfWithPopulation\(p\.rv, p\.trace, scale, \{ delay \}\)/.test(src) && /delay = D \? P\.DELAY59 : 0/.test(src) && /scale, delay, reading/.test(src));
}
console.log("\n14. PART 61: THE WEIGHTS REFITTED, WITH A HELD-OUT TEST");
{
    ok("!! the grid as registered: each weight 0 to 4 in 0.05 steps (81 values), ties toward Ache's (1.45, 1.62) -- 1.62 is NOT on the grid (32.4 steps; the registration's sentence was wrong, the grid stands)", holds(() => P.REFIT61.steps === 80 && P.REFIT61.step === 0.05
        && J(P.REFIT61.ache) === J([1.45, 1.62]) && near(P.REFIT61.steps * P.REFIT61.step, 4, 1e-12) && Math.abs(1.62 / 0.05 - Math.round(1.62 / 0.05)) > 0.3));
    const rv = 0.02, tl = P.loomTimeline(rv), tr = Array.from({ length: tl.n }, (_, k) => Math.exp(-(((k - 200) / 40) ** 2))), sc = 1.3;
    const parts = P.gfParts(rv, tr, sc, { delay: P.DELAY59 }), ref = P.gfWithPopulation(rv, tr, sc, { delay: P.DELAY59 }), W = GF.CONSTANTS;
    ok("!! THE PARTS ARE THE COUPLING: at Ache's weights, W_LPLC2 L + W_LC4 C + R is Part 59's coupled V_GF frame for frame; its peak is the coupling's peak", holds(() => {
        const v = parts.t.map((_, i) => W.W_LPLC2 * parts.L[i] + W.W_LC4 * parts.C[i] + parts.R[i]), pk = P.peakOfWeights(parts, W.W_LPLC2, W.W_LC4);
        return v.length === ref.v.length && v.every((x, i) => near(x, ref.v[i], 1e-12)) && pk.t === ref.peak.t && near(pk.v, ref.peak.v, 1e-12);
    }));
    const pa = P.gfParts(rv, tr, sc, { source: "ache" });
    ok("!! ...and with Ache's Gaussian as L they are Ache's own model on the same frames (gfResponse)", holds(() => pa.t.every((_, i) => near(W.W_LPLC2 * pa.L[i] + W.W_LC4 * pa.C[i] + pa.R[i], ref.ache.v[i], 1e-9)) && P.peakOfWeights(pa, W.W_LPLC2, W.W_LC4).t === ref.achePeak.t)
        && /the source is population or ache/.test((() => { try { P.gfParts(rv, tr, sc, { source: "x" }); return ""; } catch (e) { return e.message; } })()));
    ok("!! a flat-topped peak goes to its FIRST frame, as GF.peak's rule does", holds(() => { const fp = { t: [-0.03, -0.02, -0.01], L: [1, 1, 0], C: [0, 0, 0], R: [0, 0, 0] }; return P.peakOfWeights(fp, 1, 1).t === -0.03 && GF.peak({ t: fp.t, v: [1, 1, 0] }).t === -0.03; }));
    // a synthetic table: 4 r/v, peak time = (i - a_r) * 1 ms + (j - b_r) * 0.1 ms, so the fly's times pin a unique pair
    const g = { steps: 10, step: 0.5, ache: [1.5, 2.0] }, T = [0, 1, 2, 3].map((r) => Array.from({ length: 11 }, (_, i) => Float64Array.from({ length: 11 }, (_, j) => 0.001 * (i * (r + 1)) + 0.0001 * j * (4 - r))));
    const tF = [0, 1, 2, 3].map((r) => T[r][4][7]);
    ok("!! the fit finds the pair that gives the fly's times (wL 2.0, wC 3.5 on a test grid), with zero error", holds(() => { const f = P.fitWeights(T, tF, [0, 1, 2, 3], g); return f.i === 4 && f.j === 7 && near(f.sse, 0, 1e-24) && f.wL === 2 && f.wC === 3.5; }));
    const flat = [Array.from({ length: 11 }, () => new Float64Array(11))];
    ok("!! ties go to the pair nearest Ache's, then the smaller wL, then the smaller wC (a flat table: every pair ties)", holds(() => { const f = P.fitWeights(flat, [0], [0], g); return f.wL === 1.5 && f.wC === 2.0; })
        && holds(() => { const f = P.fitWeights(flat, [0], [0], { ...g, ache: [1.25, 1.25] }); return f.wL === 1 && f.wC === 1; }));
    const tBad = tF.slice(); tBad[2] = 9;
    ok("!! LEAVE ONE OUT: a held-out r/v's value never enters its own fit (poisoning r/v 3's fly time leaves fold 3's weights at the truth, and its error is the poison); four folds; the all-four fit reported", holds(() => {
        const L = P.looRefit(T, tBad, g), f2 = L.folds[2]; return L.folds.length === 4 && f2.held === 2 && f2.wL === 2 && f2.wC === 3.5 && near(f2.err, T[2][4][7] - 9, 1e-12) && L.all.peaks.length === 4 && !(L.all.wL === 2 && L.all.wC === 3.5);
    }));
    ok("!! the readings: the held-out errors through Part 57's margin, renamed; closer by the mean held-out |error|", P.readRefit61([{ held: 0, tHeld: 0.004 }, { held: 1, tHeld: -0.1 }], [0, -0.1], 0.001) === "PREDICTS THE FLY"
        && P.readRefit61([{ held: 0, tHeld: 0.02 }, { held: 1, tHeld: -0.15 }], [0, -0.1], 0.001) === "DOES NOT PREDICT THE FLY" && P.readRefit61([{ held: 0, tHeld: 0.008 }, { held: 1, tHeld: -0.1 }], [0, -0.1], 0.001) === "IN PART"
        && P.readCloserHeldOut([{ err: 0.01 }, { err: -0.01 }], [{ err: 0.02 }, { err: 0.0 }]) === "NOT CLOSER HELD OUT" && P.readCloserHeldOut([{ err: 0.005 }], [{ err: -0.01 }]) === "CLOSER HELD OUT");
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfAcheRefit.json"));
    const dry = run("--gf", "--ache", "--refit"), lone = run("--refit"), dly = run("--gf", "--ache", "--refit", "--delay"), rd = run("--gf", "--ache", "--refit", "--read");
    ok("!! --gf --ache --refit: the dry run names brain/lplc2PopulationGfAcheRefit.json; --refit alone or with --delay refused", dry.status === 0 && /lplc2PopulationGfAcheRefit\.json/.test(dry.stdout) && lone.status === 2 && dly.status === 2 && /--refit goes with --gf --ache alone/.test(dly.stderr));
    ok(has ? "!! --refit --read prints both readings" : "!! --refit --read before the run is refused", has ? rd.status === 0 && /READING \(the population model, held out, against the fly\)/.test(rd.stdout) && /READING \(against Ache's refitted model, held out\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write: the elevation-11 traces, the population's parts DELAYED by Part 59's d1, Ache's parts with its own Gaussian, the same scale, the r/v checked against the fly's (held by its source)",
        /P\.gfParts\(p\.rv, p\.trace, scale, \{ delay: P\.DELAY59 \}\)/.test(src) && /P\.gfParts\(p\.rv, p\.trace, scale, \{ source: "ache" \}\)/.test(src) && /the population's r\/v and the fly's differ/.test(src) && /population: P\.looRefit\(pop, tFly\), ache: P\.looRefit\(ach, tFly\)/.test(src));
}
console.log("\n15. PART 63: THE KNOBS CHECK");
{
    ok("!! the knobs as registered: offset 10, radius 15, inhibitory field 30, inward and tangential weights 1, tauLP 0.05 s, tauHP 0.25 s, each at x0.75 and x1.25; the fly's 46.3 within 5", holds(() => J(P.KNOBS63.knobs) === J({ offset: 10, radius: 15, field: 30, lpiWeight: 1, tangentialWeight: 1, tauLP: 0.05, tauHP: 0.25 })
        && J(P.KNOBS63.factors) === J([0.75, 1.25]) && P.KNOBS63.fly === 46.3 && P.KNOBS63.near === 5 && J([...P.KNOBS63.cellKnobs, ...P.KNOBS63.layer1Knobs].sort()) === J(Object.keys(P.KNOBS63.knobs).sort())));
    const base = P.cellOptions(), same = P.cellOptionsWith({});
    ok("!! with no knob the cell IS Part 41's (cellOptions): the same masks, territories, weights, tuning and pairing", holds(() => J(same.M) === J(base.M) && J(same.opts) === J(base.opts)));
    const cx = (idx) => idx.reduce((a, i) => a + (i % 90), 0) / idx.length;   // a mask's mean column (the frame is 90 wide)
    const big = P.cellOptionsWith({ radius: 18.75 }), far = P.cellOptionsWith({ offset: 12.5 }), wide = P.cellOptionsWith({ field: 37.5 }), wts = P.cellOptionsWith({ lpiWeight: 0.75, tangentialWeight: 1.25 });
    ok("!! each cell knob reaches its place: a larger radius gives larger sub-fields, a larger offset moves them out (the +x sub-field's centroid 2.5 degrees further), a larger field gives larger territories, the weights pass through", holds(() => big.M["+x"].length > base.M["+x"].length
        && near(cx(far.M["+x"]) - cx(base.M["+x"]), 2.5, 0.25) && wide.opts.lpi.territories["+x"].length > base.opts.lpi.territories["+x"].length && J(wide.M) === J(base.M)
        && wts.opts.lpi.weight === 0.75 && wts.opts.tangential.weight === 1.25 && wts.opts.lpi.territories === wts.opts.tangential.territories));
    const tlx = { n: 14, theta: (k) => 10 + 3 * k, t: (k) => k }, fr = (k) => P.discFrame(10 + 3 * k, 90), one = [{ x: 0, y: 0, counted: true }];
    const r0 = P.runLoom(0.02, one, { W: 90, timeline: tlx, frameOf: fr }), r1 = P.runLoom(0.02, one, { W: 90, timeline: tlx, frameOf: fr, cell: P.cellOptions(), layer1: {} });
    const r2 = P.runLoom(0.02, one, { W: 90, timeline: tlx, frameOf: fr, layer1: { tauLP: 0.0625 } }), r3 = P.runLoom(0.02, one, { W: 90, timeline: tlx, frameOf: fr, cell: P.cellOptionsWith({ radius: 18.75 }) });
    ok("!! runLoom takes a cell and layer 1's parameters: Part 41's cell and none give the default trace exactly; tauLP x1.25 or a larger radius change it", holds(() => J(r0.trace) === J(r1.trace) && J(r2.trace) !== J(r0.trace) && J(r3.trace) !== J(r0.trace) && r0.trace.some((x) => x !== 0)));
    ok("!! the elasticity: equal theta* gives 0; 30 to 50 over x0.75 to x1.25 gives 1; a missing theta* gives null", holds(() => P.knobsElasticity(40, 40) === 0 && near(P.knobsElasticity(30, 50), 1, 1e-12) && P.knobsElasticity(null, 40) === null && P.knobsElasticity(40, null) === null));
    ok("!! the reading: |e| 0.5 and twice the next names the knob; 0.49, or not twice the next, is NO SINGLE KNOB; a null knob is left out; none at all is NO SINGLE KNOB", P.readKnobs63({ a: 0.5, b: -0.25, c: 0.1 }) === "THE SIZE IS SET BY a"
        && P.readKnobs63({ a: 0.49, b: 0.1 }) === "NO SINGLE KNOB SETS IT" && P.readKnobs63({ a: 0.6, b: -0.31 }) === "NO SINGLE KNOB SETS IT" && P.readKnobs63({ a: null, b: -0.7, c: 0.2 }) === "THE SIZE IS SET BY b"
        && P.readKnobs63({ a: null }) === "NO SINGLE KNOB SETS IT" && P.readKnobs63({ a: -0.8 }) === "THE SIZE IS SET BY a");
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationKnobs.json"));
    const dry = run("--calibrated", "--knobs"), lone = run("--knobs"), withGf = run("--calibrated", "--knobs", "--gf"), rd = run("--calibrated", "--knobs", "--read");
    ok("!! --calibrated --knobs: the dry run names brain/lplc2PopulationKnobs.json and the seven knobs; --knobs alone or with --gf refused", dry.status === 0 && /lplc2PopulationKnobs\.json/.test(dry.stdout) && /offset, radius, field, lpiWeight, tangentialWeight, tauLP, tauHP/.test(dry.stdout)
        && lone.status === 2 && withGf.status === 2 && /--knobs goes with --calibrated alone/.test(withGf.stderr));
    ok(has ? "!! --knobs --read prints the reading" : "!! --knobs --read before the run is refused", has ? rd.status === 0 && /READING: (THE SIZE IS SET BY|NO SINGLE KNOB SETS IT)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write: the baseline must reproduce Part 51's peak frames and heights exactly or nothing is written; each knob alone at each factor, cell knobs through cellOptionsWith and layer 1's through its parameters (held by its source)",
        /reproduced = basePeaks\.every\(\(p, i\) => p\.k === r51\.peaks\[i\]\.k && p\.height === r51\.peaks\[i\]\.height\)/.test(src) && /if \(!reproduced\) \{ console\.error\("\[takeLplc2Population\] STOPPED/.test(src)
        && /runSet\(isCell \? P\.cellOptionsWith\(\{ \[k\]: val \}\) : null, isCell \? null : \{ \[k\]: val \}/.test(src) && /const val = K6\.knobs\[k\] \* f, isCell = K6\.cellKnobs\.includes\(k\)/.test(src));
}
console.log("\n16. PART 65: THE CELL'S GEOMETRY FROM THE CONNECTOME, IN CALIBRATED DEGREES");
{
    ok("!! as registered: layers with at least 30 sites; radius = sqrt(2) x RMS (the uniform disc); the window's 44.5; the fly's 46.3 within 5", holds(() => P.GEOM65.minSites === 30 && P.GEOM65.radiusRule === Math.SQRT2 && P.GEOM65.window === 44.5 && P.GEOM65.fly === 46.3 && P.GEOM65.near === 5));
    const D = Math.PI / 180, dirOf = (x, y) => { const az = 2 * x * D, el = 2 * y * D; return { dir: [Math.cos(el) * Math.cos(az), -Math.cos(el) * Math.sin(az), Math.sin(el)], inside: Math.abs(x) < 6 }; };   // stored frame: +y LEFT
    const cl = (L, x, y, ns) => [[L, x, y - 1, ns[0]], [L, x, y, ns[1]], [L, x, y + 1, ns[2]]];
    const counts = [...cl(1, 5, 0, [10, 10, 10]), ...cl(2, -5, 0, [10, 10, 10]), ...cl(3, 0, 5, [10, 10, 10]).map(([L, x, y, n]) => [L, x + (y - 5), 5, n]), ...cl(4, 0, -5, [10, 10, 9]).map(([L, x, y, n]) => [L, x + (y + 5), -5, n])];
    const gm = P.subfieldGeometry(counts, dirOf);
    ok("!! one cell, on a map of 2 degrees a column: layers 1 and 2 sit 10 degrees east and west of the centre, layer 3 10 degrees north; the layer with 29 sites is not used; sites outside the map counted",
        holds(() => near(gm.layers[1].offset, 10, 0.2) && near(gm.layers[2].offset, 10, 0.2) && near(gm.layers[3].offset, 10, 0.3) && gm.layers[4].used === false && gm.layers[4].sites === 29
            && near(gm.layers[1].east, 10, 0.3) && near(gm.layers[1].north, 0, 0.3) && near(gm.layers[2].east, -10, 0.3) && near(gm.layers[3].north, 10, 0.3) && near(gm.layers[3].east, 0, 0.3) && gm.sites === 119 && gm.outsideSites === 0), J(gm.layers));
    ok("!! the RMS radius: three columns 2 degrees apart, 10 sites each, have an RMS of sqrt(8/3) = 1.633 degrees about their centre", holds(() => near(gm.layers[1].rms, Math.sqrt(8 / 3), 0.01) && near(gm.layers[2].rms, Math.sqrt(8 / 3), 0.01)), String(gm.layers[1].rms));
    const cells = [gm, P.subfieldGeometry(counts.map(([L, x, y, n]) => [L, 2 * x, 2 * y, n]), (x, y) => dirOf(x, y))];
    const mg = P.modelGeometry(cells);
    ok("!! the model's two numbers: the median offset of every used layer (10 and 20 degrees here: 15), sqrt(2) x the median RMS, the RMS-rule variant, per-layer medians and the cut flags", holds(() => near(mg.offset, (10 + 20) / 2, 0.5) && near(mg.radius, Math.SQRT2 * mg.rms, 1e-12) && mg.radiusRms === mg.rms && mg.layersUsed === 6
        && mg.perLayer[4] === null && mg.perLayer[1].n === 2 && mg.cutByWindow === (mg.offset + mg.radius > 44.5)), J({ offset: mg.offset, rms: mg.rms, radius: mg.radius }));
    const heavy = P.subfieldGeometry([...cl(1, 5, 0, [20, 20, 20]), ...cl(2, -5, 0, [10, 10, 10])], dirOf);
    ok("!! the centre is COUNT-weighted: with 60 sites east and 30 west it sits about 3.3 degrees east, so layer 1 is about 6.7 degrees from it and layer 2 about 13.3", holds(() => near(heavy.layers[1].offset, 20 / 3, 0.3) && near(heavy.layers[2].offset, 40 / 3, 0.3)), J([heavy.layers[1].offset, heavy.layers[2].offset]));
    ok("!! sites outside the map are counted (the doubled cell's 60 sites at 20 degrees east and west lie off this test map)", holds(() => cells[1].outsideSites === 60 && cells[0].outsideSites === 0), J(cells.map((c) => c.outsideSites)));
    const mg3 = P.modelGeometry([...cells, P.subfieldGeometry(counts.map(([L, x, y, n]) => [L, 6 * x, 6 * y, n]), dirOf)]);
    ok("!! the offset is the MEDIAN, not the mean (offsets 10, 20 and 60 degrees, three layers each: median 20, mean 30)", holds(() => near(mg3.offset, 20, 0.6)), String(mg3.offset));
    ok("!! refusals by name: a cell with no sites; no layer with enough sites", /a cell with no sites/.test((() => { try { P.subfieldGeometry([], dirOf); return ""; } catch (e) { return e.message; } })())
        && /no layer with enough sites/.test((() => { try { P.modelGeometry([{ layers: { 1: { used: false } } }]); return ""; } catch (e) { return e.message; } })()));
    ok("!! the reading: 41.3 and 51.3 GIVE THE FLY'S SIZE, 41.29 and 51.31 DO NOT; no theta* DOES NOT", P.readGeometry65({ a: -1, thetaStar: 41.3 }) === "THE GEOMETRY GIVES THE FLY'S SIZE" && P.readGeometry65({ a: -1, thetaStar: 51.3 }) === "THE GEOMETRY GIVES THE FLY'S SIZE"
        && P.readGeometry65({ a: -1, thetaStar: 41.29 }) === "IT DOES NOT" && P.readGeometry65({ a: -1, thetaStar: 51.31 }) === "IT DOES NOT" && /^IT DOES NOT/.test(P.readGeometry65({ a: 1, thetaStar: null })));
    const SUB = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields.json"), "utf8"));
    ok("!! THE DATA as fetched: male-cns:v1.0; the 91 right LPLC2 cells of the retinotopy file; 90,278 sites, every one placed; layers 1 to 4 only; whole column indices", SUB.dataset === "male-cns:v1.0" && SUB.cells.length === 91
        && J(SUB.cells.map((c) => c.bodyId).sort((a, b) => a - b)) === J(DATA.cells.filter((c) => c.type === "LPLC2" && c.side === "R").map((c) => c.bodyId).sort((a, b) => a - b))
        && SUB.tally.sites === 90278 && SUB.tally.placed === 90278 && SUB.cells.every((c) => c.counts.every(([L, x, y, n]) => [1, 2, 3, 4].includes(L) && Number.isInteger(x) && Number.isInteger(y) && n > 0)), J(SUB.tally));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"));
    const dry = run("--calibrated", "--geometry"), lone = run("--geometry"), noMap = run("--calibrated", "--geometry", "--write"), inRepo = run("--calibrated", "--geometry", "--write", "--eyemap", path.join("vendor", "male-cns", "eye-lattice-landmarks.json")), rd = run("--calibrated", "--geometry", "--read");
    ok("!! --calibrated --geometry: the dry run names its file; --geometry alone refused; --write without --eyemap, or with one inside this repository, refused (before and after the run exists)", dry.status === 0 && /lplc2PopulationGeometryRun\.json/.test(dry.stdout) && lone.status === 2
        && noMap.status === 2 && /needs --eyemap/.test(noMap.stderr) && inRepo.status === 2 && /inside this repository/.test(inRepo.stderr));
    ok(has ? "!! --geometry --read prints both readings" : "!! --geometry --read before the run is refused", has ? rd.status === 0 && /READING \(Part 42's, the sqrt 2 variant\)/.test(rd.stdout) && /READING \(against the fly, the sqrt 2 variant\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write: refuses unless the recomputed right fit is Part 48's; columns through that fit and the map; the two variants (sqrt 2, RMS) through cellOptionsWith; Part 50's placement (held by its source)",
        /if \(!A\.fit \|\| A\.fit\.g !== rec\.g \|\| A\.fit\.t\[0\] !== rec\.t\[0\] \|\| A\.fit\.t\[1\] !== rec\.t\[1\]\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: the recomputed right fit is not Part 48's/.test(src) && /C\.directionAt\(map, C\.mapPoint\(A\.T, C\.conv\(A, \[x, y\]\)\)\)/.test(src) && /\[\["sqrt2", model\.radius\], \["rms", model\.radiusRms\]\]/.test(src)
        && /P\.cellOptionsWith\(\{ offset: model\.offset, radius \}\)/.test(src) && /const placed = P\.placeCellsCalibrated\(cal\), variants = \[\];/.test(src));
}
console.log("\n17. PART 67: THE INHIBITORY TERRITORY FROM THE CONNECTOME");
{
    ok("!! as registered: the radially opposing LPi are LPi12, LPi21, LPi34 and LPi43; field = sqrt(2) x RMS; the window's 44.5; the fly's 46.3 within 5", holds(() => J(P.TERR67.opposing) === J(["LPi12", "LPi21", "LPi34", "LPi43"]) && P.TERR67.fieldRule === Math.SQRT2
        && P.TERR67.window === 44.5 && P.TERR67.fly === 46.3 && P.TERR67.near === 5));
    const D = Math.PI / 180, dirOf = (x, y) => { const az = 2 * x * D, el = 2 * y * D; return { dir: [Math.cos(el) * Math.cos(az), -Math.cos(el) * Math.sin(az), Math.sin(el)], inside: Math.abs(x) < 9 }; };
    const own = [[1, 0, 0, 50]], byId = { 1: { counts: [[4, 5, 0, 10]] }, 2: { counts: [[3, 0, 10, 100]] }, 3: { counts: [[2, 20, 0, 7]] }, 4: { counts: [] } };
    const parts = [{ lpi: 1, type: "LPi43", w: 3 }, { lpi: 2, type: "LPi34", w: 1 }, { lpi: 3, type: "LPi2c", w: 5 }, { lpi: 4, type: "LPi12", w: 9 }, { lpi: 99, type: "LPi21", w: 9 }];
    const fo = P.territoryField(own, parts, byId, dirOf, P.TERR67.opposing), fa = P.territoryField(own, parts, byId, dirOf, null);
    ok("!! one cell: partners 3:1 by synapses at 10 and 20 degrees give RMS sqrt((3 x 100 + 1 x 400) / 4) = 13.23, field 18.71; a partner with ten times the sites but weight 1 counts as weight 1; one with no sites, or not in the data, is left out",
        holds(() => near(fo.rms, Math.sqrt(175), 0.05) && near(fo.field, Math.SQRT2 * fo.rms, 1e-12) && fo.partners === 2 && near(fo.weight, 4, 1e-12) && J(fo.byType) === J({ LPi43: 3, LPi34: 1 })), J(fo));
    ok("!! the type filter: the opposing set leaves LPi2c out, the all-LPi set takes it in (weight 5 at 40 degrees raises the RMS); its sites outside the map are counted", holds(() => fa.partners === 3 && fa.rms > fo.rms
        && near(fa.rms, Math.sqrt((300 + 400 + 5 * 1600) / 9), 0.1) && fa.outsideSites === 7 && fo.outsideSites === 0), J({ rms: fa.rms, out: fa.outsideSites }));
    ok("!! no qualifying partner gives null; a cell without its own sites is refused by name", P.territoryField(own, [{ lpi: 3, type: "LPi2c", w: 5 }], byId, dirOf, P.TERR67.opposing) === null
        && /no sites of its own/.test((() => { try { P.territoryField([], parts, byId, dirOf); return ""; } catch (e) { return e.message; } })()));
    const mt = P.modelTerritory([{ field: 10 }, { field: 30 }, null, { field: 20 }]), mc = P.modelTerritory([{ field: 50 }]), ms = P.modelTerritory([{ field: 10 }, { field: 60 }, { field: 20 }]);
    ok("!! the model's field: the MEDIAN over cells (20 of 10, 20, 30; and 20, not the mean 30, of 10, 20, 60), nulls left out and counted, the 10th and 90th percentiles; a median over 44.5 flagged as cut by the window; no field at all refused", holds(() => mt.field === 20 && mt.cells === 3 && mt.left === 1
        && mt.p10 === 10 && mt.p90 === 30 && mt.cut === false && mc.cut === true && ms.field === 20) && /no cell with a field/.test((() => { try { P.modelTerritory([null]); return ""; } catch (e) { return e.message; } })()));
    ok("!! the reading: 41.3 and 51.3 GIVE THE FLY'S SIZE, 41.29 DOES NOT; no theta* DOES NOT", P.readTerritory67({ a: -1, thetaStar: 41.3 }) === "THE TERRITORY GIVES THE FLY'S SIZE" && P.readTerritory67({ a: -1, thetaStar: 51.3 }) === "THE TERRITORY GIVES THE FLY'S SIZE"
        && P.readTerritory67({ a: -1, thetaStar: 41.29 }) === "IT DOES NOT" && /^IT DOES NOT/.test(P.readTerritory67({ a: 1, thetaStar: null })));
    const LP = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "lplc2-lpi-inputs.json"), "utf8"));
    ok("!! THE DATA as fetched: the 91 right LPLC2; 2,284 LPLC2-LPi pairs; 299 LPi cells, the four opposing types among them; 689,944 sites, every one placed; every partner's LPi in the site list",
        J(LP.lplc2) === J(DATA.cells.filter((c) => c.type === "LPLC2" && c.side === "R").map((c) => c.bodyId).sort((a, b) => a - b)) && LP.partners.length === 2284 && LP.lpi.length === 299
        && P.TERR67.opposing.every((t) => LP.lpi.some((c) => c.type === t)) && LP.tally.sites === 689944 && LP.tally.placed === 689944 && LP.partners.every(([, j]) => LP.lpi.some((c) => c.bodyId === j)), J(LP.tally));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"));
    const dry = run("--calibrated", "--territory"), lone = run("--territory"), noMap = run("--calibrated", "--territory", "--write"), inRepo = run("--calibrated", "--territory", "--write", "--eyemap", path.join("vendor", "male-cns", "eye-lattice-landmarks.json")), rd = run("--calibrated", "--territory", "--read");
    ok("!! --calibrated --territory: the dry run names its file and the opposing types; --territory alone refused; --write without --eyemap, or with one inside this repository, refused", dry.status === 0 && /lplc2PopulationTerritoryRun\.json/.test(dry.stdout) && /LPi12, LPi21, LPi34, LPi43/.test(dry.stdout)
        && lone.status === 2 && noMap.status === 2 && /needs --eyemap/.test(noMap.stderr) && inRepo.status === 2 && /inside this repository/.test(inRepo.stderr));
    ok(has ? "!! --territory --read prints both readings" : "!! --territory --read before the run is refused", has ? rd.status === 0 && /READING \(Part 42's, the radially opposing field\)/.test(rd.stdout) && /READING \(against the fly, the radially opposing field\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write: refuses unless the recomputed right fit is Part 48's; Part 66's committed offset and radius with each measured field; the opposing set and the all-LPi set (held by its source)",
        /if \(!A\.fit \|\| A\.fit\.g !== rec\.g \|\| A\.fit\.t\[0\] !== rec\.t\[0\] \|\| A\.fit\.t\[1\] !== rec\.t\[1\]\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: the recomputed right fit \(territory\)/.test(src)
        && /P\.cellOptionsWith\(\{ offset: geo\.offset, radius: geo\.radius, field: model\.field \}\)/.test(src) && /\[\["opposing", T7\.opposing\], \["all", null\]\]/.test(src) && /geoIn = path\.join\(ENG, "brain", "lplc2PopulationGeometryRun\.json"\)/.test(src));
}
console.log("\n18. PART 69: THE CONNECTOME-BUILT CELL THROUGH THE GIANT FIBER");
{
    const GEO = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), TER = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), "utf8"));
    const bv = P.builtCellValues(GEO, TER);
    ok("!! the built cell's values come from the committed runs: Part 66's offset and sqrt(2) radius, Part 68's radially opposing field (8.3, 15.1, 46.9 to a tenth), not the all-LPi field", holds(() => bv.offset === GEO.model.offset && bv.radius === GEO.model.radius
        && bv.field === TER.variants.find((v) => v.name === "opposing").model.field && bv.field !== TER.variants.find((v) => v.name === "all").model.field && near(bv.offset, 8.3, 0.05) && near(bv.radius, 15.1, 0.05) && near(bv.field, 46.9, 0.05)), J(bv));
    ok("!! a run without the measured numbers is refused by name", /no measured offset and radius/.test((() => { try { P.builtCellValues({}, TER); return ""; } catch (e) { return e.message; } })())
        && /no radially opposing field/.test((() => { try { P.builtCellValues(GEO, { variants: [] }); return ""; } catch (e) { return e.message; } })()));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfAcheBuilt.json"));
    const blk = src.slice(src.indexOf('if (cli.flags.has("--built")) {   // PART 69'), src.indexOf('if (cli.flags.has("--territory")) {   // PART 67'));   // Part 73's block repeats these lines: read Part 69's own
    const dry = run("--gf", "--ache", "--built"), lone = run("--built"), dly = run("--gf", "--ache", "--built", "--delay"), rd = run("--gf", "--ache", "--built", "--read");
    ok("!! --gf --ache --built: the dry run names brain/lplc2PopulationGfAcheBuilt.json, Ache's position and the 19 ms delay; --built alone or with --delay refused", dry.status === 0 && /lplc2PopulationGfAcheBuilt\.json/.test(dry.stdout) && /azimuth 50, elevation 11/.test(dry.stdout) && /19 ms delay/.test(dry.stdout)
        && lone.status === 2 && dly.status === 2 && /--built goes with --gf --ache alone/.test(dly.stderr));
    ok(has ? "!! --built --read prints the three readings" : "!! --built --read before the run is refused", has ? rd.status === 0 && /READING \(against the fly\)/.test(rd.stdout) && /READING \(closer\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write (Part 69's own block): the built cell through cellOptionsWith; the population about the loom at Ache's position; one scale from its own r/v 40 ms peak; Part 59's delay (held by its source)",
        blk.length > 0 && /cell = P\.cellOptionsWith\(values\)/.test(blk) && /loom = \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}, placed = P\.placeCellsCalibrated\(cal, \{ centre: loom \}\)/.test(blk)
        && /scale = P\.gfScale\(population\.find\(\(p\) => p\.rv === 0\.04\)\.height\)/.test(blk) && /P\.gfWithPopulation\(p\.rv, p\.trace, scale, \{ delay: P\.DELAY59 \}\)/.test(blk) && /const r = P\.runLoom\(rv, placed\.cells, \{ cell \}\), pk = P\.peakOf\(r, rv\); population\.push\(/.test(blk));
}
console.log("\n19. PART 70: THE MEASURED LOPSIDEDNESS IN THE CELL");
{
    ok("!! the rule as registered: radius sqrt(2) x RMS; moves iff more than 2 degrees from the isotropic cell; the fly's 46.3 within 5", P.LOPS70.radiusRule === Math.SQRT2 && P.LOPS70.moves === 2 && P.LOPS70.fly === 46.3 && P.LOPS70.near === 5 && Object.isFrozen(P.LOPS70));
    const GEO = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), pl = GEO.model.perLayer, arms = P.armsFromLayers(pl);
    ok("!! on Part 66's committed medians: layer 1 to +x, 2 to -x, 3 to +y, 4 to -y; each arm the layer's offset and sqrt(2) x its RMS (12.3, 8.5, 6.7, 6.3 out; 13.8, 15.9, 14.3, 16.8 across)",
        holds(() => J(["+x", "-x", "+y", "-y"].map((a) => arms[a].layer)) === J([1, 2, 3, 4]) && [1, 2, 3, 4].every((k, i) => { const a = ["+x", "-x", "+y", "-y"][i]; return arms[a].offset === pl[k].offset && arms[a].radius === Math.SQRT2 * pl[k].rms; })
            && J(["+x", "-x", "+y", "-y"].map((a) => arms[a].offset.toFixed(1))) === J(["12.3", "8.5", "6.7", "6.3"]) && J(["+x", "-x", "+y", "-y"].map((a) => arms[a].radius.toFixed(1))) === J(["13.8", "15.9", "14.3", "16.8"])), J(arms));
    const fx = (e, nn) => ({ offset: Math.hypot(e, nn), rms: 2, east: e, north: nn }), msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    const fa = (() => { try { return P.armsFromLayers({ 1: fx(-1, 5), 2: fx(3, -4), 3: fx(-6, 2), 4: fx(4, 4) }); } catch (e) { return { threw: e.message }; } })();   // the call held in a row's reach: a throw is a FAIL row, not a crash
    ok("!! the rule on fixtures: the larger component picks the axis, its sign the side, a tie goes to x; offset the magnitude, not the component", !fa.threw && holds(() => fa["+y"].layer === 1 && fa["-y"].layer === 2 && fa["-x"].layer === 3 && fa["+x"].layer === 4
        && fa["-y"].offset === 5 && fa["+x"].radius === 2 * Math.SQRT2), J(fa));
    ok("!! two layers on one arm, or a layer missing, refused by name", /layers 1 and 2 both point to \+x/.test(msg(() => P.armsFromLayers({ 1: fx(5, 0), 2: fx(4, 1), 3: fx(0, 5), 4: fx(0, -5) })))
        && /layer 4 has no geometry/.test(msg(() => P.armsFromLayers({ 1: fx(5, 0), 2: fx(-5, 0), 3: fx(0, 5) }))));
    const pa = P.pairAveraged(arms);
    ok("!! the pair-averaged variant: both x arms at the mean of layers 1 and 2, both y arms at the mean of 3 and 4; copies, not one shared object", holds(() => pa["+x"].offset === (arms["+x"].offset + arms["-x"].offset) / 2 && pa["-x"].radius === (arms["+x"].radius + arms["-x"].radius) / 2
        && pa["+y"].offset === (arms["+y"].offset + arms["-y"].offset) / 2 && pa["-y"].radius === (arms["+y"].radius + arms["-y"].radius) / 2 && J(pa["+x"]) === J(pa["-x"]) && pa["+x"] !== pa["-x"] && pa["+y"] !== pa["-y"]), J(pa));
    const iso = { offset: 8, radius: 14 }, cIso = P.cellOptionsWith({ ...iso, field: 40 }), cArm = P.cellOptionsWith({ arms: { "+x": iso, "-x": iso, "+y": iso, "-y": iso }, field: 40 });
    const lop = { "+x": { offset: 12, radius: 13 }, "-x": { offset: 8, radius: 16 }, "+y": { offset: 7, radius: 14 }, "-y": { offset: 6, radius: 17 } }, cLop = P.cellOptionsWith({ arms: lop, field: 40 });
    ok("!! cellOptionsWith with four equal arms IS the isotropic cell (masks and territories, pixel for pixel)", J(cArm.M) === J(cIso.M) && J(cArm.opts.lpi.territories) === J(cIso.opts.lpi.territories) && cArm.opts.tangential.territories === cArm.opts.lpi.territories);
    ok("!! with lopsided arms each sub-field is masks' own disc for its arm's values, and each territory excludes its own arm's disc", holds(() => ["+x", "-x", "+y", "-y"].every((a) => J(cLop.M[a]) === J(L.masks(lop[a])[a]))
        && J(cLop.opts.lpi.territories) === J(L.lpiTerritories(cLop.M, { field: 40 })) && ["+x", "-x", "+y", "-y"].every((a) => { const own = new Set(cLop.M[a]); return cLop.opts.lpi.territories[a].every((i) => !own.has(i)); })
        && J(cLop.M["+x"]) !== J(cIso.M["+x"])));
    ok("!! the readings at their edges: 2.0 from the isotropic DOES NOT MOVE it, 2.01 either way MOVES it; 41.3 and 51.3 GIVE THE FLY'S SIZE, 41.29 DOES NOT; no theta* neither",
        P.readLopsided70({ a: -1, thetaStar: 38.9 }, 36.9) === "IT DOES NOT MOVE IT" && P.readLopsided70({ a: -1, thetaStar: 38.91 }, 36.9) === "THE LOPSIDEDNESS MOVES THE SIZE" && P.readLopsided70({ a: -1, thetaStar: 34.89 }, 36.9) === "THE LOPSIDEDNESS MOVES THE SIZE"
        && /^IT DOES NOT MOVE IT/.test(P.readLopsided70({ a: 1, thetaStar: null }, 36.9)) && P.readLopsidedFly70({ a: -1, thetaStar: 41.3 }) === "THE LOPSIDED CELL GIVES THE FLY'S SIZE" && P.readLopsidedFly70({ a: -1, thetaStar: 51.3 }) === "THE LOPSIDED CELL GIVES THE FLY'S SIZE"
        && P.readLopsidedFly70({ a: -1, thetaStar: 41.29 }) === "IT DOES NOT" && /^IT DOES NOT/.test(P.readLopsidedFly70({ a: 1, thetaStar: null })));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationLopsidedRun.json"));
    const dry = run("--calibrated", "--lopsided"), lone = run("--lopsided"), wGf = run("--calibrated", "--lopsided", "--gf"), wTer = run("--calibrated", "--lopsided", "--territory"), wSide = run("--calibrated", "--lopsided", "--side", "L"), rd = run("--calibrated", "--lopsided", "--read");
    ok("!! --calibrated --lopsided: the dry run names brain/lplc2PopulationLopsidedRun.json; --lopsided alone, with --gf, with --territory or with --side refused", dry.status === 0 && /lplc2PopulationLopsidedRun\.json/.test(dry.stdout) && /pass --write to run \(once: Part 70 is registered\)/.test(dry.stdout)
        && [lone, wGf, wTer, wSide].every((r) => r.status === 2 && /--lopsided goes with --calibrated alone/.test(r.stderr)));
    ok(has ? "!! --lopsided --read prints the three readings" : "!! --lopsided --read before the run is refused", has ? rd.status === 0 && /READING \(Part 42's, the per-arm cell\)/.test(rd.stdout) && /READING \(against the isotropic built cell\)/.test(rd.stdout) && /READING \(against the fly\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write: the arms from Part 66's committed per-layer medians, Part 68's field, Part 50's centred placement, the per-arm cell and the pair-averaged one; the read against Part 68's committed opposing run (held by its source)",
        /field = P\.builtCellValues\(geo, JSON\.parse\(fs\.readFileSync\(terIn, "utf8"\)\)\)\.field, arms = P\.armsFromLayers\(geo\.model\.perLayer\)/.test(src) && /placed = P\.placeCellsCalibrated\(cal\), variants = \[\];\n    for \(const \[name, a\] of \[\["per-arm"/.test(src)
        && /\[\["per-arm", arms\], \["pair-averaged", P\.pairAveraged\(arms\)\]\]/.test(src) && /cell = P\.cellOptionsWith\(\{ arms: a, field \}\), peaks = P\.POP\.rvs\.map\(\(rv\) => \{ const r = P\.runLoom\(rv, placed\.cells, \{ cell \}\)/.test(src)
        && /\.variants\.find\(\(v\) => v\.name === "opposing"\)\.peaks\)\.thetaStar/.test(src) && /fp = fitOf\(run\.variants\.find\(\(v\) => v\.name === "per-arm"\)\.peaks\)/.test(src));
}
console.log("\n20. PART 73: THE LOPSIDED CELL THROUGH THE GIANT FIBER");
{
    const GEO = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), TER = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), "utf8"));
    const RUN70 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationLopsidedRun.json"), "utf8")), lc = (() => { try { return P.lopsidedCell(GEO, TER); } catch (e) { return { threw: e.message }; } })();
    ok("!! the cell from the committed runs IS the per-arm cell Part 70's run used: its arms and its field, value for value", !lc.threw && J(lc.arms) === J(RUN70.variants.find((v) => v.name === "per-arm").arms) && lc.field === RUN70.field
        && J(lc.arms) === J(P.armsFromLayers(GEO.model.perLayer)) && lc.field === TER.variants.find((v) => v.name === "opposing").model.field, lc.threw || "");
    const msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    ok("!! a run without per-layer medians, or without the opposing field, is refused by name", /no per-layer medians/.test(msg(() => P.lopsidedCell({ model: { offset: 8, radius: 15 } }, TER))) && /no radially opposing field/.test(msg(() => P.lopsidedCell(GEO, { variants: [] }))));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfAcheLopsided.json"));
    const blk = src.slice(src.indexOf("// PART 73 (registered first)"), src.indexOf('if (cli.flags.has("--lopsided")) {   // PART 70'));
    const dry = run("--gf", "--ache", "--lopsided"), wBuilt = run("--gf", "--ache", "--lopsided", "--built"), wDelay = run("--gf", "--ache", "--lopsided", "--delay"), noAche = run("--gf", "--lopsided"), wCal = run("--gf", "--ache", "--lopsided", "--calibrated"), rd = run("--gf", "--ache", "--lopsided", "--read");
    ok("!! --gf --ache --lopsided: the dry run names brain/lplc2PopulationGfAcheLopsided.json, Ache's position, the 19 ms delay and Part 73; with --built or --delay refused; without --ache, or with --calibrated, refused",
        dry.status === 0 && /lplc2PopulationGfAcheLopsided\.json/.test(dry.stdout) && /azimuth 50, elevation 11/.test(dry.stdout) && /19 ms delay/.test(dry.stdout) && /once: Part 73 is registered/.test(dry.stdout)
        && [wBuilt, wDelay].every((r) => r.status === 2 && /--gf --ache --lopsided goes alone/.test(r.stderr)) && [noAche, wCal].every((r) => r.status === 2 && /--lopsided goes with --calibrated alone, or with --gf --ache alone/.test(r.stderr)));
    ok(has ? "!! --gf --ache --lopsided --read prints the three readings" : "!! --gf --ache --lopsided --read before the run is refused", has ? rd.status === 0 && /READING \(against the fly\)/.test(rd.stdout) && /READING \(against Ache's model, Part 44's\)/.test(rd.stdout) && /READING \(closer\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write (this block's own source): Part 70's per-arm cell from the committed runs; the population about the loom at Ache's position; one scale from its own r/v 40 ms peak; Part 59's delay; the read against Part 71's run",
        blk.length > 0 && /const values = P\.lopsidedCell\(JSON\.parse\(fs\.readFileSync\(geoIn, "utf8"\)\), JSON\.parse\(fs\.readFileSync\(terIn, "utf8"\)\)\), cell = P\.cellOptionsWith\(values\);/.test(blk)
        && /loom = \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}, placed = P\.placeCellsCalibrated\(cal, \{ centre: loom \}\)/.test(blk) && /const r = P\.runLoom\(rv, placed\.cells, \{ cell \}\), pk = P\.peakOf\(r, rv\)/.test(blk)
        && /scale = P\.gfScale\(population\.find\(\(p\) => p\.rv === 0\.04\)\.height\)/.test(blk) && /P\.gfWithPopulation\(p\.rv, p\.trace, scale, \{ delay: P\.DELAY59 \}\)/.test(blk)
        && /p71 = path\.join\(ENG, "brain", "lplc2PopulationGfAcheBuilt\.json"\)/.test(blk) && /old = JSON\.parse\(fs\.readFileSync\(p71, "utf8"\)\)/.test(blk) && /P\.readFly57\(rows, eRead\)/.test(blk) && /P\.readCloser57\(rows\)/.test(blk));
}
console.log("\n21. PART 75: WHERE THE LOPSIDEDNESS ACTS (A REPORTED CHECK)");
{
    ok("!! the positions as written: fractions 0, 0.25, 0.5, 0.75 and 1; the line 2 degrees", J(P.WHERE75.fractions) === J([0, 0.25, 0.5, 0.75, 1]) && P.WHERE75.line === 2 && Object.isFrozen(P.WHERE75) && Object.isFrozen(P.WHERE75.fractions));
    const ang = (a, b) => { const v = (o) => [Math.cos(o.el * Math.PI / 180) * Math.cos(o.az * Math.PI / 180), Math.cos(o.el * Math.PI / 180) * Math.sin(o.az * Math.PI / 180), Math.sin(o.el * Math.PI / 180)], u = v(a), w = v(b); return Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2]))) * 180 / Math.PI; };
    const A = { az: 62, el: 4.6 }, B = { az: 50, el: 11 }, sep = ang(A, B), m = P.slerpDir(A, B, 0.5), q = P.slerpDir(A, B, 0.25), msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    ok("!! slerpDir: the ends are the given directions exactly; half way is equidistant on the great circle; a quarter is a quarter of the angle; a fraction outside 0-1 or one direction twice refused",
        J(P.slerpDir(A, B, 0)) === J({ ...A, inside: true }) && J(P.slerpDir(A, B, 1)) === J({ ...B, inside: true }) && near(ang(A, m), sep / 2, 1e-9) && near(ang(m, B), sep / 2, 1e-9) && near(ang(A, q), sep / 4, 1e-9) && near(ang(q, B), 3 * sep / 4, 1e-9)
        && /in 0-1/.test(msg(() => P.slerpDir(A, B, 1.1))) && /the same/.test(msg(() => P.slerpDir(A, A, 0.5)))
        && P.slerpDir({ az: 33.3, el: 4.6 }, B, 0).az === 33.3 && P.slerpDir(B, { az: 10.1, el: 60.06 }, 1).az === 10.1);   // 33.3 and 10.1 come back 33.300000000000004 and 10.100000000000001 through the sphere: the ends are given, not computed
    const pk = [{ rv: 0.01, k: 110, tPeak: -0.023 }, { rv: 0.02, k: 198, tPeak: -0.0496 }];
    ok("!! sameFrames: the same r/v, frame and time; a frame, a time or a length apart is not", P.sameFrames(pk, pk.map((p) => ({ ...p }))) && !P.sameFrames(pk, [pk[0], { ...pk[1], k: 199 }]) && !P.sameFrames(pk, [pk[0], { ...pk[1], tPeak: -0.0497 }]) && !P.sameFrames(pk, [pk[0]]));
    const W = (ds) => P.readWhere75([0, 0.25, 0.5, 0.75, 1].map((f, i) => ({ f, delta: ds[i] })));
    ok("!! the reading at its edges: 2.0 at every middle fraction is THE CENTRE'S ALONE; 2.01 then never rising (equal is not rising) FADES; a rise VARIES; five rows with a number each, or refused",
        holds(() => W([4.2, 2, 1, 0.5, -0.1]) === "THE MOVE IS THE CENTRE'S ALONE" && W([4.2, 2.01, 1, 1, -0.1]) === "IT FADES WITH DISTANCE" && W([4.2, 2.01, 1, 1.5, -0.1]) === "IT VARIES WITH POSITION, NOT SMOOTHLY"
        && W([0, 3, 2.5, 2.1, 0]) === "IT VARIES WITH POSITION, NOT SMOOTHLY") && /five fractions/.test(msg(() => P.readWhere75([{ f: 0, delta: 1 }]))) && /five fractions/.test(msg(() => W([4, NaN, 1, 1, 0]))));   // the calls held in the row's reach: a throw is a FAIL row
    const CAL = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8")), from = CAL.population.centre, to = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true };
    ok("!! the path on the real calibration: 13.5 degrees from the centre to Ache's position; the placement at fraction 0 IS Part 50's and at fraction 1 IS Part 69's, cell for cell", near(ang(from, to), 13.49, 0.01)
        && J(P.placeCellsCalibrated(CAL, { centre: P.slerpDir(from, to, 0) }).cells) === J(P.placeCellsCalibrated(CAL).cells) && J(P.placeCellsCalibrated(CAL, { centre: P.slerpDir(from, to, 1) }).cells) === J(P.placeCellsCalibrated(CAL, { centre: to }).cells));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationWhereCheck.json"));
    const blk = src.slice(src.indexOf("// PART 75 (a reported check"), src.indexOf('if (cli.flags.has("--per-cell")) {   // PART 76'));
    const dry = run("--calibrated", "--where"), lone = run("--where"), wGf = run("--calibrated", "--where", "--gf"), wPc = run("--calibrated", "--where", "--per-cell"), wLop = run("--calibrated", "--where", "--lopsided"), rd = run("--calibrated", "--where", "--read");
    ok("!! --calibrated --where: the dry run names brain/lplc2PopulationWhereCheck.json and the five fractions; --where alone, with --gf, with --per-cell or with --lopsided refused", dry.status === 0 && /lplc2PopulationWhereCheck\.json/.test(dry.stdout) && /fractions 0, 0\.25, 0\.5, 0\.75, 1/.test(dry.stdout)
        && [lone, wGf, wPc, wLop].every((r) => r.status === 2 && /--where goes with --calibrated alone/.test(r.stderr)));
    ok(has ? "!! --where --read prints the ends and the reading" : "!! --where --read before the run is refused", has ? rd.status === 0 && /THE ENDS against the committed runs/.test(rd.stdout) && /READING: /.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): each fraction's loom on the great circle from the calibration's centre to Ache's; the two cells from the committed runs; the ends against Parts 68, 70, 69 and 73's runs, frame for frame, before any reading",
        blk.length > 0 && /from = cal\.population\.centre, to = \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}/.test(blk) && /for \(const f of P\.WHERE75\.fractions\) \{\n        const loom = P\.slerpDir\(from, to, f\), placed = P\.placeCellsCalibrated\(cal, \{ centre: loom \}\)/.test(blk)
        && /isoCell = P\.cellOptionsWith\(P\.builtCellValues\(geo, ter\)\), armCell = P\.cellOptionsWith\(P\.lopsidedCell\(geo, ter\)\)/.test(blk) && /const r = P\.runLoom\(rv, placed\.cells, \{ cell \}\)/.test(blk) && /iso: runCell\(isoCell, "isotropic"\), arm: runCell\(armCell, "per-arm"\)/.test(blk)
        && /iso0: \[terIn, \(j\) => j\.variants\.find\(\(v\) => v\.name === "opposing"\)\.peaks\]/.test(blk) && /lplc2PopulationLopsidedRun\.json"\), \(j\) => j\.variants\.find\(\(v\) => v\.name === "per-arm"\)\.peaks\]/.test(blk)
        && /iso1: \[path\.join\(ENG, "brain", "lplc2PopulationGfAcheBuilt\.json"\), \(j\) => j\.population\]/.test(blk) && /arm1: \[path\.join\(ENG, "brain", "lplc2PopulationGfAcheLopsided\.json"\), \(j\) => j\.population\]/.test(blk)
        && /if \(!Object\.values\(endsOk\)\.every\(Boolean\)\) \{ console\.log\("\[takeLplc2Population\] READING: NOT LIKE FOR LIKE/.test(blk) && /delta: fa\.thetaStar !== null && fi\.thetaStar !== null \? fa\.thetaStar - fi\.thetaStar : NaN/.test(blk));
}
console.log("\n22. PART 76: EACH CELL ITS OWN MEASURED SUB-FIELDS");
{
    ok("!! the lines as registered: 2 degrees against Parts 72 and 74; the fly's 46.3 within 5", P.PERCELL76.line === 2 && P.PERCELL76.fly === 46.3 && P.PERCELL76.near === 5 && Object.isFrozen(P.PERCELL76));
    const Mk = L.masks({ offset: 8.3, radius: 15.1 });
    ok("!! discAt IS masks' rule: on each axis it gives masks' disc pixel for pixel; a pixel exactly on the edge is in (centre (0.5, 0.5), radius 5: the pixel at (3.5, 4.5) from the frame's centre)", P.discAt(0.5, 0.5, 5).includes(49 * 90 + 48) && !P.discAt(0.5, 0.5, 4.99).includes(49 * 90 + 48) && J(P.discAt(8.3, 0, 15.1)) === J(Mk["+x"]) && J(P.discAt(-8.3, 0, 15.1)) === J(Mk["-x"]) && J(P.discAt(0, 8.3, 15.1)) === J(Mk["+y"]) && J(P.discAt(0, -8.3, 15.1)) === J(Mk["-y"]));
    const meas = { "+x": { x: 11, y: 2, radius: 13 }, "-x": { x: -7, y: -1, radius: 16 }, "+y": { x: -3, y: 7, radius: 14 }, "-y": { x: 1, y: -6, radius: 17 } }, cM = P.cellOptionsWith({ arms: meas, field: 40 });
    const onAxis = { "+x": { x: 8, y: 0, radius: 14 }, "-x": { x: -8, y: 0, radius: 14 }, "+y": { x: 0, y: 8, radius: 14 }, "-y": { x: 0, y: -8, radius: 14 } }, cA = P.cellOptionsWith({ arms: onAxis, field: 40 }), cI = P.cellOptionsWith({ offset: 8, radius: 14, field: 40 });
    ok("!! cellOptionsWith with arms at a measured (x, y): each arm discAt's disc, its territory built on them; on the axes it IS the isotropic cell", ["+x", "-x", "+y", "-y"].every((a) => J(cM.M[a]) === J(P.discAt(meas[a].x, meas[a].y, meas[a].radius)))
        && J(cM.opts.lpi.territories) === J(L.lpiTerritories(cM.M, { field: 40 })) && J(cA.M) === J(cI.M) && J(cA.opts.lpi.territories) === J(cI.opts.lpi.territories));
    const GEO = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), pl = GEO.model.perLayer, msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    const syn = { bodyId: 1, layers: { 1: { used: true, offset: 10, rms: 5, east: 6, north: 8 }, 2: { used: true, offset: 4, rms: 3, east: -4, north: 0 }, 3: { used: true, offset: 5, rms: 2, east: -3, north: 4 }, 4: { used: false, sites: 12, offset: 99, rms: 99, east: 0, north: -99 } } };
    const sr = P.perCellArms(syn, pl, "rule"), sm = P.perCellArms(syn, pl, "measured");
    ok("!! perCellArms on a fixture: each layer to Part 70's arm; the rule on the axis at the layer's offset magnitude, radius sqrt(2) x RMS; measured at (east, north); a layer not used takes the median's, and is named",
        holds(() => sr.arms["+x"].layer === 1 && sr.arms["+x"].offset === 10 && sr.arms["+x"].radius === 5 * Math.SQRT2 && sr.arms["-x"].offset === 4 && sr.arms["+y"].radius === 2 * Math.SQRT2
            && sr.arms["-y"].offset === pl[4].offset && sr.arms["-y"].radius === Math.SQRT2 * pl[4].rms && J(sr.fromMedian) === J([4])
            && sm.arms["+x"].x === 6 && sm.arms["+x"].y === 8 && sm.arms["+y"].x === -3 && sm.arms["-y"].x === pl[4].east && sm.arms["-y"].y === pl[4].north && sm.arms["-y"].radius === Math.SQRT2 * pl[4].rms && J(sm.fromMedian) === J([4])), J(sr));
    ok("!! a cell without geometry, or a variant not named, refused", /without geometry/.test(msg(() => P.perCellArms(null, pl))) && /rule or measured/.test(msg(() => P.perCellArms(syn, pl, "axis"))));
    const fm = GEO.cells.map((c) => [c.bodyId, P.perCellArms(c, pl, "rule").fromMedian]).filter(([, f]) => f.length);
    ok("!! on the committed cells: the median taken by exactly the three registered layers (19549 layer 4, 37925 layer 1, 55627 layer 1)", J(fm) === J([[19549, [4]], [37925, [1]], [55627, [1]]]), J(fm));
    const tl = { n: 4, theta: (k) => [10, 14, 18, 22][k], t: (k) => -0.1 + 0.001 * k }, two = [{ bodyId: 1, x: 0, y: 0, counted: true }, { bodyId: 2, x: 9, y: -6, counted: true }, { bodyId: 3, x: 30, y: 30, counted: false }];
    const cA2 = P.cellOptionsWith({ arms: P.perCellArms(syn, pl, "rule").arms, field: 40 }), cB2 = P.cellOptionsWith({ offset: 8.3, radius: 15.1, field: 46.9 });
    const rShared = P.runLoom(0.04, two, { timeline: tl, cell: cB2 }), rOf = P.runLoom(0.04, two, { timeline: tl, cellOf: () => cB2 });
    const rMix = P.runLoom(0.04, two, { timeline: tl, cellOf: (c) => (c.bodyId === 1 ? cA2 : cB2) }), r1 = P.runLoom(0.04, [two[0]], { timeline: tl, cell: cA2 }), r2 = P.runLoom(0.04, [two[1]], { timeline: tl, cell: cB2 });
    ok("!! runLoom with cellOf: one cell for all IS runLoom with that cell; two cells each their own IS the sum of each alone; a response at all", J(rOf.trace) === J(rShared.trace) && rMix.trace.every((v, k) => v === r1.trace[k] + r2.trace[k]) && rMix.trace.some((v) => v > 0) && J(rMix.trace) !== J(rShared.trace), J(rMix.trace));
    ok("!! runLoom refuses cell and cellOf together, and a counted cell cellOf has no cell for, by name", /`cell` and `cellOf` together/.test(msg(() => P.runLoom(0.04, two, { timeline: tl, cell: cB2, cellOf: () => cB2 }))) && /no cell for counted cell 2/.test(msg(() => P.runLoom(0.04, two, { timeline: tl, cellOf: (c) => (c.bodyId === 1 ? cA2 : null) }))));
    ok("!! the readings at their edges: exactly 2 from the reference DOES NOT, 2.01 either way MOVES (centred and at Ache's); 41.3 and 51.3 GIVE THE FLY'S SIZE, 41.29 DOES NOT; no theta* neither",
        P.readPerCell76({ a: -1, thetaStar: 42.5 }, 40.5) === "IT DOES NOT" && P.readPerCell76({ a: -1, thetaStar: 42.51 }, 40.5) === "PER-CELL VARIATION MOVES THE SIZE" && P.readPerCell76({ a: -1, thetaStar: 38.49 }, 40.5) === "PER-CELL VARIATION MOVES THE SIZE"
        && P.readPerCellAche76({ a: -1, thetaStar: 41.5 }, 39.5) === "IT DOES NOT" && P.readPerCellAche76({ a: -1, thetaStar: 37.49 }, 39.5) === "PER-CELL VARIATION MOVES IT AT ACHE'S POSITION"
        && P.readPerCellFly76({ a: -1, thetaStar: 41.3 }) === "THE PER-CELL POPULATION GIVES THE FLY'S SIZE" && P.readPerCellFly76({ a: -1, thetaStar: 51.3 }) === "THE PER-CELL POPULATION GIVES THE FLY'S SIZE" && P.readPerCellFly76({ a: -1, thetaStar: 41.29 }) === "IT DOES NOT"
        && /^IT DOES NOT/.test(P.readPerCell76({ a: 1, thetaStar: null }, 40.5)) && /^IT DOES NOT/.test(P.readPerCellAche76({ a: 1, thetaStar: null }, 40.5)) && /^IT DOES NOT/.test(P.readPerCellFly76({ a: 1, thetaStar: null })));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationPerCellRun.json"));
    const blk = src.slice(src.indexOf("// PART 76 (registered first)"), src.indexOf('if (cli.flags.has("--lc4")) {   // PART 77'));   // Part 76's own block (Part 77's now follows it)
    const dry = run("--calibrated", "--per-cell"), lone = run("--per-cell"), wW = run("--calibrated", "--per-cell", "--where"), wGf = run("--calibrated", "--per-cell", "--gf"), wLop = run("--calibrated", "--per-cell", "--lopsided"), rd = run("--calibrated", "--per-cell", "--read");
    ok("!! --calibrated --per-cell: the dry run names brain/lplc2PopulationPerCellRun.json and Part 76; --per-cell alone, with --gf or with --lopsided refused by its block, with --where by --where's", dry.status === 0 && /lplc2PopulationPerCellRun\.json/.test(dry.stdout) && /once: Part 76 is registered/.test(dry.stdout)
        && [lone, wGf, wLop].every((r) => r.status === 2 && /--per-cell goes with --calibrated alone/.test(r.stderr)) && wW.status === 2 && /--where goes with --calibrated alone/.test(wW.stderr));   // --where's block comes first and refuses the pair
    ok(has ? "!! --per-cell --read prints the four readings" : "!! --per-cell --read before the run is refused", has ? rd.status === 0 && /READING \(centred, against Part 72\)/.test(rd.stdout) && /READING \(at Ache's position, against Part 74\)/.test(rd.stdout) && /READING \(against the fly\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): each counted cell its own arms by perCellArms on Part 66's medians; Part 68's field; centred and at Ache's position; both variants through runLoom's cellOf; the references Part 72's per-arm and Part 74's population",
        blk.length > 0 && /built\.set\(key, P\.cellOptionsWith\(\{ arms: P\.perCellArms\(g, geo\.model\.perLayer, variant\)\.arms, field \}\)\)/.test(blk) && /field = P\.builtCellValues\(geo, JSON\.parse\(fs\.readFileSync\(terIn, "utf8"\)\)\)\.field/.test(blk)
        && /for \(const \[position, centre\] of \[\["centred", null\], \["ache", \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}\]\]\)/.test(blk) && /for \(const variant of \["rule", "measured"\]\)/.test(blk) && /P\.runLoom\(rv, placed\.cells, \{ cellOf: cellFor\(variant\) \}\)/.test(blk)
        && /t72 = fitOf\(JSON\.parse\(fs\.readFileSync\(ref72, "utf8"\)\)\.variants\.find\(\(v\) => v\.name === "per-arm"\)\.peaks\)\.thetaStar, t74 = fitOf\(JSON\.parse\(fs\.readFileSync\(ref74, "utf8"\)\)\.population\)\.thetaStar/.test(blk)
        && /P\.readPerCell76\(fits\["centred\/rule"\], t72\)/.test(blk) && /P\.readPerCellAche76\(fits\["ache\/rule"\], t74\)/.test(blk)
        && /ref72 = path\.join\(ENG, "brain", "lplc2PopulationLopsidedRun\.json"\), ref74 = path\.join\(ENG, "brain", "lplc2PopulationGfAcheLopsided\.json"\)/.test(blk));
}
console.log("\n23. PART 77: A CONNECTOME-PLACED LC4 POPULATION IN PLACE OF ACHE'S LC4 TERM");
{
    ok("!! the rule as registered: sqrt(2) x RMS; the fastest loom r/v 10 ms; G reported at 10, 20, 30, 42, 60 and 90 degrees", P.LC4_77.radiusRule === Math.SQRT2 && P.LC4_77.fastRv === 0.01 && J(P.LC4_77.profile) === J([10, 20, 30, 42, 60, 90]) && Object.isFrozen(P.LC4_77));
    ok("!! edgeInDisc: a circle inside the disc is all in; a disc off the circle, or inside it without touching, none; at a right angle (3, 4, 5) half; a small disc on the circle about its diameter",
        near(P.edgeInDisc(3, 1, 5), 6 * Math.PI) && near(P.edgeInDisc(3, 0, 5), 6 * Math.PI) && P.edgeInDisc(3, 20, 5) === 0 && P.edgeInDisc(20, 3, 5) === 0 && P.edgeInDisc(3, 0, 2) === 0
        && near(P.edgeInDisc(3, 4, 5), 3 * Math.PI, 1e-12) && near(P.edgeInDisc(10, 10, 1), 2, 0.01) && P.edgeInDisc(0, 3, 5) === 0);
    const one = [{ d: 0, R: 10, counted: true }, { d: 0, R: 10, counted: false }];
    ok("!! lc4Gain counts the counted cells only: one cell on the loom's centre gives 2 pi (theta / 2) / (2 R) while the edge is inside it, 0 past it", near(P.lc4Gain(one, 10), (2 * Math.PI * 5) / 20) && near(P.lc4Gain(one, 20), (2 * Math.PI * 10) / 20) && P.lc4Gain(one, 30) === 0);
    const CAL = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8")), loom = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    const pl = (() => { try { return P.placeLc4(CAL, DATA, { centre: loom }); } catch (e) { return { cells: [], outside: [], threw: e.message }; } })();   // held in a row's reach: a throw is a FAIL row
    const R = pl.cells.map((c) => c.R).sort((a, b) => a - b), c0 = pl.cells[0] || {}, k0 = CAL.cells.find((q) => q.bodyId === c0.bodyId && q.type === "LC4") || {}, lo0 = (DATA.cells.find((q) => q.bodyId === c0.bodyId) || {}).lo || {};   // empty when the placement fails: its row fails, nothing crashes
    const ang = (a, b) => { const v = (o) => [Math.cos(o.el * Math.PI / 180) * Math.cos(o.az * Math.PI / 180), Math.cos(o.el * Math.PI / 180) * Math.sin(o.az * Math.PI / 180), Math.sin(o.el * Math.PI / 180)], u = v(a), w = v(b); return Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2]))) * 180 / Math.PI; };
    ok("!! placeLc4 on the committed data: 52 right LC4 inside the map, 3 outside; each radius sqrt(2) x lobula RMS x local degrees per column (13.3 to 45.8; the median 20.1, the upper middle 20.2 that Part 77's registration wrote as the median); the distance the true angle to the loom; unrounded; no centre refused",
        !pl.threw && holds(() => pl.cells.length === 52 && pl.outside.length === 3 && near(c0.R, Math.SQRT2 * lo0.rms * k0.degPerCol, 1e-12) && near(R[0], 13.3, 0.05) && near(R[51], 45.8, 0.05) && near((R[25] + R[26]) / 2, 20.1, 0.05) && near(R[26], 20.2, 0.05)
            && near(c0.d, ang(k0, loom), 1e-9) && near(Math.hypot(c0.x, c0.y), c0.d, 1e-9) && pl.cells.some((c) => !Number.isInteger(c.x)) && pl.cells.every((c) => c.counted === (c.d <= P.POP.reach))) && /a centre inside the map/.test(msg(() => P.placeLc4(CAL, DATA, {}))), J(R.slice(0, 3)));
    const stim = GF.loomStimulus(0.04, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), P4 = P.lc4Population(stim, pl.cells), tm = (stim.start + stim.stop) / 2;
    ok("!! lc4Population: 0 before the disc and once it is held; dtheta/dt x G(theta) while it moves", P4(stim.start - 0.001) === 0 && P4(stim.stop + 0.001) === 0 && near(P4(tm), stim.thetaDot(tm) * P.lc4Gain(pl.cells, stim.theta(tm)), 1e-9) && P4(tm) > 0);
    const s4 = (() => { try { return P.lc4Scale(pl.cells); } catch (e) { return NaN; } })(), tl40 = P.loomTimeline(0.04); let mp = 0, mv = 0; for (let k = 0; k < tl40.n; k++) { const t = P.frameTime(tl40, k); mp = Math.max(mp, s4 * P4(t)); mv = Math.max(mv, GF.CONSTANTS.C1 * stim.thetaDot(t)); }
    ok("!! lc4Scale: the largest s4 P4 over the r/v 40 ms frames IS the largest of Ache's C1 dtheta/dt there; both fall on the last moving frame, so s4 is C1 / G(theta there), within 0.1 % of Part 77's C1 / G(90) (that frame is just short of 90)",
        holds(() => { let kk = 0; for (let k = 1; k < tl40.n; k++) if (stim.thetaDot(P.frameTime(tl40, k)) > stim.thetaDot(P.frameTime(tl40, kk))) kk = k; const thL = stim.theta(P.frameTime(tl40, kk));
            return near(mp, mv, 1e-12) && mv > 0 && near(s4, GF.CONSTANTS.C1 / P.lc4Gain(pl.cells, thL), 1e-18) && Math.abs(s4 * P.lc4Gain(pl.cells, 90) / GF.CONSTANTS.C1 - 1) < 1e-3 && thL < 90; }), `${mp} ${mv}`);
    const comp = P.lc4Component(stim, pl.cells, s4), d1 = GF.CONSTANTS.d1;
    ok("!! lc4Component: 0 until the stimulus has been on for d1 (19 ms), then s4 P4(t - d1)", comp(stim.start + d1 - 0.0005) === 0 && near(comp(tm + d1), s4 * P4(tm), 1e-15) && comp(stim.start + d1 + 0.002) > 0);
    const LOP = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfAcheLopsided.json"), "utf8")), p10 = LOP.population.find((p) => p.rv === 0.01), st10 = GF.loomStimulus(0.01, { theta0: P.POP.theta0, theta1: P.POP.theta1 });
    const gDef = P.gfWithPopulation(0.01, p10.trace, LOP.scale, { delay: P.DELAY59 }), gAche = P.gfWithPopulation(0.01, p10.trace, LOP.scale, { delay: P.DELAY59, lc4Of: (t) => GF.components(st10, t).lc4 }), gNo = P.gfWithPopulation(0.01, p10.trace, LOP.scale, { delay: P.DELAY59, lc4Of: () => 0 });
    ok("!! gfWithPopulation's lc4Of: Ache's own V_LC4 through it IS the default coupling (Part 73's r/v 10 ms, value for value); none at all lowers it", J(gAche.v) === J(gDef.v) && gNo.v.some((v, i) => v < gDef.v[i]));
    const rw = (tGF) => [{ rv: 0.01, tGF, tFly: -0.002 }];
    ok("!! the fastest loom's reading at its edge: 6 ms from the fly's -2.0 (its margin with e_read 1 ms) COMES WITHIN, 6.1 DOES NOT; no r/v 10 ms row refused", P.readFastest77(rw(0.004), 0.001) === "THE FASTEST LOOM COMES WITHIN ITS MARGIN" && P.readFastest77(rw(-0.008), 0.001) === "THE FASTEST LOOM COMES WITHIN ITS MARGIN"
        && P.readFastest77(rw(0.0041), 0.001) === "IT DOES NOT" && /no r\/v 10 ms row/.test(msg(() => P.readFastest77([{ rv: 0.02, tGF: 0, tFly: 0 }], 0.001))));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfAcheLc4.json"));
    const blk = src.slice(src.indexOf("// PART 77 (registered first)"), src.indexOf('if (cli.flags.has("--lopsided") && cli.flags.has("--gf") && cli.flags.has("--ache") && !cli.flags.has("--calibrated")) {   // PART 73'));
    const dry = run("--gf", "--ache", "--lc4"), lone = run("--lc4"), wCal = run("--gf", "--ache", "--lc4", "--calibrated"), wB = run("--gf", "--ache", "--lc4", "--built"), wL = run("--gf", "--ache", "--lc4", "--lopsided"), rd = run("--gf", "--ache", "--lc4", "--read");
    ok("!! --gf --ache --lc4: the dry run names brain/lplc2PopulationGfAcheLc4.json, Part 73's traces and Part 77; alone, with --calibrated, --built or --lopsided refused", dry.status === 0 && /lplc2PopulationGfAcheLc4\.json/.test(dry.stdout) && /lplc2PopulationGfAcheLopsided\.json/.test(dry.stdout) && /once: Part 77 is registered/.test(dry.stdout)
        && [lone, wCal, wB, wL].every((r) => r.status === 2 && /--lc4 goes with --gf --ache alone/.test(r.stderr)));
    ok(has ? "!! --lc4 --read prints the four readings" : "!! --lc4 --read before the run is refused", has ? rd.status === 0 && /READING \(against the fly\)/.test(rd.stdout) && /READING \(closer\)/.test(rd.stdout) && /READING \(the fastest loom\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): the LC4 cells about Ache's loom; s4 from r/v 40; Part 73's traces with its own scale recomputed; the LC4 term through lc4Of with Part 59's delay; the read against Part 74's rows",
        blk.length > 0 && /placed = P\.placeLc4\(cal, data, \{ centre: loom \}\), s4 = P\.lc4Scale\(placed\.cells\), scale = P\.gfScale\(lp\.population\.find\(\(p\) => p\.rv === 0\.04\)\.height\)/.test(blk) && /loom = \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}/.test(blk)
        && /if \(scale !== lp\.scale\)/.test(blk) && /p73 = path\.join\(ENG, "brain", "lplc2PopulationGfAcheLopsided\.json"\)/.test(blk) && /lc4Of = P\.lc4Component\(stim, placed\.cells, s4\), g = P\.gfWithPopulation\(p\.rv, p\.trace, scale, \{ delay: P\.DELAY59, lc4Of \}\)/.test(blk)
        && /for \(const p of lp\.population\)/.test(blk) && /old = JSON\.parse\(fs\.readFileSync\(p73, "utf8"\)\)/.test(blk) && /P\.readFastest77\(rows, eRead\)/.test(blk) && /P\.readFly57\(rows, eRead\)/.test(blk));
}
console.log("\n24. PART 81: THE DETECTOR LATTICE (A REPORTED CHECK)");
{
    ok("!! the lattice as written: the disc at half a degree a pixel; four offsets (0,0), (1,0), (0,1), (1,1); the reading's half and 0.8", P.FINE81.degPerPx === 0.5 && J(P.FINE81.offsets) === J([[0, 0], [1, 0], [0, 1], [1, 1]]) && P.FINE81.half === 0.5 && P.FINE81.notBelow === 0.8 && Object.isFrozen(P.FINE81));
    const dk = (f) => f.data.reduce((a, v) => a + (0.5 - v) / 0.5, 0), fine = P.discFrameAt(37.3, 480, 0.5);
    ok("!! discFrameAt at one degree a pixel IS discFrame; at half a degree on 480 pixels the dark area is pi (theta / 2 / 0.5)^2 pixels and the centre dark", J(Array.from(P.discFrameAt(10, 240, 1).data)) === J(Array.from(P.discFrame(10, 240).data))
        && J(Array.from(P.discFrameAt(37.3, 240, 1).data)) === J(Array.from(P.discFrame(37.3, 240).data)) && Math.abs(dk(fine) - Math.PI * 37.3 ** 2) < 0.6 * 2 * Math.PI * 37.3 && fine.data[240 * 480 + 240] === 0 && fine.w === 480, String(dk(fine)));
    const fx = { w: 4, h: 4, data: Float32Array.from([...Array(16).keys()]) }, sl = P.subLattice(fx, 1, 0), msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    ok("!! subLattice: offset (i, j) takes the fine pixels (2a + i, 2b + j); an odd frame refused", J(Array.from(sl.data)) === J([1, 3, 9, 11]) && J(Array.from(P.subLattice(fx, 0, 1).data)) === J([4, 6, 12, 14]) && /even side/.test(msg(() => P.subLattice({ w: 3, h: 3, data: new Float32Array(9) }, 0, 0))));
    const up = (f) => { const W = f.w, o = FE.blank(2 * W, 2 * W, 0.5); for (let y = 0; y < 2 * W; y++) for (let x = 0; x < 2 * W; x++) o.data[y * 2 * W + x] = f.data[(y >> 1) * W + (x >> 1)]; return o; };
    const tl = { n: 4, theta: (k) => [12, 16, 20, 24][k], t: (k) => -0.1 + 0.001 * k }, cs = [{ bodyId: 1, x: 0, y: 0, counted: true }, { bodyId: 2, x: 7, y: -5, counted: true }], cB = P.cellOptionsWith({ offset: 8.3, radius: 15.1, field: 46.9 });
    const rC = P.runLoom(0.04, cs, { timeline: tl, cell: cB }), rUp = P.runLoomFine(0.04, cs, { timeline: tl, cell: cB, fineFrameOf: (k) => up(P.discFrame(tl.theta(k), 240)) }), rF = P.runLoomFine(0.04, cs, { timeline: tl, cell: cB });
    ok("!! runLoomFine: a fine frame that is the coarse disc pixel-doubled gives runLoom's trace exactly (four equal lattices, averaged); the true fine disc gives a different, non-zero one", J(rUp.trace) === J(rC.trace) && rC.trace.some((v) => v > 0) && J(rF.trace) !== J(rC.trace) && rF.trace.some((v) => v > 0), J(rF.trace));
    const cA9 = P.cellOptionsWith({ offset: 6, radius: 12, field: 40 }), rMix = P.runLoomFine(0.04, cs, { timeline: tl, cellOf: (c) => (c.bodyId === 1 ? cA9 : cB) }), r1 = P.runLoomFine(0.04, [cs[0]], { timeline: tl, cell: cA9 }), r2 = P.runLoomFine(0.04, [cs[1]], { timeline: tl, cell: cB });
    ok("!! runLoomFine with cellOf: two cells each their own IS the sum of each alone, and differs from one cell for both", rMix.trace.every((v, k) => v === r1.trace[k] + r2.trace[k]) && J(rMix.trace) !== J(rF.trace) && rMix.trace.some((v) => v > 0));
    ok("!! runLoomFine refuses cell and cellOf together, and a counted cell with no cell, by name", /`cell` and `cellOf` together/.test(msg(() => P.runLoomFine(0.04, cs, { timeline: tl, cell: cB, cellOf: () => cB }))) && /no cell for counted cell 2/.test(msg(() => P.runLoomFine(0.04, cs, { timeline: tl, cellOf: (c) => (c.bodyId === 1 ? cB : null) }))));
    ok("!! the reading at its edges: half the coarse spread SETS THE JITTER, a hair over is IN PART; 0.8 of it DOES NOT, a hair under IN PART; a coarse spread of 0 refused",
        P.readFine81(2.29, 4.58) === "THE DETECTOR LATTICE SETS THE JITTER" && P.readFine81(2.2901, 4.58) === "IN PART" && P.readFine81(0.8 * 4.58, 4.58) === "IT DOES NOT" && P.readFine81(0.8 * 4.58 - 0.001, 4.58) === "IN PART" && /coarse one above 0/.test(msg(() => P.readFine81(1, 0))));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationFineCheck.json"));
    const blk = src.slice(src.indexOf("// PART 81 (a reported check"), src.indexOf('if (cli.flags.has("--split-half")) {   // PART 82'));
    const dry = run("--calibrated", "--fine"), lone = run("--fine"), wW = run("--calibrated", "--fine", "--where"), wS = run("--calibrated", "--fine", "--split-half"), wG = run("--calibrated", "--fine", "--gf"), rd = run("--calibrated", "--fine", "--read");
    ok("!! --calibrated --fine: the dry run names brain/lplc2PopulationFineCheck.json and the lattice; alone, with --where, --split-half or --gf refused", dry.status === 0 && /lplc2PopulationFineCheck\.json/.test(dry.stdout) && /0\.5 degrees a pixel, 4 offset one-degree detector lattices/.test(dry.stdout)
        && [lone, wW, wS, wG].every((r) => r.status === 2 && /--fine goes with --calibrated alone/.test(r.stderr)));
    ok(has ? "!! --fine --read prints the spreads and the reading" : "!! --fine --read before the run is refused", has ? rd.status === 0 && /the isotropic spread: fine/.test(rd.stdout) && /READING: /.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): Part 75's positions and cells through runLoomFine; the read against Part 75's committed coarse check",
        blk.length > 0 && /for \(const f of P\.WHERE75\.fractions\) \{\n        const loom = P\.slerpDir\(from, to, f\), placed = P\.placeCellsCalibrated\(cal, \{ centre: loom \}\)/.test(blk) && /const r = P\.runLoomFine\(rv, placed\.cells, \{ cell \}\)/.test(blk)
        && /isoCell = P\.cellOptionsWith\(P\.builtCellValues\(geo, ter\)\), armCell = P\.cellOptionsWith\(P\.lopsidedCell\(geo, ter\)\)/.test(blk) && /coarseIn = path\.join\(ENG, "brain", "lplc2PopulationWhereCheck\.json"\)/.test(blk)
        && /sF = spread\(rows\.map\(\(r\) => r\.fi\)\), sC = spread\(rows\.map\(\(r\) => r\.ci\)\)/.test(blk) && /P\.readFine81\(sF, sC\)/.test(blk));
}
console.log("\n25. PART 82: HOW MUCH OF THE PER-CELL VARIATION IS SAMPLING (A SPLIT-HALF CHECK)");
{
    ok("!! the split as written: seed 82; MOSTLY REAL at 0.7, MOSTLY SAMPLING at 0.3", P.SPLIT82.seed === 82 && P.SPLIT82.real === 0.7 && P.SPLIT82.sampling === 0.3 && Object.isFrozen(P.SPLIT82));
    const r1 = P.mulberry32(82), r2 = P.mulberry32(82), seq1 = [r1(), r1(), r1()], seq2 = [r2(), r2(), r2()], r3 = P.mulberry32(83)();
    ok("!! mulberry32: the same seed gives the same sequence (seed 82 starts 0.7575208481866866), another seed another; in [0, 1)", J(seq1) === J(seq2) && seq1[0] === 0.7575208481866866 && r3 !== seq1[0] && seq1.every((v) => v >= 0 && v < 1));
    const cnt = [[1, 10, 20, 7], [2, 11, 20, 1], [3, 12, 21, 10000], [4, 13, 22, 0]], sp = P.splitCounts(cnt, P.mulberry32(82)), sp2 = P.splitCounts(cnt, P.mulberry32(82));
    const tot = (xs, l) => xs.filter((q) => q[0] === l).reduce((a, q) => a + q[3], 0);
    ok("!! splitCounts: every count's two parts sum to it; zero parts left out; the same seed the same split; a large count near half", J(sp) === J(sp2) && [1, 2, 3].every((l) => tot(sp.a, l) + tot(sp.b, l) === cnt[l - 1][3]) && tot(sp.a, 4) + tot(sp.b, 4) === 0
        && [...sp.a, ...sp.b].every((q) => q[3] > 0) && Math.abs(tot(sp.a, 3) - 5000) < 200, J([tot(sp.a, 1), tot(sp.a, 2), tot(sp.a, 3)]));
    const msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    ok("!! pearson: a line is 1, its reverse -1; under three refused; Spearman-Brown: 0.5 steps to 2/3, 1 to 1, 0 to 0", near(P.pearson([1, 2, 3, 4], [2, 4, 6, 8]), 1, 1e-12) && near(P.pearson([1, 2, 3, 4], [8, 6, 4, 2]), -1, 1e-12) && /at least 3/.test(msg(() => P.pearson([1, 2], [1, 2])))
        && near(P.spearmanBrown(0.5), 2 / 3, 1e-15) && P.spearmanBrown(1) === 1 && P.spearmanBrown(0) === 0);
    const lay = (o, r) => ({ 1: { used: true, offset: o, rms: r }, 2: { used: true, offset: o, rms: r }, 3: { used: true, offset: o, rms: r }, 4: { used: true, offset: o, rms: r } });
    const hs = [{ a: { layers: lay(1, 5) }, b: { layers: lay(2, 6) } }, { a: { layers: lay(2, 7) }, b: { layers: lay(3, 9) } }, { a: { layers: lay(3, 4) }, b: { layers: lay(4, 4.5) } }, { a: { layers: { ...lay(9, 9), 1: { used: false } } }, b: { layers: lay(9, 9) } }], rel = P.reliability(hs);
    ok("!! reliability: per layer and measure over the cells used in both halves (a layer unused in one half leaves that cell out of that layer); r and Spearman-Brown's R", rel["1/offset"].n === 3 && rel["2/offset"].n === 4 && near(rel["1/offset"].r, 1, 1e-12) && near(rel["1/offset"].R, 1, 1e-12)
        && near(rel["1/rms"].R, P.spearmanBrown(P.pearson([5, 7, 4], [6, 9, 4.5])), 1e-15) && Object.keys(rel).length === 8, J(rel["1/rms"]));
    const R8 = (v, k = -1, w = v) => Object.fromEntries([1, 2, 3, 4].flatMap((L) => ["offset", "rms"].map((m) => `${L}/${m}`)).map((key, i) => [key, { R: i === k ? w : v }]));
    ok("!! reading 1 at its edges: all eight at 0.7 MOSTLY REAL, one at 0.69 MIXED; all at 0.3 MOSTLY SAMPLING, one at 0.31 MIXED; eight required",
        P.readSplit82(R8(0.7)) === "THE PER-CELL VARIATION IS MOSTLY REAL" && P.readSplit82(R8(0.7, 3, 0.69)) === "MIXED" && P.readSplit82(R8(0.3)) === "MOSTLY SAMPLING" && P.readSplit82(R8(0.3, 5, 0.31)) === "MIXED" && /eight/.test(msg(() => P.readSplit82({ "1/offset": { R: 1 } }))));
    ok("!! reading 2 at its edges: both halves more than the jitter over the whole LIFT THE SIZE; one at exactly the jitter DOES NOT; no theta* DOES NOT",
        P.readNoise82({ a: -1, thetaStar: 60.5 }, { a: -1, thetaStar: 61 }, 55.5, 4.5) === "SAMPLING NOISE LIFTS THE SIZE" && P.readNoise82({ a: -1, thetaStar: 60 }, { a: -1, thetaStar: 61 }, 55.5, 4.5) === "IT DOES NOT"
        && /^IT DOES NOT/.test(P.readNoise82({ a: 1, thetaStar: null }, { a: -1, thetaStar: 61 }, 55.5, 4.5)));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationSplitHalf.json"));
    const blk = src.slice(src.indexOf("// PART 82 (a reported check"), src.indexOf('if (cli.flags.has("--where")) {   // PART 75'));
    const dry = run("--calibrated", "--split-half"), lone = run("--split-half"), wF = run("--calibrated", "--split-half", "--fine"), wP = run("--calibrated", "--split-half", "--per-cell"), noMap = run("--calibrated", "--split-half", "--write"), inRepo = run("--calibrated", "--split-half", "--write", "--eyemap", path.join("vendor", "male-cns", "eye-lattice-landmarks.json")), rd = run("--calibrated", "--split-half", "--read");
    ok("!! --calibrated --split-half: the dry run names brain/lplc2PopulationSplitHalf.json and seed 82; alone or with --per-cell refused by its block, with --fine by --fine's; --write without --eyemap, or with one inside this repository, refused",
        dry.status === 0 && /lplc2PopulationSplitHalf\.json/.test(dry.stdout) && /seed 82/.test(dry.stdout) && [lone, wP].every((r) => r.status === 2 && /--split-half goes with --calibrated alone/.test(r.stderr)) && wF.status === 2 && /--fine goes with --calibrated alone/.test(wF.stderr)
        && noMap.status === 2 && /needs --eyemap/.test(noMap.stderr) && inRepo.status === 2 && /inside this repository; Zhao's values are kept outside it \(Part 46\) \(split-half\)/.test(inRepo.stderr));
    ok(has ? "!! --split-half --read prints both readings" : "!! --split-half --read before the run is refused", has ? rd.status === 0 && /READING 1: /.test(rd.stdout) && /READING 2: /.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): the refit check; one seeded generator through every cell in the file's order; each half measured by Part 65's rule; the centred per-cell population on each half; the whole from Part 76 and the jitter from Part 75",
        blk.length > 0 && /if \(!A\.fit \|\| A\.fit\.g !== rec\.g \|\| A\.fit\.t\[0\] !== rec\.t\[0\] \|\| A\.fit\.t\[1\] !== rec\.t\[1\]\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: the recomputed right fit \(split-half\)/.test(blk)
        && /rnd = P\.mulberry32\(P\.SPLIT82\.seed\)/.test(blk) && /halves = sub\.cells\.map\(\(c\) => \{ const sp = P\.splitCounts\(c\.counts, rnd\); return \{ bodyId: c\.bodyId, a: P\.subfieldGeometry\(sp\.a, dirOf\), b: P\.subfieldGeometry\(sp\.b, dirOf\) \}; \}\)/.test(blk)
        && /placed = P\.placeCellsCalibrated\(cal\), byId/.test(blk) && /P\.perCellArms\(h\[side\], geo\.model\.perLayer, "rule"\)/.test(blk) && /P\.runLoom\(rv, placed\.cells, \{ cellOf: \(c\) => built\.get\(c\.bodyId\) \}\)/.test(blk)
        && /\.runs\.find\(\(q\) => q\.position === "centred" && q\.variant === "rule"\)\.peaks\)\.thetaStar/.test(blk) && /where = JSON\.parse\(fs\.readFileSync\(ref75, "utf8"\)\)\.positions\.map\(\(q\) => fitOf\(q\.iso\)\.thetaStar\), jitter = Math\.max\(\.\.\.where\) - Math\.min\(\.\.\.where\)/.test(blk)
        && /ref76 = path\.join\(ENG, "brain", "lplc2PopulationPerCellRun\.json"\), ref75 = path\.join\(ENG, "brain", "lplc2PopulationWhereCheck\.json"\)/.test(blk) && /P\.readNoise82\(fA, fB, full, jitter\)/.test(blk));
}
console.log("\n26. PART 85: THE PER-CELL POPULATION THROUGH THE GIANT FIBER");
{
    ok("!! the readings' numbers as registered: the fly's 46.3 within 5", P.GFPC85.fly === 46.3 && P.GFPC85.near === 5 && Object.isFrozen(P.GFPC85));
    const fit = (t) => ({ a: -1, thetaStar: t }), msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    ok("!! the fly's-size reading at its edges: 41.3 and 51.3 BEHAVE AT THE FLY'S SIZE, 41.29 and 51.31 DO NOT; no theta* does not", P.readFlySize85(fit(41.3)) === "THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE" && P.readFlySize85(fit(51.3)) === "THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE"
        && P.readFlySize85(fit(41.29)) === "IT DOES NOT" && P.readFlySize85(fit(51.31)) === "IT DOES NOT" && /^IT DOES NOT/.test(P.readFlySize85({ a: 1, thetaStar: null })));
    ok("!! across positions: all five within 5 HOLDS; one outside, or one without theta*, DOES NOT; five required", P.readAcross85([44, 45, 46, 47, 51.3].map(fit)) === "IT HOLDS ACROSS POSITIONS" && P.readAcross85([44, 45, 46, 47, 51.4].map(fit)) === "IT DOES NOT"
        && P.readAcross85([44, 45, 46, 47, null].map((t) => (t === null ? { a: 1, thetaStar: null } : fit(t)))) === "IT DOES NOT" && /five positions/.test(msg(() => P.readAcross85([fit(46)]))));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfPerCell.json"));
    const blk = src.slice(src.indexOf("// PART 85 (registered first)"), src.indexOf('if (cli.flags.has("--fine")) {   // PART 81'));
    const dry = run("--gf", "--per-cell"), wA = run("--gf", "--per-cell", "--ache"), wL = run("--gf", "--per-cell", "--lc4"), wC = run("--gf", "--per-cell", "--calibrated"), lone = run("--per-cell"), rd = run("--gf", "--per-cell", "--read");
    ok("!! --gf --per-cell: the dry run names brain/lplc2PopulationGfPerCell.json, the five positions, the 19 ms delay and Part 85; with --ache or --lc4 refused by its block; with --calibrated, or --per-cell alone, by Part 76's",
        dry.status === 0 && /lplc2PopulationGfPerCell\.json/.test(dry.stdout) && /Part 75's 5 positions/.test(dry.stdout) && /19 ms delay/.test(dry.stdout) && /once: Part 85 is registered/.test(dry.stdout)
        && [wA, wL].every((r) => r.status === 2 && /--gf --per-cell goes alone/.test(r.stderr)) && [wC, lone].every((r) => r.status === 2 && /--per-cell goes with --calibrated alone/.test(r.stderr)));
    ok(has ? "!! --gf --per-cell --read prints the five readings" : "!! --gf --per-cell --read before the run is refused", has ? rd.status === 0 && /READING \(against the fly, at Ache's position\)/.test(rd.stdout) && /READING \(the fly's size, at Ache's position\)/.test(rd.stdout) && /READING \(across positions\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): each counted cell its own arms (Part 70's rule) and Part 68's field; Part 75's positions; one scale per position from its own r/v 40 ms peak; Part 59's delay; the ends against Part 76's runs; the fly's rows at fraction 1",
        blk.length > 0 && /P\.cellOptionsWith\(\{ arms: P\.perCellArms\(g, geo\.model\.perLayer, "rule"\)\.arms, field \}\)/.test(blk) && /field = P\.builtCellValues\(geo, JSON\.parse\(fs\.readFileSync\(terIn, "utf8"\)\)\)\.field/.test(blk)
        && /from = cal\.population\.centre, to = \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}, positions = \[\];\n    for \(const f of P\.WHERE75\.fractions\) \{\n        const loom = P\.slerpDir\(from, to, f\), placed = P\.placeCellsCalibrated\(cal, \{ centre: loom \}\)/.test(blk)
        && /const r = P\.runLoom\(rv, placed\.cells, \{ cellOf \}\)/.test(blk) && /const scale = P\.gfScale\(population\.find\(\(p\) => p\.rv === 0\.04\)\.height\), rows = population\.map\(\(p\) => \{ const g = P\.gfWithPopulation\(p\.rv, p\.trace, scale, \{ delay: P\.DELAY59 \}\)/.test(blk)
        && /centred: P\.sameFrames\(run\.positions\.find\(\(q\) => q\.f === 0\)\.population, r76\.runs\.find\(\(q\) => q\.position === "centred" && q\.variant === "rule"\)\.peaks\)/.test(blk)
        && /at = run\.positions\.find\(\(q\) => q\.f === 1\)/.test(blk) && /P\.readFly57\(rows, eRead\)/.test(blk) && /P\.readFlySize85\(cps\[run\.positions\.indexOf\(at\)\]\)/.test(blk) && /P\.readAcross85\(cps\)/.test(blk));
}
console.log("\n27. PART 87: THE FASTEST LOOM -- THE MODEL'S LPLC2 SPEED TUNING AGAINST KLAPOETKE 2017'S (A REPORTED CHECK)");
{
    ok("!! the fly's values as written (Part 3's reading of Klapoetke): the cell 0.45, 0.70, 0.85, 0.95, 1 at r/v 10, 40, 80, 160, 320 ms; the population 30 / 80; the allowance 0.15; the six r/v",
        J(P.SPEED87.rvs) === J([0.01, 0.02, 0.04, 0.08, 0.16, 0.32]) && J(P.SPEED87.flyCell) === J({ 0.01: 0.45, 0.04: 0.7, 0.08: 0.85, 0.16: 0.95, 0.32: 1 }) && P.SPEED87.flyPop === 0.375 && P.SPEED87.tol === 0.15 && Object.isFrozen(P.SPEED87));
    const msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    ok("!! reading A at its edges: 0.30 and 0.60 AS WEAK AS THE FLY'S CELL, 0.2999 WEAKER, 0.6001 STRONGER; a non-number refused",
        P.readSpeedCell87(0.3) === "AS WEAK AS THE FLY'S CELL" && P.readSpeedCell87(0.6) === "AS WEAK AS THE FLY'S CELL" && P.readSpeedCell87(0.2999) === "WEAKER THAN THE FLY'S" && P.readSpeedCell87(0.6001) === "STRONGER THAN THE FLY'S" && /a fraction/.test(msg(() => P.readSpeedCell87(NaN))));
    ok("!! reading B at its edges: 0.225 and 0.525 AS WEAK AS THE FLY'S POPULATION, 0.2249 WEAKER, 0.5251 STRONGER",
        P.readSpeedPop87(0.225) === "AS WEAK AS THE FLY'S POPULATION" && P.readSpeedPop87(0.525) === "AS WEAK AS THE FLY'S POPULATION" && P.readSpeedPop87(0.2249) === "WEAKER" && P.readSpeedPop87(0.5251) === "STRONGER" && /a ratio/.test(msg(() => P.readSpeedPop87(-1))));
    ok("!! median: the middle of an odd list, the mean of the two middles of an even one; none refused", P.median([3, 1, 2]) === 2 && P.median([4, 1, 3, 2]) === 2.5 && /no values/.test(msg(() => P.median([]))));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationSpeedCheck.json"));
    const blk = src.slice(src.indexOf("// PART 87 (a reported check"), src.indexOf('if (cli.flags.has("--unrounded")) {   // PART 88'));
    const dry = run("--calibrated", "--speed"), lone = run("--speed"), wU = run("--calibrated", "--speed", "--unrounded"), wG = run("--calibrated", "--speed", "--gf"), rd = run("--calibrated", "--speed", "--read");
    ok("!! --calibrated --speed: the dry run names brain/lplc2PopulationSpeedCheck.json, the six r/v and Part 85's run; alone, with --unrounded or --gf refused", dry.status === 0 && /lplc2PopulationSpeedCheck\.json/.test(dry.stdout) && /r\/v 10, 20, 40, 80, 160, 320 ms/.test(dry.stdout) && /lplc2PopulationGfPerCell\.json/.test(dry.stdout)
        && [lone, wU, wG].every((r) => r.status === 2 && /--speed goes with --calibrated alone/.test(r.stderr)));
    ok(has ? "!! --speed --read prints both readings" : "!! --speed --read before the run is refused", has ? rd.status === 0 && /READING A \(the single cell\)/.test(rd.stdout) && /READING B \(the population\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): Part 70's per-arm cell alone at the centre, the six r/v; q from Part 85's heights at r/v 10 over 40; f over the largest of the six; the median of q",
        blk.length > 0 && /cell = P\.cellOptionsWith\(P\.lopsidedCell\(geo, ter\)\), one = \[\{ bodyId: 0, x: 0, y: 0, d: 0, counted: true \}\]/.test(blk) && /P\.SPEED87\.rvs\.map\(\(rv\) => \{ const r = P\.runLoom\(rv, one, \{ cell \}\)/.test(blk)
        && /q: x\.population\.find\(\(p\) => p\.rv === 0\.01\)\.height \/ x\.population\.find\(\(p\) => p\.rv === 0\.04\)\.height/.test(blk) && /p85 = path\.join\(ENG, "brain", "lplc2PopulationGfPerCell\.json"\)/.test(blk)
        && /mx = Math\.max\(\.\.\.run\.cell\.map\(\(p\) => p\.height\)\), f = Object\.fromEntries\(run\.cell\.map\(\(p\) => \[p\.rv, p\.height \/ mx\]\)\)/.test(blk) && /P\.readSpeedCell87\(f\[0\.01\]\)/.test(blk) && /P\.readSpeedPop87\(P\.median\(run\.q\.map\(\(x\) => x\.q\)\)\)/.test(blk));
}
console.log("\n28. PART 88: THE CELLS OFF THE WHOLE-DEGREE GRID (A REPORTED CHECK)");
{
    const CAL = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8")), ache = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    const same = (a, b) => a.cells.length === b.cells.length && a.cells.every((c, i) => c.bodyId === b.cells[i].bodyId && c.x === Math.round(b.cells[i].x) && c.y === Math.round(b.cells[i].y) && c.counted === b.cells[i].counted && c.d === b.cells[i].d);
    const u0 = P.placeCellsUnrounded(CAL), u1 = P.placeCellsUnrounded(CAL, { centre: ache });
    ok("!! placeCellsUnrounded: rounded, it IS Part 50's placement and Part 55's at Ache's position, cell for cell; unrounded it is off the grid; no centre refused", same(P.placeCellsCalibrated(CAL), u0) && same(P.placeCellsCalibrated(CAL, { centre: ache }), u1)
        && u0.cells.some((c) => !Number.isInteger(c.x)) && /centre is missing/.test(msg(() => P.placeCellsUnrounded({ cells: [] }))));
    const W = P.POP.frame, dh = Float64Array.from({ length: W * W }, (_, i) => Math.sin(i * 0.37)), dv = Float64Array.from({ length: W * W }, (_, i) => Math.cos(i * 0.11));
    const a = P.windowOf(dh, dv, 10, -5), b = P.windowOf(dh, dv, 11, -5), c2 = P.windowOf(dh, dv, 10, -4), d = P.windowOf(dh, dv, 11, -4), h = P.windowAt(dh, dv, 10.5, -5), q = P.windowAt(dh, dv, 10.25, -4.25);
    ok("!! windowAt: at whole degrees IS windowOf; half way along x is the mean of the two windows; at (10.25, -4.25) the four weights 0.1875, 0.0625, 0.5625, 0.1875",
        J(Array.from(P.windowAt(dh, dv, 10, -5).dh)) === J(Array.from(a.dh)) && h.dh.every((v, i) => near(v, 0.5 * a.dh[i] + 0.5 * b.dh[i], 1e-12)) && h.dv.every((v, i) => near(v, 0.5 * a.dv[i] + 0.5 * b.dv[i], 1e-12))
        && q.dh.every((v, i) => near(v, 0.1875 * a.dh[i] + 0.0625 * b.dh[i] + 0.5625 * c2.dh[i] + 0.1875 * d.dh[i], 1e-12)));
    const tl = { n: 4, theta: (k) => [12, 16, 20, 24][k], t: (k) => -0.1 + 0.001 * k }, cs = [{ bodyId: 1, x: 0, y: 0, counted: true }, { bodyId: 2, x: 7, y: -5, counted: true }], cB = P.cellOptionsWith({ offset: 8.3, radius: 15.1, field: 46.9 }), cA = P.cellOptionsWith({ offset: 6, radius: 12, field: 40 });
    const rC = P.runLoom(0.04, cs, { timeline: tl, cell: cB }), rA = P.runLoomAt(0.04, cs, { timeline: tl, cell: cB }), cf = [{ bodyId: 1, x: 0.4, y: 0, counted: true }, { bodyId: 2, x: 7, y: -5.3, counted: true }];
    const rF = P.runLoomAt(0.04, cf, { timeline: tl, cell: cB }), rMix = P.runLoomAt(0.04, cf, { timeline: tl, cellOf: (c) => (c.bodyId === 1 ? cA : cB) }), r1 = P.runLoomAt(0.04, [cf[0]], { timeline: tl, cell: cA }), r2 = P.runLoomAt(0.04, [cf[1]], { timeline: tl, cell: cB });
    ok("!! runLoomAt: on whole-degree cells IS runLoom; off the grid a different trace; cellOf mixing IS the sum of each alone", J(rA.trace) === J(rC.trace) && J(rF.trace) !== J(rC.trace) && rF.trace.some((v) => v > 0) && rMix.trace.every((v, k) => v === r1.trace[k] + r2.trace[k]));
    ok("!! runLoomAt refuses cell and cellOf together, and a counted cell with no cell, by name", /`cell` and `cellOf` together/.test(msg(() => P.runLoomAt(0.04, cs, { timeline: tl, cell: cB, cellOf: () => cB }))) && /no cell for counted cell 2/.test(msg(() => P.runLoomAt(0.04, cs, { timeline: tl, cellOf: (c) => (c.bodyId === 1 ? cB : null) }))));
    ok("!! the reading at its edges: half SETS THE JITTER, a hair over IN PART; 0.8 DOES NOT, a hair under IN PART; a rounded spread of 0 refused",
        P.readUnrounded88(4.38, 8.76) === "THE CELLS' GRID SETS THE JITTER" && P.readUnrounded88(4.3801, 8.76) === "IN PART" && P.readUnrounded88(0.8 * 8.76, 8.76) === "IT DOES NOT" && P.readUnrounded88(0.8 * 8.76 - 0.001, 8.76) === "IN PART" && /rounded one above 0/.test(msg(() => P.readUnrounded88(1, 0))));
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationUnroundedCheck.json"));
    const blk = src.slice(src.indexOf("// PART 88 (a reported check"), src.indexOf('if (cli.flags.has("--per-cell") && cli.flags.has("--gf") && !cli.flags.has("--calibrated")) {   // PART 85'));
    const dry = run("--calibrated", "--unrounded"), lone = run("--unrounded"), wF = run("--calibrated", "--unrounded", "--fine"), rd = run("--calibrated", "--unrounded", "--read");
    ok("!! --calibrated --unrounded: the dry run names brain/lplc2PopulationUnroundedCheck.json; alone or with --fine refused", dry.status === 0 && /lplc2PopulationUnroundedCheck\.json/.test(dry.stdout) && /bilinear windows/.test(dry.stdout) && [lone, wF].every((r) => r.status === 2 && /--unrounded goes with --calibrated alone/.test(r.stderr)));
    ok(has ? "!! --unrounded --read prints both readings" : "!! --unrounded --read before the run is refused", has ? rd.status === 0 && /READING \(the isotropic cell\)/.test(rd.stdout) && /READING \(the per-cell population\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): Part 75's positions, every cell unrounded through runLoomAt; the isotropic and per-cell populations; the rounded spreads from Parts 75 and 85's committed runs",
        blk.length > 0 && /const loom = P\.slerpDir\(from, to, f\), placed = P\.placeCellsUnrounded\(cal, \{ centre: loom \}\)/.test(blk) && /const r = P\.runLoomAt\(rv, placed\.cells, opt\)/.test(blk) && /iso: go\(\{ cell: isoCell \}, "isotropic"\), perCell: go\(\{ cellOf \}, "per-cell"\)/.test(blk)
        && /P\.cellOptionsWith\(\{ arms: P\.perCellArms\(g, geo\.model\.perLayer, "rule"\)\.arms, field \}\)/.test(blk) && /ref75 = path\.join\(ENG, "brain", "lplc2PopulationWhereCheck\.json"\), ref85 = path\.join\(ENG, "brain", "lplc2PopulationGfPerCell\.json"\)/.test(blk)
        && /iso0 = fitOf\(w75\.positions\.find\(\(x\) => x\.f === q\.f\)\.iso\)\.thetaStar, pc0 = fitOf\(r85\.positions\.find\(\(x\) => x\.f === q\.f\)\.population\)\.thetaStar/.test(blk) && /P\.readUnrounded88\(sI, sI0\)/.test(blk) && /P\.readUnrounded88\(sP, sP0\)/.test(blk));
}
console.log("\n29. PART 89: THE LEFT SIDE AS A REPLICATION OF PART 86");
{
    ok("!! Ache's position mirrored: azimuth -50, elevation 11", J(P.LEFT89.ache) === J({ az: -50, el: 11, inside: true }) && Object.isFrozen(P.LEFT89) && Object.isFrozen(P.LEFT89.ache));
    const CAL = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8")), msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    const dir = [0.5, 0.3, Math.sqrt(1 - 0.34)], toAz = (d) => Math.atan2(-d[1], d[0]) * 180 / Math.PI;
    ok("!! mirrorDir: y changes sign, x and z stay; its azimuth (Zhao's +y is left) is the original's negated, as Part 52's mirrored angles", J(P.mirrorDir(dir)) === J([0.5, -0.3, dir[2]]) && near(toAz(P.mirrorDir(dir)), -toAz(dir), 1e-12));
    ok("!! the replication reading: CLOSER and AT THE FLY'S SIZE together REPLICATE; either alone does not",
        P.readLeft89("CLOSER TO THE FLY THAN ACHE'S MODEL", "THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE") === "THE LEFT REPLICATES THE RIGHT" && P.readLeft89("NOT CLOSER", "THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE") === "IT DOES NOT"
        && P.readLeft89("CLOSER TO THE FLY THAN ACHE'S MODEL", "IT DOES NOT") === "IT DOES NOT");
    const LS = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields-left.json"), "utf8"));
    ok("!! THE LEFT DATA as fetched: the 94 left LPLC2 cells of the retinotopy file; 69,721 sites, every one placed; the rule the right's with the left's ROIs", J(LS.cells.map((c) => c.bodyId)) === J(DATA.cells.filter((c) => c.type === "LPLC2" && c.side === "L").map((c) => c.bodyId).sort((a, b) => a - b))
        && LS.tally.sites === 69721 && LS.tally.placed === 69721 && /LOP\(L\)/.test(LS.rule) && /LOP_L_layer_/.test(LS.rule) && LS.cells.every((c) => c.counts.every(([l]) => l >= 1 && l <= 4)), J(LS.tally));
    const left = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre;
    ok("!! the left path: from Part 52's left centre to Ache's mirrored, its ends the given directions; the left placement about them places left cells", J(P.slerpDir(left, P.LEFT89.ache, 0)) === J({ az: left.az, el: left.el, inside: true }) && J(P.slerpDir(left, P.LEFT89.ache, 1)) === J(P.LEFT89.ache)
        && P.placeCellsCalibrated(CAL, { side: "L", centre: P.LEFT89.ache }).cells.filter((c) => c.counted).length > 50);
    const cmd = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" }), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfPerCellLeft.json"));
    const blk = src.slice(src.indexOf("// PART 89 (registered first)"), src.indexOf('if (cli.flags.has("--speed")) {   // PART 87'));
    const dry = run("--gf", "--per-cell", "--side", "L"), wC = run("--gf", "--per-cell", "--side", "L", "--calibrated"), wA = run("--gf", "--per-cell", "--side", "L", "--ache"), sideR = run("--gf", "--per-cell", "--side", "R"), noMap = run("--gf", "--per-cell", "--side", "L", "--write");
    const inRepo = run("--gf", "--per-cell", "--side", "L", "--write", "--eyemap", path.join("vendor", "male-cns", "eye-lattice-landmarks.json")), rd = run("--gf", "--per-cell", "--side", "L", "--read"), elsewhere = run("--gf", "--side", "L");
    ok("!! --gf --per-cell --side L: the dry run names brain/lplc2PopulationGfPerCellLeft.json, the left data and Ache's mirrored position; with --calibrated or --ache refused; --side R, or --side L elsewhere, refused by the guard; --write without --eyemap, or with one inside this repository, refused",
        dry.status === 0 && /lplc2PopulationGfPerCellLeft\.json/.test(dry.stdout) && /lplc2-lop-subfields-left\.json/.test(dry.stdout) && /azimuth -50, elevation 11/.test(dry.stdout) && [wC, wA].every((r) => r.status === 2 && /--gf --per-cell --side L goes alone/.test(r.stderr))
        && [sideR, elsewhere].every((r) => r.status === 2 && /--side and --eyemap go with --calibrated/.test(r.stderr)) && noMap.status === 2 && /needs --eyemap/.test(noMap.stderr) && inRepo.status === 2 && /\(left per-cell\)/.test(inRepo.stderr));
    ok(has ? "!! --gf --per-cell --side L --read prints the six readings" : "!! --gf --per-cell --side L --read before the run is refused", has ? rd.status === 0 && /READING \(closer\)/.test(rd.stdout) && /READING \(the replication\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): the left fit's refit check; every left site mirrored; Part 65's rule and medians; Part 70's arms on the left's own medians; each left cell its own; the left placement from Part 52's centre to Ache's mirrored; Part 59's coupling; the replication from CLOSER and the size",
        blk.length > 0 && /A = C\.alignSide48\(lm\.mi1Columns\.L, lm\.draColumns\.L, map\), rec = cal\.sides\.L\.fit;/.test(blk) && /REFUSED: the recomputed left fit \(left per-cell\)/.test(blk) && /memo\.set\(k, \{ dir: P\.mirrorDir\(d\.dir\), inside: d\.inside \}\)/.test(blk)
        && /geoCells = sub\.cells\.map\(\(c\) => \(\{ bodyId: c\.bodyId, \.\.\.P\.subfieldGeometry\(c\.counts, dirOf\) \}\)\), model = P\.modelGeometry\(geoCells\), arms = P\.armsFromLayers\(model\.perLayer\)/.test(blk)
        && /P\.perCellArms\(g, model\.perLayer, "rule"\)\.arms, field/.test(blk) && /subIn = path\.join\(ENG, "vendor", "male-cns", "lplc2-lop-subfields-left\.json"\)/.test(blk)
        && /from = JSON\.parse\(fs\.readFileSync\(leftIn, "utf8"\)\)\.centre, to = P\.LEFT89\.ache/.test(blk) && /placed = P\.placeCellsCalibrated\(cal, \{ side: "L", centre: loom \}\)/.test(blk)
        && /P\.gfWithPopulation\(p\.rv, p\.trace, scale, \{ delay: P\.DELAY59 \}\)/.test(blk) && /closer = P\.readCloser57\(rows\), size = P\.readFlySize85\(cps\[run\.positions\.indexOf\(at\)\]\)/.test(blk) && /P\.readLeft89\(closer, size\)/.test(blk));
}
console.log("\n30. PART 93: WHY THE LEFT DIFFERS -- ITS OWN FIELD, AND THE RUNNER-UP CALIBRATION");
const CMD93 = path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), SRC93 = fs.readFileSync(CMD93, "utf8"), RUN93 = (...a) => spawnSync(process.execPath, [CMD93, ...a], { encoding: "utf8" }), MSG93 = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
const HELPERS93 = SRC93.slice(SRC93.indexOf("// ---- PARTS 93 TO 96"), SRC93.indexOf('if (cli.flags.has("--left-field") || cli.flags.has("--left-runner-up")) {   // PART 93'));
{
    ok("!! the numbers as registered: Part 91's 39.3, more than 5 degrees", P.LEFTWHY93.part91 === 39.3 && P.LEFTWHY93.moves === 5 && Object.isFrozen(P.LEFTWHY93));
    ok("!! readMoves93 at its edges: exactly 5 from the reference DOES NOT, 5.01 either way names the move; no theta* does not", P.readMoves93({ a: -1, thetaStar: 44.5 }, 39.5, "X MOVES") === "IT DOES NOT" && P.readMoves93({ a: -1, thetaStar: 44.51 }, 39.5, "X MOVES") === "X MOVES"
        && P.readMoves93({ a: -1, thetaStar: 34.49 }, 39.5, "X MOVES") === "X MOVES" && /^IT DOES NOT/.test(P.readMoves93({ a: 1, thetaStar: null }, 39.5, "X MOVES")));
    const stub = { cellAngles: (map, side, xy, mirrored) => ({ az: mirrored ? -xy[0] : xy[0], el: xy[1], inside: true, degPerCol: side.k }) }, lc = P.leftCellsUnder(stub, null, { k: 4 }, DATA), L2 = DATA.cells.filter((c) => c.type === "LPLC2" && c.side === "L" && c.lop);
    ok("!! leftCellsUnder: every left LPLC2 with a lobula-plate centroid, through cellAngles MIRRORED under the given side, in Part 48's run's cell shape", lc.length === L2.length && lc.length > 90 && lc.every((c, i) => c.bodyId === L2[i].bodyId && c.type === "LPLC2" && c.side === "L" && c.at === "lop" && c.az === -L2[i].lop.x && c.el === L2[i].lop.y && c.degPerCol === 4));
    const LP = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "lplc2-lpi-inputs-left.json"), "utf8"));
    ok("!! THE LEFT LPi DATA as fetched: the 94 left LPLC2; 2,062 pairs; 290 LPi cells, the four opposing types among them; 567,358 sites, every one placed; every partner's LPi in the site list",
        J(LP.lplc2) === J(DATA.cells.filter((c) => c.type === "LPLC2" && c.side === "L").map((c) => c.bodyId).sort((a, b) => a - b)) && LP.partners.length === 2062 && LP.lpi.length === 290 && P.TERR67.opposing.every((t) => LP.lpi.some((c) => c.type === t))
        && LP.tally.sites === 567358 && LP.tally.placed === 567358 && LP.partners.every(([, j]) => LP.lpi.some((c) => c.bodyId === j)) && /LOP\(L\)/.test(LP.rule), J(LP.tally));
    const blk = SRC93.slice(SRC93.indexOf("// PART 93 (registered first)"), SRC93.indexOf('if (cli.flags.has("--lc4-sigmoid")) {   // PART 96'));
    const dF = RUN93("--gf", "--per-cell", "--side", "L", "--left-field"), dR = RUN93("--gf", "--per-cell", "--side", "L", "--left-runner-up"), both = RUN93("--gf", "--per-cell", "--side", "L", "--left-field", "--left-runner-up"), noSide = RUN93("--gf", "--per-cell", "--left-field"), wP = RUN93("--gf", "--per-cell", "--side", "L", "--left-field", "--pooled");
    const noMap = RUN93("--gf", "--per-cell", "--side", "L", "--left-runner-up", "--write"), inRepo = RUN93("--gf", "--per-cell", "--side", "L", "--left-field", "--write", "--eyemap", path.join("vendor", "male-cns", "eye-lattice-landmarks.json"));
    const rdF = RUN93("--gf", "--per-cell", "--side", "L", "--left-field", "--read"), rdR = RUN93("--gf", "--per-cell", "--side", "L", "--left-runner-up", "--read"), hasF = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfLeftField.json")), hasR = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfLeftRunnerUp.json"));
    ok("!! --left-field and --left-runner-up: the dry runs name their work and Part 93; both together, without --side L, or with --pooled refused; --write without --eyemap, or with one inside this repository, refused",
        dF.status === 0 && /lplc2-lpi-inputs-left\.json/.test(dF.stdout) && /lplc2PopulationGfLeftField\.json/.test(dF.stdout) && dR.status === 0 && /runner-up fit/.test(dR.stdout) && /lplc2PopulationGfLeftRunnerUp\.json/.test(dR.stdout) && /Part 93 is registered/.test(dR.stdout)
        && [both, noSide, wP].every((r) => r.status === 2) && /goes with --gf --per-cell --side L alone/.test(both.stderr) && noMap.status === 2 && /need --eyemap/.test(noMap.stderr) && inRepo.status === 2 && /\(Part 93\)/.test(inRepo.stderr));
    const hasBoth93 = hasF && hasR;
    ok(hasBoth93 ? "!! both reads print their readings" : "!! a read before its run is refused", (hasF ? rdF.status === 0 && /READING \(the left's own field\)/.test(rdF.stdout) : rdF.status === 2 && /does not exist/.test(rdF.stderr)) && (hasR ? rdR.status === 0 && /READING \(the calibration\)/.test(rdR.stdout) : rdR.status === 2 && /does not exist/.test(rdR.stderr)));
    ok("!! the write (this block's own source): Part 48's left fit re-checked; the left cells recomputed under it must BE its run's, angle for angle; (a) Part 67's rule on the left's LPi with the opposing set; (b) the runner-up's side, Part 52's centre rule, Part 65's geometry and Part 70's arms under it; the left placement to Ache's mirrored; the readings against Part 91",
        blk.length > 0 && /REFUSED: the recomputed left fit \(Part 93\)/.test(blk) && /mine = P\.leftCellsUnder\(C, map, A, DATA93\)/.test(blk) && /if \(mine\.length !== committed\.length \|\| mine\.some\(\(c, i\) => c\.bodyId !== committed\[i\]\.bodyId \|\| c\.az !== committed\[i\]\.az \|\| c\.el !== committed\[i\]\.el \|\| c\.inside !== committed\[i\]\.inside\)\) \{ console\.error\("\[takeLplc2Population\] REFUSED: the left cells recomputed under Part 48's fit are not its run's, angle for angle/.test(blk)
        && /P\.territoryField\(c\.counts, partnersOf\[c\.bodyId\] \|\| \[\], lpiById, dirOf, P\.TERR67\.opposing\)/.test(blk) && /m = P\.modelTerritory\(per\.map\(\(c\) => c\.field\)\)/.test(blk) && /field = m\.field;/.test(blk)
        && /SR = \{ asGiven: true, T: \{ g: C\.SYMMETRIES\[A\.runnerUp\.gi\], t: A\.runnerUp\.t \} \}/.test(blk) && /centre = C\.cellAngles\(map, SR, \[cx, cy\], true\)/.test(blk) && /calUse = \{ \.\.\.cal, cells: P\.leftCellsUnder\(C, map, SR, DATA93\) \}/.test(blk)
        && /const dirOf = dirUnder\(SR\); geoCells = sub\.cells\.map\(\(c\) => \(\{ bodyId: c\.bodyId, \.\.\.P\.subfieldGeometry\(c\.counts, dirOf\) \}\)\); model = P\.modelGeometry\(geoCells\)/.test(blk) && /memo\.set\(k, \{ dir: P\.mirrorDir\(d\.dir\), inside: d\.inside \}\)/.test(blk)
        && /loom = P\.slerpDir\(centre, P\.LEFT89\.ache, f\), placed = P\.placeCellsCalibrated\(calUse, \{ side: "L", centre: loom \}\)/.test(blk) && /ref = coupledFit93\(l91\.positions\.find\(\(q\) => q\.f === 1\)\.rows\)\.thetaStar/.test(blk) && /P\.readLeft89\(closer, size\)/.test(blk));
    ok("!! the shared route (Parts 93 to 96): each counted cell its own through runLoom's cellOf; one scale from its own r/v 40 ms peak; Part 59's delay; an LC4 term only where given",
        /const r = P\.runLoom\(rv, placed\.cells, \{ cellOf \}\)/.test(HELPERS93) && /const scale = P\.gfScale\(population\.find\(\(p\) => p\.rv === 0\.04\)\.height\)/.test(HELPERS93) && /P\.gfWithPopulation\(p\.rv, p\.trace, scale, \{ delay: P\.DELAY59, \.\.\.\(lc4For \? \{ lc4Of: lc4For\(stim\) \} : \{\}\) \}\)/.test(HELPERS93)
        && /P\.perCellArms\(g, geo\.model\.perLayer, "rule"\)\.arms, field/.test(HELPERS93) && /P\.perCellArms\(g, lg\.model\.perLayer, "rule"\)\.arms, field/.test(HELPERS93));
}
console.log("\n31. PART 94: BOTH SIDES' CELLS AS ONE POPULATION");
{
    const ar = { "+x": { layer: 2, offset: 9, radius: 14 }, "-x": { layer: 1, offset: 10, radius: 15 }, "+y": { layer: 3, offset: 7, radius: 12 }, "-y": { layer: 4, offset: 8, radius: 13 } }, m = P.mirrorArms(ar);
    ok("!! mirrorArms: +x and -x exchanged, y kept, copies not the same objects; measured (x, y) arms or a missing arm refused", J(m["+x"]) === J(ar["-x"]) && J(m["-x"]) === J(ar["+x"]) && J(m["+y"]) === J(ar["+y"]) && m["+x"] !== ar["-x"]
        && /on-axis arms/.test(MSG93(() => P.mirrorArms({ "+x": { x: 1, y: 0 }, "-x": { x: -1, y: 0 }, "+y": { x: 0, y: 1 }, "-y": { x: 0, y: -1 } }))) && /four arms/.test(MSG93(() => P.mirrorArms({ "+x": {} }))));
    const CAL = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8")), pc = P.poolCal(CAL), nR = CAL.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.at === "lop").length, Ls = CAL.cells.filter((c) => c.type === "LPLC2" && c.side === "L" && c.at === "lop");
    const mir = pc.cells.filter((c) => c.mirroredFrom === "L"), placed = P.placeCellsCalibrated(pc, { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } });
    ok("!! poolCal: the right lobula-plate cells and the left ones mirrored (azimuth negated, side R, flagged), the rest of the run kept; one placement places both, left cells among the counted; a body on both sides refused",
        pc.cells.length === nR + Ls.length && mir.length === Ls.length && mir.every((c, i) => c.az === -Ls[i].az && c.el === Ls[i].el && c.side === "R") && pc.sides === CAL.sides
        && placed.cells.filter((c) => c.counted && mir.some((q) => q.bodyId === c.bodyId)).length > 10 && /a body on both sides/.test(MSG93(() => P.poolCal({ cells: [{ type: "LPLC2", side: "R", at: "lop", bodyId: 1 }, { type: "LPLC2", side: "L", at: "lop", bodyId: 1, az: -5 }] }))));
    const blk = SRC93.slice(SRC93.indexOf("// PART 94 (registered first)"), SRC93.indexOf('if (cli.flags.has("--grid")) {   // PART 95'));
    const dry = RUN93("--gf", "--per-cell", "--pooled"), wS = RUN93("--gf", "--per-cell", "--pooled", "--side", "L"), wG = RUN93("--gf", "--per-cell", "--pooled", "--grid"), rd = RUN93("--gf", "--per-cell", "--pooled", "--read"), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfPooled.json"));
    ok("!! --gf --per-cell --pooled: the dry run names brain/lplc2PopulationGfPooled.json and Part 94; with --side L or --grid refused", dry.status === 0 && /lplc2PopulationGfPooled\.json/.test(dry.stdout) && /Part 94 is registered/.test(dry.stdout) && wS.status === 2 && wG.status === 2 && /--pooled goes with --gf --per-cell alone/.test(wG.stderr));
    ok(has ? "!! --pooled --read prints the five readings" : "!! --pooled --read before the run is refused", has ? rd.status === 0 && /READING \(across positions\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write (this block's own source): the pooled run; right cells their own arms, left cells their own arms MIRRORED, the right's field; Part 75's path; the left counted reported",
        blk.length > 0 && /pooled = P\.poolCal\(cal\)/.test(blk) && /P\.cellOptionsWith\(\{ arms: P\.mirrorArms\(Lf\.armsOf\(c\.bodyId\)\), field: R\.field \}\)/.test(blk) && /if \(R\.byId\.has\(c\.bodyId\)\) built\.set\(c\.bodyId, R\.cellOf\(c\)\)/.test(blk)
        && /from = cal\.population\.centre, to = \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}/.test(blk) && /placed = P\.placeCellsCalibrated\(pooled, \{ centre: loom \}\)/.test(blk) && /countedLeft: placed\.cells\.filter\(\(c\) => c\.counted && leftIds\.has\(c\.bodyId\)\)\.length/.test(blk));
}
console.log("\n32. PART 95: THE SIZE THRESHOLD AS A DISTRIBUTION OVER LOOM POSITIONS");
{
    ok("!! the grid as registered: azimuth 40 to 60 and elevation 1 to 21 every 5 degrees; the fly's 46.3 within 5; Ache's 12.4; sides within 5", J(P.GRID95.az) === J([40, 45, 50, 55, 60]) && J(P.GRID95.el) === J([1, 6, 11, 16, 21]) && P.GRID95.fly === 46.3 && P.GRID95.near === 5 && P.GRID95.ache === 12.4 && P.GRID95.agree === 5 && Object.isFrozen(P.GRID95));
    const gr = P.gridPositions95("R"), gl = P.gridPositions95("L");
    ok("!! gridPositions95: 25 each, Ache's position among them; the left's the right's mirrored", gr.length === 25 && gl.length === 25 && gr.some((q) => q.az === 50 && q.el === 11) && gl.every((q, i) => q.az === -gr[i].az && q.el === gr[i].el && q.inside));
    ok("!! quantile: the median of an odd list its middle, of an even one the mean of the middles; the 10th and 90th by linear interpolation; none refused", P.quantile([3, 1, 2], 0.5) === 2 && P.quantile([4, 1, 3, 2], 0.5) === 2.5 && near(P.quantile([0, 10], 0.1), 1, 1e-12) && /no values/.test(MSG93(() => P.quantile([], 0.5))));
    ok("!! the readings at their edges: 41.3 and 51.3 AT THE FLY'S SIZE, 41.29 not; 12.39 CLOSER, 12.4 not; 5 apart AGREE, 5.01 not",
        P.readGridSize95(41.3) === "AT THE FLY'S SIZE AS A DISTRIBUTION" && P.readGridSize95(51.3) === "AT THE FLY'S SIZE AS A DISTRIBUTION" && P.readGridSize95(41.29) === "IT DOES NOT" && P.readGridCloser95(12.39) === "CLOSER AS A DISTRIBUTION" && P.readGridCloser95(12.4) === "NOT CLOSER"
        && P.readSidesAgree95(45.5, 40.5) === "THE SIDES AGREE AS DISTRIBUTIONS" && P.readSidesAgree95(45.51, 40.5) === "THEY DO NOT");
    const blk = SRC93.slice(SRC93.indexOf("// PART 95 (registered first)"), SRC93.indexOf('if (cli.flags.has("--per-cell") && cli.flags.has("--gf") && cli.values["--side"] === "L") {   // PART 89'));
    const dR = RUN93("--gf", "--per-cell", "--grid"), dL = RUN93("--gf", "--per-cell", "--grid", "--side", "L"), rS = RUN93("--gf", "--per-cell", "--grid", "--side", "L", "--read"), wE = RUN93("--gf", "--per-cell", "--grid", "--side", "L", "--eyemap", "x.json"), rd = RUN93("--gf", "--per-cell", "--grid", "--read");
    const has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfGridRight.json")) && fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfGridLeft.json"));
    ok("!! --grid: each side's dry run names its file and its azimuths; a read with --side refused (it reads both); --eyemap refused", dR.status === 0 && /lplc2PopulationGfGridRight\.json/.test(dR.stdout) && /azimuth 40 to 60/.test(dR.stdout) && dL.status === 0 && /lplc2PopulationGfGridLeft\.json/.test(dL.stdout) && /azimuth -60 to -40/.test(dL.stdout)
        && rS.status === 2 && /reads both sides at once/.test(rS.stderr) && wE.status === 2);
    ok(has ? "!! --grid --read prints both sides' readings and the sides'" : "!! --grid --read before both runs is refused", has ? rd.status === 0 && /READING \(the sides\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write (this block's own source): the side's 25 positions; the left placement and the left's own cells on the left; the medians' readings over the 25",
        blk.length > 0 && /for \(const loom of P\.gridPositions95\(side\)\)/.test(blk) && /P\.placeCellsCalibrated\(cal, side === "L" \? \{ side: "L", centre: loom \} : \{ centre: loom \}\)/.test(blk) && /cellOf = side === "L" \? leftPerCellOf93\(R\.field\)\.cellOf : R\.cellOf/.test(blk)
        && /th = run\.positions\.map\(\(q\) => coupledFit93\(q\.rows\)\.thetaStar\)/.test(blk) && /meds\[sd\] = P\.quantile\(th, 0\.5\)/.test(blk) && /P\.readGridSize95\(meds\[sd\]\)/.test(blk) && /P\.readGridCloser95\(P\.quantile\(er, 0\.5\)\)/.test(blk) && /P\.readSidesAgree95\(meds\.R, meds\.L\)/.test(blk));
}
console.log("\n33. PART 96: VON REYN'S SATURATING LC4 IN PLACE OF ACHE'S LINEAR TERM");
{
    const FIG = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "vonReyn2017Fig7F.json"), "utf8")), fit = FIG.fit, f = P.sigmoid96(fit);
    ok("!! THE FIGURE as read: von Reyn 2017's Figure 7F, the four constants, the largest residual under 0.03 mV over 104 points, the flat top 1.90 mV, the PDF's hash, the licence", /Neuron 94:1190-1204/.test(FIG.citation) && /Elsevier/.test(FIG.licence) && /^[0-9a-f]{64}$/.test(FIG.pdfSha256)
        && FIG.curve.points === 104 && near(FIG.curve.plateauMV, 1.9, 0.01) && FIG.fit.maxResidualMV < 0.03 && ["C11", "C12", "C13", "C14"].every((k) => Number.isFinite(fit[k])) && fit.C14 < 0, J(FIG.fit));
    ok("!! sigmoid96 IS equation 7 with those constants: C11 + C12 / (1 + e^(C14 (v - C13))); rising, flat at C11 + C12 for fast expansion; a missing constant refused", near(f(fit.C13), fit.C11 + fit.C12 / 2, 1e-12) && f(5000) > f(500) && f(500) > f(50) && near(f(1e5), fit.C11 + fit.C12, 1e-9)
        && /C13 is missing/.test(MSG93(() => P.sigmoid96({ C11: 0, C12: 1, C14: -1 }))));
    const sv = P.sigmoidScale96(fit), tl = P.loomTimeline(0.04), stim = GF.loomStimulus(0.04, { theta0: P.POP.theta0, theta1: P.POP.theta1 }); let mt = 0, mv = 0; for (let k = 0; k < tl.n; k++) { const v = stim.thetaDot(P.frameTime(tl, k)); mt = Math.max(mt, sv * (f(v) - f(0))); mv = Math.max(mv, GF.CONSTANTS.C1 * v); }
    ok("!! sigmoidScale96: the term's largest value over the r/v 40 ms frames IS Ache's C1 dtheta/dt's largest there", near(mt, mv, 1e-12) && mv > 0, `${mt} ${mv}`);
    const term = P.sigmoidLc4Of96(stim, fit, sv), d1 = GF.CONSTANTS.d1, tm = (stim.start + stim.stop) / 2;
    ok("!! sigmoidLc4Of96: 0 until the stimulus has been on for d1, then s_v (sigmoid(dtheta/dt(t - d1)) - sigmoid(0)); 0 once the disc is held", term(stim.start + d1 - 0.0005) === 0 && near(term(tm + d1), sv * (f(stim.thetaDot(tm)) - f(0)), 1e-15) && term(stim.stop + d1 + 0.01) === 0 && term(tm + d1) > 0);
    const blk = SRC93.slice(SRC93.indexOf("// PART 96 (registered first)"), SRC93.indexOf('if (cli.flags.has("--pooled")) {   // PART 94'));
    const dry = RUN93("--gf", "--per-cell", "--lc4-sigmoid"), wS = RUN93("--gf", "--per-cell", "--lc4-sigmoid", "--side", "L"), wP = RUN93("--gf", "--per-cell", "--lc4-sigmoid", "--pooled"), rd = RUN93("--gf", "--per-cell", "--lc4-sigmoid", "--read"), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfSigmoidLc4.json"));
    ok("!! --gf --per-cell --lc4-sigmoid: the dry run names the figure's file, brain/lplc2PopulationGfSigmoidLc4.json and Part 96; with --side L or --pooled refused", dry.status === 0 && /vonReyn2017Fig7F\.json/.test(dry.stdout) && /lplc2PopulationGfSigmoidLc4\.json/.test(dry.stdout) && /Part 96 is registered/.test(dry.stdout) && wS.status === 2 && wP.status === 2 && /--lc4-sigmoid goes with --gf --per-cell alone/.test(wP.stderr));
    ok(has ? "!! --lc4-sigmoid --read prints the four readings" : "!! --lc4-sigmoid --read before the run is refused", has ? rd.status === 0 && /READING \(the fastest loom\)/.test(rd.stdout) && /READING \(closer\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): the committed figure's constants; s_v; the right per-cell population at Ache's position with the sigmoid term; Ache's own model with it reported; the population checked against Part 85's",
        blk.length > 0 && /fig = JSON\.parse\(fs\.readFileSync\(figIn, "utf8"\)\)\.fit, sv = P\.sigmoidScale96\(fig\)/.test(blk) && /placed = P\.placeCellsCalibrated\(cal, \{ centre: \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \} \}\)/.test(blk)
        && /lc4For = \(stim\) => P\.sigmoidLc4Of96\(stim, fig, sv\), r = perCellCoupled93\(placed, R\.cellOf, "Part 96", lc4For\)/.test(blk) && /lplc2Of: \(t\) => GF\.components\(stim, t\)\.lplc2, lc4Of: lc4For\(stim\)/.test(blk)
        && /same = P\.sameFrames\(run\.population, r86\.positions\.find\(\(q\) => q\.f === 1\)\.population\)/.test(blk) && /P\.readFastest77\(rows, eRead\)/.test(blk));
}
console.log("\n34. PART 102: THE GRIDS WITH VON REYN'S SATURATING LC4");
{
    ok("!! AS THE FLY AT MOST POSITIONS at 13 of 25", P.GRIDSIG102.most === 13 && Object.isFrozen(P.GRIDSIG102));
    ok("!! the reading at its edge: 13 AT MOST POSITIONS, 12 NOT; not a count refused", P.readAsFlyMost102(13) === "AS THE FLY AT MOST POSITIONS" && P.readAsFlyMost102(12) === "NOT AT MOST POSITIONS" && /a count/.test(MSG93(() => P.readAsFlyMost102(1.5))) && /a count/.test(MSG93(() => P.readAsFlyMost102(-1))));
    const blk = SRC93.slice(SRC93.indexOf("// PART 102 (registered first)"), SRC93.indexOf('if (cli.flags.has("--swap-medians")) {   // PART 103'));
    const dR = RUN93("--gf", "--per-cell", "--grid", "--lc4-sigmoid"), dL = RUN93("--gf", "--per-cell", "--grid", "--lc4-sigmoid", "--side", "L"), wP = RUN93("--gf", "--per-cell", "--grid", "--lc4-sigmoid", "--pooled"), rS = RUN93("--gf", "--per-cell", "--grid", "--lc4-sigmoid", "--side", "L", "--read"), rd = RUN93("--gf", "--per-cell", "--grid", "--lc4-sigmoid", "--read");
    const has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json")) && fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidLeft.json"));
    ok("!! --grid --lc4-sigmoid: each side's dry run names its file and the figure's; with --pooled refused; a read with --side refused", dR.status === 0 && /lplc2PopulationGfGridSigmoidRight\.json/.test(dR.stdout) && /vonReyn2017Fig7F\.json/.test(dR.stdout) && dL.status === 0 && /lplc2PopulationGfGridSigmoidLeft\.json/.test(dL.stdout)
        && wP.status === 2 && /--grid --lc4-sigmoid goes with --gf --per-cell \[--side L\] alone/.test(wP.stderr) && rS.status === 2 && /reads both sides at once/.test(rS.stderr));
    ok(has ? "!! --grid --lc4-sigmoid --read prints both sides' readings and the sides'" : "!! --grid --lc4-sigmoid --read before both runs is refused", has ? rd.status === 0 && /READING \(the right, as the fly\)/.test(rd.stdout) && /READING \(the sides\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): the committed figure's sigmoid with its s_v; Part 95's grid, cells and placement; the traces KEPT; the populations checked against Part 95's; AS THE FLY counted by Part 57's reading per position",
        blk.length > 0 && /fig = JSON\.parse\(fs\.readFileSync\(figIn, "utf8"\)\)\.fit, sv = P\.sigmoidScale96\(fig\), lc4For = \(stim\) => P\.sigmoidLc4Of96\(stim, fig, sv\)/.test(blk) && /for \(const loom of P\.gridPositions95\(side\)\)/.test(blk)
        && /r = perCellCoupled93\(placed, cellOf, `Part 102 \$\{side\} \$\{loom\.az\}, \$\{loom\.el\}`, lc4For\)/.test(blk) && /population: r\.population, rows: r\.rows/.test(blk) && /cellOf = side === "L" \? leftPerCellOf93\(R\.field\)\.cellOf : R\.cellOf/.test(blk)
        && /same = run\.positions\.every\(\(q, i\) => P\.sameFrames\(noTraces93\(q\.population\), p95\.positions\[i\]\.population\)\)/.test(blk) && /asFly = run\.positions\.filter\(\(q\) => P\.readFly57\(flyRows93\(q\.rows, fly\), eRead\) === "AS THE FLY"\)\.length/.test(blk) && /P\.readAsFlyMost102\(asFly\)/.test(blk));
}
console.log("\n35. PART 103: THE SIDES' MEDIAN SHAPES EXCHANGED");
{
    ok("!! half and a quarter of the gap", P.SWAP103.half === 0.5 && P.SWAP103.quarter === 0.25 && Object.isFrozen(P.SWAP103));
    const own = { "+x": { layer: 1, offset: 12, radius: 14 }, "-x": { layer: 2, offset: 3, radius: 16 }, "+y": { layer: 3, offset: 7, radius: 15 }, "-y": { layer: 4, offset: 6, radius: 17 } }, oM = { "+x": { offset: 12.3, radius: 13.8 }, "-x": { offset: 8.5, radius: 15.9 }, "+y": { offset: 6.7, radius: 14.3 }, "-y": { offset: 6.3, radius: 16.8 } };
    const tM = { "+x": { offset: 10.4, radius: 14.2 }, "-x": { offset: 9.5, radius: 14.6 }, "+y": { offset: 7.0, radius: 12.7 }, "-y": { offset: 8.9, radius: 13.6 } }, sw = P.swapArms103(own, oM, tM), sw0 = P.swapArms103({ ...own, "-x": { layer: 2, offset: 1, radius: 16 } }, oM, { ...tM, "-x": { offset: 0.5, radius: 14.6 } });
    ok("!! swapArms103: each arm its value less its side's median plus the other's, offset and radius; the layer kept; a value under 0 taken as 0 and counted; a missing arm refused",
        near(sw.arms["+x"].offset, 12 - 12.3 + 10.4, 1e-12) && near(sw.arms["-y"].radius, 17 - 16.8 + 13.6, 1e-12) && sw.arms["-x"].layer === 2 && sw.zeroed === 0 && sw0.arms["-x"].offset === 0 && sw0.zeroed === 1 && /no -y arm/.test(MSG93(() => P.swapArms103({ "+x": {}, "-x": {}, "+y": {} }, oM, tM))));
    ok("!! the reading at its edges (gap 8): both moved 4 CARRY THE DIFFERENCE; the right 3.99 with the left 4 IN PART; both under 2 THEY DO NOT; one 2, one 0 IN PART; no gap refused",
        P.readSwap103(44, 44, 48, 40) === "THE MEDIAN SHAPES CARRY THE DIFFERENCE" && P.readSwap103(44.01, 44, 48, 40) === "IN PART" && P.readSwap103(46.01, 41.99, 48, 40) === "THEY DO NOT" && P.readSwap103(46, 40, 48, 40) === "IN PART" && /above the left's/.test(MSG93(() => P.readSwap103(40, 40, 40, 40))));
    const Lg = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPerCellLeft.json"), "utf8")).geometry, GEO = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8"));
    ok("!! the medians mirrored on the committed data: the left's layer 1 (-x on the left) comes to +x, the right's (+x) to -x in the left's frame", P.mirrorArms(P.armsFromLayers(Lg.model.perLayer))["+x"].layer === 1 && P.mirrorArms(P.armsFromLayers(GEO.model.perLayer))["-x"].layer === 1 && P.armsFromLayers(Lg.model.perLayer)["-x"].layer === 1);
    const blk = SRC93.slice(SRC93.indexOf("// PART 103 (registered first)"), SRC93.indexOf('if (cli.flags.has("--left-field") || cli.flags.has("--left-runner-up")) {   // PART 93'));
    const dR = RUN93("--gf", "--per-cell", "--swap-medians"), dL = RUN93("--gf", "--per-cell", "--swap-medians", "--side", "L"), wG = RUN93("--gf", "--per-cell", "--swap-medians", "--grid"), rS = RUN93("--gf", "--per-cell", "--swap-medians", "--side", "L", "--read"), rd = RUN93("--gf", "--per-cell", "--swap-medians", "--read");
    const has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationSwapRight.json")) && fs.existsSync(path.join(ENG, "brain", "lplc2PopulationSwapLeft.json"));
    ok("!! --swap-medians: each side's dry run names its file; with --grid refused; a read with --side refused", dR.status === 0 && /lplc2PopulationSwapRight\.json/.test(dR.stdout) && /the left side's median shape/.test(dR.stdout) && dL.status === 0 && /lplc2PopulationSwapLeft\.json/.test(dL.stdout)
        && wG.status === 2 && /--swap-medians goes with --gf --per-cell \[--side L\] alone/.test(wG.stderr) && rS.status === 2 && /reads both sides at once/.test(rS.stderr));
    ok(has ? "!! --swap-medians --read prints the reading" : "!! --swap-medians --read before both runs is refused", has ? rd.status === 0 && /READING: /.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write and the read (this block's own source): the medians by Part 70's rule, the other side's mirrored; each cell's own arms swapped; each side's own path and placement; the populations' own theta* against Parts 86 and 91's",
        blk.length > 0 && /medR = P\.armsFromLayers\(R\.perLayer\), medL = P\.armsFromLayers\(Lg\.model\.perLayer\)/.test(blk) && /otherMed = side === "L" \? P\.mirrorArms\(medR\) : P\.mirrorArms\(medL\)/.test(blk) && /ownMed = side === "L" \? medL : medR, otherMed/.test(blk)
        && /sw = P\.swapArms103\(P\.perCellArms\(g, ownPerLayer, "rule"\)\.arms, ownMed, otherMed\)/.test(blk) && /from = side === "L" \? JSON\.parse\(fs\.readFileSync\(path\.join\(ENG, "brain", "lplc2PopulationCalibratedLeftRun\.json"\), "utf8"\)\)\.centre : cal\.population\.centre, to = side === "L" \? P\.LEFT89\.ache : \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}/.test(blk)
        && /P\.placeCellsCalibrated\(cal, side === "L" \? \{ side: "L", centre: loom \} : \{ centre: loom \}\)/.test(blk) && /own = \{ R: JSON\.parse\(fs\.readFileSync\(RIGHT86, "utf8"\)\), L: JSON\.parse\(fs\.readFileSync\(LEFT91, "utf8"\)\) \}/.test(blk) && /P\.readSwap103\(ms\.R, ms\.L, m\.R, m\.L\)/.test(blk));
}
console.log("\n36. PART 104: VON REYN'S TABLE S1, THE UNIT OF ITS LC4 CONSTANTS AND ITS LC4 DELAY");
{
    const TAB = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "vonReyn2017TableS1.json"), "utf8")), c = TAB.constants, K = GF.CONSTANTS;
    ok("!! THE TABLE as read: von Reyn 2017's Table S1, 21 constants and 4 delays; LC4's C11 -0.68, C12 2.6, C13 2.8, C14 0.48 and delta2 10.8 ms; the supplement's hash; the licence",
        /Neuron 94:1190-1204/.test(TAB.citation) && /Table S1/.test(TAB.citation) && /Elsevier/.test(TAB.licence) && TAB.supplementSha256 === "49b1a9e3ff63443e05d3468b6e13ead035f5c569a5a987fe5ee78bb4757ad596" && Object.keys(c).length === 21 && Object.keys(TAB.delaysMs).length === 4
        && c.C11 === -0.68 && c.C12 === 2.6 && c.C13 === 2.8 && c.C14 === 0.48 && TAB.delaysMs.delta2 === 10.8 && TAB.groups["LC4 angular velocity excitation"].join() === "C11,C12,C13,C14" && TAB.groups["LC4 excitation neural delay"].join() === "delta2");
    ok("!! Ache 2019's constants ARE von Reyn's (across the two papers): Ache's C2 to C4 von Reyn's C1 to C3; C5 to C8 and d3 C15 to C18 and delta3; C9 to C11 C19 to C21",
        K.C2 === c.C1 && K.C3 === c.C2 && K.C4 === c.C3 && K.C5 === c.C15 && K.C6 === c.C16 && K.C7 === c.C17 && K.C8 === c.C18 && near(K.d3 * 1000, TAB.delaysMs.delta3, 1e-9) && K.C9 === c.C19 && K.C10 === c.C20 && K.C11 === c.C21);
    const U = Object.fromEntries(P.TABLES1_104.units.map((u) => [u.name, u.perDegS]));
    ok("!! the eight stated units, each as a factor on degrees/s; the ceiling 0.10 mV", P.TABLES1_104.units.length === 8 && Object.isFrozen(P.TABLES1_104) && P.TABLES1_104.reconcile === 0.10 && U["full, degrees/s"] === 1 && U["full, degrees/ms"] === 1e-3
        && near(U["full, radians/s"], 0.017453292519943295, 1e-15) && near(U["full, radians/ms"], 1.7453292519943295e-5, 1e-18) && U["edge, degrees/s"] === 0.5 && U["edge, degrees/ms"] === 5e-4 && near(U["edge, radians/s"], 0.008726646259971648, 1e-15) && near(U["edge, radians/ms"], 8.726646259971648e-6, 1e-18));
    const k0 = 1 / 175, e7 = P.eq7Published104(c, k0), as96 = P.sigmoid96(P.tableAsFit104(c, k0));
    ok("!! eq7Published104 IS equation 7 as rendered (minus C14): rising for C14 above 0, C11 + C12 / 2 at k v = C13; tableAsFit104 the same curve in Part 96's form; a missing constant or a unit of 0 refused",
        near(e7(c.C13 / k0), c.C11 + c.C12 / 2, 1e-12) && e7(2000) > e7(500) && e7(500) > e7(100) && [0, 100, 490, 1500, 9000].every((v) => near(e7(v), as96(v), 1e-12)) && P.tableAsFit104(c, k0).C14 < 0
        && /C13 is missing/.test(MSG93(() => P.eq7Published104({ C11: 0, C12: 1, C14: 1 }, 1))) && /above 0/.test(MSG93(() => P.eq7Published104(c, 0))));
    const vs = [300, 450, 700, 1000, 1500, 3000, 9000], plant = (k) => vs.map((v) => ({ dthetaDegPerS: v, mV: P.eq7Published104(c, k)(v) })), uR = P.unitCheck104(c, plant(Math.PI / 180)), uF = P.unitCheck104(c, plant(1 / 175));
    ok("!! unitCheck104 on planted points: radians/s planted, radians/s the best at RMS 0; a scale of 175 degrees/s planted, the free scale finds it (reported only); every unit's RMS reported; rms104 on no points refused",
        uR.best === "full, radians/s" && uR.bestRmsMV < 1e-12 && uR.units.length === 8 && uR.units.every((u) => u.rmsMV >= uR.bestRmsMV) && near(uF.free.degPerSPerUnit, 175, 0.05) && uF.free.rmsMV < 1e-6 && uF.bestRmsMV > 0.01 && /no points/.test(MSG93(() => P.rms104(e7, []))));
    ok("!! readUnit104 at its edge: 0.10 mV RECONCILES, 0.1001 does not", P.readUnit104(0.10) === "A STATED UNIT RECONCILES THE TABLE WITH THE FIGURE" && P.readUnit104(0.1001) === "NO STATED UNIT DOES");
    const FIGf = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "vonReyn2017Fig7F.json"), "utf8")).fit, sv4 = P.sigmoidScale96(FIGf), st4 = GF.loomStimulus(0.04, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), d2 = TAB.delaysMs.delta2 / 1000;
    const t104 = P.sigmoidLc4Delayed104(st4, FIGf, sv4, d2), t96 = P.sigmoidLc4Of96(st4, FIGf, sv4), tm4 = (st4.start + st4.stop) / 2;
    ok("!! sigmoidLc4Delayed104: Part 96's term with the GIVEN delay (delta2, not Ache's d1): 0 until the stimulus has been on for it, then Part 96's term moved earlier by d1 - delta2; a delay of 0 refused",
        t104(st4.start + d2 - 0.0005) === 0 && t104(st4.start + d2 + 0.0005) > 0 && near(t104(tm4), t96(tm4 + K.d1 - d2), 1e-15) && t104(tm4) !== t96(tm4) && /a delay in seconds/.test(MSG93(() => P.sigmoidLc4Delayed104(st4, FIGf, sv4, 0))));
    const blk = SRC93.slice(SRC93.indexOf("// PART 104 (registered first)"), SRC93.indexOf('if (cli.flags.has("--grid") && cli.flags.has("--lc4-sigmoid")) {   // PART 102'));
    const dry = RUN93("--gf", "--per-cell", "--table-s1"), wS = RUN93("--gf", "--per-cell", "--table-s1", "--side", "L"), wG = RUN93("--gf", "--per-cell", "--table-s1", "--lc4-sigmoid"), rd = RUN93("--gf", "--per-cell", "--table-s1", "--read"), has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfTableS1.json"));
    ok("!! --gf --per-cell --table-s1: the dry run names the table's file, the figure's, brain/lplc2PopulationGfTableS1.json and Part 104; with --side L or --lc4-sigmoid refused", dry.status === 0 && /vonReyn2017TableS1\.json/.test(dry.stdout) && /vonReyn2017Fig7F\.json/.test(dry.stdout) && /lplc2PopulationGfTableS1\.json/.test(dry.stdout) && /Part 104 is registered/.test(dry.stdout)
        && wS.status === 2 && wG.status === 2 && /--table-s1 goes with --gf --per-cell alone/.test(wG.stderr));
    ok(has ? "!! --table-s1 --read prints the unit's reading and (b)'s four" : "!! --table-s1 --read before the run is refused", has ? rd.status === 0 && /READING \(a, the unit\)/.test(rd.stdout) && /READING \(b\) THE PUBLISHED DELAY \(closer\)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write (this block's own source): delta2 from the committed table; the unit check on the table's constants against the figure's drawn points; (b) the figure's constants with their s_v and delta2, the right per-cell population at Ache's position, Ache's own model with the term",
        blk.length > 0 && /d2 = tab\.delaysMs\.delta2 \/ 1000;/.test(blk) && /unit = P\.unitCheck104\(tab\.constants, fig\.check\), reconciled = P\.readUnit104\(unit\.bestRmsMV\) === RECONCILES104/.test(blk) && /lc4Of = \(fitX, sv\) => \(stim\) => P\.sigmoidLc4Delayed104\(stim, fitX, sv, d2\)/.test(blk)
        && /svB = P\.sigmoidScale96\(fig\.fit\), r = perCellCoupled93\(placed, R\.cellOf, "Part 104 \(b\)", lc4Of\(fig\.fit, svB\)\)/.test(blk) && /R = rightPerCellOf93\(\), placed = P\.placeCellsCalibrated\(cal, \{ centre: \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \} \}\);\n    const lc4Of/.test(blk)
        && /acheSigmoid: acheWith\(r\.population, r\.scale, lc4Of\(fig\.fit, svB\)\)/.test(blk) && /lplc2Of: \(t\) => GF\.components\(stim, t\)\.lplc2, lc4Of: lc4For\(stim\)/.test(blk));
    ok("!! (c) only if (a) reconciles, in the reconciling stated unit (not the free scale), on the same population, LPLC2 at Part 59's delay; the read checks (c) against (a) and each population against Part 97's, frame for frame, and reads by Parts 77 and 57",
        /let published = null;\n    if \(reconciled\) \{/.test(blk) && /fitC = P\.tableAsFit104\(tab\.constants, unit\.bestPerDegS\)/.test(blk) && /rowsC = r\.population\.map\(/.test(blk) && /\{ delay: P\.DELAY59, lc4Of: lc4C\(stim\) \}/.test(blk) && /notRun: reconciled \? null : "\(a\) read NO STATED UNIT DOES"/.test(blk)
        && /if \(\(unitReading === RECONCILES104\) !== \(run\.published !== null\)\)/.test(blk) && /same = P\.sameFrames\(a\.population, p97\.population\)/.test(blk) && /P\.readFastest77\(rows, eRead\)/.test(blk) && /P\.readFly57\(rows, eRead\)/.test(blk) && /P\.readCloser57\(rows\)/.test(blk) && /unitReading = P\.readUnit104\(run\.unit\.bestRmsMV\)/.test(blk));
}
console.log("\n37. PART 108: THE CELLS' VARIATION REMOVED");
{
    ok("!! three quarters and a quarter of the gap", P.MEDCELL108.placement === 0.75 && P.MEDCELL108.variation === 0.25 && Object.isFrozen(P.MEDCELL108));
    ok("!! the reading at its edges (own gap 8): 6 PLACEMENT; 5.99 BOTH; 2 VARIATION; 2.01 BOTH; a reversed -3 VARIATION; no own gap refused; a missing median refused",
        P.readMedianCells108(46, 40, 48, 40) === "THE PLACEMENT CARRIES THE GAP" && P.readMedianCells108(45.99, 40, 48, 40) === "BOTH CARRY IT" && P.readMedianCells108(42, 40, 48, 40) === "THE VARIATION CARRIES THE GAP" && P.readMedianCells108(42.01, 40, 48, 40) === "BOTH CARRY IT"
        && P.readMedianCells108(37, 40, 48, 40) === "THE VARIATION CARRIES THE GAP" && /above the left's/.test(MSG93(() => P.readMedianCells108(40, 40, 40, 40))) && /both median-cell medians/.test(MSG93(() => P.readMedianCells108(NaN, 40, 48, 40))));
    const L70 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationLopsidedRun.json"), "utf8")), GEO8 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), Lg8 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPerCellLeft.json"), "utf8")).geometry;
    const a70 = L70.variants.find((v) => v.name === "per-arm").arms, aR = P.armsFromLayers(GEO8.model.perLayer), aL = P.armsFromLayers(Lg8.model.perLayer);
    ok("!! the right's median cell IS Part 70's per-arm cell (its committed arms, arm by arm); the left's median cell in the left's own frame (layer 1 at -x), its arms not the right's",
        ["+x", "-x", "+y", "-y"].every((a) => aR[a].layer === a70[a].layer && aR[a].offset === a70[a].offset && aR[a].radius === a70[a].radius) && aL["-x"].layer === 1 && aR["+x"].layer === 1 && aL["-x"].offset !== aR["+x"].offset);
    const blk = SRC93.slice(SRC93.indexOf("// PART 108 (registered first)"), SRC93.indexOf('if (cli.flags.has("--table-s1")) {   // PART 104'));
    const dR = RUN93("--gf", "--per-cell", "--median-cells"), dL = RUN93("--gf", "--per-cell", "--median-cells", "--side", "L"), wS = RUN93("--gf", "--per-cell", "--median-cells", "--swap-medians"), rS = RUN93("--gf", "--per-cell", "--median-cells", "--side", "L", "--read"), rd = RUN93("--gf", "--per-cell", "--median-cells", "--read");
    const has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationMedianCellsRight.json")) && fs.existsSync(path.join(ENG, "brain", "lplc2PopulationMedianCellsLeft.json"));
    ok("!! --median-cells: each side's dry run names its file and Part 108; with --swap-medians refused; a read with --side refused", dR.status === 0 && /lplc2PopulationMedianCellsRight\.json/.test(dR.stdout) && /Part 108 is registered/.test(dR.stdout) && dL.status === 0 && /lplc2PopulationMedianCellsLeft\.json/.test(dL.stdout)
        && wS.status === 2 && /--median-cells goes with --gf --per-cell \[--side L\] alone/.test(wS.stderr) && rS.status === 2 && /reads both sides at once/.test(rS.stderr));
    ok(has ? "!! --median-cells --read prints the like-for-like check and a reading" : "!! --median-cells --read before both runs is refused", has ? rd.status === 0 && /THE LIKE-FOR-LIKE CHECK/.test(rd.stdout) && /READING: /.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write (this block's own source): each side's OWN medians by Part 70's rule; every counted cell the one median cell, Part 68's field; each side's own path, placement and five positions",
        blk.length > 0 && /const med = side === "L" \? P\.armsFromLayers\(Lg\.model\.perLayer\) : P\.armsFromLayers\(R\.perLayer\), medCell = P\.cellOptionsWith\(\{ arms: med, field: R\.field \}\), cellOf = \(\) => medCell;/.test(blk)
        && /medCell;\n    const from = side === "L" \? JSON\.parse\(fs\.readFileSync\(path\.join\(ENG, "brain", "lplc2PopulationCalibratedLeftRun\.json"\), "utf8"\)\)\.centre : cal\.population\.centre, to = side === "L" \? P\.LEFT89\.ache : \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}/.test(blk)
        && /for \(const f of P\.WHERE75\.fractions\)/.test(blk) && /placed = P\.placeCellsCalibrated\(cal, side === "L" \? \{ side: "L", centre: loom \} : \{ centre: loom \}\), r = perCellCoupled93\(placed, cellOf, `Part 108 \$\{side\} f \$\{f\}`\)/.test(blk));
    ok("!! the read (this block's own source): the right against Part 80's PER-ARM populations frame for frame, the left's counted against Part 91's; NOT LIKE FOR LIKE makes no reading; the own medians from Parts 86 and 91; each side's median over its five positions; the reading's arguments in order",
        /P\.sameFrames\(q\.population, where\.positions\[i\]\.arm\)/.test(blk) && /q\.counted === own\.L\.positions\[i\]\.counted/.test(blk) && /if \(!\(sameR && sameL\)\) \{ console\.log\("\[takeLplc2Population\] READING: NOT LIKE FOR LIKE \(no reading made\)"\); process\.exit\(0\); \}/.test(blk)
        && /own = \{ R: JSON\.parse\(fs\.readFileSync\(RIGHT86, "utf8"\)\), L: JSON\.parse\(fs\.readFileSync\(LEFT91, "utf8"\)\) \}, where/.test(blk) && /mp\[sd\] = P\.quantile\(th, 0\.5\); m\[sd\] = P\.quantile\(th0, 0\.5\);/.test(blk) && /P\.readMedianCells108\(mp\.R, mp\.L, m\.R, m\.L\)/.test(blk));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): peakTable named by a row that holds it.
{
    const fp = { t: [-0.03, -0.02, -0.01], L: [1, 0, 0], C: [0, 1, 0], R: [0, 0, 0] }, g = { steps: 4, step: 0.5, ache: [1, 1] }, T = P.peakTable([fp, fp], g);
    ok("!! peakTable: for each parts set, the peak time at every (wL, wC) on the grid -- (steps + 1) rows of steps + 1, each peakOfWeights(parts, i x step, j x step).t", holds(() =>
        T.length === 2 && T[0].length === 5 && T[0].every((row) => row.length === 5) && T[0].every((row, i) => row.every((v, j) => v === P.peakOfWeights(fp, i * 0.5, j * 0.5).t)) && T[0][4][0] === -0.03 && T[0][0][4] === -0.02));
}

console.log("\n38. PART 110: THE TWO SIDES' PLACEMENTS ABOUT THE LOOM (a reported check)");
{
    const G = P.PLACE110, TRY110 = (f) => { try { return f(); } catch (e) { return null; } };
    ok("!! as registered: bands to 15, 30, 45, 60 and 75; the loom's edge at 45; the 10 % line; D 0.20; 3 of the 5 positions", G.bands.join() === "15,30,45,60,75" && G.edge === 45 && G.ratio === 0.10 && G.ks === 0.20 && G.most === 3 && Object.isFrozen(G) && Object.isFrozen(G.bands));
    const fx = [{ x: 0, y: 0, counted: true }, { x: 3, y: 4, counted: true }, { x: 10, y: 0, counted: true }, { x: 1, y: 0, counted: false }];
    const nn = TRY110(() => P.nearestSpacing110(fx));
    ok("!! nearest spacing: the counted cells only, in the plane as placed, never a cell to itself (5, 5, 8.06); one counted cell refused",
        nn !== null && nn.length === 3 && nn[0] === 5 && nn[1] === 5 && Math.abs(nn[2] - Math.hypot(7, 4)) < 1e-12 && /at least two counted cells/.test(MSG93(() => P.nearestSpacing110([{ x: 0, y: 0, counted: true }, { x: 1, y: 1, counted: false }]))));
    const bd = TRY110(() => P.bandsOf110([0, 15, 15.1, 44, 75, 80].map((d, i) => ({ d, counted: i < 5 }))));
    ok("!! the bands: 0 and 15 in the first, 15.1 in the second, 44 in the third, none in the fourth, 75 in the last; the uncounted left out; densities per 1000 square degrees of the plane; a counted cell past 75 refused",
        bd !== null && bd.map((b) => b.n).join() === "2,1,1,0,1" && bd[0].lo === 0 && bd[4].lo === 60 && Math.abs(bd[0].per1000 - 2000 / (Math.PI * 225)) < 1e-12 && Math.abs(bd[1].per1000 - 1000 / (Math.PI * (900 - 225))) < 1e-12
        && /beyond the last band/.test(MSG93(() => P.bandsOf110([{ d: 75.5, counted: true }]))));
    ok("!! Kolmogorov-Smirnov D: equal samples 0; disjoint 1; half-overlapping 0.5; ties; unequal sizes (1/3 against 1/2); empty refused",
        P.ksD110([1, 2, 3], [3, 2, 1]) === 0 && P.ksD110([1, 2, 3], [4, 5, 6]) === 1 && P.ksD110([1, 2, 3, 4], [3, 4, 5, 6]) === 0.5 && P.ksD110([1, 1, 2], [1, 2, 2]) === 1 / 3 && Math.abs(P.ksD110([1, 2, 3], [2.5, 4]) - 2 / 3) < 1e-12
        && /two non-empty samples/.test(MSG93(() => P.ksD110([], [1]))));
    ok("!! a position's ratio at its edges: 9 of 10 LOWER, 9.01 ALIKE, 11 HIGHER, 10.99 ALIKE; a value of 0 refused",
        P.ratioOf110(9, 10) === "LOWER" && P.ratioOf110(9.01, 10) === "ALIKE" && P.ratioOf110(11, 10) === "HIGHER" && P.ratioOf110(10.99, 10) === "ALIKE" && /two positive values/.test(MSG93(() => P.ratioOf110(0, 10))));
    const a5 = [10, 20, 30, 40, 50], b5 = [20, 30, 40, 50, 60], a10 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], b10 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    ok("!! about the loom at its edge: D 0.20 with the left's median smaller NEARER, larger FARTHER; D 0.10 ALIKE; the medians given",
        P.loomOf110(a5, b5).word === "NEARER" && Math.abs(P.loomOf110(a5, b5).D - 0.2) < 1e-12 && P.loomOf110(a5, b5).mL === 30 && P.loomOf110(a5, b5).mR === 40 && P.loomOf110(b5, a5).word === "FARTHER" && P.loomOf110(a10, b10).word === "ALIKE");
    const W = P.WORDS110;
    ok("!! the readings over five positions: 3 low the first word, 3 high the second, 2 and 2 the third; NEARER counts low and FARTHER high; four words refused; the words as registered",
        P.readMost110(["LOWER", "LOWER", "LOWER", "HIGHER", "HIGHER"], W.density) === "THE LEFT IS DENSER" && P.readMost110(["HIGHER", "ALIKE", "HIGHER", "HIGHER", "LOWER"], W.density) === "THE LEFT IS SPARSER"
        && P.readMost110(["LOWER", "LOWER", "HIGHER", "HIGHER", "ALIKE"], W.columns) === "ALIKE IN COLUMN SPACING" && P.readMost110(["NEARER", "NEARER", "ALIKE", "NEARER", "FARTHER"], W.loom) === "THE LEFT SITS NEARER THE LOOM"
        && P.readMost110(["FARTHER", "FARTHER", "FARTHER", "ALIKE", "ALIKE"], W.loom) === "THE LEFT SITS FARTHER FROM THE LOOM" && /one word per position/.test(MSG93(() => P.readMost110(["LOWER", "LOWER", "LOWER", "LOWER"], W.density)))
        && W.loom[2] === "ALIKE ABOUT THE LOOM" && W.columns[0] === "THE LEFT'S COLUMNS ARE FINER" && W.columns[1] === "THE LEFT'S COLUMNS ARE COARSER" && W.density[2] === "ALIKE IN DENSITY" && Object.isFrozen(W));
    const brute = (a) => { const n0 = a.length, m0 = a[0].length; let best = Infinity; const go = (i, used, s) => { if (i === n0) { best = Math.min(best, s); return; } for (let j = 0; j < m0; j++) if (!used.has(j)) { used.add(j); go(i + 1, used, s + a[i][j]); used.delete(j); } }; go(0, new Set(), 0); return best; };
    const rnd = P.mulberry32(110), hOk = TRY110(() => [[3, 3], [3, 5], [4, 6], [5, 5], [2, 7]].every(([r, c]) => { for (let k = 0; k < 20; k++) { const a = Array.from({ length: r }, () => Array.from({ length: c }, () => Math.round(rnd() * 50))), col = P.hungarian110(a); if (new Set(col).size !== r || col.some((j) => j < 0 || j >= c) || Math.abs(col.reduce((s, j, i) => s + a[i][j], 0) - brute(a)) > 1e-9) return false; } return true; }));
    ok("!! the Hungarian method IS the least total by brute force (100 seeded fixtures, square and wide, ties included), each row its own column; more rows than columns refused", hOk === true && /0 < n <= m/.test(MSG93(() => P.hungarian110([[1], [2]]))));
    ok("!! the great-circle angle: a quarter turn in azimuth and in elevation is 90; a direction to itself 0", Math.abs(P.angleBetween110({ az: 0, el: 0 }, { az: 90, el: 0 }) - 90) < 1e-9 && Math.abs(P.angleBetween110({ az: 30, el: 0 }, { az: 30, el: 90 }) - 90) < 1e-9 && P.angleBetween110({ az: 50, el: 11 }, { az: 50, el: 11 }) === 0);
    const cx = (bodyId, side, az, el, extra = {}) => ({ bodyId, type: "LPLC2", side, at: "lop", az, el, inside: true, ...extra });
    const fc = { cells: [cx(1, "R", 10, 0), cx(2, "R", 20, 0), cx(3, "R", 15, 0, { inside: false }), cx(9, "R", 12, 0, { type: "LC4", at: "lo" }), cx(4, "L", -20.5, 0), cx(5, "L", -10.2, 0), cx(6, "L", -50, 0), cx(7, "L", -11, 0, { at: "lo" })] };
    const pm = TRY110(() => P.pairMirrored110(fc));
    ok("!! the mirrored pairing on fixtures: the left mirrored (azimuth negated); 1 with 5 and 2 with 4; 6 left over at its mirrored azimuth; cells outside the map, LC4 and the lobula left out",
        pm !== null && pm.nRight === 2 && pm.nLeft === 3 && pm.pairs.length === 2 && pm.pairs.some((q) => q.right === 1 && q.left === 5 && Math.abs(q.deg - 0.2) < 1e-9) && pm.pairs.some((q) => q.right === 2 && q.left === 4 && Math.abs(q.deg - 0.5) < 1e-9)
        && pm.leftover.length === 1 && pm.leftover[0].bodyId === 6 && pm.leftover[0].side === "L" && pm.leftover[0].az === 50);
    const cal48 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8"));
    const pr = TRY110(() => P.pairMirrored110(cal48));
    ok("!! on Part 48's run (counts only, seen before Part 110): 88 right with 93 left, 88 pairs, each body once, 5 left over on the left",
        pr !== null && pr.nRight === 88 && pr.nLeft === 93 && pr.pairs.length === 88 && new Set(pr.pairs.map((q) => q.right)).size === 88 && new Set(pr.pairs.map((q) => q.left)).size === 88 && pr.leftover.length === 5 && pr.leftover.every((c) => c.side === "L" && !pr.pairs.some((q) => q.left === c.bodyId)));
    const blk = SRC93.slice(SRC93.indexOf("// PART 110 (registered first)"), SRC93.indexOf('if (cli.flags.has("--median-cells")) {   // PART 108'));
    const d0 = RUN93("--calibrated", "--placements"), dG = RUN93("--calibrated", "--placements", "--gf"), dA = RUN93("--placements"), dS = RUN93("--calibrated", "--placements", "--side", "L"), rd = RUN93("--calibrated", "--placements", "--read");
    const has = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationPlacementCheck.json"));
    ok("!! --calibrated --placements: the dry run names its file and Part 110; with --gf, without --calibrated, or with --side refused",
        d0.status === 0 && /lplc2PopulationPlacementCheck\.json/.test(d0.stdout) && /Part 110 is registered/.test(d0.stdout) && dG.status === 2 && /--placements goes with --calibrated alone/.test(dG.stderr) && dA.status === 2 && dS.status === 2);
    ok(has ? "!! --placements --read prints the like-for-like check and the three readings" : "!! --placements --read before the run is refused", has ? rd.status === 0 && /THE LIKE-FOR-LIKE CHECK/.test(rd.stdout) && /READING: /.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr));
    ok("!! the write (this block's own source): each side's own path and placement, as Part 108; every cell's degrees a column from Part 48's record; the pairing on Part 48's run, each left-over cell's distance from Ache's position",
        blk.length > 0 && /const from = side === "L" \? leftCentre : cal\.population\.centre, to = side === "L" \? P\.LEFT89\.ache : \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}, positions = \[\];/.test(blk)
        && /leftCentre = JSON\.parse\(fs\.readFileSync\(path\.join\(ENG, "brain", "lplc2PopulationCalibratedLeftRun\.json"\), "utf8"\)\)\.centre;/.test(blk) && /for \(const f of P\.WHERE75\.fractions\)/.test(blk)
        && /placed = P\.placeCellsCalibrated\(cal, side === "L" \? \{ side: "L", centre: loom \} : \{ centre: loom \}\);/.test(blk) && /degPerCol: degOf\.get\(c\.bodyId\)/.test(blk) && /\[c\.bodyId, c\.degPerCol\]/.test(blk)
        && /const pairing = P\.pairMirrored110\(cal\), ache = \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el \};/.test(blk) && /fromAche: P\.angleBetween110\(c, ache\)/.test(blk));
    ok("!! the read (this block's own source): the counted against Parts 86 and 91's at every position; NOT LIKE FOR LIKE makes no reading; the left against the right at the same fraction; density on the spacing, about the loom on the distances, columns on the degrees a column; the words in order",
        /q\.f === own\[sd\]\.positions\[i\]\.f && q\.counted === own\[sd\]\.positions\[i\]\.counted/.test(blk) && /own = \{ R: JSON\.parse\(fs\.readFileSync\(RIGHT86, "utf8"\)\), L: JSON\.parse\(fs\.readFileSync\(LEFT91, "utf8"\)\) \}/.test(blk)
        && /if \(!same\) \{ console\.log\("\[takeLplc2Population\] READING: NOT LIKE FOR LIKE \(no reading made\)"\); process\.exit\(0\); \}/.test(blk) && /const r = stats\.R\[i\], l = stats\.L\[i\], lo = P\.loomOf110\(l\.d, r\.d\);/.test(blk)
        && /dens\.push\(P\.ratioOf110\(l\.nn, r\.nn\)\); loom\.push\(lo\.word\); cols\.push\(P\.ratioOf110\(l\.deg, r\.deg\)\);/.test(blk) && /nn: P\.quantile\(P\.nearestSpacing110\(q\.cells\), 0\.5\), d: c\.map\(\(x\) => x\.d\), deg: P\.quantile\(c\.map\(\(x\) => x\.degPerCol\), 0\.5\)/.test(blk)
        && /P\.readMost110\(dens, P\.WORDS110\.density\)\}; \$\{P\.readMost110\(loom, P\.WORDS110\.loom\)\}; \$\{P\.readMost110\(cols, P\.WORDS110\.columns\)\}/.test(blk));
}
console.log("\n39. PART 112 (THE NOTE'S PART 114): THE PLACEMENTS EXCHANGED, AND THE MEDIAN CELLS CROSSED");
{
    const E = P.EXCH112, TRY112 = (f) => { try { return f(); } catch (e) { return null; } };
    ok("!! as registered: Part 103's half and quarter for (I); Part 108's three quarters and a quarter for (II)", E.half === 0.5 && E.quarter === 0.25 && E.placement === 0.75 && E.shape === 0.25 && Object.isFrozen(E));
    ok("!! (I)'s reading at its edges (own 48 and 40): both moved by 4 CARRIES; the right by 3.99 IN PART; both under 2 IT DOES NOT; the right by exactly 2 IN PART; both away IT DOES NOT; no gap refused; a missing median refused",
        P.readExchange112(44, 44, 48, 40) === "THE PLACEMENT CARRIES THE DIFFERENCE" && P.readExchange112(44.01, 44, 48, 40) === "IN PART" && P.readExchange112(46.01, 41.99, 48, 40) === "IT DOES NOT" && P.readExchange112(46, 41.99, 48, 40) === "IN PART"
        && P.readExchange112(49, 39, 48, 40) === "IT DOES NOT" && P.readExchange112(44, 43.99, 48, 40) === "IN PART" && /above the left's/.test(MSG93(() => P.readExchange112(40, 40, 40, 40))) && /both exchanged medians/.test(MSG93(() => P.readExchange112(NaN, 40, 48, 40))));
    const ef = TRY112(() => P.crossedEffects112(41, 35, 38, 37));
    ok("!! (II)'s two-by-two on a fixture (41, 35, 38, 37): the gap 6, the placement's effect 3.5, the shape's 2.5, summing to the gap; the interaction 1; a missing median refused",
        ef !== null && ef.gap === 6 && ef.placement === 3.5 && ef.shape === 2.5 && ef.placement + ef.shape === ef.gap && ef.interaction === 1 && /four medians/.test(MSG93(() => P.crossedEffects112(41, 35, NaN, 37))));
    ok("!! (II)'s reading at its edges (gap 8): the placement's effect 6 PLACEMENT; 5.99 BOTH; 2 SHAPE; 2.01 BOTH; negative SHAPE; no gap refused",
        P.readCrossed112(48, 40, 46, 42) === "IN THE MEDIAN CELLS, THE PLACEMENT CARRIES THE GAP" && P.readCrossed112(48, 40, 45.99, 42) === "BOTH CARRY IT" && P.readCrossed112(48, 40, 42, 46) === "IN THE MEDIAN CELLS, THE SHAPE CARRIES THE GAP"
        && P.readCrossed112(48, 40, 42.02, 46) === "BOTH CARRY IT" && P.readCrossed112(48, 40, 40, 48) === "IN THE MEDIAN CELLS, THE SHAPE CARRIES THE GAP" && /above theta\(L, L\)/.test(MSG93(() => P.readCrossed112(40, 40, 40, 40))));
    const cx2 = (bodyId, side, az, el, extra = {}) => ({ bodyId, type: "LPLC2", side, at: "lop", az, el, inside: true, ...extra });
    const pf = TRY112(() => P.exchangePlan112({ cells: [cx2(1, "R", 10, 0), cx2(2, "R", 20, 0), cx2(3, "R", 60, 0, { inside: false }), cx2(4, "L", -20.5, 0), cx2(5, "L", -10.2, 0), cx2(6, "L", -50, 0)] }));
    ok("!! (I)'s plan on fixtures: right 1 holds left 5 and right 2 left 4; left 5 and 4 hold right 1 and 2; the unpaired left 6 holds the right cell nearest it (2, 30 degrees; the outside right cell at 60 is not one); a right larger than the left refused",
        pf !== null && pf.leftOfRight.get(1) === 5 && pf.leftOfRight.get(2) === 4 && pf.leftOfRight.size === 2 && pf.rightOfLeft.get(5) === 1 && pf.rightOfLeft.get(4) === 2 && pf.rightOfLeft.get(6) === 2 && pf.fill.length === 1 && Math.abs(pf.fill[0].deg - 30) < 1e-9 && pf.leftover.join() === "6"
        && /a left with more cells than the right/.test(MSG93(() => P.exchangePlan112({ cells: [cx2(1, "R", 10, 0), cx2(2, "R", 20, 0), cx2(5, "L", -10.2, 0)] }))));
    const cal12 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8")), pl = TRY112(() => P.exchangePlan112(cal12));
    ok("!! (I)'s plan on Part 48's run: every right slot a left cell, every left slot a right cell; the 5 filled slots ARE Part 111's left-over cells (520764, 22557, 33303, 29702, 25136), each holding a right cell",
        pl !== null && pl.leftOfRight.size === 88 && pl.rightOfLeft.size === 93 && new Set(pl.leftOfRight.values()).size === 88 && pl.fill.length === 5 && pl.leftover.slice().sort((a, b) => a - b).join() === "22557,25136,29702,33303,520764"
        && pl.fill.every((q) => pl.rightOfLeft.get(q.left) === q.right && pl.leftOfRight.has(q.right)));
    const W = L.FRAME.w, mir = (idx) => idx.map((i) => Math.floor(i / W) * W + (W - 1 - (i % W))).sort((a, b) => a - b), eqSet = (a, b) => a.length === b.length && a.slice().sort((x, y) => x - y).every((v, i) => v === b[i]);
    const GEO12 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), F12 = P.builtCellValues(GEO12, JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), "utf8"))).field;
    const mirOk = (arms) => { const a = P.cellOptionsWith({ arms, field: F12 }), b = P.cellOptionsWith({ arms: P.mirrorArms(arms), field: F12 }), sw = { "+x": "-x", "-x": "+x", "+y": "+y", "-y": "-y" };
        return ["+x", "-x", "+y", "-y"].every((k) => eqSet(b.M[k], mir(a.M[sw[k]])) && eqSet(b.opts.lpi.territories[k], mir(a.opts.lpi.territories[sw[k]])) && eqSet(b.opts.tangential.territories[k], mir(a.opts.tangential.territories[sw[k]]))) && a.M["+x"].length > 0; };
    const lop12 = GEO12.cells.find((c) => c.layers && Object.values(c.layers).every((q) => q && q.used));
    ok("!! THE MIRROR: a cell with its arms mirrored (+x and -x exchanged) has sub-fields and inhibitory territories that ARE the original's mirror image, pixel for pixel -- the right's median cell (Part 70's per-arm cell) and a per-cell cell with all four layers its own; mirrored twice IS the original",
        TRY112(() => mirOk(P.armsFromLayers(GEO12.model.perLayer))) === true && !!lop12 && TRY112(() => mirOk(P.perCellArms(lop12, GEO12.model.perLayer, "rule").arms)) === true
        && JSON.stringify(P.mirrorArms(P.mirrorArms(P.armsFromLayers(GEO12.model.perLayer)))) === JSON.stringify(P.armsFromLayers(GEO12.model.perLayer)));
    const bx = SRC93.slice(SRC93.indexOf("// PART 112 (I) (registered first)"), SRC93.indexOf('if (cli.flags.has("--crossed-medians")) {   // PART 112 (II)')), bc = SRC93.slice(SRC93.indexOf("// PART 112 (II) (registered first)"), SRC93.indexOf('if (cli.flags.has("--placements")) {   // PART 110'));
    const xR = RUN93("--gf", "--per-cell", "--exchange"), xL = RUN93("--gf", "--per-cell", "--exchange", "--side", "L"), cR = RUN93("--gf", "--per-cell", "--crossed-medians"), cL = RUN93("--gf", "--per-cell", "--crossed-medians", "--side", "L");
    const xP = RUN93("--gf", "--per-cell", "--exchange", "--placements"), xC = RUN93("--gf", "--per-cell", "--exchange", "--crossed-medians"), xG = RUN93("--per-cell", "--exchange"), xS = RUN93("--gf", "--per-cell", "--exchange", "--side", "L", "--read"), cS = RUN93("--gf", "--per-cell", "--crossed-medians", "--side", "L", "--read");
    ok("!! the dry runs name their four files and Part 112; --exchange with --placements, with --crossed-medians or without --gf refused; a read with --side refused, both commands",
        xR.status === 0 && /lplc2PopulationExchangeAtRight\.json/.test(xR.stdout) && /Part 112 is registered/.test(xR.stdout) && xL.status === 0 && /lplc2PopulationExchangeAtLeft\.json/.test(xL.stdout) && cR.status === 0 && /lplc2PopulationCrossedMediansRight\.json/.test(cR.stdout) && cL.status === 0 && /lplc2PopulationCrossedMediansLeft\.json/.test(cL.stdout)
        && xP.status === 2 && /--exchange goes with --gf --per-cell \[--side L\] alone/.test(xP.stderr) && xC.status === 2 && xG.status === 2 && xS.status === 2 && /reads both placements at once/.test(xS.stderr) && cS.status === 2 && /reads both placements at once/.test(cS.stderr));
    const hasX = ["ExchangeAtRight", "ExchangeAtLeft"].every((f) => fs.existsSync(path.join(ENG, "brain", `lplc2Population${f}.json`))), hasC = ["CrossedMediansRight", "CrossedMediansLeft"].every((f) => fs.existsSync(path.join(ENG, "brain", `lplc2Population${f}.json`)));
    const rX = RUN93("--gf", "--per-cell", "--exchange", "--read"), rC = RUN93("--gf", "--per-cell", "--crossed-medians", "--read");
    ok(hasX ? "!! --exchange --read prints the like-for-like check and a reading" : "!! --exchange --read before both runs is refused", hasX ? rX.status === 0 && /THE LIKE-FOR-LIKE CHECK/.test(rX.stdout) && /READING: /.test(rX.stdout) : rX.status === 2 && /does not exist/.test(rX.stderr));
    ok(hasC ? "!! --crossed-medians --read prints the like-for-like check and a reading" : "!! --crossed-medians --read before both runs is refused", hasC ? rC.status === 0 && /THE LIKE-FOR-LIKE CHECK/.test(rC.stdout) && /READING: /.test(rC.stdout) : rC.status === 2 && /does not exist/.test(rC.stderr));
    ok("!! (I)'s write (its block's own source): each right slot its paired left cell's own arms mirrored; each left slot its paired (or nearest) right cell's own arms mirrored; Part 68's field; each placement's own path and positions; (B') the filled slots removed; the filled slots counted",
        bx.length > 0 && /const id = plan\.leftOfRight\.get\(c\.bodyId\); if \(id === undefined\) throw new Error\(`no left cell for right slot \$\{c\.bodyId\}`\); built\.set\(c\.bodyId, P\.cellOptionsWith\(\{ arms: P\.mirrorArms\(Lc\.armsOf\(id\)\), field: R\.field \}\)\);/.test(bx)
        && /const id = plan\.rightOfLeft\.get\(c\.bodyId\), g = R\.byId\.get\(id\);/.test(bx) && /P\.cellOptionsWith\(\{ arms: P\.mirrorArms\(P\.perCellArms\(g, R\.perLayer, "rule"\)\.arms\), field: R\.field \}\)/.test(bx) && /Lc = leftPerCellOf93\(R\.field\), plan = P\.exchangePlan112\(cal\)/.test(bx)
        && /const cellOf = side === "R"\n/.test(bx) && /to = side === "L" \? P\.LEFT89\.ache : \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}, positions = \[\], dropped = \[\];/.test(bx) && /from = side === "L" \? JSON\.parse\(fs\.readFileSync\(path\.join\(ENG, "brain", "lplc2PopulationCalibratedLeftRun\.json"\), "utf8"\)\)\.centre : cal\.population\.centre, to/.test(bx)
        && /placed = P\.placeCellsCalibrated\(cal, side === "L" \? \{ side: "L", centre: loom \} : \{ centre: loom \}\), r = perCellCoupled93\(placed, cellOf, `Part 112 \(\$\{side === "L" \? "B" : "A"\}\) f \$\{f\}`\);/.test(bx)
        && /perCellCoupled93\(\{ \.\.\.placed, cells: placed\.cells\.filter\(\(c\) => !filled\.has\(c\.bodyId\)\) \}, cellOf, `Part 112 \(B'\) f \$\{f\}`\)/.test(bx) && /filledCounted: placed\.cells\.filter\(\(c\) => c\.counted && filled\.has\(c\.bodyId\)\)\.length/.test(bx) && /filled = new Set\(plan\.leftover\)/.test(bx));
    ok("!! (I)'s read (its block's own source): the counted against Parts 86 and 91's at every position; NOT LIKE FOR LIKE makes no reading; the own medians from Parts 86 and 91; the reading's arguments in order (B the right's cells, A the left's)",
        /q\.f === own\[sd\]\.positions\[i\]\.f && q\.counted === own\[sd\]\.positions\[i\]\.counted/.test(bx) && /own = \{ R: JSON\.parse\(fs\.readFileSync\(RIGHT86, "utf8"\)\), L: JSON\.parse\(fs\.readFileSync\(LEFT91, "utf8"\)\) \};/.test(bx)
        && /if \(!same\) \{ console\.log\("\[takeLplc2Population\] READING: NOT LIKE FOR LIKE \(no reading made\)"\); process\.exit\(0\); \}/.test(bx) && /mx\[sd\] = P\.quantile\(th, 0\.5\); m\[sd\] = P\.quantile\(th0, 0\.5\);/.test(bx) && /th0 = own\[sd\]\.positions\.map\(\(q\) => thOf112\(q\.population\)\)/.test(bx) && /P\.readExchange112\(mx\.L, mx\.R, m\.R, m\.L\)/.test(bx));
    ok("!! (II)'s write (its block's own source): the OTHER side's median cell (Part 70's rule) mirrored, one cell for every counted slot, Part 68's field; each placement's own path and positions",
        bc.length > 0 && /const med = P\.mirrorArms\(side === "L" \? P\.armsFromLayers\(R\.perLayer\) : P\.armsFromLayers\(Lg\.model\.perLayer\)\), medCell = P\.cellOptionsWith\(\{ arms: med, field: R\.field \}\), cellOf = \(\) => medCell;/.test(bc)
        && /from = side === "L" \? JSON\.parse\(fs\.readFileSync\(path\.join\(ENG, "brain", "lplc2PopulationCalibratedLeftRun\.json"\), "utf8"\)\)\.centre : cal\.population\.centre, to = side === "L" \? P\.LEFT89\.ache : \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}, positions = \[\];\n    for/.test(bc)
        && /placed = P\.placeCellsCalibrated\(cal, side === "L" \? \{ side: "L", centre: loom \} : \{ centre: loom \}\), r = perCellCoupled93\(placed, cellOf, `Part 112 \(\$\{side === "L" \? "D" : "C"\}\) f \$\{f\}`\);/.test(bc));
    ok("!! (II)'s read (its block's own source): the counted against Part 108's at every position; NOT LIKE FOR LIKE makes no reading; theta(R, R) and theta(L, L) from Part 108's files; the reading's arguments in order",
        /p108Of = \(sd\) => path\.join\(ENG, "brain", sd === "L" \? "lplc2PopulationMedianCellsLeft\.json" : "lplc2PopulationMedianCellsRight\.json"\)/.test(bc) && /q\.f === p108\[sd\]\.positions\[i\]\.f && q\.counted === p108\[sd\]\.positions\[i\]\.counted/.test(bc)
        && /if \(!same\) \{ console\.log\("\[takeLplc2Population\] READING: NOT LIKE FOR LIKE \(no reading made\)"\); process\.exit\(0\); \}\n        const e = P\.crossedEffects112/.test(bc) && /mc\[sd\] = P\.quantile\(th, 0\.5\); m8\[sd\] = P\.quantile\(th8, 0\.5\);/.test(bc) && /th8 = p108\[sd\]\.positions\.map\(\(q\) => thOf112\(q\.population\)\)/.test(bc) && /P\.readCrossed112\(m8\.R, m8\.L, mc\.R, mc\.L\)/.test(bc));
}
console.log("\n40. PART 116: THE RIGHT EYE UNDER R0 -- DO ITS LAYERS POINT AS THE FLY'S?");
{
    const O = P.ORIENT116, TRY116 = (f) => { try { return f(); } catch (e) { return null; } }, C = await import("./flyLatticeCalibration.mjs");
    const GEO16 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), q = (east, north) => ({ east, north }), four = (a, b, c, d) => ({ 1: a, 2: b, 3: c, 4: d });
    ok("!! as registered: R0 + (-18, -22) (Part 47's DRA choice); the fly's arms layer 1 +x (the back on the right eye), 2 -x, 3 +y (up), 4 -y; the reproduction to 1e-9",
        O.r0.g === "R0" && O.r0.t[0] === -18 && O.r0.t[1] === -22 && O.fly[1] === "+x" && O.fly[2] === "-x" && O.fly[3] === "+y" && O.fly[4] === "-y" && O.tol === 1e-9 && Object.isFrozen(O) && Object.isFrozen(O.fly) && Object.isFrozen(O.r0.t));
    ok("!! a layer's arm, Part 70's rule: Part 66's four committed medians take +x, -x, +y, -y as armsFromLayers does; a tie goes to x; zero is +; a small y wins over a smaller x; a missing component refused",
        [1, 2, 3, 4].every((L0) => P.armOf116(GEO16.model.perLayer[L0]) === O.fly[L0]) && Object.entries(P.armsFromLayers(GEO16.model.perLayer)).every(([arm, a]) => P.armOf116(GEO16.model.perLayer[a.layer]) === arm)
        && P.armOf116(q(3, 3)) === "+x" && P.armOf116(q(-3, 3)) === "-x" && P.armOf116(q(0, 0)) === "+x" && P.armOf116(q(0.1, -0.2)) === "-y" && P.armOf116(q(-0.2, 0.1)) === "-x" && /finite east and north/.test(MSG93(() => P.armOf116(q(NaN, 1)))));
    ok("!! the reading: Part 66's medians AS THE FLY'S; layers 1 and 2 exchanged MIRRORED; 3 and 4 exchanged MIRRORED; Part 100's R5 table TURNED; layer 1 on y with 2 on x SCATTERED; two layers on one arm, both on their axis, MIRRORED; all four on y SCATTERED; layer 4 alone up MIRRORED; a missing layer refused",
        P.readLayers116(GEO16.model.perLayer) === "THE LAYERS POINT AS THE FLY'S" && P.readLayers116(four(q(-8, 0), q(8, 0), q(0, 6), q(0, -6))) === "THE LAYERS ARE MIRRORED" && P.readLayers116(four(q(8, 0), q(-8, 0), q(0, -6), q(0, 6))) === "THE LAYERS ARE MIRRORED"
        && P.readLayers116(four(q(4.3, 8.6), q(-2.2, -8.4), q(-6.2, 2.9), q(8.5, -1.4))) === "THE LAYERS ARE TURNED" && P.readLayers116(four(q(0, 8), q(-8, 0), q(0, 6), q(0, -6))) === "THE LAYERS ARE SCATTERED"
        && P.readLayers116(four(q(8, 0), q(7, 0), q(0, 6), q(0, -6))) === "THE LAYERS ARE MIRRORED" && P.readLayers116(four(q(8, 0), q(-8, 0), q(0, 6), q(0, -6))) === "THE LAYERS POINT AS THE FLY'S" && P.readLayers116(four(q(0, 8), q(0, -8), q(0, 6), q(0, -6))) === "THE LAYERS ARE SCATTERED" && P.readLayers116(four(q(8, 0), q(-8, 0), q(0, 6), q(0, 6))) === "THE LAYERS ARE MIRRORED" && /layer 3 is missing/.test(MSG93(() => P.readLayers116({ 1: q(8, 0), 2: q(-8, 0), 4: q(0, -6) }))));
    ok("!! the angle off an arm: along it 0; across 90; against 180; the diagonal 45; (3, -4) off -y 36.87; no offset and no arm refused",
        P.angleOff116(q(1, 0), "+x") === 0 && Math.abs(P.angleOff116(q(0, 2), "+x") - 90) < 1e-9 && Math.abs(P.angleOff116(q(-1, 0), "+x") - 180) < 1e-9 && Math.abs(P.angleOff116(q(1, 1), "+y") - 45) < 1e-9 && Math.abs(P.angleOff116(q(3, -4), "-y") - Math.acos(0.8) * 180 / Math.PI) < 1e-9
        && /zero offset/.test(MSG93(() => P.angleOff116(q(0, 0), "+x"))) && /no arm/.test(MSG93(() => P.angleOff116(q(1, 0), "x"))));
    const cellL = (L0, east, north, used = true) => ({ layers: { [L0]: { used, east, north } } }), sh = TRY116(() => P.shareAsFly116([cellL(1, 5, 1), cellL(1, -5, 1), cellL(1, 5, 1, false), cellL(4, 0.1, -3)])), sh66 = TRY116(() => P.shareAsFly116(GEO16.cells));
    ok("!! the share as the fly's: on fixtures layer 1 used by 2, 1 as the fly's (an unused layer not counted); layer 4 1 of 1; layer 3 none; on Part 66's cells every layer's count IS its model's",
        sh !== null && sh[1].n === 2 && sh[1].asFly === 1 && sh[4].n === 1 && sh[4].asFly === 1 && sh[3].n === 0 && sh[3].asFly === 0 && sh66 !== null && [1, 2, 3, 4].every((L0) => sh66[L0].n === GEO16.model.perLayer[L0].n));
    const cp = () => JSON.parse(JSON.stringify(GEO16.cells)), used0 = GEO16.cells.findIndex((c) => c.layers[1].used), nudge = (d) => { const a = cp(); a[used0].layers[1].east += d; return a; };
    const flip = () => { const a = cp(); a[used0].layers[1].used = false; return a; }, swap = () => { const a = cp(); [a[0], a[1]] = [a[1], a[0]]; return a; }, sites = () => { const a = cp(); a[0].sites += 1; return a; }, outs = () => { const a = cp(); a[0].outsideSites += 1; return a; }, ids = () => { const a = cp(); a[0].bodyId = -1; return a; };
    ok("!! the reproduction check: Part 66's cells against a copy hold; an east 2e-9 off fails and 5e-10 off holds; a layer's use flipped, two cells swapped, a cell dropped, its sites, its outside sites or its body id changed each fail",
        P.sameGeometry116(cp(), GEO16.cells) && !P.sameGeometry116(nudge(2e-9), GEO16.cells) && P.sameGeometry116(nudge(5e-10), GEO16.cells) && !P.sameGeometry116(flip(), GEO16.cells) && !P.sameGeometry116(swap(), GEO16.cells)
        && !P.sameGeometry116(cp().slice(1), GEO16.cells) && !P.sameGeometry116(sites(), GEO16.cells) && !P.sameGeometry116(outs(), GEO16.cells) && !P.sameGeometry116(ids(), GEO16.cells) && used0 >= 0);
    const col = (h0, h1, dir, dra = false) => ({ hex: [h0, h1], dir, dra }), fm = C.makeMap([col(0, 0, [1, 0, 0], true), col(1, 0, [0.9, -0.1, 0]), col(0, 1, [0.9, 0, 0.1], true), col(1, 1, [0.8, -0.1, 0.1])]);
    const sideT = (name, t) => ({ asGiven: true, T: { g: C.SYMMETRIES.find((x) => x.name === name), t } }), d0 = TRY116(() => P.draOf116(C, fm, sideT("R0", [0, 0]), [[0, 0], [1, 0], [5, 5]], [[0, 0], [2, 0], [1, 1]])), d1 = TRY116(() => P.draOf116(C, fm, sideT("R0S", [0, 0]), [[0, 0], [1, 0], [5, 5]], [[1, 0]]));
    ok("!! the DRA count on a fixture map (4 columns, 2 DRA): under R0 one of three DRA columns on (one on a column that is not DRA, one off the map), mean distance 1 (0, 2 and 1), 2 of 4 covered; under R0S the column (1, 0) lands on the DRA (0, 1); an empty set refused",
        d0 !== null && d0.on === 1 && d0.of === 3 && Math.abs(d0.meanDist - 1) < 1e-12 && d0.cover === 2 && d0.zhao === 4 && d1 !== null && d1.on === 1 && d1.meanDist === 0 && d1.cover === 2 && /an empty set/.test(MSG93(() => P.draOf116(C, fm, sideT("R0", [0, 0]), [], [[0, 0]]))));
    const data16 = { cells: [{ bodyId: 1, type: "LPLC2", side: "R", lop: { x: 0.5, y: 0.25 } }, { bodyId: 2, type: "LPLC2", side: "R" }, { bodyId: 3, type: "LPLC2", side: "L", lop: { x: 0.5, y: 0.25 } }, { bodyId: 4, type: "LC4", side: "R", lop: { x: 0.5, y: 0.25 } }] };
    const rc = TRY116(() => P.rightCellsUnder116(C, fm, sideT("R0", [0, 0]), data16)), lc = TRY116(() => P.leftCellsUnder(C, fm, sideT("R0", [0, 0]), data16)), direct = C.cellAngles(fm, sideT("R0", [0, 0]), [0.5, 0.25], false);
    ok("!! the right cells under an orientation: only right LPLC2 cells with a lobula plate centroid; not mirrored (the azimuth IS cellAngles' unmirrored one, the left's the negative of it)",
        rc !== null && rc.length === 1 && rc[0].bodyId === 1 && rc[0].side === "R" && rc[0].at === "lop" && rc[0].az === direct.az && rc[0].el === direct.el && rc[0].inside === true && direct.az !== 0 && lc !== null && lc.length === 1 && lc[0].az === -direct.az);
    const bo = SRC93.slice(SRC93.indexOf("// PART 116 (registered first)"), SRC93.indexOf('if (cli.flags.has("--exchange")) {   // PART 112 (I)'));
    const oD = RUN93("--calibrated", "--orientation"), oG = RUN93("--calibrated", "--orientation", "--gf"), oP = RUN93("--calibrated", "--orientation", "--placements"), oS = RUN93("--calibrated", "--orientation", "--side", "R"), oC = RUN93("--orientation");
    const oE = RUN93("--calibrated", "--orientation", "--write"), oI = RUN93("--calibrated", "--orientation", "--write", "--eyemap", path.join(ENG, "brain", "lplc2Population.mjs")), oRW = RUN93("--calibrated", "--orientation", "--read", "--write");
    ok("!! the command: the dry run names its file and Part 116; --orientation with --gf, with --placements, with --side or without --calibrated refused; a write without --eyemap, or with one inside the repository, refused; --read with --write refused",
        oD.status === 0 && /lplc2PopulationRightOrientation\.json/.test(oD.stdout) && /Part 116 is registered/.test(oD.stdout) && /R0 \+ \(-18,-22\)/.test(oD.stdout) && oG.status === 2 && /--orientation goes with --calibrated alone/.test(oG.stderr) && oP.status === 2 && /--orientation goes with --calibrated alone/.test(oP.stderr)
        && oS.status === 2 && /--orientation goes with --calibrated alone/.test(oS.stderr) && oC.status === 2 && oE.status === 2 && /needs --eyemap/.test(oE.stderr) && oI.status === 2 && /inside this repository/.test(oI.stderr) && oRW.status === 2 && /--read and --write together/.test(oRW.stderr));
    ok("!! the write (its block's own source): Part 48's right fit recomputed and held to the record; R0 the symmetry named R0 at (-18, -22); Part 65's direction rule unmirrored; the right's own sub-fields; the right centre unmirrored; the DRA from the right's landmarks",
        bo.length > 0 && /const A = C\.alignSide48\(lm\.mi1Columns\.R, lm\.draColumns\.R, map\), rec = cal\.sides\.R\.fit;\n    if \(!A\.fit \|\| A\.fit\.g !== rec\.g \|\| A\.fit\.t\[0\] !== rec\.t\[0\] \|\| A\.fit\.t\[1\] !== rec\.t\[1\]\) \{/.test(bo)
        && /const g0 = C\.SYMMETRIES\.find\(\(s\) => s\.name === O\.r0\.g\);/.test(bo) && /const B = \{ asGiven: true, T: \{ g: g0, t: \[O\.r0\.t\[0\], O\.r0\.t\[1\]\] \} \};/.test(bo)
        && /const d = C\.directionAt\(map, C\.mapPoint\(side\.T, C\.conv\(side, \[x, y\]\)\)\); memo\.set\(k, \{ dir: d\.dir, inside: d\.inside \}\);/.test(bo) && /subIn = path\.join\(ENG, "vendor", "male-cns", "lplc2-lop-subfields\.json"\)/.test(bo)
        && /return sub\.cells\.map\(\(c\) => \(\{ bodyId: c\.bodyId, \.\.\.P\.subfieldGeometry\(c\.counts, dirOf\) \}\)\);/.test(bo) && /const R2 = DATA\.cells\.filter\(\(c\) => c\.type === "LPLC2" && c\.side === "R" && c\.lop\)/.test(bo)
        && /centre: C\.cellAngles\(map, side, \[cx, cy\], false\), dirs: P\.rightCellsUnder116\(C, map, side, DATA\)/.test(bo) && /dra: P\.draOf116\(C, map, side, lm\.mi1Columns\.R, lm\.draColumns\.R\)/.test(bo) && /const S0 = sideOf\(A\), S1 = sideOf\(B\)/.test(bo));
    ok("!! the write's controls (its block's own source): under Part 48's fit the geometry IS Part 66's, the DRA count Part 48's record, the centre Part 48's and every cell Part 48's run's; any miss refuses; the move per cell, its median and 90th percentile; R0's cells kept",
        /geometry: P\.sameGeometry116\(S0\.cells, geo\.cells\), dra: S0\.dra\.on === rec\.draOn && S0\.dra\.cover === rec\.cover && Math\.abs\(S0\.dra\.meanDist - rec\.draMeanDist\) <= O\.tol,/.test(bo)
        && /centre: S0\.centre\.az === cal\.population\.centre\.az && S0\.centre\.el === cal\.population\.centre\.el, cells: S0\.dirs\.length === committed\.length && S0\.dirs\.every\(\(c, i\) => c\.bodyId === committed\[i\]\.bodyId && c\.az === committed\[i\]\.az && c\.el === committed\[i\]\.el && c\.inside === committed\[i\]\.inside\)/.test(bo)
        && /committed = cal\.cells\.filter\(\(c\) => c\.type === "LPLC2" && c\.side === "R" && c\.at === "lop"\)/.test(bo) && /if \(!Object\.values\(reproduced\)\.every\(Boolean\)\) \{/.test(bo) && /geoIn = path\.join\(ENG, "brain", "lplc2PopulationGeometryRun\.json"\)/.test(bo)
        && /const moved = S0\.dirs\.map\(\(c, i\) => C\.azelAngle\(c, S1\.dirs\[i\]\)\);/.test(bo) && /median: P\.median\(moved\), p90: P\.quantile\(moved, 0\.9\), insideR0S: S0\.dirs\.filter\(\(c\) => c\.inside\)\.length, insideR0: S1\.dirs\.filter\(\(c\) => c\.inside\)\.length/.test(bo)
        && /r0: \{ T: \{ g: O\.r0\.g, t: B\.T\.t \}, \.\.\.keep\(S1\), cells: S1\.cells, cellDirs: S1\.dirs \}/.test(bo) && /registered: "brain\/FLY_RETINOTOPY_RF_WIP\.md Part 116"/.test(bo));
    ok("!! the read (its block's own source): R0S's cells are Part 66's committed ones, R0's the run's; each layer against the fly's arm; the two readings on the two orientations' own medians",
        /for \(const \[name, o, cells\] of \[\["R0S", run\.r0s, geo\.cells\], \["R0", run\.r0, run\.r0\.cells\]\]\)/.test(bo) && /const sh = P\.shareAsFly116\(cells\);/.test(bo) && /the arm \$\{P\.armOf116\(q\)\} \(the fly's \$\{O\.fly\[L\]\}\), \$\{f1\(P\.angleOff116\(q, O\.fly\[L\]\)\)\} degrees off it/.test(bo)
        && /READING \(R0S, the control\): \$\{P\.readLayers116\(run\.r0s\.model\.perLayer\)\}/.test(bo) && /READING \(R0\): \$\{P\.readLayers116\(run\.r0\.model\.perLayer\)\}/.test(bo));
    const has16 = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationRightOrientation.json")), oR = RUN93("--calibrated", "--orientation", "--read");
    ok(has16 ? "!! --orientation --read prints both readings; the run names Part 116 and every control reproduced" : "!! --orientation --read before the run is refused",
        has16 ? oR.status === 0 && /READING \(R0S, the control\): /.test(oR.stdout) && /READING \(R0\): /.test(oR.stdout) && TRY116(() => { const r = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationRightOrientation.json"), "utf8")); return r.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 116" && Object.values(r.r0s.reproduced).every((v) => v === true) && Object.keys(r.r0s.reproduced).length === 4; }) === true
            : oR.status === 2 && /does not exist/.test(oR.stderr));
}
console.log("\n41. PART 118: THE TWO SIDES' PER-CELL GEOMETRY (a reported check)");
{
    const G8 = P.GEOM118, W8 = P.WORDS118, TRY118 = (f) => { try { return f(); } catch (e) { return null; } }, near = (a, b) => Math.abs(a - b) < 1e-9;
    const GEO18 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), LG18 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPerCellLeft.json"), "utf8")).geometry, med = GEO18.model.perLayer;
    ok("!! as registered: Part 110's 10 % line, KS D 0.20, 3 of 4 layers, the 10th and 90th percentiles; the readings' words",
        G8.ratio === 0.10 && G8.ks === 0.20 && G8.most === 3 && G8.lo === 0.10 && G8.hi === 0.90 && Object.isFrozen(G8) && Object.isFrozen(W8) && Object.isFrozen(W8.size)
        && W8.size.join("|") === "THE LEFT CELLS ARE SMALLER|THE LEFT CELLS ARE LARGER|ALIKE IN SIZE" && W8.variation.join("|") === "THE LEFT CELLS VARY LESS|THE LEFT CELLS VARY MORE|ALIKE IN VARIATION"
        && W8.reach.join("|") === "IN MOST LAYERS THE LEFT REACHES LESS|IN MOST LAYERS THE LEFT REACHES FARTHER|NOT IN MOST LAYERS" && W8.varies.join("|") === "IN MOST LAYERS THE LEFT VARIES LESS|IN MOST LAYERS THE LEFT VARIES MORE|NOT IN MOST LAYERS");
    const own = (offset, rms, east, north) => ({ sites: 50, used: true, offset, rms, east, north }), fx = { bodyId: 7, layers: { 1: own(4, 2, 4, 0), 2: { sites: 10, used: false, offset: 99, rms: 99, east: -99, north: 0 }, 3: own(3, 1, 0, 3), 4: own(5, 3, 0, -5) } }, m8 = TRY118(() => P.cellMeasures118(fx, med));
    ok("!! one cell's measures (Part 70's rule): its own offset and sqrt(2) times its RMS where the layer is used, the median's where not (layer 2, listed); the reach their sum; the mean reach over four layers; the lopsidedness 1 minus 2 and 3 minus 4",
        m8 !== null && m8.bodyId === 7 && m8.byLayer[1].offset === 4 && near(m8.byLayer[1].radius, 2 * Math.SQRT2) && near(m8.byLayer[1].reach, 4 + 2 * Math.SQRT2) && m8.byLayer[2].offset === med[2].offset && near(m8.byLayer[2].radius, Math.SQRT2 * med[2].rms)
        && near(m8.byLayer[4].reach, 5 + 3 * Math.SQRT2) && near(m8.meanReach, (4 + 2 * Math.SQRT2 + med[2].offset + Math.SQRT2 * med[2].rms + 3 + Math.SQRT2 + 5 + 3 * Math.SQRT2) / 4)
        && near(m8.lopAz, 4 - med[2].offset) && m8.lopEl === -2 && m8.fromMedian.length === 1 && m8.fromMedian[0] === 2);
    const mR = TRY118(() => GEO18.cells.map((c) => P.cellMeasures118(c, med))), mL = TRY118(() => LG18.perCell.map((c) => P.cellMeasures118(c, LG18.model.perLayer))), lent = (ms) => ms.reduce((a, c) => a + c.fromMedian.length, 0);
    ok("!! on the committed cells, as the registration saw: the right's 91 take 3 of their 364 layers from the median (Part 66), the left's 94 take 8 of 376 (Part 91)",
        mR !== null && mL !== null && mR.length === 91 && mL.length === 94 && lent(mR) === 3 && lent(mL) === 8);
    const s11 = TRY118(() => P.spread118([11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6])), s2 = TRY118(() => P.spread118([0, 10]));
    ok("!! the spread: 1 to 11 median 6, 10th 2, 90th 10, width 8; (0, 10) median 5, 10th 1, 90th 9 (interpolated); an empty sample refused",
        s11 !== null && s11.n === 11 && s11.median === 6 && near(s11.p10, 2) && near(s11.p90, 10) && near(s11.width, 8) && s2 !== null && s2.median === 5 && near(s2.p10, 1) && near(s2.p90, 9) && /non-empty/.test(MSG93(() => P.spread118([]))));
    const r10 = [10, 20], c90 = TRY118(() => P.compare118([9, 18], r10)), c91 = TRY118(() => P.compare118([9.1, 18.2], r10)), c110 = TRY118(() => P.compare118([11, 22], r10)), cSh = TRY118(() => P.compare118([13, 23], r10)), cEq = TRY118(() => P.compare118(r10, r10));
    const cD = TRY118(() => P.compare118([1, 2, 3, 4, 5], [1, 2, 3, 4, 6])), cD6 = TRY118(() => P.compare118([1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 7]));
    ok("!! the comparison, the left first: 0.9 of the right LOWER in median and width; 0.91 ALIKE; 1.1 HIGHER; shifted up HIGHER in median, ALIKE in width, KS D 0.5 (differ); the same sample D 0; D 1/5 differs (the line inclusive), D 1/6 does not",
        c90 !== null && c90.median === "LOWER" && c90.width === "LOWER" && c91.median === "ALIKE" && c91.width === "ALIKE" && c110.median === "HIGHER" && c110.width === "HIGHER" && c90.left.median === 13.5 && c90.right.median === 15
        && cSh.median === "HIGHER" && cSh.width === "ALIKE" && near(cSh.D, 0.5) && cSh.differ === true && cEq.D === 0 && cEq.differ === false && cD.differ === true && cD6.differ === false);
    ok("!! a ratio word as a reading's word: LOWER the first, HIGHER the second, ALIKE the third; any other word refused",
        P.wordOf118("LOWER", W8.size) === "THE LEFT CELLS ARE SMALLER" && P.wordOf118("HIGHER", W8.size) === "THE LEFT CELLS ARE LARGER" && P.wordOf118("ALIKE", W8.variation) === "ALIKE IN VARIATION" && /not a ratio word/.test(MSG93(() => P.wordOf118("NEARER", W8.size))));
    const LO = "LOWER", HI = "HIGHER", AL = "ALIKE", rd = (per) => P.readMostLayers118(per, W8.reach);
    ok("!! most layers: three LOWER and one ALIKE REACHES LESS; four LOWER too; three HIGHER FARTHER; two and two NOT; two LOWER and two ALIKE NOT; four ALIKE NOT; three words refused",
        rd([LO, LO, LO, AL]) === W8.reach[0] && rd([LO, LO, LO, LO]) === W8.reach[0] && rd([HI, LO, HI, HI]) === W8.reach[1] && rd([LO, LO, HI, HI]) === W8.reach[2] && rd([LO, AL, LO, AL]) === W8.reach[2] && rd([AL, AL, AL, AL]) === W8.reach[2] && /one word per layer/.test(MSG93(() => rd([LO, LO, LO]))));
    const base = [[10, 14], [9, 15], [7, 14], [6, 16]], mk = (id, s, k = [1, 1, 1, 1], from = [], kr = k) => { const byLayer = {}; base.forEach(([o, r], i) => { byLayer[i + 1] = { offset: o * s * k[i], radius: r * s * kr[i], reach: o * s * k[i] + r * s * kr[i] }; }); return { bodyId: id, byLayer, meanReach: [1, 2, 3, 4].reduce((a, L0) => a + byLayer[L0].reach, 0) / 4, lopAz: byLayer[1].offset - byLayer[2].offset, lopEl: byLayer[3].offset - byLayer[4].offset, fromMedian: from }; };
    const S5 = [0.8, 0.9, 1, 1.1, 1.2], RF = S5.map((s, i) => mk(i, s, undefined, i === 0 ? [3] : [])), small = TRY118(() => P.compareSides118(S5.map((s, i) => mk(i, 0.85 * s, undefined, [1, 2])), RF)), wide = TRY118(() => P.compareSides118(S5.map((s, i) => mk(i, 1 + (s - 1) * 1.5)), RF));
    const mixed = TRY118(() => P.compareSides118(S5.map((s, i) => mk(i, s, [0.85, 0.85, 1, 1])), RF)), four = TRY118(() => P.compareSides118(S5.map((s, i) => mk(i, s, [1, 1, 1, 1.2])), RF));
    ok("!! the two sides compared (fixtures, the left first): every measure 0.85 of the right's SMALLER, VARY LESS, REACHES LESS, VARIES LESS, its lopsidedness 0.85 too; the same median spread 1.5 times ALIKE IN SIZE, VARY MORE, NOT, VARIES MORE",
        small !== null && small.readings.size === W8.size[0] && small.readings.variation === W8.variation[0] && small.readings.reach === W8.reach[0] && small.readings.varies === W8.varies[0] && near(small.lop.lopAz.left.median, 0.85 * small.lop.lopAz.right.median) && near(small.lop.lopEl.left.median, 0.85 * small.lop.lopEl.right.median)
        && small.n.left === 5 && small.n.right === 5 && small.layers[2].radius.median === "LOWER" && small.layers[3].offset.median === "LOWER" && wide !== null && wide.readings.size === W8.size[2] && wide.readings.variation === W8.variation[1] && wide.readings.reach === W8.reach[2] && wide.readings.varies === W8.varies[1]);
    ok("!! the readings by layer and by size: layers 1 and 2 at 0.85, 3 and 4 the right's, NOT IN MOST LAYERS and ALIKE IN SIZE (the mean reach 0.92); layer 4 alone 1.2 HIGHER there and ALIKE elsewhere; the borrowed layers counted, of 4 a cell",
        mixed !== null && mixed.readings.reach === W8.reach[2] && mixed.readings.size === W8.size[2] && mixed.layers[1].reach.median === "LOWER" && mixed.layers[3].reach.median === "ALIKE" && near(mixed.meanReach.left.median / mixed.meanReach.right.median, 83.8 / 91)
        && four !== null && four.layers[4].reach.median === "HIGHER" && [1, 2, 3].every((L0) => four.layers[L0].reach.median === "ALIKE") && four.readings.reach === W8.reach[2]
        && small.borrowed.left === 10 && small.borrowed.right === 1 && small.borrowed.leftOf === 20 && small.borrowed.rightOf === 20 && /two non-empty sides/.test(MSG93(() => P.compareSides118([], RF))));
    const keep = base.map(([o, r]) => 1 + 0.15 * o / r), offOnly = TRY118(() => P.compareSides118(S5.map((s, i) => mk(i, s, [0.85, 0.85, 0.85, 0.85], [], keep)), RF)), three = TRY118(() => P.compareSides118(S5.map((s, i) => mk(i, s, [0.85, 0.85, 1, 0.85])), RF)), few = TRY118(() => P.compareSides118(RF.slice(0, 3), RF));
    ok("!! (c1) on the reach, not the offset: every offset 0.85 with radii that keep each reach NOT IN MOST LAYERS, though every layer's offset reads LOWER; layers 1, 2 and 4 at 0.85 REACHES LESS (layer 4 counts); a left of 3 cells borrows of 12, the right of 20",
        offOnly !== null && offOnly.readings.reach === W8.reach[2] && [1, 2, 3, 4].every((L0) => offOnly.layers[L0].offset.median === "LOWER" && offOnly.layers[L0].reach.median === "ALIKE") && three !== null && three.readings.reach === W8.reach[0] && three.layers[3].reach.median === "ALIKE"
        && few !== null && few.borrowed.leftOf === 12 && few.borrowed.rightOf === 20 && few.borrowed.left === 1 && few.n.left === 3);
    const bg = SRC93.slice(SRC93.indexOf("// PART 118 (registered first)"), SRC93.indexOf('if (cli.flags.has("--orientation")) {   // PART 116'));
    const gD = RUN93("--calibrated", "--cell-geometry"), gO = RUN93("--calibrated", "--cell-geometry", "--orientation"), gG = RUN93("--calibrated", "--cell-geometry", "--gf"), gS = RUN93("--calibrated", "--cell-geometry", "--side", "R"), gE = RUN93("--calibrated", "--cell-geometry", "--eyemap", "x.json"), gC = RUN93("--cell-geometry"), gRW = RUN93("--calibrated", "--cell-geometry", "--read", "--write");
    ok("!! the command: the dry run names its file and Part 118; --cell-geometry with --orientation, with --gf, with --side, with --eyemap or without --calibrated refused; --read with --write refused",
        gD.status === 0 && /lplc2PopulationCellGeometry\.json/.test(gD.stdout) && /Part 118 is registered/.test(gD.stdout) && [gO, gG, gS, gE, gC].every((r) => r.status === 2 && /--cell-geometry goes with --calibrated alone/.test(r.stderr)) && gRW.status === 2 && /--read and --write together/.test(gRW.stderr));
    ok("!! the write (its block's own source): the right's cells from Part 66's geometry with its medians, the left's from Part 91's with its own; counted at Ache's position by Part 50's rule on each side, held to Parts 86 and 91's fraction-1 loom and count, every counted cell with geometry; any miss refuses",
        bg.length > 0 && /const cells = \{ R: geo\.cells\.map\(\(c\) => P\.cellMeasures118\(c, geo\.model\.perLayer\)\), L: lg\.perCell\.map\(\(c\) => P\.cellMeasures118\(c, lg\.model\.perLayer\)\) \};/.test(bg) && /geoIn = path\.join\(ENG, "brain", "lplc2PopulationGeometryRun\.json"\)/.test(bg)
        && /const looms = \{ R: \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}, L: P\.LEFT89\.ache \}/.test(bg) && /placed = P\.placeCellsCalibrated\(cal, sd === "L" \? \{ side: "L", centre: lm \} : \{ centre: lm \}\)/.test(bg)
        && /R: own\.R\.positions\.find\(\(q\) => q\.f === 1\), L: own\.L\.positions\.find\(\(q\) => q\.f === 1\)/.test(bg) && /if \(own\.loom\.az !== lm\.az \|\| own\.loom\.el !== lm\.el \|\| counted\.length !== own\.counted \|\| !counted\.every\(\(id\) => has\.has\(id\)\)\) \{/.test(bg)
        && /registered: "brain\/FLY_RETINOTOPY_RF_WIP\.md Part 118"/.test(bg) && /n: \{ R: cells\.R\.length, L: cells\.L\.length \}, atAche, cells \}/.test(bg) && /if \(fs\.existsSync\(out\)\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: \$\{rel\(out\)\} exists -- the check is run once`\)/.test(bg));
    ok("!! the read (its block's own source): every cell with geometry and the counted cells each compared left against right; the like-for-like check on the counts; the four readings on every cell",
        /all = P\.compareSides118\(L, R\), cR = new Set\(run\.atAche\.R\.counted\), cL = new Set\(run\.atAche\.L\.counted\), at = P\.compareSides118\(L\.filter\(\(c\) => cL\.has\(c\.bodyId\)\), R\.filter\(\(c\) => cR\.has\(c\.bodyId\)\)\);/.test(bg)
        && /const same = run\.atAche\.R\.counted\.length === ache\.R\.counted && run\.atAche\.L\.counted\.length === ache\.L\.counted && R\.length === run\.n\.R && L\.length === run\.n\.L;/.test(bg)
        && /READING \(every cell with geometry\): \(a\) \$\{all\.readings\.size\}; \(b\) \$\{all\.readings\.variation\}; \(c1\) \$\{all\.readings\.reach\}; \(c2\) \$\{all\.readings\.varies\}/.test(bg) && /if \(!same\) \{ console\.log\("\[takeLplc2Population\] READING: NOT LIKE FOR LIKE \(no reading made\)"\)/.test(bg));
    const has18 = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationCellGeometry.json")), gR = RUN93("--calibrated", "--cell-geometry", "--read");
    ok(has18 ? "!! --cell-geometry --read prints the like-for-like check and the four readings; the run names Part 118, 91 right and 94 left cells, counted 83 and 86" : "!! --cell-geometry --read before the run is refused",
        has18 ? gR.status === 0 && /THE LIKE-FOR-LIKE CHECK: the counted at Ache's position ARE/.test(gR.stdout) && /READING \(every cell with geometry\): \(a\) /.test(gR.stdout) && TRY118(() => { const r = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCellGeometry.json"), "utf8")); return r.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 118" && r.cells.R.length === 91 && r.cells.L.length === 94 && r.atAche.R.counted.length === 83 && r.atAche.L.counted.length === 86; }) === true
            : gR.status === 2 && /does not exist/.test(gR.stderr));
}

console.log("\n42. PART 110 (THE NOTE'S PART 120): PVLP011 IN PLACE OF ACHE'S V_i1 (synthetic traces only: nothing of the round is computed here)");
{
    const K = GF.CONSTANTS, bump = (rv, h = 1) => { const tl = P.loomTimeline(rv); return Array.from({ length: tl.n }, (_, k) => h * Math.exp(-(((k - 0.7 * tl.n) / (0.1 * tl.n)) ** 2))); };
    const same = (a, b) => a.t.length === b.t.length && a.t.every((x, i) => x === b.t[i]) && a.v.every((x, i) => x === b.v[i]);
    const tr = bump(0.02), sc = 1.3, base = P.gfWithPvlp011(0.02, tr, sc, { form: "base" }), old = P.gfWithPopulation(0.02, tr, sc, { delay: P.DELAY59 });
    ok("!! THE BASE IS gfWithPopulation, TO THE BIT: Ache's W_i1 V_i1 kept, the population delayed by d1 -- every time and every value of the smoothed potential, and the peak", same(base, old) && base.peak.t === old.peak.t && base.peak.v === old.peak.v);
    const lc4 = (t) => 0.3 * Math.max(0, t + 0.05), bl = P.gfWithPvlp011(0.02, tr, sc, { form: "base", lc4Of: lc4 }), ol = P.gfWithPopulation(0.02, tr, sc, { delay: P.DELAY59, lc4Of: lc4 });
    ok("...and with an LC4 term handed in, still gfWithPopulation's", same(bl, ol));
    const none = P.gfWithPvlp011(0.02, tr, sc, { form: "none" }), div0 = P.gfWithPvlp011(0.02, tr, sc, { form: "div", b: 0 }), sub0 = P.gfWithPvlp011(0.02, tr, sc, { form: "sub", a: 0 });
    ok("!! DIV with b 0 and SUB with a 0 are NONE: W_i1 V_i1 gone, the population's term untouched", same(div0, none) && same(sub0, none));
    const stim = GF.loomStimulus(0.02, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), tl = P.loomTimeline(0.02), half = Math.round(K.smoothSeconds / P.POP.step / 2);
    const i1s = base.t.map((_, i) => { let s2 = 0, c = 0; for (let j = Math.max(0, i - half); j <= Math.min(base.t.length - 1, i + half); j++) { s2 += K.W_i1 * GF.components(stim, P.frameTime(tl, j), K).i1; c++; } return s2 / c; });
    ok("...and BASE minus NONE is exactly W_i1 V_i1, smoothed by Ache's rule, at every time (to 1e-12)", base.v.every((x, i) => Math.abs(x - none.v[i] - i1s[i]) < 1e-12));
    const flat = new Array(tl.n).fill(2), b = 0.4, dv = P.gfWithPvlp011(0.02, flat, 1, { form: "div", b }), nf = P.gfWithPvlp011(0.02, flat, 1, { form: "none" }), sb = P.gfWithPvlp011(0.02, flat, 1, { form: "sub", a: 0.25 });
    ok("!! DIV DIVIDES THE TERM, SUB SCALES IT: a constant term of 2 loses W_LPLC2 (2 - 2 / 1.8) under b 0.4 and W_LPLC2 x 0.5 under a 0.25, at every time", dv.v.every((x, i) => Math.abs(nf.v[i] - x - K.W_LPLC2 * (2 - 2 / 1.8)) < 1e-12) && sb.v.every((x, i) => Math.abs(nf.v[i] - x - K.W_LPLC2 * 0.5) < 1e-12));
    const t40 = bump(0.04, 1.7 / 1.3), g = (() => { try { return P.pvlpGain110(t40, 1.3); } catch (e) { return { budget: NaN, err: e.message }; } })(), st40 = GF.loomStimulus(0.04, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), tl40 = P.loomTimeline(0.04);
    let bud = -Infinity; for (let k = 0; k < tl40.n; k++) bud = Math.max(bud, -K.W_i1 * GF.components(st40, P.frameTime(tl40, k), K).i1);
    ok("!! the budget is read on the r/v 40 ms run (Part 44's scale run), the forms are base, div, sub and none, frozen", P.PVLP110.budgetRv === 0.04 && P.PVLP110.forms.join() === "base,div,sub,none" && Object.isFrozen(P.PVLP110) && Object.isFrozen(P.PVLP110.forms), g.err);
    ok("!! THE BUDGET: the gain spends exactly the largest -W_i1 V_i1 of the r/v 40 ms run (about 1.07 mV), in the term's units, at the term's largest value -- by DIV's b and by SUB's a alike", Math.abs(g.budget - bud) < 1e-12 && g.budget > 1 && g.budget < 1.1 && Math.abs(g.Lpk - g.Lpk / (1 + g.b * g.Lpk) - g.budget / K.W_LPLC2) < 1e-12 && Math.abs(g.a * g.Lpk - g.budget / K.W_LPLC2) < 1e-12, JSON.stringify({ b: +g.b.toFixed(4), a: +g.a.toFixed(4), D: +g.D.toFixed(4) }));
    ok("...a trace too small for the budget (its largest value under D) is refused, and so is a trace of another r/v's length", /no divisive gain/.test(MSG93(() => P.pvlpGain110(bump(0.04, 0.1), 1))) && /the trace has/.test(MSG93(() => P.pvlpGain110(bump(0.02), 1))));
    ok("refusals: an unknown form; a trace of the wrong length; a negative delay", /the form is one of/.test(MSG93(() => P.gfWithPvlp011(0.02, tr, sc, { form: "shunt" }))) && /the trace has/.test(MSG93(() => P.gfWithPvlp011(0.04, tr, sc))) && /delay is seconds/.test(MSG93(() => P.gfWithPvlp011(0.02, tr, sc, { delay: -1 }))));
}
console.log("\n43. PART 123: EACH SIDE'S CELLS SHUFFLED AMONG ITS OWN SLOTS AT ACHE'S POSITION");
{
    const S = P.SHUF123, TRY123 = (f) => { try { return f(); } catch (e) { return null; } }, near = (a, b) => Math.abs(a - b) < 1e-9;
    ok("!! as registered: seeds 1 to 10; half and a quarter of the gap for (I); a quarter and three quarters for (II); the near cells within 30 degrees",
        S.seeds.join() === "1,2,3,4,5,6,7,8,9,10" && S.half === 0.5 && S.quarter === 0.25 && S.stays === 0.75 && S.near === 30 && Object.isFrozen(S) && Object.isFrozen(S.seeds));
    const f1 = TRY123(() => P.shuffle123([5, 3, 9, 1], 1)), f1b = TRY123(() => P.shuffle123([1, 9, 3, 5], 1)), f2 = TRY123(() => P.shuffle123([5, 3, 9, 1], 2));
    ok("!! the shuffle on a fixture: the slots the ids sorted ascending (1, 3, 5, 9), as numbers (10, 9, 100, 2 -> 2, 9, 10, 100); seed 1 puts cells 9, 3, 1, 5 in them, whatever the order the ids come in; seed 2 another (3, 9, 1, 5)",
        f1 !== null && f1.slots.join() === "1,3,5,9" && f1.cells.join() === "9,3,1,5" && f1b !== null && f1b.slots.join() === "1,3,5,9" && f1b.cells.join() === "9,3,1,5" && f2 !== null && f2.cells.join() === "3,9,1,5"
        && TRY123(() => P.shuffle123([10, 9, 100, 2], 1).slots.join()) === "2,9,10,100");
    const ids91 = Array.from({ length: 91 }, (_, i) => 1000 + 37 * ((i * 53) % 91)), fy = (ids, seed) => { const c = ids.slice().sort((a, b) => a - b), u = P.mulberry32(seed); for (let i = c.length - 1; i >= 1; i--) { const j = Math.floor(u() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
    const all = TRY123(() => S.seeds.map((s) => P.shuffle123(ids91, s)));
    ok("!! THE SHUFFLE IS FISHER-YATES FROM THE END WITH PART 82'S mulberry32 (an independent copy of the registered rule, on 91 ids and the ten seeds); each an arrangement of the ids; the ten all different",
        all !== null && all.every((a, k) => a.cells.join() === fy(ids91, S.seeds[k]).join() && P.isArrangement123(a.slots, a.cells, ids91)) && new Set(all.map((a) => a.cells.join())).size === 10);
    ok("!! the shuffle's refusals: one id; a repeated id; an id not a whole number; a seed not a whole number; no list",
        /at least two distinct whole-number body ids/.test(MSG93(() => P.shuffle123([4], 1))) && /at least two distinct/.test(MSG93(() => P.shuffle123([4, 4, 5], 1))) && /at least two distinct/.test(MSG93(() => P.shuffle123([4, 5.5], 1)))
        && /a whole-number seed/.test(MSG93(() => P.shuffle123([4, 5], 1.5))) && /at least two distinct/.test(MSG93(() => P.shuffle123(null, 1))));
    ok("!! an arrangement: the shuffle's is one; a repeated cell, a foreign cell, unsorted slots, slots that are not the ids, or a length that differs is not",
        P.isArrangement123([1, 3, 5, 9], [9, 3, 1, 5], [5, 3, 9, 1]) === true && P.isArrangement123([1, 3, 5, 9], [9, 3, 3, 5], [5, 3, 9, 1]) === false && P.isArrangement123([1, 3, 5, 9], [9, 3, 7, 5], [5, 3, 9, 1]) === false
        && P.isArrangement123([3, 1, 5, 9], [9, 3, 1, 5], [5, 3, 9, 1]) === false && P.isArrangement123([1, 3, 5, 7], [7, 3, 1, 5], [5, 3, 9, 1]) === false && P.isArrangement123([1, 3, 5], [3, 1, 5], [5, 3, 9, 1]) === false && P.isArrangement123([1, 3, 5, 9], [9, 3, 1], [5, 3, 9, 1]) === false);
    const A = (rR, rL, G = 8) => P.readArrangement123(rR, rL, G);
    ok("!! (I) at its edges (G 8): the right's range 4 MATTERS, the left's 4 too; both 3.99 A LITTLE; both 1.99 HARDLY; 2 on one side A LITTLE, either side; no gap, a negative range or a missing one refused",
        A(4, 0) === "WHICH CELLS SIT WHERE MATTERS" && A(0, 4) === "WHICH CELLS SIT WHERE MATTERS" && A(3.99, 3.99) === "IT MATTERS A LITTLE" && A(1.99, 1.99) === "IT HARDLY MATTERS" && A(2, 1.99) === "IT MATTERS A LITTLE" && A(1.99, 2) === "IT MATTERS A LITTLE"
        && /a positive gap/.test(MSG93(() => A(1, 1, 0))) && /not negative/.test(MSG93(() => A(-1, 1))) && /not negative/.test(MSG93(() => A(NaN, 1))));
    const B = (mR, mL, G = 8) => P.readGap123(mR, mL, G);
    ok("!! (II) at its edges (G 8): G' 2 CLOSES; 2.01 NARROWS; 6 STAYS; 5.99 NARROWS; reversed (-2) CLOSES; wider (12) STAYS; no gap or a missing median refused",
        B(40, 38) === "THE SHUFFLE CLOSES THE GAP" && B(40.01, 38) === "THE SHUFFLE NARROWS THE GAP" && B(44, 38) === "THE GAP STAYS" && B(43.99, 38) === "THE SHUFFLE NARROWS THE GAP" && B(36, 38) === "THE SHUFFLE CLOSES THE GAP" && B(50, 38) === "THE GAP STAYS"
        && /a positive gap/.test(MSG93(() => B(40, 38, -1))) && /seeds' medians/.test(MSG93(() => B(NaN, 38))));
    const sm = TRY123(() => P.seedSummary123([3, 1, 4, 1, 5], 3)), ov = TRY123(() => P.overlap123([5, 3], [4, 3])), ov1 = TRY123(() => P.overlap123([1], [1]));
    ok("!! a side's seeds (3, 1, 4, 1, 5 about its own 3): median 3, range 4, 2 above and 2 below (the tie neither); the overlap, right at or below left: (5, 3) against (4, 3) 2 of 4, a tie counted; an empty side refused",
        sm !== null && sm.median === 3 && sm.range === 4 && sm.above === 2 && sm.below === 2 && ov !== null && ov.n === 2 && ov.of === 4 && ov1 !== null && ov1.n === 1 && /the seeds' theta\* and the side's own/.test(MSG93(() => P.seedSummary123([], 3))) && /two non-empty lists/.test(MSG93(() => P.overlap123([], [1]))));
    ok("!! Spearman's rho: ties take their average rank (3, 1, 3, 2 -> 3.5, 1, 3.5, 2); the same order 1, the reverse -1; one swap in four 0.8; a tie (1, 2, 2, 3 against 1, 2, 3, 4) 0.9487; ranks, not values (1, 2, 3, 100 against 1, 2, 3, 4) 1; fewer than 3 or unequal lists refused",
        P.ranks123([3, 1, 3, 2]).join() === "3.5,1,3.5,2" && near(P.spearman123([1, 2, 3, 4], [10, 20, 30, 40]), 1) && near(P.spearman123([1, 2, 3, 4], [4, 3, 2, 1]), -1) && near(P.spearman123([1, 2, 3, 4], [1, 3, 2, 4]), 0.8)
        && Math.abs(P.spearman123([1, 2, 2, 3], [1, 2, 3, 4]) - 0.9486833) < 1e-6 && near(P.spearman123([1, 2, 3, 100], [1, 2, 3, 4]), 1) && /at least 3/.test(MSG93(() => P.spearman123([1, 2], [1, 2]))) && /the same length/.test(MSG93(() => P.spearman123([1, 2, 3], [1, 2, 3, 4]))));
    const sl = [{ bodyId: 1, d: 10 }, { bodyId: 2, d: 30 }, { bodyId: 3, d: 30.5 }, { bodyId: 4, d: 5 }], reach = new Map([[1, 10], [2, 20], [3, 30], [4, 40]]), swap = (id) => (id === 1 ? 3 : id === 3 ? 1 : id);
    const nr = TRY123(() => P.nearReach123(sl, swap, (c) => reach.get(c))), nr0 = TRY123(() => P.nearReach123(sl, (id) => id, (c) => reach.get(c)));
    ok("!! the near cells' reach: over the slots within 30 degrees (30 in, 30.5 out), the median mean reach of the cell each slot HOLDS -- slot 1 holding cell 3 gives 30, 20, 40, median 30; its own cells 10, 20, 40, median 20; no slot near, or a cell without a reach, refused",
        nr !== null && nr.median === 30 && nr.n === 3 && nr0 !== null && nr0.median === 20 && nr0.n === 3 && /no slot within/.test(MSG93(() => P.nearReach123([{ bodyId: 3, d: 31 }], swap, (c) => reach.get(c)))) && /no mean reach for cell 9/.test(MSG93(() => P.nearReach123(sl, () => 9, (c) => reach.get(c)))));
    const bs = SRC93.slice(SRC93.indexOf("// PART 123 (registered first)"), SRC93.indexOf('if (cli.flags.has("--pvlp011")) {   // PART 110'));
    const dR = RUN93("--gf", "--per-cell", "--shuffled"), dL = RUN93("--gf", "--per-cell", "--shuffled", "--side", "L"), rfs = [RUN93("--per-cell", "--shuffled"), RUN93("--gf", "--shuffled"), RUN93("--gf", "--per-cell", "--shuffled", "--exchange"), RUN93("--gf", "--per-cell", "--shuffled", "--pvlp011"), RUN93("--gf", "--per-cell", "--shuffled", "--grid"), RUN93("--gf", "--per-cell", "--shuffled", "--eyemap", "x.json", "--side", "L")];
    const dS = RUN93("--gf", "--per-cell", "--shuffled", "--side", "L", "--read"), dRW = RUN93("--gf", "--per-cell", "--shuffled", "--read", "--write"), dSR = RUN93("--gf", "--per-cell", "--shuffled", "--side", "R");
    ok("!! the command: the dry runs name their files, Part 123 and the seeds; --shuffled without --gf or --per-cell, or with --exchange, --pvlp011, --grid or --eyemap refused; --side R refused; a read with --side, and --read with --write, refused",
        dR.status === 0 && /lplc2PopulationShuffledRight\.json/.test(dR.stdout) && /Part 123 is registered/.test(dR.stdout) && /seeds 1, 2, 3, 4, 5, 6, 7, 8, 9, 10/.test(dR.stdout) && /checked against Part 86 first/.test(dR.stdout) && dL.status === 0 && /lplc2PopulationShuffledLeft\.json/.test(dL.stdout) && /checked against Part 91 first/.test(dL.stdout)
        && rfs.every((r) => r.status === 2 && /--shuffled goes with --gf --per-cell \[--side L\] alone/.test(r.stderr)) && dSR.status === 2 && dS.status === 2 && /reads both sides at once/.test(dS.stderr) && dRW.status === 2 && /--read and --write together/.test(dRW.stderr));
    ok("!! the write (its block's own source): Ache's position, fraction 1 of each side's own path, placed as Parts 85 and 89; the slots the counted cells sorted with their distances; each side's own cells by Part 70's rule (the right's Part 66 geometry and medians, the left's Part 91's), Part 68's field, no mirror",
        bs.length > 0 && /from = side === "L" \? JSON\.parse\(fs\.readFileSync\(path\.join\(ENG, "brain", "lplc2PopulationCalibratedLeftRun\.json"\), "utf8"\)\)\.centre : cal\.population\.centre, to = side === "L" \? P\.LEFT89\.ache : \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \};/.test(bs)
        && /const loom = P\.slerpDir\(from, to, 1\), placed = P\.placeCellsCalibrated\(cal, side === "L" \? \{ side: "L", centre: loom \} : \{ centre: loom \}\), counted = placed\.cells\.filter\(\(c\) => c\.counted\), ids = counted\.map\(\(c\) => c\.bodyId\);/.test(bs)
        && /const slots = counted\.slice\(\)\.sort\(\(a, b\) => a\.bodyId - b\.bodyId\)\.map\(\(c\) => \(\{ bodyId: c\.bodyId, d: c\.d \}\)\);/.test(bs) && /return P\.perCellArms\(g, R\.perLayer, "rule"\)\.arms; \} : \(id\) => \{ if \(!Lc\.byId\.has\(id\)\) throw new Error\(`no geometry for left cell \$\{id\}`\); return Lc\.armsOf\(id\); \};/.test(bs)
        && /const armsOf = side === "R" \? \(id\) => \{ const g = R\.byId\.get\(id\);/.test(bs) && /built\.set\(id, P\.cellOptionsWith\(\{ arms: armsOf\(id\), field: R\.field \}\)\)/.test(bs) && /Lc = leftPerCellOf93\(R\.field\)/.test(bs) && !/mirrorArms/.test(bs));
    ok("!! THE IDENTITY CHECK (its block's own source), before any seed: the own arrangement's counted, each loom's peak and each coupled peak ARE Parts 86 and 91's at fraction 1, exactly; if not, the round STOPS with nothing written",
        /ownOf = \(sd\) => JSON\.parse\(fs\.readFileSync\(sd === "L" \? LEFT91 : RIGHT86, "utf8"\)\)\.positions\.find\(\(q\) => q\.f === 1\)/.test(bs) && /const id0 = perCellCoupled93\(placed, \(c\) => cellById\(c\.bodyId\), /.test(bs)
        && /const reproduces = id0\.counted === ownAt\.counted && id0\.population\.length === ownAt\.population\.length && id0\.population\.every\(\(p, i\) => p\.rv === ownAt\.population\[i\]\.rv && p\.tPeak === ownAt\.population\[i\]\.tPeak\)\n        && id0\.rows\.length === ownAt\.rows\.length && id0\.rows\.every\(\(r, i\) => r\.rv === ownAt\.rows\[i\]\.rv && r\.peak\.t === ownAt\.rows\[i\]\.peak\.t\);/.test(bs)
        && /if \(!reproduces\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: THE IDENTITY CHECK FAILED[^`]*`\); process\.exit\(1\); \}\n    console\.log\(`\[takeLplc2Population\] the identity check/.test(bs) && bs.indexOf("if (!reproduces)") < bs.indexOf("for (const s of P.SHUF123.seeds)"));
    ok("!! the seeds (its block's own source): every seed of Part 123's, in order; each slot holds the cell the shuffle puts there; the cells left in their own slot counted; written once, registered as Part 123",
        /for \(const s of P\.SHUF123\.seeds\) \{\n        const sh = P\.shuffle123\(ids, s\), at = new Map\(sh\.slots\.map\(\(id, i\) => \[id, sh\.cells\[i\]\]\)\), r = perCellCoupled93\(placed, \(c\) => cellById\(at\.get\(c\.bodyId\)\), /.test(bs)
        && /fixed: sh\.slots\.filter\(\(id, i\) => sh\.cells\[i\] === id\)\.length/.test(bs) && /registered: "brain\/FLY_RETINOTOPY_RF_WIP\.md Part 123"/.test(bs) && /if \(fs\.existsSync\(out\)\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: \$\{rel\(out\)\} exists -- the round is run once`\)/.test(bs));
    ok("!! the read (its block's own source): both sides' files must exist; each side's own from Parts 86 and 91 at fraction 1; the like-for-like check (the counted in every run, the seeds Part 123's in order, each an arrangement of its side's cells) makes no reading when it fails; G the right's own less the left's; the readings' arguments in order",
        /for \(const sd of \["R", "L"\]\) if \(!fs\.existsSync\(outOf\(sd\)\)\) \{ console\.error\(`\[takeLplc2Population\] \$\{rel\(outOf\(sd\)\)\} does not exist -- run --gf --per-cell --shuffled/.test(bs) && /thOwn\[sd\] = thOf123\(own\[sd\]\.population\); th\[sd\] = run\[sd\]\.seeds\.map\(\(q\) => thOf123\(q\.population\)\); sm\[sd\] = P\.seedSummary123\(th\[sd\], thOwn\[sd\]\);/.test(bs) && /own = \{ R: ownOf\("R"\), L: ownOf\("L"\) \}/.test(bs)
        && /run\[sd\]\.identity\.counted === own\[sd\]\.counted && ids\.length === own\[sd\]\.counted && run\[sd\]\.seeds\.length === P\.SHUF123\.seeds\.length\n            && run\[sd\]\.seeds\.every\(\(q, i\) => q\.seed === P\.SHUF123\.seeds\[i\] && q\.counted === own\[sd\]\.counted && P\.isArrangement123\(ids\.slice\(\)\.sort\(\(a, b\) => a - b\), q\.cells, ids\)\)/.test(bs)
        && /if \(!same\) \{ console\.log\("\[takeLplc2Population\] READING: NOT LIKE FOR LIKE \(no reading made\)"\); process\.exit\(0\); \}\n        const G = thOwn\.R - thOwn\.L;/.test(bs) && /P\.readArrangement123\(sm\.R\.range, sm\.L\.range, G\)/.test(bs) && /P\.readGap123\(sm\.R\.median, sm\.L\.median, G\)/.test(bs)
        && /reachOf = \{ R: new Map\(geo\.cells\.map\(\(c\) => \[c\.bodyId, P\.cellMeasures118\(c, geo\.model\.perLayer\)\.meanReach\]\)\), L: new Map\(lg\.perCell\.map\(\(c\) => \[c\.bodyId, P\.cellMeasures118\(c, lg\.model\.perLayer\)\.meanReach\]\)\) \}/.test(bs)
        && /const near = \[P\.nearReach123\(run\[sd\]\.slots, \(id\) => id, \(c\) => reachOf\[sd\]\.get\(c\)\), \.\.\.run\[sd\]\.seeds\.map\(\(q\) => P\.nearReach123\(run\[sd\]\.slots, byCell\(q\), \(c\) => reachOf\[sd\]\.get\(c\)\)\)\], thAll = \[thOwn\[sd\], \.\.\.th\[sd\]\];/.test(bs) && /P\.spearman123\(near\.map\(\(x\) => x\.median\), thAll\)/.test(bs));
    const has23 = ["ShuffledRight", "ShuffledLeft"].every((f) => fs.existsSync(path.join(ENG, "brain", `lplc2Population${f}.json`))), rS = RUN93("--gf", "--per-cell", "--shuffled", "--read");
    ok(has23 ? "!! --shuffled --read prints the like-for-like check and both readings" : "!! --shuffled --read before both runs is refused",
        has23 ? rS.status === 0 && /THE LIKE-FOR-LIKE CHECK/.test(rS.stdout) && /READING \(I\): /.test(rS.stdout) && /READING \(II\): /.test(rS.stdout) : rS.status === 2 && /does not exist/.test(rS.stderr));
}
console.log("\n44. PART 125: THE DEVIATIONS EXCHANGED, OFFSETS APART FROM RADII");
{
    const D = P.DEV125, near12 = (a, b) => Math.abs(a - b) < 1e-12;
    ok("!! as registered: Part 103's half and quarter; (IV)'s three quarters and a quarter; the variants O, R and B",
        D.half === 0.5 && D.quarter === 0.25 && D.most === 0.75 && D.least === 0.25 && D.variants.join() === "O,R,B" && Object.isFrozen(D) && Object.isFrozen(D.variants));
    const own = { "+x": { layer: 1, offset: 10, radius: 14 }, "-x": { layer: 2, offset: 8, radius: 16 }, "+y": { layer: 3, offset: 7, radius: 13 }, "-y": { layer: 4, offset: 6, radius: 17 } };
    const om = { "+x": { layer: 1, offset: 12, radius: 13 }, "-x": { layer: 2, offset: 9, radius: 15 }, "+y": { layer: 3, offset: 6, radius: 14 }, "-y": { layer: 4, offset: 5, radius: 16 } };
    const pa = { "+x": { layer: 9, offset: 11, radius: 12 }, "-x": { layer: 9, offset: 5, radius: 18 }, "+y": { layer: 9, offset: 9, radius: 10 }, "-y": { layer: 9, offset: 4, radius: 20 } };
    const pm = { "+x": { layer: 9, offset: 10, radius: 12.5 }, "-x": { layer: 9, offset: 7, radius: 16 }, "+y": { layer: 9, offset: 8, radius: 11 }, "-y": { layer: 9, offset: 3, radius: 18 } };
    const X = (v, o = own, a = pa) => { try { return P.exchangeDeviations125(o, om, a, pm, v); } catch (e) { return null; } }, arm = (r, k) => [r.arms[k].layer, r.arms[k].offset, r.arms[k].radius].join("/");
    const xO = X("O"), xR = X("R"), xB = X("B"), ks = ["+x", "-x", "+y", "-y"];
    ok("!! the exchange on a fixture: (O) each arm's offset its own median plus the partner's offset deviation (13, 7, 7, 6), the radius its own; (R) the radius its own median plus the partner's radius deviation (12.5, 17, 13, 18), the offset its own; (B) both; the cell's own layer on every arm; nothing taken to 0",
        xO !== null && ks.map((k) => arm(xO, k)).join() === "1/13/14,2/7/16,3/7/13,4/6/17" && xR !== null && ks.map((k) => arm(xR, k)).join() === "1/10/12.5,2/8/17,3/7/13,4/6/18"
        && xB !== null && ks.map((k) => arm(xB, k)).join() === "1/13/12.5,2/7/17,3/7/13,4/6/18" && xO.zeroed === 0 && xR.zeroed === 0 && xB.zeroed === 0);
    const deep = { ...pa, "-x": { layer: 9, offset: -9, radius: -5 } }, zO = X("O", own, deep), zR = X("R", own, deep), zB = X("B", own, deep);
    ok("!! a value under 0 is taken as 0 and counted, per variant: a partner deviation of -16 on -x's offset and -21 on its radius zeroes the offset in O, the radius in R, both in B",
        zO !== null && zO.arms["-x"].offset === 0 && zO.arms["-x"].radius === 16 && zO.zeroed === 1 && zR !== null && zR.arms["-x"].radius === 0 && zR.arms["-x"].offset === 8 && zR.zeroed === 1 && zB !== null && zB.arms["-x"].offset === 0 && zB.arms["-x"].radius === 0 && zB.zeroed === 2);
    ok("!! the exchange's refusals: a variant other than O, R or B; an arm missing from the cell, its medians, the partner or the partner's medians; an arm that is not a number",
        /a variant O, R or B/.test(MSG93(() => P.exchangeDeviations125(own, om, pa, pm, "X"))) && /no -y arm/.test(MSG93(() => P.exchangeDeviations125({ ...own, "-y": undefined }, om, pa, pm, "B"))) && /no \+x arm/.test(MSG93(() => P.exchangeDeviations125(own, om, { ...pa, "+x": undefined }, pm, "O")))
        && /no -x arm/.test(MSG93(() => P.exchangeDeviations125(own, om, pa, { ...pm, "-x": undefined }, "R"))) && /no \+y arm/.test(MSG93(() => P.exchangeDeviations125(own, { ...om, "+y": undefined }, pa, pm, "R"))) && /not a number/.test(MSG93(() => P.exchangeDeviations125(own, om, { ...pa, "+y": { layer: 3, offset: NaN, radius: 1 } }, pm, "O"))));
    const geo125 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), lg125 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPerCellLeft.json"), "utf8")).geometry;
    const medR125 = P.armsFromLayers(geo125.model.perLayer), medL125 = P.armsFromLayers(lg125.model.perLayer), self = (cells, perLayer, med) => cells.every((c) => { const a = P.perCellArms(c, perLayer, "rule").arms; return D.variants.every((v) => { const x = P.exchangeDeviations125(a, med, a, med, v); return x.zeroed === 0 && ks.every((k) => x.arms[k].layer === a[k].layer && near12(x.arms[k].offset, a[k].offset) && near12(x.arms[k].radius, a[k].radius)); }); });
    ok("!! A CELL AS ITS OWN PARTNER keeps its own arms in every variant, to 1e-12, with nothing taken to 0: every right cell with geometry (Part 66's) and every left cell (Part 91's), each with its side's own medians",
        self(geo125.cells, geo125.model.perLayer, medR125) && self(lg125.perCell, lg125.model.perLayer, medL125) && geo125.cells.length >= 88 && lg125.perCell.length >= 93);
    const R4 = (d, u, G = 8) => P.readDeviations125(d, u, G, "THE OFFSETS' DEVIATIONS");
    ok("!! (I) to (III) at their edges (G 8): 4 and 4 CARRY, the variant named (\"THE OFFSETS' DEVIATIONS CARRY THE DIFFERENCE\"); 3.99 and 4 IN PART; 1.99 and 1.99 THEY DO NOT; 2 and 1.99 IN PART; a move away (-5, 1) THEY DO NOT; 4 and -1 IN PART; no gap or a missing move refused",
        R4(4, 4) === "THE OFFSETS' DEVIATIONS CARRY THE DIFFERENCE" && P.readDeviations125(4, 4, 8, "THE DEVIATIONS") === "THE DEVIATIONS CARRY THE DIFFERENCE" && R4(3.99, 4) === "IN PART" && R4(4, 3.99) === "IN PART" && R4(1.99, 1.99) === "THEY DO NOT" && R4(2, 1.99) === "IN PART" && R4(1.99, 2) === "IN PART"
        && R4(-5, 1) === "THEY DO NOT" && R4(4, -1) === "IN PART" && /a positive gap/.test(MSG93(() => R4(4, 4, 0))) && /both moves/.test(MSG93(() => R4(NaN, 4))));
    const W4 = (rB, sO, sR, sB = 8) => P.readWhichPart125(rB, sO, sR, sB), C = "THE DEVIATIONS CARRY THE DIFFERENCE";
    ok("!! (IV) at its edges (s_B 8): THEY DO NOT for (I) is NO PART whatever the parts; s_O 6 and s_R 2 THE OFFSETS; s_R 6 and s_O 2 THE RADII; 5.99 or a partner of 2.01 BOTH PARTS; IN PART for (I) reads the same way; a missing move refused",
        W4("THEY DO NOT", 6, 2) === "NO PART: THE DEVIATIONS DO NOT CARRY IT" && W4(C, 6, 2) === "THE OFFSETS" && W4(C, 2, 6) === "THE RADII" && W4(C, 5.99, 2) === "BOTH PARTS" && W4(C, 6, 2.01) === "BOTH PARTS" && W4(C, 2.01, 6) === "BOTH PARTS" && W4("IN PART", 6, 2) === "THE OFFSETS"
        && W4(C, 5, 5) === "BOTH PARTS" && /three mean moves/.test(MSG93(() => W4(C, NaN, 1))));
    const bs = SRC93.slice(SRC93.indexOf("// PART 125 (registered first)"), SRC93.indexOf('if (cli.flags.has("--shuffled")) {   // PART 123'));
    const dR = RUN93("--gf", "--per-cell", "--deviations"), dL = RUN93("--gf", "--per-cell", "--deviations", "--side", "L"), rfs = [RUN93("--per-cell", "--deviations"), RUN93("--gf", "--deviations"), RUN93("--gf", "--per-cell", "--deviations", "--shuffled"), RUN93("--gf", "--per-cell", "--deviations", "--exchange"), RUN93("--gf", "--per-cell", "--deviations", "--swap-medians"), RUN93("--gf", "--per-cell", "--deviations", "--grid")], dE = RUN93("--gf", "--per-cell", "--deviations", "--eyemap", "x");
    const dS = RUN93("--gf", "--per-cell", "--deviations", "--side", "L", "--read"), dRW = RUN93("--gf", "--per-cell", "--deviations", "--read", "--write"), dSR = RUN93("--gf", "--per-cell", "--deviations", "--side", "R");
    ok("!! the command: the dry runs name their files, Part 125, the partner's side and the three variants; --deviations without --gf or --per-cell, or with --shuffled, --exchange, --swap-medians or --grid refused (--eyemap by the command's own check, before); --side R refused; a read with --side, and --read with --write, refused",
        bs.length > 0 && dR.status === 0 && /lplc2PopulationDeviationsRight\.json/.test(dR.stdout) && /Part 125 is registered/.test(dR.stdout) && /its left partner's deviations \(Part 114's pairing, mirrored\): the offsets \(O\), the radii \(R\) and both \(B\)/.test(dR.stdout) && /five positions/.test(dR.stdout)
        && dL.status === 0 && /lplc2PopulationDeviationsLeft\.json/.test(dL.stdout) && /its right partner's deviations/.test(dL.stdout) && rfs.every((r) => r.status === 2 && /--deviations goes with --gf --per-cell \[--side L\] alone/.test(r.stderr)) && dE.status === 2 && /REFUSED/.test(dE.stderr) && dSR.status === 2 && dS.status === 2 && /reads both sides at once/.test(dS.stderr) && dRW.status === 2 && /--read and --write together/.test(dRW.stderr));
    ok("!! the write (its block's own source): Part 114's pairing from Part 48's run; each side's own medians (the right's Part 66 model, the left's Part 91's) and own arms by Part 70's rule; the partner's arms and its side's medians MIRRORED; the right's partner its paired left cell, the left's its paired or filled right cell",
        /plan = P\.exchangePlan112\(cal\), medR = P\.armsFromLayers\(R\.perLayer\), medL = P\.armsFromLayers\(Lc\.model\.perLayer\);/.test(bs) && /return P\.perCellArms\(g, R\.perLayer, "rule"\)\.arms; \}, leftArms = \(id\) => \{ if \(!Lc\.byId\.has\(id\)\) throw new Error\(`no geometry for left cell \$\{id\}`\); return Lc\.armsOf\(id\); \};/.test(bs)
        && /const ownArms = side === "R" \? rightArms : leftArms, ownMed = side === "R" \? medR : medL, partnerMed = P\.mirrorArms\(side === "R" \? medL : medR\);/.test(bs)
        && /const pid = side === "R" \? plan\.leftOfRight\.get\(id\) : plan\.rightOfLeft\.get\(id\); if \(pid === undefined\) throw new Error\(`no partner for /.test(bs) && /return P\.mirrorArms\(side === "R" \? leftArms\(pid\) : rightArms\(pid\)\); \};/.test(bs)
        && /const x = P\.exchangeDeviations125\(ownArms\(c\.bodyId\), ownMed, partnerArms\(c\.bodyId\), partnerMed, v\); zeroed\[v\] \+= x\.zeroed; built\[v\]\.set\(c\.bodyId, P\.cellOptionsWith\(\{ arms: x\.arms, field: R\.field \}\)\);/.test(bs) && /Lc = leftPerCellOf93\(R\.field\)/.test(bs));
    ok("!! the runs (its block's own source): each side's own path and five positions (Parts 85 and 89), one placement per position for all three variants, each variant through Part 59's coupling; the left's filled partners counted; the pairing and the zeroed written; registered as Part 125, written once",
        /from = side === "L" \? JSON\.parse\(fs\.readFileSync\(path\.join\(ENG, "brain", "lplc2PopulationCalibratedLeftRun\.json"\), "utf8"\)\)\.centre : cal\.population\.centre, to = side === "L" \? P\.LEFT89\.ache : \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \}, positions = \[\];/.test(bs)
        && /for \(const f of P\.WHERE75\.fractions\) \{\n        const loom = P\.slerpDir\(from, to, f\), placed = P\.placeCellsCalibrated\(cal, side === "L" \? \{ side: "L", centre: loom \} : \{ centre: loom \}\), variants = \{\};\n        for \(const v of V\) \{ const r = perCellCoupled93\(placed, cellOf\(v\), /.test(bs)
        && /filledCounted: placed\.cells\.filter\(\(c\) => c\.counted && filled\.has\(c\.bodyId\)\)\.length/.test(bs) && /filled = new Set\(plan\.leftover\)/.test(bs) && /registered: "brain\/FLY_RETINOTOPY_RF_WIP\.md Part 125", side, field: R\.field, pairing: \{ leftOfRight: \[\.\.\.plan\.leftOfRight\], fill: plan\.fill, leftover: plan\.leftover \}, medians: \{ own: ownMed, partner: partnerMed \}, zeroed, positions \}/.test(bs)
        && /if \(fs\.existsSync\(out\)\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: \$\{rel\(out\)\} exists -- the round is run once`\)/.test(bs) && /V = P\.DEV125\.variants/.test(bs));
    ok("!! the read (its block's own source): both files must exist; each side's own five-position median from Parts 86 and 91; the like-for-like check (the pairing Part 114's, every variant's counted Parts 86 and 91's at every position) and a variant with no fit each make no reading; G, the moves and the four readings as registered",
        /for \(const sd of \["R", "L"\]\) if \(!fs\.existsSync\(outOf\(sd\)\)\) \{ console\.error\(`\[takeLplc2Population\] \$\{rel\(outOf\(sd\)\)\} does not exist -- run --gf --per-cell --deviations/.test(bs) && /own = \{ R: JSON\.parse\(fs\.readFileSync\(RIGHT86, "utf8"\)\), L: JSON\.parse\(fs\.readFileSync\(LEFT91, "utf8"\)\) \}/.test(bs)
        && /const p114 = JSON\.stringify\(JSON\.parse\(fs\.readFileSync\(path\.join\(ENG, "brain", "lplc2PopulationExchangeAtRight\.json"\), "utf8"\)\)\.pairing\);/.test(bs) && /run\[sd\]\.side === sd && JSON\.stringify\(run\[sd\]\.pairing\) === p114 && run\[sd\]\.positions\.length === own\[sd\]\.positions\.length/.test(bs)
        && /run\[sd\]\.positions\.every\(\(q, i\) => q\.f === own\[sd\]\.positions\[i\]\.f && V\.every\(\(v\) => q\.variants\[v\] && q\.variants\[v\]\.counted === own\[sd\]\.positions\[i\]\.counted\)\)/.test(bs) && /const th0 = own\[sd\]\.positions\.map\(\(q\) => thOf125\(q\.population\)\); m\[sd\] = P\.quantile\(th0, 0\.5\);/.test(bs)
        && /if \(!same\) \{ console\.log\("\[takeLplc2Population\] READING: NOT LIKE FOR LIKE \(no reading made\)"\); process\.exit\(0\); \}\n        if \(fitless\) \{/.test(bs) && /const G = m\.R - m\.L, down = \{\}, up = \{\}, s = \{\};\n        for \(const v of V\) \{ down\[v\] = m\.R - mv\.R\[v\]; up\[v\] = mv\.L\[v\] - m\.L; s\[v\] = \(down\[v\] \+ up\[v\]\) \/ 2; \}/.test(bs)
        && /const rB = P\.readDeviations125\(down\.B, up\.B, G, "THE DEVIATIONS"\);/.test(bs) && /P\.readDeviations125\(down\.O, up\.O, G, "THE OFFSETS' DEVIATIONS"\)/.test(bs) && /P\.readDeviations125\(down\.R, up\.R, G, "THE RADII'S DEVIATIONS"\)/.test(bs) && /P\.readWhichPart125\(rB, s\.O, s\.R, s\.B\)/.test(bs));
    const has25 = ["DeviationsRight", "DeviationsLeft"].every((f) => fs.existsSync(path.join(ENG, "brain", `lplc2Population${f}.json`))), rD = RUN93("--gf", "--per-cell", "--deviations", "--read");
    ok(has25 ? "!! --deviations --read prints the like-for-like check and the four readings" : "!! --deviations --read before both runs is refused",
        has25 ? rD.status === 0 && /THE LIKE-FOR-LIKE CHECK/.test(rD.stdout) && /READING \(I\): /.test(rD.stdout) && /READING \(IV\): /.test(rD.stdout) : rD.status === 2 && /does not exist -- run --gf --per-cell --deviations/.test(rD.stderr));
}
console.log("\n45. PART 127: IS THE LEFT'S DIFFERENCE THE RECONSTRUCTION?");
{
    const G = P.REC127;
    ok("!! as registered: the 15 % lines (0.85, 1.15), 10 points, rho 0.4 and 0.2, the 10th and 90th percentiles, the eight T4 and T5 types in order",
        G.fewer === 0.85 && G.more === 1.15 && G.points === 10 && G.track === 0.4 && G.none === 0.2 && G.lo === 0.1 && G.hi === 0.9 && G.types.join() === "T4a,T4b,T4c,T4d,T5a,T5b,T5c,T5d" && Object.isFrozen(G) && Object.isFrozen(G.types));
    ok("!! (I) and (II) at their edges: 0.85 FEWER and 0.8501 ALIKE; 1.15 MORE and 1.1499 ALIKE; each in its own words; a ratio not a number, or under 0, refused",
        P.readInputs127(0.85) === "THE LEFT CELLS HAVE FEWER LOBULA-PLATE INPUTS" && P.readInputs127(0.8501) === "ALIKE IN LOBULA-PLATE INPUTS" && P.readInputs127(1.15) === "THE LEFT CELLS HAVE MORE LOBULA-PLATE INPUTS" && P.readInputs127(1.1499) === "ALIKE IN LOBULA-PLATE INPUTS"
        && P.readControl127(0.85) === "THE CONTROL HAS FEWER TOO" && P.readControl127(0.8501) === "THE CONTROL IS ALIKE" && P.readControl127(1.15) === "THE CONTROL HAS MORE" && P.readControl127(1.1499) === "THE CONTROL IS ALIKE"
        && /a ratio of 0 or more/.test(MSG93(() => P.readInputs127(NaN))) && /a ratio of 0 or more/.test(MSG93(() => P.readControl127(-0.1))));
    const rep = (k, l) => Array(k).fill(l), sR10 = rep(10, "Roughly traced");
    const a10 = P.readStatus127(sR10, [...rep(9, "Roughly traced"), "Anchor"]), a9 = P.readStatus127([...sR10, "Roughly traced"], [...sR10, "Anchor"]), a50 = P.readStatus127(rep(6, "Roughly traced"), [...rep(3, "Roughly traced"), "Anchor", "Anchor", null]);
    ok("!! (III) at its edges: a difference of 10 points PROOFREAD DIFFERENTLY; 9.09 (1 of 11) PROOFREAD ALIKE; the largest difference named (Roughly traced, 50 points, against Anchor's 33.3 and none's 16.7); a missing label is \"(none)\"; no cells refused",
        a10.reading === "PROOFREAD DIFFERENTLY" && Math.abs(a10.points - 10) < 1e-9 && a9.reading === "PROOFREAD ALIKE" && Math.abs(a9.points - 100 / 11) < 1e-9
        && a50.reading === "PROOFREAD DIFFERENTLY" && a50.label === "Roughly traced" && Math.abs(a50.points - 50) < 1e-9 && Math.abs(a50.sharesL["(none)"] - 100 / 6) < 1e-9 && Math.abs(a50.sharesL.Anchor - 100 / 3) < 1e-9
        && Math.abs(Object.values(a50.sharesL).reduce((x, y) => x + y, 0) - 100) < 1e-9 && /no cells/.test(MSG93(() => P.readStatus127([], sR10))));
    const lo = P.readStatus127([...rep(5, "Roughly traced"), ...rep(5, "Anchor")], [...rep(4, "Roughly traced"), ...rep(4, "Anchor"), "Reviewed", "Reviewed"]);
    ok("!! (III) a label on one side only counts: the right 5 Roughly traced and 5 Anchor, the left 4, 4 and 2 Reviewed: Reviewed, 20 points, the largest (against 10 and 10)",
        lo.reading === "PROOFREAD DIFFERENTLY" && lo.label === "Reviewed" && Math.abs(lo.points - 20) < 1e-9);
    const W = P.readRho127;
    ok("!! (IV) at its edges: 0.4 TRACK and 0.3999 WEAKLY; -0.4 INVERSELY and -0.3999 WEAKLY; 0.2 and -0.2 WEAKLY; 0.1999 and -0.1999 THEY DO NOT; a rho not a number, or beyond 1, refused",
        W(0.4) === "THE RADII TRACK THE INPUTS" && W(0.3999) === "WEAKLY" && W(-0.4) === "THE RADII TRACK THEM INVERSELY" && W(-0.3999) === "WEAKLY" && W(0.2) === "WEAKLY" && W(-0.2) === "WEAKLY" && W(0.1999) === "THEY DO NOT" && W(-0.1999) === "THEY DO NOT"
        && /a rho in \[-1, 1\]/.test(MSG93(() => W(NaN))) && /a rho in \[-1, 1\]/.test(MSG93(() => W(1.01))));
    const FEW = "THE LEFT CELLS HAVE FEWER LOBULA-PLATE INPUTS", TOO = "THE CONTROL HAS FEWER TOO", TR = "THE RADII TRACK THE INPUTS";
    ok("!! (V), its five branches: MORE whatever else; ALIKE whatever else; FEWER with FEWER TOO and the left TRACK; FEWER with FEWER TOO and the left WEAKLY or INVERSELY; FEWER with the control ALIKE or MORE, even with TRACK; an unknown (I) or (II) refused",
        P.answer127("THE LEFT CELLS HAVE MORE LOBULA-PLATE INPUTS", TOO, TR) === "THE LEFT HAS MORE INPUTS" && P.answer127("ALIKE IN LOBULA-PLATE INPUTS", TOO, TR) === "NOT THE INPUT COUNTS"
        && P.answer127(FEW, TOO, TR) === "A WHOLE-SIDE DEFICIT THAT REACHES THE RADII" && P.answer127(FEW, TOO, "WEAKLY") === "A WHOLE-SIDE DEFICIT; THE RADII DO NOT TRACK IT" && P.answer127(FEW, TOO, "THE RADII TRACK THEM INVERSELY") === "A WHOLE-SIDE DEFICIT; THE RADII DO NOT TRACK IT"
        && P.answer127(FEW, "THE CONTROL IS ALIKE", TR) === "LPLC2'S OWN DEFICIT" && P.answer127(FEW, "THE CONTROL HAS MORE", TR) === "LPLC2'S OWN DEFICIT"
        && /\(I\) is not one of its three readings/.test(MSG93(() => P.answer127("FEWER", TOO, TR))) && /\(II\) is not one of its three readings/.test(MSG93(() => P.answer127(FEW, "FEWER", TR))));
    ok("!! a control cell's side: where it has MORE LOP post (3 and 2 the right, 2 and 3 the left); a tie, both zero included, no side",
        P.sideOf127(3, 2) === "R" && P.sideOf127(2, 3) === "L" && P.sideOf127(2, 2) === null && P.sideOf127(0, 0) === null);
    // THE FIXTURE: 5 right cells (LOP 100 to 500, ids 1 to 5) and 6 left cells (LOP 60 to 360, ids 11 to 16); the radii by layer; the reach; the placed sites 0.8, 0.9, 0.5, 0.8 and 0.6 (right) and 0.5 (left) of the input.
    const fix = (o = {}) => {
        const lopR = [100, 200, 300, 400, 500], lopL = [60, 120, 180, 240, 300, 360], rR = o.rR || [10, 12, 11, 14, 13], rL = o.rL || [20, 19, 18, 17, 16, 15], idsR = [1, 2, 3, 4, 5], idsL = [11, 12, 13, 14, 15, 16];
        const layers = (r, i) => ({ 1: { radius: r + 2 * i }, 2: { radius: r - 2 * i }, 3: { radius: r + 1 }, 4: { radius: r - 1 } });   // the mean over the four layers is r; layers 1 and 2 move against each other cell by cell
        const lplc2 = { R: idsR.map((b, i) => ({ bodyId: b, post: lopR[i] + 50, pre: 10 + i, upstream: lopR[i] + 40, size: 1000 * (i + 1), statusLabel: "Roughly traced", status: "Traced", lopR: lopR[i], lopL: 0, loR: 20 + i, loL: null })),
            L: idsL.map((b, i) => ({ bodyId: b, post: lopL[i] + 30, pre: 5 + i, upstream: lopL[i] + 20, size: 500 * (i + 1), statusLabel: ["Roughly traced", "Roughly traced", "Roughly traced", "Anchor", "Anchor", null][i], status: i < 3 ? "Traced" : "Anchor", lopR: 1, lopL: lopL[i], loR: null, loL: 10 + i })) };
        const geom = { cells: { R: idsR.map((b, i) => ({ bodyId: b, byLayer: layers(rR[i], i), meanReach: [5, 4, 3, 2, 1][i] })), L: idsL.map((b, i) => ({ bodyId: b, byLayer: layers(rL[i], i), meanReach: 7 })) } };
        const fR = [0.8, 0.9, 0.5, 0.8, 0.6], sub = { R: { cells: idsR.map((b, i) => ({ bodyId: b, counts: [[1, 0, 0, lopR[i] * fR[i] * 0.5], [3, 1, 1, lopR[i] * fR[i] * 0.5]] })) }, L: { cells: idsL.map((b, i) => ({ bodyId: b, counts: [[2, 0, 0, lopL[i] * 0.5]] })) } };
        const control = { types: [...G.types], cells: o.control || [[101, 0, 100, 0], [102, 1, 200, 5], [103, 2, 300, 0], [201, 3, 0, 80], [202, 4, 1, 160], [203, 5, 0, 240], [301, 6, 7, 7], [302, 7, 0, 0], [303, 0, 0, 0]] };
        const rois = { "LOP(R)": { post: 1000, pre: 100 }, "LOP(L)": { post: 800, pre: 90 }, "LO(R)": { post: 2000, pre: 300 }, "LO(L)": { post: 2000, pre: 330 } };
        return { rec: { lplc2, control, rois }, geom, sub };
    };
    const F = fix(), r = (() => { try { return P.read127(F.rec, F.geom, F.sub); } catch (e) { return { err: e.message }; } })(), near = (a, b) => Math.abs(a - b) < 1e-9, S = r.sides || {};
    ok("!! the read on the fixture: the LOP input's medians 300 and 210 (r_I 0.70, FEWER), each side's 10th and 90th percentiles (140 and 460; 90 and 330); post, pre, upstream, size and the own side's LO the same way, the absent LO left out",
        !r.err && S.R.n === 5 && S.L.n === 6 && near(S.R.lop.median, 300) && near(S.L.lop.median, 210) && near(r.readings.rI, 0.7) && r.readings.I === FEW && near(S.R.lop.p10, 140) && near(S.R.lop.p90, 460) && near(S.L.lop.p10, 90) && near(S.L.lop.p90, 330)
        && near(S.R.post.median, 350) && near(S.L.post.median, 240) && near(S.R.pre.median, 12) && near(S.L.pre.median, 7.5) && near(S.R.upstream.median, 340) && near(S.L.upstream.median, 230) && near(S.R.size.median, 3000) && near(S.L.size.median, 1750)
        && near(S.R.lo.median, 22) && S.R.lo.n === 5 && near(S.L.lo.median, 12.5) && S.L.lo.n === 6, r.err);
    ok("!! the placed share: each cell's committed placed sites (every layer's counts summed) over its fetched own-side LOP input, the median (not the mean, 0.72): 0.80 on the right, 0.50 on the left",
        !r.err && near(S.R.placedShare, 0.8) && near(S.L.placedShare, 0.5));
    ok("!! rho of the LOP input against the radius (the mean of the four layers): 0.80 on the right (TRACK), -1 on the left (INVERSELY); against the mean reach -1 and NaN-free on the right; (V) A WHOLE-SIDE DEFICIT; THE RADII DO NOT TRACK IT",
        !r.err && near(S.R.rhoRadius, 0.8) && near(S.L.rhoRadius, -1) && r.readings.IVR === TR && r.readings.IVL === "THE RADII TRACK THEM INVERSELY" && near(S.R.rhoReach, -1) && r.readings.II === TOO && r.readings.V === "A WHOLE-SIDE DEFICIT; THE RADII DO NOT TRACK IT");
    const absR = [0, 1, 2, 3, 4].map((i) => { const L1 = [10, 14, 15, 20, 21], L2 = [10, 10, 7, 8, 5], L3 = [11, 13, 12, 15, 14], L4 = [9, 11, 10, 13, 12], md = [15, 8, 13, 11]; return (Math.abs(L1[i] - md[0]) + Math.abs(L2[i] - md[1]) + Math.abs(L3[i] - md[2]) + Math.abs(L4[i] - md[3])) / 4; });
    ok("!! rho against the mean absolute radius deviation: each layer's radius about the side's own per-layer median (not the cell's mean radius about the side's), averaged over the four layers",
        !r.err && near(S.R.rhoAbsDev, P.spearman123([100, 200, 300, 400, 500], absR)) && !near(P.spearman123([100, 200, 300, 400, 500], absR), P.spearman123([100, 200, 300, 400, 500], [2, 0, 1, 2, 1])), `absR ${absR.join(",")}`);
    ok("!! the control: a cell's side where it has more LOP post, its own side's post taken; the right's 100, 200, 300 (median 200), the left's 80, 160, 240 (median 160), r_C 0.80 FEWER TOO; three ties left out, counted by type (T4a 1, T5c 1, T5d 1); a type with no sided cell none",
        !r.err && near(r.control.R.median, 200) && near(r.control.L.median, 160) && near(r.readings.rC, 0.8) && r.control.leftOut === 3 && r.control.types.map((t) => t.leftOut).join() === "1,0,0,0,0,0,1,1"
        && r.control.types[0].R === 100 && r.control.types[0].nR === 1 && r.control.types[0].L === null && r.control.types[3].L === 80 && r.control.types[6].R === null && r.control.types[6].L === null && r.control.types.map((t) => t.type).join() === G.types.join());
    ok("!! the ROI totals, left over right: LOP post 0.80, LOP pre 0.90, LO post 1.00, LO pre 1.10; (III) PROOFREAD DIFFERENTLY (Roughly traced, 50 points); the statuses kept in full",
        !r.err && near(r.rois["LOP post"], 0.8) && near(r.rois["LOP pre"], 0.9) && near(r.rois["LO post"], 1) && near(r.rois["LO pre"], 1.1) && r.readings.III === "PROOFREAD DIFFERENTLY" && r.readings.status.label === "Roughly traced"
        && S.L.statuses.join() === "Traced,Traced,Traced,Anchor,Anchor,Anchor" && S.L.labels[5] === null);
    const TRY127 = (x) => { try { return P.read127(x.rec, x.geom, x.sub); } catch (e) { return { err: e.message, readings: {} }; } };
    const up = fix({ rL: [15, 16, 17, 18, 19, 20] }), rUp = TRY127(up), al = fix({ control: [[101, 0, 100, 0], [201, 3, 0, 100]] }), rAl = TRY127(al);
    ok("!! (V) on the fixture's variants: the left's radii rising with its inputs A WHOLE-SIDE DEFICIT THAT REACHES THE RADII; a control alike (100 and 100) LPLC2'S OWN DEFICIT",
        !rUp.err && !rAl.err && rUp.readings.IVL === TR && rUp.readings.V === "A WHOLE-SIDE DEFICIT THAT REACHES THE RADII" && near(rAl.readings.rC, 1) && rAl.readings.II === "THE CONTROL IS ALIKE" && rAl.readings.V === "LPLC2'S OWN DEFICIT");
    const re = fix(); re.geom.cells.R.reverse(); re.sub.L.cells.reverse(); const rRe = (() => { try { return P.read127(re.rec, re.geom, re.sub); } catch (e) { return { err: e.message }; } })();
    ok("!! the same cells in another order are like for like: the geometry's right cells and the left sub-field file's cells reversed give the same read",
        !rRe.err && JSON.stringify(rRe) === JSON.stringify(r), rRe.err);
    const RF = (mut) => { const x = fix(); mut(x); return MSG93(() => P.read127(x.rec, x.geom, x.sub)); };
    ok("!! the read's refusals: NOT LIKE FOR LIKE when a side's cells differ between the fetched file and the geometry, or the sub-field file (a cell missing or another in its place); no cells on a side",
        /NOT LIKE FOR LIKE: the L cells differ/.test(RF((x) => { x.geom.cells.L[2].bodyId = 99; })) && /NOT LIKE FOR LIKE: the R cells differ/.test(RF((x) => { x.sub.R.cells.pop(); })) && /NOT LIKE FOR LIKE: the R cells differ/.test(RF((x) => { x.rec.lplc2.R.pop(); }))
        && /no L cells in the fetched file/.test(RF((x) => { x.rec.lplc2.L = []; })));
    ok("!! the read's refusals: a cell without its own side's LOP input (null, or 0) though it has the other's; a geometry cell without a layer's radius; the control's types not Part 127's; a type index outside the eight; no control cell on a side",
        /R cell 3 has no lopR/.test(RF((x) => { x.rec.lplc2.R[2].lopR = null; })) && /L cell 11 has no lopL/.test(RF((x) => { x.rec.lplc2.L[0].lopL = 0; })) && /has no layer-4 radius in the geometry/.test(RF((x) => { delete x.geom.cells.R[1].byLayer[4]; }))
        && /the control's types are not Part 127's/.test(RF((x) => { x.rec.control.types = [...G.types].reverse(); })) && /type index 8 is not one of the eight/.test(RF((x) => { x.rec.control.cells.push([999, 8, 5, 0]); }))
        && /the control has no cell on a side/.test(RF((x) => { x.rec.control.cells = x.rec.control.cells.filter((c) => !(c[3] > c[2])); })));
    const bs = SRC93.slice(SRC93.indexOf("// PART 127 (registered first)"), SRC93.indexOf('if (cli.flags.has("--deviations")) {   // PART 125'));
    const has27 = fs.existsSync(path.join(ENG, "vendor", "male-cns", "lplc2-reconstruction.json")), dry = RUN93("--reconstruction"), rd = RUN93("--reconstruction", "--read");
    const rfs = [RUN93("--reconstruction", "--write"), RUN93("--reconstruction", "--read", "--gf"), RUN93("--reconstruction", "--calibrated"), RUN93("--reconstruction", "--read", "--deviations"), RUN93("--reconstruction", "--calibrated", "--side", "L")];
    ok("!! the command: the dry run names the fetched file, the geometry and Part 127; --reconstruction with --write, --gf, --calibrated, --deviations or --side refused (--side by its own check with --calibrated)",
        bs.length > 0 && dry.status === 0 && /vendor\/male-cns\/lplc2-reconstruction\.json/.test(dry.stdout) && /brain\/lplc2PopulationCellGeometry\.json/.test(dry.stdout) && /Part 127 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--reconstruction goes with --read alone/.test(x.stderr)));
    ok("!! the read (its block's own source): the fetched file, Part 118's geometry and the two committed sub-field files; read127 makes every reading; NOT LIKE FOR LIKE printed and no reading made; the readings (I) to (V) printed",
        /recIn = path\.join\(ENG, "vendor", "male-cns", "lplc2-reconstruction\.json"\), geomIn = path\.join\(ENG, "brain", "lplc2PopulationCellGeometry\.json"\), subIn = \{ R: path\.join\(ENG, "vendor", "male-cns", "lplc2-lop-subfields\.json"\), L: path\.join\(ENG, "vendor", "male-cns", "lplc2-lop-subfields-left\.json"\) \};/.test(bs)
        && /try \{ r = P\.read127\(rec, geom, sub\); \} catch \(e\) \{ if \(\/NOT LIKE FOR LIKE\/\.test\(e\.message\)\) \{/.test(bs) && /READING: NOT LIKE FOR LIKE \(no reading made\)"\); process\.exit\(0\); \} throw e; \}/.test(bs)
        && ["READING (I): r_I", "READING (II): r_C", "READING (III): ", "READING (IV): the right", "READING (V): "].every((w) => bs.includes(w)) && /r\.readings\.V/.test(bs));
    ok(has27 ? "!! --reconstruction --read prints the like-for-like check and the five readings" : "!! --reconstruction --read before the fetch is refused, naming the fetch",
        has27 ? rd.status === 0 && /THE LIKE-FOR-LIKE CHECK/.test(rd.stdout) && /READING \(V\): /.test(rd.stdout) : rd.status === 2 && /does not exist -- run python3 tools\/maleCnsLplc2Reconstruction\.py --out vendor\/male-cns\/lplc2-reconstruction\.json/.test(rd.stderr));
}
console.log("\n46. PART 129: IS \"PRELIM\" LPLC2'S ALONE?");
{
    const G = P.STAT129, PR = "Prelim Roughly traced", RT = "Roughly traced";
    ok("!! as registered: the left's preliminary share against 0.5 and 0.1, groups of 20, r_P against 0.85 and 1.15, the label \"Prelim Roughly traced\"",
        G.mostly === 0.5 && G.not === 0.1 && G.group === 20 && G.fewer === 0.85 && G.more === 1.15 && G.prelim === PR && Object.isFrozen(G));
    const W1 = P.readPrelim129, MOST = "THE LEFT'S T4 AND T5 ARE MOSTLY PRELIM TOO", NOTP = "THE LEFT'S T4 AND T5 ARE NOT PRELIM", SOME = "SOME OF THE LEFT'S T4 AND T5 ARE PRELIM";
    ok("!! (I) at its edges: 0.5 MOSTLY and 0.4999 SOME; 0.1 NOT and 0.1001 SOME; 0 NOT and 1 MOSTLY; a share not a number, under 0 or over 1 refused",
        W1(0.5) === MOST && W1(0.4999) === SOME && W1(0.1) === NOTP && W1(0.1001) === SOME && W1(0) === NOTP && W1(1) === MOST
        && /a share in \[0, 1\]/.test(MSG93(() => W1(NaN))) && /a share in \[0, 1\]/.test(MSG93(() => W1(-0.1))) && /a share in \[0, 1\]/.test(MSG93(() => W1(1.1))));
    const W3 = P.readPrelimCost129, FEWP = "PRELIM CELLS HAVE FEWER INPUTS", ALP = "PRELIM CELLS ARE ALIKE IN INPUTS";
    ok("!! (III) at its edges: none NOT MEASURABLE; 0.85 FEWER and 0.8501 ALIKE; 1.15 MORE and 1.1499 ALIKE; a ratio not a number refused",
        W3(null) === "NOT MEASURABLE" && W3(0.85) === FEWP && W3(0.8501) === ALP && W3(1.15) === "PRELIM CELLS HAVE MORE INPUTS" && W3(1.1499) === ALP && /a ratio of 0 or more/.test(MSG93(() => W3(NaN))));
    const A = P.answer129;
    ok("!! (IV), its four branches: NOT PRELIM whatever (III); MOSTLY PRELIM TOO whatever (III); SOME with FEWER; SOME with ALIKE, MORE or NOT MEASURABLE; an unknown (I) or (III) refused",
        A(NOTP, FEWP) === "THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT" && A(MOST, FEWP) === "THE STAGE IS SHARED, THE DEFICIT IS NOT" && A(SOME, FEWP) === "PARTLY SHARED, AND THE STAGE COSTS INPUTS"
        && A(SOME, ALP) === "PARTLY SHARED, NO COST SEEN" && A(SOME, "PRELIM CELLS HAVE MORE INPUTS") === "PARTLY SHARED, NO COST SEEN" && A(SOME, "NOT MEASURABLE") === "PARTLY SHARED, NO COST SEEN"
        && /\(I\) is not one of its three readings/.test(MSG93(() => A("SOME", ALP))) && /\(III\) is not one of its four readings/.test(MSG93(() => A(SOME, "FEWER"))));
    // THE FIXTURE: T4a right 25 prelim (input 30 to 54) and 25 others (40 to 64); T4a left 20 prelim and 19 others (not a group); T4b left 20 prelim (60 to 79) and 20 others (50 to 69);
    // T4c left 5 others, status Anchor; T4d right 5 with no label; T5a right 19 prelim and 25 others (not a group); two ties. A cell's other side holds 1 post synapse (0 for the ties).
    const fix129 = (o = {}) => {
        let id = 1000; const cells = [], st = [];
        const add = (t, S, inputs, label, status = "Traced") => { for (const v of inputs) { id++; cells.push(S === "R" ? [id, t, v, 1] : [id, t, 1, v]); st.push([id, status, label]); } };
        const run = (a, n) => Array.from({ length: n }, (_, i) => a + i);
        add(0, "R", run(30, 25), PR); add(0, "R", run(40, 25), RT);
        add(0, "L", run(30, 20), o.leftLabel || PR); add(0, "L", run(40, 19), o.leftOther || RT);
        add(1, "L", o.lowB ? run(30, 20) : run(60, 20), o.leftLabel || PR); add(1, "L", run(50, 20), o.leftOther || RT);
        add(2, "L", run(45, 5), o.leftOther || RT, "Anchor"); add(3, "R", run(45, 5), null); add(4, "R", run(10, 19), PR); add(4, "R", run(100, 25), RT);
        if (o.third) { add(5, "R", run(10, 20), PR); add(5, "R", run(50, 20), RT); }
        id++; cells.push([id, 4, 7, 7]); st.push([id, "Traced", RT]); id++; cells.push([id, 5, 0, 0]); st.push([id, "Traced", PR]);
        const statuses = [...new Set(st.map((x) => x[1]))].sort(), labels = [...new Set(st.map((x) => x[2]))];
        return { rec: { control: { types: [...P.REC127.types], cells } }, stat: { statuses, labels, cells: st.map(([b, s1, l]) => [b, statuses.indexOf(s1), labels.indexOf(l)]) } };
    };
    const T9 = (x, g) => { try { return P.read129(x.rec, x.stat, g); } catch (e) { return { err: e.message, readings: {}, sides: {}, pairs: [], types: [] }; } };
    const F9 = fix129(), r9 = T9(F9), near = (a, b) => Math.abs(a - b) < 1e-9;
    ok("!! the read on the fixture: a cell's side where it has more LOP post, two ties left out; the right 99 cells (44 prelim, s_R 0.444), the left 84 (40 prelim, s_L 0.476): (I) SOME",
        !r9.err && r9.leftOut === 2 && r9.sides.R.n === 99 && r9.sides.L.n === 84 && near(r9.readings.sR, 44 / 99) && near(r9.readings.sL, 40 / 84) && r9.readings.I === SOME, r9.err);
    ok("!! the groups of 20: T4a on the right (25 and 25) and T4b on the left (20 and 20) qualify; T4a on the left (20 and 19) and T5a on the right (19 and 25) do not; each ratio on the own side's input",
        !r9.err && r9.pairs.map((q) => `${q.type}${q.side} ${q.nP}/${q.nQ}`).join() === "T4aR 25/25,T4bL 20/20" && near(r9.pairs[0].medianP, 42) && near(r9.pairs[0].medianQ, 52) && near(r9.pairs[1].medianP, 69.5) && near(r9.pairs[1].medianQ, 59.5));
    ok("!! r_P the median of the qualifying ratios (42/52 and 69.5/59.5: 0.988), (III) ALIKE, (IV) PARTLY SHARED, NO COST SEEN",
        !r9.err && near(r9.readings.rP, (42 / 52 + 69.5 / 59.5) / 2) && r9.readings.III === ALP && r9.readings.IV === "PARTLY SHARED, NO COST SEEN");
    ok("!! (II) on the pooled labels, Part 127's rule: prelim 44.4 and 47.6 points, Roughly traced 50.5 and 52.4, none 5.1 and 0: PROOFREAD ALIKE; the statuses and labels counted in full, per side and per type",
        !r9.err && r9.readings.II === "PROOFREAD ALIKE" && near(r9.readings.status.points, 500 / 99) && r9.readings.status.label === "(none)" && r9.sides.L.statuses.Anchor === 5 && r9.sides.L.statuses.Traced === 79 && r9.sides.R.labels["(none)"] === 5
        && r9.types[0].L.n === 39 && near(r9.types[0].L.prelimShare, 20 / 39) && r9.types[3].R.labels["(none)"] === 5 && r9.types[6].R.n === 0 && r9.types[6].R.prelimShare === null);
    const all = T9(fix129({ leftOther: PR })), none = T9(fix129({ leftLabel: RT })), low = T9(fix129({ lowB: true })), big = T9(F9, { ...G, group: 100 });
    ok("!! (IV) on the fixture's variants: every left cell prelim THE STAGE IS SHARED, THE DEFICIT IS NOT; none THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT; T4b's left prelim inputs 30 to 49 (r_P 0.736) PARTLY SHARED, AND THE STAGE COSTS INPUTS; no group of 100 NOT MEASURABLE",
        all.readings.sL === 1 && all.readings.IV === "THE STAGE IS SHARED, THE DEFICIT IS NOT" && none.readings.sL === 0 && none.readings.IV === "THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT"
        && near(low.readings.rP, (42 / 52 + 39.5 / 59.5) / 2) && low.readings.III === FEWP && low.readings.IV === "PARTLY SHARED, AND THE STAGE COSTS INPUTS" && big.readings.rP === null && big.readings.III === "NOT MEASURABLE" && big.pairs.length === 0);
    const ro = fix129(); ro.stat.cells.reverse(); const rRo = T9(ro);
    ok("!! the status file in another order than the control's (the fetch sorts by bodyId; the control is in type order) is like for like: the same read",
        !rRo.err && JSON.stringify(rRo) === JSON.stringify(r9), rRo.err);
    const th = T9(fix129({ third: true }));
    ok("!! r_P is the MEDIAN of the qualifying ratios, not their mean: a third group (T5b on the right, 19.5 against 59.5) gives 0.808 (T4a's), the mean 0.768",
        !th.err && th.pairs.length === 3 && near(th.readings.rP, 42 / 52) && th.readings.III === FEWP);
    const RF9 = (mut) => { const x = fix129(); mut(x); return MSG93(() => P.read129(x.rec, x.stat)); };
    ok("!! the read's refusals: NOT LIKE FOR LIKE when the status file lacks a control cell or has one more; an index outside the file's lists; a type index outside the types; no control cell on a side",
        /NOT LIKE FOR LIKE: the status file's cells are not the control's/.test(RF9((x) => { x.stat.cells.pop(); })) && /NOT LIKE FOR LIKE/.test(RF9((x) => { x.stat.cells.push([99999, 0, 0]); }))
        && /status or label index is outside the file's lists/.test(RF9((x) => { x.stat.cells[3][2] = 9; })) && /type index 8 is not one of the types/.test(RF9((x) => { x.rec.control.cells[0][1] = 8; }))
        && /the control has no cell on a side/.test(RF9((x) => { x.rec.control.cells = x.rec.control.cells.filter((c) => !(c[3] > c[2])); x.stat.cells = x.stat.cells.filter((c) => x.rec.control.cells.some((d) => d[0] === c[0])); })));
    const bs = SRC93.slice(SRC93.indexOf("// PART 129 (registered first)"), SRC93.indexOf('if (cli.flags.has("--reconstruction")) {   // PART 127'));
    const has29 = fs.existsSync(path.join(ENG, "vendor", "male-cns", "t4t5-status.json")), dry = RUN93("--t4t5-status"), rd = RUN93("--t4t5-status", "--read");
    const rfs = [RUN93("--t4t5-status", "--write"), RUN93("--t4t5-status", "--read", "--gf"), RUN93("--t4t5-status", "--calibrated"), RUN93("--t4t5-status", "--read", "--reconstruction"), RUN93("--t4t5-status", "--calibrated", "--side", "L")];
    ok("!! the command: the dry run names the status file, the control's file and Part 129; --t4t5-status with --write, --gf, --calibrated, --reconstruction or --side refused",
        bs.length > 0 && dry.status === 0 && /vendor\/male-cns\/t4t5-status\.json/.test(dry.stdout) && /vendor\/male-cns\/lplc2-reconstruction\.json/.test(dry.stdout) && /Part 129 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--t4t5-status goes with --read alone/.test(x.stderr)));
    ok("!! the read (its block's own source): the status file and Part 127's fetched file; read129 makes every reading; NOT LIKE FOR LIKE printed and no reading made; the readings (I) to (IV) printed",
        /const recIn = path\.join\(ENG, "vendor", "male-cns", "lplc2-reconstruction\.json"\), statIn = path\.join\(ENG, "vendor", "male-cns", "t4t5-status\.json"\);/.test(bs)
        && /try \{ r = P\.read129\(rec, stat\); \} catch \(e\) \{ if \(\/NOT LIKE FOR LIKE\/\.test\(e\.message\)\) \{/.test(bs) && /READING: NOT LIKE FOR LIKE \(no reading made\)"\); process\.exit\(0\); \} throw e; \}/.test(bs)
        && ["READING (I): s_L", "READING (II): ", "READING (III): r_P", "READING (IV): "].every((w) => bs.includes(w)) && /r\.readings\.IV/.test(bs));
    ok(has29 ? "!! --t4t5-status --read prints the like-for-like check and the four readings" : "!! --t4t5-status --read before the fetch is refused, naming the fetch",
        has29 ? rd.status === 0 && /THE LIKE-FOR-LIKE CHECK/.test(rd.stdout) && /READING \(IV\): /.test(rd.stdout) : rd.status === 2 && /does not exist -- run python3 tools\/maleCnsT4T5Status\.py --out vendor\/male-cns\/t4t5-status\.json/.test(rd.stderr));
}
console.log("\n47. PART 131: VON REYN'S OTHER TWO DELAYS, THE SIZE TERM'S AND i2's");
{
    const G = P.VONREYN131, C = GF.CONSTANTS, TAB = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "vonReyn2017TableS1.json"), "utf8")), nr = (a, b) => Math.abs(a - b) < 1e-12;
    ok("!! as registered: the population's own lag 5.5 ms (Part 56), taken off delta1 only in the reported arms; the arms read (a), (b) and (c); (a') and (c') reported, not read",
        G.ownLag === 0.0055 && G.read.join() === "a,b,c" && G.reported.join() === "a',c'" && Object.isFrozen(G) && Object.isFrozen(G.read) && Object.isFrozen(G.reported));
    const A = P.vonReynArms131(TAB.delaysMs), keys = Object.keys(A).join();
    ok("!! the arms from the committed table (delta1 11.9 ms, delta4 24.6 ms): the base Part 59's 19 ms and Ache's 11 ms; (a) 11.9 with 11; (b) 19 with 24.6; (c) 11.9 with 24.6; (a') 6.4 with 11; (c') 6.4 with 24.6",
        TAB.delaysMs.delta1 === 11.9 && TAB.delaysMs.delta4 === 24.6 && keys === "base,a,b,c,a',c'" && A.base.dSize === P.DELAY59 && P.DELAY59 === 0.019 && A.base.d4 === C.d4 && C.d4 === 0.011
        && nr(A.a.dSize, 0.0119) && A.a.d4 === C.d4 && A.b.dSize === P.DELAY59 && nr(A.b.d4, 0.0246) && nr(A.c.dSize, 0.0119) && nr(A.c.d4, 0.0246) && nr(A["a'"].dSize, 0.0064) && A["a'"].d4 === C.d4 && nr(A["c'"].dSize, 0.0064) && nr(A["c'"].d4, 0.0246)
        && Object.isFrozen(A) && Object.isFrozen(A.c));
    ok("!! the arms' refusals: delta1 or delta4 missing, 0, under 0 or not a number; no table; delta1 at the own lag (5.5 ms, a whole path of 0) refused, 5.6 ms accepted",
        ["delta1", "delta4"].every((k) => [undefined, 0, -1, NaN].every((v) => new RegExp(`the table's ${k} in ms above 0`).test(MSG93(() => P.vonReynArms131({ delta1: 11.9, delta4: 24.6, [k]: v })))))
        && /delta1 in ms above 0/.test(MSG93(() => P.vonReynArms131(null))) && /less the population's own lag is not above 0/.test(MSG93(() => P.vonReynArms131({ delta1: 5.5, delta4: 24.6 }))) && MSG93(() => P.vonReynArms131({ delta1: 5.6, delta4: 24.6 })) === "");
    // THE FIXTURE: the population is Ache's own size term UNDELAYED (each frame the Gaussian in ln theta(t), over C2), so s P delayed by 19 frames IS Ache's V_LPLC2; LC4 Ache's own linear term.
    const fx = (rv) => { const tl = P.loomTimeline(rv), stim = GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), t0 = P.frameTime(tl, 0), t1 = P.frameTime(tl, tl.n - 1) + 1e-9;
        return { rv, tl, stim, trace: Array.from({ length: tl.n }, (_, k) => GF.components(stim, P.frameTime(tl, k) + C.d2).lplc2 / C.C2), lin: (t) => GF.components(stim, t).lc4, ache: (K) => GF.peak(GF.gfResponse(stim, { t0, t1, dt: P.POP.step, K: { ...C, ...K } })) }; };
    const same = (x, y) => Math.abs(x.t - y.t) < 1e-12 && Math.abs(x.v - y.v) < 1e-12, F = [fx(0.01), fx(0.04)], Rg = F.map((f) => Object.fromEntries(Object.entries(A).map(([k, a]) => [k, P.gfVonReyn131(f.rv, f.trace, C.C2, a, f.lin)])));
    ok("!! the coupled run on the fixture (r/v 10 and 40 ms), against GF's own model: the base IS Ache's published model; (b) IS it with i2 at 24.6 ms; (a) with the size term at 12 ms, (c) at 12 ms with i2 at 24.6, (a') at 6 ms (whole frames)",
        F.every((f, i) => same(Rg[i].base.peak, f.ache({})) && same(Rg[i].b.peak, f.ache({ d4: 0.0246 })) && same(Rg[i].a.peak, f.ache({ d2: 0.012 })) && same(Rg[i].c.peak, f.ache({ d2: 0.012, d4: 0.0246 })) && same(Rg[i]["a'"].peak, f.ache({ d2: 0.006 })) && same(Rg[i]["c'"].peak, f.ache({ d2: 0.006, d4: 0.0246 })))
        && F.every((f, i) => !same(Rg[i].b.peak, Rg[i].base.peak) && !same(Rg[i].a.peak, Rg[i].base.peak)));
    ok("!! achePeak is Ache's PUBLISHED model for every arm, its own constants: the same peak, GF's own response; i2 at 24.6 ms would move it (r/v 40 ms: by 4 ms)",
        F.every((f, i) => Object.values(Rg[i]).every((g) => same(g.achePeak, f.ache({})))) && F.every((f) => Math.abs(f.ache({ d4: 0.0246 }).t - f.ache({}).t) > 0.0015) && Math.abs(F[1].ache({ d4: 0.0246 }).t - F[1].ache({}).t - 0.004) < 1e-9);
    ok("!! acheArm is Ache's own model with the arm's delays, continuous time: the size term at 11.9 ms in (a) (not the coupled run's 12 frames), at 11.9 ms with i2 at 24.6 in (c), i2 at 24.6 in (b), the base Ache's own; at r/v 40 ms (a)'s differs from its coupled peak",
        F.every((f, i) => same(Rg[i].base.acheArm, f.ache({})) && same(Rg[i].a.acheArm, f.ache({ d2: 0.0119 })) && same(Rg[i].c.acheArm, f.ache({ d2: 0.0119, d4: 0.0246 })) && same(Rg[i].b.acheArm, f.ache({ d4: 0.0246 })))
        && !same(Rg[1].a.acheArm, Rg[1].a.peak));   // r/v 40 ms: at r/v 10 ms the peak comes after the disc stops at 90 degrees, where 11.9 ms and 12 frames see the same size
    const S = F[1], j = 200, sp = Array(S.tl.n).fill(0); sp[j] = 1; sp[j - 1] = 0.5; sp[j + 1] = 0.5;
    const spk = Object.fromEntries(Object.entries(A).map(([k, a]) => [k, P.gfVonReyn131(0.04, sp, 1000, a, () => 0)]));
    ok("!! the population's term moves by the arm's whole frames: 19 for the base and (b), 12 for (a) and (c) (11.9 ms), 6 for (a') and (c') (6.4 ms); a spike at frame 200 peaks at 200 plus those frames",
        spk.base.frames === 19 && spk.b.frames === 19 && spk.a.frames === 12 && spk.c.frames === 12 && spk["a'"].frames === 6 && spk["c'"].frames === 6 && Object.values(spk).every((g) => g.peak.t === P.frameTime(S.tl, j + g.frames)));
    ok("!! the coupled run's refusals: no arm, a size delay or an i2 delay of 0 or missing, an LC4 term that is not a function (Ache's own linear V_LC4 is NOT put back silently)",
        [null, { d4: 0.011 }, { dSize: 0, d4: 0.011 }, { dSize: 0.019 }, { dSize: 0.019, d4: 0 }].every((a) => /an arm \{ dSize, d4 \} in seconds above 0/.test(MSG93(() => P.gfVonReyn131(0.04, S.trace, C.C2, a, S.lin))))
        && /lc4Of, the LC4 term at a time/.test(MSG93(() => P.gfVonReyn131(0.04, S.trace, C.C2, A.c, null))) && /lc4Of, the LC4 term at a time/.test(MSG93(() => P.gfVonReyn131(0.04, S.trace, C.C2, A.c))));
    const bs = SRC93.slice(SRC93.indexOf("// PART 131 (registered first)"), SRC93.indexOf('if (cli.flags.has("--t4t5-status")) {   // PART 129'));
    const has31 = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfVonReynDelays.json")), dry = RUN93("--gf", "--per-cell", "--vonreyn-delays"), rd = RUN93("--gf", "--per-cell", "--vonreyn-delays", "--read");
    const rfs = [RUN93("--vonreyn-delays"), RUN93("--gf", "--vonreyn-delays"), RUN93("--gf", "--per-cell", "--vonreyn-delays", "--side", "L"), RUN93("--gf", "--per-cell", "--vonreyn-delays", "--table-s1"), RUN93("--gf", "--per-cell", "--vonreyn-delays", "--lc4-sigmoid"), RUN93("--gf", "--per-cell", "--vonreyn-delays", "--calibrated"), RUN93("--gf", "--per-cell", "--vonreyn-delays", "--grid")];
    const both = RUN93("--gf", "--per-cell", "--vonreyn-delays", "--read", "--write");
    ok("!! the command: the dry run names the table, the figure, Part 106 (b)'s file, brain/lplc2PopulationGfVonReynDelays.json and Part 131; without --gf --per-cell, with --side L, --table-s1, --lc4-sigmoid, --calibrated or --grid refused; --read with --write refused",
        bs.length > 0 && dry.status === 0 && /brain\/vonReyn2017TableS1\.json/.test(dry.stdout) && /brain\/vonReyn2017Fig7F\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfTableS1\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfVonReynDelays\.json/.test(dry.stdout) && /Part 131 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--vonreyn-delays goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr));
    ok("!! the write (its block's own source): the delays from the committed table through vonReynArms131; Part 96's term from the figure at delta2; the right per-cell population at Ache's position; it stops, writing nothing, unless the population and s_v are Part 106 (b)'s and the base reproduces its peaks; run once",
        /d2 = tab\.delaysMs\.delta2 \/ 1000, arms = P\.vonReynArms131\(tab\.delaysMs\);/.test(bs) && /lc4For = \(stim\) => P\.sigmoidLc4Delayed104\(stim, fig\.fit, sv, d2\), r = perCellCoupled93\(placed, R\.cellOf, "Part 131", lc4For\);/.test(bs)
        && /R = rightPerCellOf93\(\), placed = P\.placeCellsCalibrated\(cal, \{ centre: \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \} \}\);/.test(bs) && /const sv = P\.sigmoidScale96\(fig\.fit\)/.test(bs)
        && /if \(!P\.sameFrames\(noTraces93\(r\.population\), p106\.population\) \|\| sv !== p106\.sv\) \{[^}]*process\.exit\(1\); \}/.test(bs) && /if \(!samePeaks\(armsOut\.base\.rows, r\.rows\) \|\| !samePeaks\(armsOut\.base\.rows, p106\.rows\)\) \{[^}]*process\.exit\(1\); \}/.test(bs)
        && /g = P\.gfVonReyn131\(p\.rv, p\.trace, r\.scale, A, lc4For\(stim\)\)/.test(bs) && /if \(fs\.existsSync\(out\)\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: \$\{rel\(out\)\} exists -- the round is run once`\)/.test(bs)
        && bs.indexOf("sameFrames(noTraces93(r.population)") < bs.indexOf("fs.writeFileSync(out") && bs.indexOf("!samePeaks(armsOut.base.rows, r.rows)") < bs.indexOf("fs.writeFileSync(out"));
    ok("!! the read (its block's own source): Part 106 (b)'s file checked frame for frame and its peaks reproduced before any reading; (a), (b) and (c) READ by Parts 77 and 57 against Ache's PUBLISHED model; (a') and (c') REPORTED, NOT READ; WHAT FOLLOWS on (c)'s reading against the fly",
        /same = P\.sameFrames\(run\.population, p106\.population\), baseSame = samePeaks\(run\.arms\.base\.rows, p106\.rows\);/.test(bs) && /if \(!same \|\| !baseSame\) \{[^}]*no reading made"\); process\.exit\(1\); \}/.test(bs)
        && /read = P\.VONREYN131\.read\.includes\(k\), tag = read \? "READING" : "REPORTED, NOT READ:"/.test(bs) && /for \(const k of \[\.\.\.P\.VONREYN131\.read, \.\.\.P\.VONREYN131\.reported\]\) rowsOf\[k\] = arm\(k\);/.test(bs)
        && /const A = run\.arms\[k\], rows = flyRows93\(A\.rows, fly\),/.test(bs) && /P\.readFastest77\(rows, eRead\)/.test(bs) && /P\.readFly57\(rows, eRead\)/.test(bs) && /P\.readGf\(rows\.map\(\(r\) => \(\{ tPop: r\.tGF, tAche: r\.tAche \}\)\)\)/.test(bs) && /P\.readCloser57\(rows\)/.test(bs)
        && /const fc = P\.readFly57\(rowsOf\.c, eRead\), off = outside\(rowsOf\.c\);\n        if \(fc === "AS THE FLY"\)/.test(bs) && /tGF: x\.acheArm\.t, tAche: x\.acheArm\.t/.test(bs));
    ok(has31 ? "!! --vonreyn-delays --read prints the base's check, the three arms' readings and what follows" : "!! --vonreyn-delays --read before the run is refused, naming the write",
        has31 ? rd.status === 0 && /IS Part 106 \(b\)'s, frame for frame/.test(rd.stdout) && /READING \(c\) BOTH \(closer\)/.test(rd.stdout) && /WHAT FOLLOWS: /.test(rd.stdout) : rd.status === 2 && /does not exist -- run --gf --per-cell --vonreyn-delays --write and commit it first/.test(rd.stderr));
}
console.log("\n48. PART 133: THE GRIDS WITH VON REYN'S i2 DELAY");
{
    const G = P.GRIDI2_133, C = GF.CONSTANTS, TAB = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "vonReyn2017TableS1.json"), "utf8")), TRY = (f) => { try { return f(); } catch (e) { return null; } };
    ok("!! as registered: (B) read, (B0) reported; the right read, the left provisional", G.read === "B" && G.reported === "B0" && G.side === "R" && G.provisional === "L" && Object.isFrozen(G));
    // THE FIXTURE (as section 47's): each population Ache's own size term UNDELAYED over C2, so s P at 19 ms IS Ache's V_LPLC2; the LC4 terms Ache's linear one at delta2 (10.8 ms) and at its own d1 (19 ms).
    const fx = (rv) => { const tl = P.loomTimeline(rv), stim = GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), t0 = P.frameTime(tl, 0), t1 = P.frameTime(tl, tl.n - 1) + 1e-9;
        return { rv, trace: Array.from({ length: tl.n }, (_, k) => GF.components(stim, P.frameTime(tl, k) + C.d2).lplc2 / C.C2), ache: (K) => GF.peak(GF.gfResponse(stim, { t0, t1, dt: P.POP.step, K: { ...C, ...K } })) }; };
    const A = P.vonReynArms131(TAB.delaysMs), F = [fx(0.01), fx(0.04)], pos = { population: F.map((f) => ({ rv: f.rv, trace: f.trace })), scale: C.C2 };
    const l4d2 = (stim) => (t) => GF.components(stim, t, { ...C, d1: 0.0108 }).lc4, l4d1 = (stim) => (t) => GF.components(stim, t).lc4, same = (x, y) => !!x && !!y && Math.abs(x.t - y.t) < 1e-12 && Math.abs(x.v - y.v) < 1e-12;
    const R = TRY(() => P.gridPositionI2_133(pos, A, l4d2, l4d1));
    ok("!! one grid position re-coupled (the fixture at r/v 10 and 40 ms, against GF's own model): the Part 102 check IS Ache's published model (LC4 at its own 19 ms); (B0) IS it with LC4 at 10.8 ms; (B) with LC4 at 10.8 and i2 at 24.6 ms; the rows in the population's order",
        !!R && ["B0", "B", "part102"].every((k) => R[k].length === 2 && R[k][0].rv === 0.01 && R[k][1].rv === 0.04)
        && F.every((f, i) => same(R.part102[i].peak, f.ache({})) && same(R.B0[i].peak, f.ache({ d1: 0.0108 })) && same(R.B[i].peak, f.ache({ d1: 0.0108, d4: 0.0246 })))
        && F.every((f, i) => !same(R.B0[i].peak, R.part102[i].peak) && !same(R.B[i].peak, R.B0[i].peak)));
    ok("!! achePeak is Ache's PUBLISHED model in all three, its own constants and its own LC4",
        !!R && F.every((f, i) => ["B0", "B", "part102"].every((k) => same(R[k][i].achePeak, f.ache({})))));
    const MSGI = (p, a, x, y) => MSG93(() => P.gridPositionI2_133(p, a, x, y));
    ok("!! the position's refusals: none, no population, an empty one, a scale not a number; arms with the size term off 19 ms in the base or (b), the base's i2 off Ache's 11 ms, (b)'s i2 missing; an LC4 term not a function",
        [null, {}, { population: [], scale: 1 }, { population: pos.population, scale: NaN }, { population: pos.population }].every((p) => /a grid position \{ population, scale \}/.test(MSGI(p, A, l4d2, l4d1)))
        && [{ ...A, base: A.a }, { ...A, b: A.c }, { ...A, base: A.b }, { ...A, b: { dSize: P.DELAY59 } }, { base: A.base }, null].every((a) => /the arms hold the size term at Part 59's 19 ms, the base's i2 at Ache's d4/.test(MSGI(pos, a, l4d2, l4d1)))
        && /lc4For and lc4For102, the LC4 terms of a stimulus/.test(MSGI(pos, A, null, l4d1)) && /lc4For and lc4For102, the LC4 terms of a stimulus/.test(MSGI(pos, A, l4d2)) && MSGI(pos, A, l4d2, l4d1) === "");
    const cmp = TRY(() => P.compareErrors133([1, 2, 3, 4], [2, 2, 1, 5])), cmp2 = TRY(() => P.compareErrors133([5, 1, 7], [4, 2, 7]));
    ok("!! the errors compared position by position (new - old): lower 2, higher 1, the same 1, the median change -0.5 (an even count, the mean of the middle two); an odd count's middle value; two lists of different lengths or none refused",
        !!cmp && cmp.better === 2 && cmp.worse === 1 && cmp.same === 1 && cmp.medianChange === -0.5 && !!cmp2 && cmp2.better === 1 && cmp2.worse === 1 && cmp2.same === 1 && cmp2.medianChange === 0
        && [[[1, 2], [1]], [[], []], [null, [1]], [[1], null]].every(([a, b]) => /two lists of the same length/.test(MSG93(() => P.compareErrors133(a, b)))));
    const bs = SRC93.slice(SRC93.indexOf("// PART 133 (registered first)"), SRC93.indexOf("// PART 134 (registered first)"));
    const has33 = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfGridVonReynI2.json")), dry = RUN93("--gf", "--per-cell", "--grid", "--vonreyn-i2"), rd = RUN93("--gf", "--per-cell", "--grid", "--vonreyn-i2", "--read");
    const rfs = [RUN93("--vonreyn-i2"), RUN93("--gf", "--per-cell", "--vonreyn-i2"), RUN93("--gf", "--grid", "--vonreyn-i2"), RUN93("--per-cell", "--grid", "--vonreyn-i2"), RUN93("--gf", "--per-cell", "--grid", "--vonreyn-i2", "--side", "L"), RUN93("--gf", "--per-cell", "--grid", "--vonreyn-i2", "--lc4-sigmoid"), RUN93("--gf", "--per-cell", "--grid", "--vonreyn-i2", "--vonreyn-delays"), RUN93("--gf", "--per-cell", "--grid", "--vonreyn-i2", "--calibrated"), RUN93("--gf", "--per-cell", "--grid", "--vonreyn-i2", "--lc4-inhibitor")];
    const both = RUN93("--gf", "--per-cell", "--grid", "--vonreyn-i2", "--read", "--write");
    ok("!! the command: the dry run names the table, both committed grids, Part 132's file, brain/lplc2PopulationGfGridVonReynI2.json and Part 133; without --gf, --per-cell or --grid, with --side L, --lc4-sigmoid, --vonreyn-delays, --calibrated or --lc4-inhibitor refused; --read with --write refused",
        bs.length > 0 && dry.status === 0 && /brain\/vonReyn2017TableS1\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfGridSigmoidRight\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfGridSigmoidLeft\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfVonReynDelays\.json/.test(dry.stdout)
        && /brain\/lplc2PopulationGfGridVonReynI2\.json/.test(dry.stdout) && /Part 133 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--vonreyn-i2 goes with --gf --per-cell --grid alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr));
    ok("!! the write (its block's own source): delta2 and the arms from the committed table; both sides' committed grids, their own sigmoid and s_v; LC4 at delta2 for (B) and (B0), at Ache's d1 for the check; every position checked against Part 102's rows (peak and Ache's, time and height) and Ache's position against Part 132's base and (b) before the write; run once",
        /d2 = tab\.delaysMs\.delta2 \/ 1000, arms = P\.vonReynArms131\(tab\.delaysMs\), sides = \{\};/.test(bs) && /for \(const sd of \["R", "L"\]\) \{\n        const grid = JSON\.parse\(fs\.readFileSync\(gridOf\(sd\), "utf8"\)\);/.test(bs)
        && /const lc4For = \(stim\) => P\.sigmoidLc4Delayed104\(stim, grid\.fit, grid\.sv, d2\), lc4For102 = \(stim\) => P\.sigmoidLc4Of96\(stim, grid\.fit, grid\.sv\), positions = \[\];/.test(bs) && /const r = P\.gridPositionI2_133\(pos, arms, lc4For, lc4For102\);/.test(bs)
        && /const samePk = \(x, y\) => x\.t === y\.t && x\.v === y\.v, sameRows = \(xs, ys\) => xs\.length === ys\.length && xs\.every\(\(r, i\) => r\.rv === ys\[i\]\.rv && samePk\(r\.peak, ys\[i\]\.peak\) && samePk\(r\.achePeak, ys\[i\]\.achePeak\)\)/.test(bs)
        && /if \(!sameRows\(r\.part102, pos\.rows\)\) \{ console\.error\(`[^\n]*nothing written`\); process\.exit\(1\); \}/.test(bs) && /if \(sd === "R" && atAche\(pos\) && !\(sameRows\(r\.B0, p132\.arms\.base\.rows\) && sameRows\(r\.B, p132\.arms\.b\.rows\)\)\) \{[^}]*process\.exit\(1\); \}/.test(bs)
        && /if \(sd === "R" && !grid\.positions\.some\(atAche\)\) \{[^}]*process\.exit\(1\); \}/.test(bs) && /grid\.side !== sd \|\| grid\.delay !== P\.DELAY59 \|\| grid\.positions\.length !== 25/.test(bs)
        && /positions\.push\(\{ loom: pos\.loom, counted: pos\.counted, scale: pos\.scale, B: r\.B, B0: r\.B0 \}\);/.test(bs) && /arms: \{ B: arms\.b, B0: arms\.base \}/.test(bs)
        && /if \(fs\.existsSync\(out\)\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: \$\{rel\(out\)\} exists -- the round is run once`\)/.test(bs) && bs.indexOf("!sameRows(r.part102, pos.rows)") < bs.indexOf("fs.writeFileSync(out") && bs.indexOf("!grid.positions.some(atAche)") < bs.indexOf("fs.writeFileSync(out"));
    ok("!! the read (its block's own source): the positions Part 102's, in its order, before any reading; (B) READ on the right by Part 102's three lines (the median theta*, the median mean |error|, AS THE FLY at 13 of 25), the left PROVISIONAL; (B0) and the sides REPORTED, NOT READ; against Part 107 (Part 102's committed rows) the counts, the median change and the moved positions",
        /if \(!loomsSame\) \{ console\.error\(`[^\n]*no reading made`\); process\.exit\(1\); \}/.test(bs) && /const B = by\(\(i\) => S\.positions\[i\]\.B\), B0 = by\(\(i\) => S\.positions\[i\]\.B0\), O = by\(\(i\) => grid\.positions\[i\]\.rows\);/.test(bs)
        && /const fr = flyRows93\(rowsOf\(i\), fly\); th\.push\(coupledFit93\(rowsOf\(i\)\)\.thetaStar\); er\.push\(meanErr93\(fr, "tGF"\) \* 1000\); asFly\.push\(P\.readFly57\(fr, eRead\)\); fast\.push\(P\.readFastest77\(fr, eRead\) === "THE FASTEST LOOM COMES WITHIN ITS MARGIN"\);/.test(bs)
        && /const tag = sd === P\.GRIDI2_133\.side \? "READING" : "REPORTED, PROVISIONAL \(the left: Keith, 2026-12-09\):";/.test(bs)
        && /\(B\) \(\$\{SIDE\[sd\]\}, the fly's size\): \$\{P\.readGridSize95\(meds\.B\[sd\]\)\}/.test(bs) && /\(B\) \(\$\{SIDE\[sd\]\}, closer\): \$\{P\.readGridCloser95\(P\.quantile\(B\.er, 0\.5\)\)\}/.test(bs) && /\(B\) \(\$\{SIDE\[sd\]\}, as the fly\): \$\{P\.readAsFlyMost102\(B\.nFly\)\}/.test(bs)
        && /REPORTED, NOT READ: \(B0\) \(\$\{SIDE\[sd\]\}\): \$\{P\.readGridSize95\(meds\.B0\[sd\]\)\}; \$\{P\.readGridCloser95\(P\.quantile\(B0\.er, 0\.5\)\)\}; \$\{P\.readAsFlyMost102\(B0\.nFly\)\}/.test(bs)
        && /const cmp = P\.compareErrors133\(B\.er, O\.er\), moved = grid\.positions\.map\(\(q, i\) => \(\{ q, i \}\)\)\.filter\(\(\{ i \}\) => B\.asFly\[i\] !== O\.asFly\[i\]\);/.test(bs)
        && /REPORTED, NOT READ \(the sides\): \(B\) \$\{P\.readSidesAgree95\(meds\.B\.R, meds\.B\.L\)\}/.test(bs) && bs.indexOf("if (!loomsSame)") < bs.indexOf("P.readGridSize95(meds.B[sd])"));
    ok(has33 ? "!! --grid --vonreyn-i2 --read prints both sides' lines, the comparison with Part 107 and the readings" : "!! --grid --vonreyn-i2 --read before the run is refused, naming the write",
        has33 ? rd.status === 0 && /READING \(B\) \(the right, the fly's size\): /.test(rd.stdout) && /REPORTED, PROVISIONAL \(the left: Keith, 2026-12-09\): \(B\) \(the left, as the fly\): /.test(rd.stdout) && /the median change/.test(rd.stdout) && /REPORTED, NOT READ \(the sides\)/.test(rd.stdout)
            : rd.status === 2 && /does not exist -- run --gf --per-cell --grid --vonreyn-i2 --write and commit it first/.test(rd.stderr));
}
console.log("\n49. PART 134: AN LC4-DRIVEN INHIBITOR (SAD023, PVLP010) IN PLACE OF ACHE'S V_i2");
{
    const G = P.LCI134, C = GF.CONSTANTS, TRY = (f) => { try { return f(); } catch (e) { return null; } };
    ok("!! as registered: g's budget on the r/v 40 ms run; the forms base, lci, w and none; reading 4's line 1.0 ms", G.budgetRv === 0.04 && G.forms.join() === "base,lci,w,none" && G.weightLine === 0.001 && Object.isFrozen(G) && Object.isFrozen(G.forms));
    const fx = (rv) => { const tl = P.loomTimeline(rv), stim = GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), t0 = P.frameTime(tl, 0), t1 = P.frameTime(tl, tl.n - 1) + 1e-9;
        return { rv, tl, stim, trace: Array.from({ length: tl.n }, (_, k) => GF.components(stim, P.frameTime(tl, k) + C.d2).lplc2 / C.C2), lin: (t) => GF.components(stim, t).lc4, ache: (K) => GF.gfResponse(stim, { t0, t1, dt: P.POP.step, K: { ...C, ...K } }) }; };
    const F = [fx(0.01), fx(0.04)], g = 1.3, near = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-12), on = 41;   // frames from 41: the size term comes on at frame 38 (19 + 19), where GF's grid and the fixture's differ by a float at the edge
    const nearOn = (a, b) => a.length === b.length && a.every((x, i) => i < on || Math.abs(x - b[i]) < 1e-12), samePk = (x, y) => !!x && !!y && Math.abs(x.t - y.t) < 1e-12 && Math.abs(x.v - y.v) < 1e-12;
    const run = (f, form, o = {}) => TRY(() => P.gfWithLc4Inhibitor134(f.rv, f.trace, C.C2, { form, g, lc4Of: f.lin, lateOf: f.lin, ...o }));
    const base = F.map((f) => run(f, "base")), none = F.map((f) => run(f, "none")), w = F.map((f) => run(f, "w")), pop = F.map((f) => TRY(() => P.gfWithPopulation(f.rv, f.trace, C.C2, { delay: P.DELAY59, lc4Of: f.lin })));
    ok("!! base IS gfWithPopulation's coupling to the bit (every frame's time and value, the peak) and, on the fixture, Ache's published model (the peak, every frame once the size term is on); the delay Part 59's 19 ms by default",
        F.every((f, i) => !!base[i] && !!pop[i] && base[i].v.length === pop[i].v.length && base[i].v.every((x, k) => x === pop[i].v[k] && base[i].t[k] === pop[i].t[k]) && base[i].peak.t === pop[i].peak.t && base[i].peak.v === pop[i].peak.v && nearOn(base[i].v, f.ache({}).v) && samePk(base[i].peak, GF.peak(f.ache({})))));
    ok("!! none IS Ache's model with W_i2 0; w IS it with W_i2 0 and W_LC4 1.62 - g (a smaller LC4 weight), the peak and every frame once the size term is on; neither is the base",
        F.every((f, i) => !!none[i] && !!w[i] && !!base[i] && nearOn(none[i].v, f.ache({ W_i2: 0 }).v) && nearOn(w[i].v, f.ache({ W_i2: 0, W_LC4: C.W_LC4 - g }).v) && samePk(none[i].peak, GF.peak(f.ache({ W_i2: 0 }))) && samePk(w[i].peak, GF.peak(f.ache({ W_i2: 0, W_LC4: C.W_LC4 - g })))
            && !near(none[i].v, base[i].v) && !near(w[i].v, none[i].v)));
    const S = F[1], c0 = run(S, "lci", { lateOf: () => 0.25 }), lw = run(S, "lci"), g0 = run(S, "lci", { g: 0 }), j = 300, tj = P.frameTime(S.tl, j), spk = run(S, "lci", { lateOf: (t) => (t === tj ? 1 : 0) }), N = none[1];
    ok("!! lci: W_i2 V_i2 removed and -g lateOf(t) in its place, smoothed by Ache's rule: a constant late term c lowers every frame by g c; a one-frame spike lowers frames j-1, j, j+1 by g/3 and no other; lateOf the LC4 term itself IS w; g 0 IS none",
        !!c0 && !!lw && !!g0 && !!spk && !!N && !!w[1] && c0.v.every((x, k) => Math.abs(x - (N.v[k] - g * 0.25)) < 1e-12) && near(lw.v, w[1].v) && near(g0.v, N.v)
        && spk.v.every((x, k) => Math.abs(N.v[k] - x - (Math.abs(k - j) <= 1 ? g / 3 : 0)) < 1e-12));
    const MSGL = (o, rv = 0.04, tr = S.trace) => MSG93(() => P.gfWithLc4Inhibitor134(rv, tr, C.C2, { g, lc4Of: S.lin, lateOf: S.lin, ...o }));
    ok("!! the coupling's refusals: an unknown form; no LC4 term (Ache's own is NOT put back silently); lci without a late term; g negative, not a number or missing for lci and w (base and none take none); a trace of the wrong length; a negative delay",
        /the form is one of base, lci, w, none, got "i2"/.test(MSGL({ form: "i2" })) && /lc4Of, the LC4 term at a time/.test(MSGL({ form: "base", lc4Of: null })) && /lateOf, the late LC4 term at a time, for lci/.test(MSGL({ form: "lci", lateOf: null })) && MSGL({ form: "w", lateOf: null }) === ""
        && ["lci", "w"].every((form) => [-0.1, NaN, undefined].every((x) => /g a finite number >= 0/.test(MSGL({ form, g: x })))) && MSGL({ form: "base", g: NaN }) === "" && MSGL({ form: "none", g: -1 }) === ""
        && /the trace has 10 frames, the r\/v 0\.04 timeline/.test(MSGL({ form: "lci" }, 0.04, S.trace.slice(0, 10))) && /the delay is seconds >= 0/.test(MSGL({ form: "lci", delay: -0.001 })) && MSGL({ form: "lci" }) === "");
    const tl4 = P.loomTimeline(0.04), st4 = GF.loomStimulus(0.04, { theta0: P.POP.theta0, theta1: P.POP.theta1 }); let bud = -Infinity, ml = -Infinity, mv = -Infinity;
    for (let k = 0; k < tl4.n; k++) { const tk = P.frameTime(tl4, k), c = GF.components(st4, tk); bud = Math.max(bud, -C.W_i2 * c.i2); ml = Math.max(ml, c.lc4); mv = Math.max(mv, st4.thetaDot(tk)); }
    const g1 = TRY(() => P.lciGain134((stim) => (t) => GF.components(stim, t).lc4)), g2 = TRY(() => P.lciGain134((stim) => (t) => GF.components(stim, t).lc4, { ...C, W_i2: 2 })), g3 = TRY(() => P.lciGain134((stim) => (t) => stim.thetaDot(t)));
    ok("!! g by the budget: on the r/v 40 ms run's frames, the largest -W_i2 V_i2 over the largest late term (Ache's linear LC4 on the fixture), so g times that term's largest IS the budget; W_i2 doubled doubles it; the late term's own frames (dtheta/dt itself)",
        !!g1 && !!g2 && !!g3 && g1.budget === bud && g1.maxLate === ml && g1.g === bud / ml && bud > 0.5 && bud <= 0.52 + 1e-12 && Math.abs(g2.budget - 2 * bud) < 1e-12 && Math.abs(g2.g - 2 * g1.g) < 1e-12 && g3.maxLate === mv && g3.g === bud / mv);
    ok("!! g's refusals: no late term; a late term that never rises above 0; a budget of 0 (W_i2 0)",
        /lateFor, the late LC4 term of a stimulus/.test(MSG93(() => P.lciGain134(null))) && /no gain spends the budget/.test(MSG93(() => P.lciGain134(() => () => 0))) && /no gain spends the budget/.test(MSG93(() => P.lciGain134((stim) => (t) => GF.components(stim, t).lc4, { ...C, W_i2: 0 }))));
    ok("!! reading 3 at its edge: LCI's mean |error| equal to the base's DOES V_i2'S JOB AS WELL OR BETTER, 1 us above IT DOES NOT, below it DOES; two numbers or refused",
        P.readJob134(0.004, 0.004) === "AN LC4-DRIVEN INHIBITOR DOES V_i2'S JOB AS WELL OR BETTER" && P.readJob134(0.004001, 0.004) === "IT DOES NOT" && P.readJob134(0.003, 0.004) === "AN LC4-DRIVEN INHIBITOR DOES V_i2'S JOB AS WELL OR BETTER"
        && /two mean errors/.test(MSG93(() => P.readJob134(NaN, 0.004))) && /two mean errors/.test(MSG93(() => P.readJob134(0.004))));
    ok("!! reading 4 at its edge: LCI and W 1.0 ms apart TELL IT FROM A WEIGHT, either way round; 0.999 ms apart THEY DO NOT; two numbers or refused",
        P.readWeight134(0.005, 0.004) === "THE PEAK TIMES TELL IT FROM A WEIGHT" && P.readWeight134(0.004, 0.005) === "THE PEAK TIMES TELL IT FROM A WEIGHT" && P.readWeight134(0.004999, 0.004) === "THEY DO NOT" && P.readWeight134(0.004, 0.004999) === "THEY DO NOT"
        && /two mean errors/.test(MSG93(() => P.readWeight134(0.004, NaN))));
    const bs = SRC93.slice(SRC93.indexOf("// PART 134 (registered first)"), SRC93.indexOf("// PART 131 (registered first)"));
    const has34 = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfLc4Inhibitor.json")), dry = RUN93("--gf", "--per-cell", "--lc4-inhibitor"), rd = RUN93("--gf", "--per-cell", "--lc4-inhibitor", "--read");
    const rfs = [RUN93("--lc4-inhibitor"), RUN93("--gf", "--lc4-inhibitor"), RUN93("--per-cell", "--lc4-inhibitor"), RUN93("--gf", "--per-cell", "--lc4-inhibitor", "--side", "L"), RUN93("--gf", "--per-cell", "--lc4-inhibitor", "--grid"), RUN93("--gf", "--per-cell", "--lc4-inhibitor", "--vonreyn-delays"), RUN93("--gf", "--per-cell", "--lc4-inhibitor", "--pvlp011"), RUN93("--gf", "--per-cell", "--lc4-inhibitor", "--table-s1")];
    const both = RUN93("--gf", "--per-cell", "--lc4-inhibitor", "--read", "--write");
    ok("!! the command: the dry run names the right grid, the table, Part 106 (b)'s and Part 132's files, brain/lplc2PopulationGfLc4Inhibitor.json and Part 134; without --gf or --per-cell, with --side L, --grid, --vonreyn-delays, --pvlp011 or --table-s1 refused; --read with --write refused",
        bs.length > 0 && dry.status === 0 && /brain\/lplc2PopulationGfGridSigmoidRight\.json/.test(dry.stdout) && /brain\/vonReyn2017TableS1\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfTableS1\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfVonReynDelays\.json/.test(dry.stdout)
        && /brain\/lplc2PopulationGfLc4Inhibitor\.json/.test(dry.stdout) && /Part 134 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--lc4-inhibitor goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr));
    ok("!! the write (its block's own source): Part 102's committed right grid at Ache's position, checked against Part 106 (b)'s population, s_v, sigmoid, scale and delay; LC4 at delta2 and the late term at delta4, both from the table, both the grid's own sigmoid; g by the budget; the four forms at 19 ms and (b) Part 131's arm; the base checked against Part 106 (b)'s rows and (b) against Part 132's before the write; run once",
        /pos = grid\.positions\.find\(\(q\) => q\.loom\.az === P\.ACHE55\.az && q\.loom\.el === P\.ACHE55\.el\);/.test(bs)
        && /if \(!pos \|\| grid\.delay !== P\.DELAY59 \|\| !P\.sameFrames\(noTraces93\(pos\.population\), p106\.population\) \|\| grid\.sv !== p106\.sv \|\| JSON\.stringify\(grid\.fit\) !== JSON\.stringify\(p106\.fit\) \|\| pos\.scale !== p106\.scale\) \{[^}]*process\.exit\(1\); \}/.test(bs)
        && /const d2 = tab\.delaysMs\.delta2 \/ 1000, d4 = tab\.delaysMs\.delta4 \/ 1000, arms = P\.vonReynArms131\(tab\.delaysMs\), lc4For = \(stim\) => P\.sigmoidLc4Delayed104\(stim, grid\.fit, grid\.sv, d2\), lateFor = \(stim\) => P\.sigmoidLc4Delayed104\(stim, grid\.fit, grid\.sv, d4\);/.test(bs)
        && /const gain = P\.lciGain134\(lateFor\), rows = \[\];/.test(bs) && /o = \{ lc4Of: lc4For\(stim\), lateOf: lateFor\(stim\), g: gain\.g, delay: P\.DELAY59 \}, pk = \(form\) => P\.gfWithLc4Inhibitor134\(p\.rv, p\.trace, pos\.scale, \{ \.\.\.o, form \}\)\.peak;/.test(bs)
        && /rows\.push\(\{ rv: p\.rv, lci: pk\("lci"\), base: pk\("base"\), w: pk\("w"\), none: pk\("none"\), b: P\.gfVonReyn131\(p\.rv, p\.trace, pos\.scale, arms\.b, o\.lc4Of\)\.peak, achePeak: P\.gfWithPopulation\(p\.rv, p\.trace, pos\.scale, \{ delay: P\.DELAY59, lc4Of: o\.lc4Of \}\)\.achePeak \}\);/.test(bs)
        && /rows\.some\(\(r, i\) => r\.rv !== p106\.rows\[i\]\.rv \|\| !samePk\(r\.base, p106\.rows\[i\]\.peak\) \|\| !samePk\(r\.achePeak, p106\.rows\[i\]\.achePeak\)\)\) \{[^}]*process\.exit\(1\); \}/.test(bs)
        && /rows\.some\(\(r, i\) => r\.rv !== p132\.arms\.b\.rows\[i\]\.rv \|\| !samePk\(r\.b, p132\.arms\.b\.rows\[i\]\.peak\)\)\) \{[^}]*process\.exit\(1\); \}/.test(bs) && /const samePk = \(x, y\) => x\.t === y\.t && x\.v === y\.v,/.test(bs)
        && /if \(fs\.existsSync\(out\)\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: \$\{rel\(out\)\} exists -- the round is run once`\)/.test(bs) && bs.indexOf("!samePk(r.base, p106.rows[i].peak)") < bs.indexOf("fs.writeFileSync(out") && bs.indexOf("!samePk(r.b, p132.arms.b.rows[i].peak)") < bs.indexOf("fs.writeFileSync(out"));
    ok("!! the read (its block's own source): the base checked against Part 106 (b)'s rows before any reading; readings 1 to 4 on LCI (Part 57's, closer, against the base's mean |error| recomputed from the file, against W's); base, W, NONE and (b) REPORTED, NOT READ; Part 77's fastest loom for every form",
        /if \(!baseSame\) \{[^}]*no reading made"\); process\.exit\(1\); \}/.test(bs) && /const forms = \["lci", "base", "w", "none", "b"\], R = Object\.fromEntries\(forms\.map\(\(k\) => \[k, rowsOf\(k\)\]\)\), M = Object\.fromEntries\(forms\.map\(\(k\) => \[k, meanErr93\(R\[k\], "tGF"\)\]\)\);/.test(bs)
        && /return \{ rv: r\.rv, tGF: r\[form\]\.t, tAche: r\.achePeak\.t, tFly: f\.tPeakMs \/ 1000 \};/.test(bs)
        && /READING 1 \(against the fly\): \$\{P\.readFly57\(R\.lci, eRead\)\}/.test(bs) && /READING 2 \(closer\): \$\{P\.readCloser57\(R\.lci\)\}/.test(bs) && /READING 3: \$\{P\.readJob134\(M\.lci, M\.base\)\}/.test(bs) && /READING 4: \$\{P\.readWeight134\(M\.lci, M\.w\)\}/.test(bs)
        && /for \(const k of \["base", "w", "none", "b"\]\) console\.log\(`  REPORTED, NOT READ: \$\{NAME\[k\]\}: against the fly \$\{P\.readFly57\(R\[k\], eRead\)\}; \$\{P\.readFastest77\(R\[k\], eRead\)\}/.test(bs) && /REPORTED \(Part 77's, LCI\): \$\{P\.readFastest77\(R\.lci, eRead\)\}/.test(bs)
        && bs.indexOf("if (!baseSame)") < bs.indexOf("READING 1"));
    ok(has34 ? "!! --lc4-inhibitor --read prints g, every form's peaks and heights and readings 1 to 4" : "!! --lc4-inhibitor --read before the run is refused, naming the write",
        has34 ? rd.status === 0 && /PART 134: g /.test(rd.stdout) && /READING 3: /.test(rd.stdout) && /READING 4: /.test(rd.stdout) : rd.status === 2 && /does not exist -- run --gf --per-cell --lc4-inhibitor --write and commit it first/.test(rd.stderr));
}
console.log("\n50. PART 122: DISCS THAT POP ON -- PART 121'S FORMS AGAINST ACHE 2019'S FIGURE S3B");
{
    const G = P.POPON122, C = GF.CONSTANTS, TRY = (f) => { try { return f(); } catch (e) { return null; } }, J = JSON.stringify;
    ok("!! as registered: S3B's sizes 5, 10, 20, 30, 60, 90 degrees; the disc held 200 ms after the loom's own 20 ms pre-hold, blank; Part 110's four forms; reading 1's line 0.3 mV, reading 2's 0.2 mV; the expectation's 1 mV",
        G.sizes.join() === "5,10,20,30,60,90" && G.holdS === 0.2 && G.preS === P.POP.preS && P.POP.preS === 0.02 && G.forms.join() === "base,div,sub,none" && G.part === 0.3 && G.nearer === 0.2 && G.within === 1
        && Object.isFrozen(G) && Object.isFrozen(G.sizes) && Object.isFrozen(G.forms));
    const tl = TRY(() => P.popOnTimeline(30));
    ok("!! the timeline: 20 blank frames (no disc) then 200 frames of the disc, one a millisecond; frame 20 is t = 0 and the first with the disc",
        !!tl && tl.n === 220 && tl.pre === 20 && tl.hold === 200 && [0, 5, 19].every((k) => tl.theta(k) === 0) && [20, 21, 219].every((k) => tl.theta(k) === 30) && tl.t(20) === 0
        && Array.from({ length: 220 }, (_, k) => tl.t(k)).every((t, k) => Math.abs(t - (k - 20) * 0.001) < 1e-15));
    ok("!! the timeline's and the stimulus's refusals: a diameter of 0, 180, below 0 or not a number",
        [0, 180, -5, NaN, "30"].every((x) => /the disc's diameter is degrees in \(0, 180\)/.test(MSG93(() => P.popOnTimeline(x))) && /the disc's diameter is degrees in \(0, 180\)/.test(MSG93(() => P.popOnStimulus(x))))
        && MSG93(() => P.popOnTimeline(90)) === "" && MSG93(() => P.popOnStimulus(90)) === "");
    const st = TRY(() => P.popOnStimulus(30)), cs = !!tl && !!st ? Array.from({ length: tl.n }, (_, k) => GF.components(st, tl.t(k))) : [], onFrom = (key) => cs.findIndex((c) => c[key] !== 0) - 20;
    ok("!! the stimulus as Ache's model sees it: the size 30 from t = 0, 0 before; dtheta/dt 30 / 1 ms over the onset frame only; on the grid each component comes on at the frame its delay names -- V_i2 at 11 ms, the size term and LC4 at 19 ms (LC4 for that frame only, C1 x 30000), V_i1 at 38 ms (Ache's 37.5 ms); the step's edge a quarter frame before 0, so a time a float below a whole-millisecond delay still comes on",
        !!st && st.theta(-0.001) === 0 && st.theta(0) === 30 && st.theta(0.15) === 30 && Math.abs(st.thetaDot(0) - 30000) < 1e-6 && st.thetaDot(-0.001) === 0 && st.thetaDot(0.001) === 0
        && cs.length === 220 && onFrom("i2") === 11 && onFrom("lplc2") === 19 && onFrom("i1") === 38 && onFrom("lc4") === 19 && cs.filter((c) => c.lc4 !== 0).length === 1 && cs[39].lc4 === C.C1 * st.thetaDot(0)
        && st.theta(-0.0002) === 30 && st.theta(-0.0003) === 0 && GF.components(st, C.d4 - 1e-12).i2 !== 0 && GF.components(st, C.d1 - 1e-12).lc4 > 0 && GF.components(st, C.d1 + 0.0007).lc4 > 0 && GF.components(st, C.d1 + 0.0008).lc4 === 0,
        J(["i2", "lplc2", "i1", "lc4"].map(onFrom)));
    const seen = [], fake = { step: (f) => { seen.push(f); return { maps: null }; } }, pr = TRY(() => P.popOnRun(30, [{ counted: true, x: 0, y: 0, bodyId: 1 }, { counted: false, x: 5, y: 5, bodyId: 2 }], { model: fake })), d30 = P.discFrame(30);
    ok("!! popOnRun IS runLoom on the pop-on's timeline: 220 frames drawn, the first 20 blank (every pixel 0.5), then discFrame(30) every frame; t and theta the timeline's; pre 20; the counted cells only; each cell's own cellOf handed on",
        !!pr && !!tl && seen.length === 220 && seen.slice(0, 20).every((f) => f.data.every((x) => x === 0.5)) && seen.slice(20).every((f) => f.data.length === d30.data.length && f.data.every((x, i) => x === d30.data[i]))
        && pr.pre === 20 && pr.t.every((t, k) => t === tl.t(k)) && pr.theta.every((th, k) => th === tl.theta(k)) && pr.trace.length === 220 && pr.counted === 1
        && /no cell for counted cell 1/.test(MSG93(() => P.popOnRun(30, [{ counted: true, x: 0, y: 0, bodyId: 1 }], { model: fake, cellOf: () => null }))));
    const fx = (th) => { const t = P.popOnTimeline(th), s = P.popOnStimulus(th); return { th, tl: t, stim: s, trace: Array.from({ length: t.n }, (_, k) => GF.components(s, t.t(k) + C.d2).lplc2 / C.C2), lin: (x) => GF.components(s, x).lc4, ache: (K) => GF.gfResponse(s, { t0: t.t(0), t1: t.t(t.n - 1) + 1e-9, dt: P.POP.step, K: { ...C, ...K } }) }; };
    const F = [10, 60].map((th) => TRY(() => fx(th))), FX = F.every(Boolean), b = 0.45, a = 0.43, near = (x, y) => !!x && !!y && x.length === y.length && x.every((q, i) => Math.abs(q - y[i]) < 1e-12), samePk = (x, y) => !!x && !!y && Math.abs(x.t - y.t) < 1e-12 && Math.abs(x.v - y.v) < 1e-12;
    const run = (f, form, o = {}) => TRY(() => P.gfPopOn(f.th, f.trace, C.C2, { form, b, a, lc4Of: f.lin, ...o })), R = F.map((f) => (f ? Object.fromEntries(G.forms.map((form) => [form, run(f, form)])) : null));
    ok("!! base IS Ache's published model on the pop-on, every frame and the peak, when the population is Ache's own size term and LC4 Ache's own; its grid the timeline's; the delay Part 59's 19 ms by default",
        FX && F.every((f, i) => !!R[i].base && near(R[i].base.v, f.ache({}).v) && samePk(R[i].base.peak, GF.peak(f.ache({}))) && R[i].base.t.every((t, k) => t === f.tl.t(k)) && R[i].base.v.length === 220));
    ok("!! none IS Ache's with W_i1 0; sub IS it with W_LPLC2 x (1 - a) as well; div with b 0 IS none; wL 0 (LPLC2 silenced) IS Ache's with W_LPLC2 0 (and W_i1 0 for div, sub and none); none is not the base",
        FX && F.every((f, i) => !!R[i].none && !!R[i].sub && near(R[i].none.v, f.ache({ W_i1: 0 }).v) && near(R[i].sub.v, f.ache({ W_i1: 0, W_LPLC2: C.W_LPLC2 * (1 - a) }).v) && near((run(f, "div", { b: 0 }) || {}).v, R[i].none.v)
            && near((run(f, "base", { wL: 0 }) || {}).v, f.ache({ W_LPLC2: 0 }).v) && ["div", "sub", "none"].every((form) => near((run(f, form, { wL: 0 }) || {}).v, f.ache({ W_i1: 0, W_LPLC2: 0 }).v)) && !near(R[i].none.v, R[i].base.v)));
    const sm = (raw) => raw.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - 1); j <= Math.min(raw.length - 1, i + 1); j++) { s += raw[j]; c++; } return s / c; });
    const rawOf = (f, Lof) => Array.from({ length: f.tl.n }, (_, k) => { const t = f.tl.t(k), c = GF.components(f.stim, t); return C.W_LPLC2 * Lof(k) + C.W_LC4 * c.lc4 + C.W_i2 * c.i2; });
    const Ld = (f, dk) => (k) => C.C2 * f.trace[Math.max(0, k - dk)], S60 = F[1], dv = S60 && run(S60, "div"), d0 = S60 && run(S60, "none", { delay: 0 }), d5 = S60 && run(S60, "none", { delay: 0.005 });
    ok("!! div divides the population's term, L / (1 + b L), before its weight (checked frame by frame on the raw sum, smoothed over 3 frames); the delay: 0 takes the trace at its own frame, 5 ms five frames earlier, the first frames the trace's first value",
        !!dv && !!d0 && !!d5 && near(dv.v, sm(rawOf(S60, (k) => { const L = Ld(S60, 19)(k); return L / (1 + b * L); }))) && near(d0.v, sm(rawOf(S60, Ld(S60, 0)))) && near(d5.v, sm(rawOf(S60, Ld(S60, 5)))) && !near(d0.v, d5.v));
    const j = 100, spk = S60 && run(S60, "none", { lc4Of: (t) => (t === S60.tl.t(j) ? 1 : 0) }), zero = S60 && run(S60, "none", { lc4Of: () => 0 });
    ok("!! the LC4 term is the given lc4Of, weighted W_LC4 and smoothed by Ache's rule: a one-frame spike raises frames j-1, j, j+1 by W_LC4 / 3 and no other",
        !!spk && !!zero && spk.v.every((x, k) => Math.abs(x - zero.v[k] - (Math.abs(k - j) <= 1 ? C.W_LC4 / 3 : 0)) < 1e-12));
    const MSGP = (o, tr = S60 ? S60.trace : null) => MSG93(() => P.gfPopOn(60, tr, C.C2, { b, a, lc4Of: S60.lin, ...o }));
    ok("!! gfPopOn's refusals: an unknown form; no LC4 term; div's b and sub's a out of range, not a number or missing (base and none take neither); wL below 0 or not a number; a trace of the wrong length; a negative delay",
        !!S60 && /the form is one of base, div, sub, none, got "i1"/.test(MSGP({ form: "i1" })) && /lc4Of, the LC4 term at a time/.test(MSGP({ form: "base", lc4Of: null }))
        && [-0.1, NaN, null].every((x) => /div's b a finite number >= 0/.test(MSGP({ form: "div", b: x }))) && [-0.1, 1.2, NaN, null].every((x) => /sub's a a number in \[0, 1\]/.test(MSGP({ form: "sub", a: x })))
        && MSGP({ form: "base", b: null, a: null }) === "" && MSGP({ form: "none", b: NaN, a: 7 }) === "" && [-1, NaN].every((x) => /wL a finite number >= 0/.test(MSGP({ form: "div", wL: x })))
        && /the trace has 10 frames, the pop-on timeline 220/.test(MSGP({ form: "div" }, S60.trace.slice(0, 10))) && /the delay is seconds >= 0/.test(MSGP({ form: "div", delay: -0.001 })) && MSGP({ form: "div" }) === "");
    const sh = TRY(() => P.popOnShares122(60, S60.trace, C.C2, { b, a, lc4Of: S60.lin })), sh10 = TRY(() => P.popOnShares122(10, F[0].trace, C.C2, { b, a, lc4Of: () => 0 }));
    ok("!! the shares: each form's control peak, its peak with W_LPLC2 0, and the share their difference; div's, sub's and none's silenced peaks are one (Ache's with W_LPLC2 and W_i1 0), the base's keeps V_i1 (with no LC4 term, a 10 degree disc's silenced base peaks on V_i1's rise, none's does not); the forms Part 110's four",
        !!sh && Object.keys(sh).join() === "base,div,sub,none" && G.forms.every((form) => samePk(sh[form].peak, (run(S60, form) || {}).peak) && sh[form].share === sh[form].peak.v - sh[form].silenced.v)
        && ["div", "sub", "none"].every((form) => samePk(sh[form].silenced, GF.peak(S60.ache({ W_i1: 0, W_LPLC2: 0 })))) && samePk(sh.base.silenced, GF.peak(S60.ache({ W_LPLC2: 0 }))) && sh.div.share !== sh.sub.share
        && !!sh10 && samePk(sh10.base.silenced, GF.peak(F[0].ache({ W_LPLC2: 0, W_LC4: 0 }))) && samePk(sh10.none.silenced, GF.peak(F[0].ache({ W_LPLC2: 0, W_LC4: 0, W_i1: 0 }))) && sh10.base.silenced.v > sh10.none.silenced.v + 0.05);
    ok("!! the half size: the first of S3B's sizes whose share reaches half the largest (exactly half counts); none when the largest is not above 0; one share at each size or refused",
        P.halfSize122([0, 1, 2, 3, 4, 4]) === 2 && P.halfSize122([0, 1, 1.999, 3, 4, 4]) === 3 && P.halfSize122([3, 0, 0, 0, 0, 6]) === 0 && P.halfSize122([-1, -2, 0, 0, -1, -3]) === null && P.halfSize122([0, 0, 0, 0, 0, 0]) === null
        && /one share \(mV\) at each of S3B's 6 sizes/.test(MSG93(() => P.halfSize122([1, 2, 3]))) && /one share \(mV\) at each of S3B's 6 sizes/.test(MSG93(() => P.halfSize122([1, 2, 3, 4, 5, NaN]))));
    const sb = [0, 0.5, 1, 1.5, 2, 2.5];
    ok("!! reading 1 at its edges: 0.3 mV apart at one size PARTS, either way round; 0.299 with the same half size DOES NOT; the half sizes a step apart PART with tiny differences; one form with no half size against one with PARTS; neither, close, DOES NOT",
        P.readPart122(sb.map((x, i) => (i === 4 ? x + 0.3 : x)), sb).word === "PART" && P.readPart122(sb, sb.map((x, i) => (i === 4 ? x + 0.3 : x))).word === "PART" && P.readPart122(sb.map((x, i) => (i === 4 ? x + 0.299 : x)), sb).word === "THEY DO NOT PART ON POP-ON DISCS"
        && P.readPart122([0, 0, 1.24, 1.26, 2.5, 2.5], [0, 0, 1.26, 1.26, 2.5, 2.5]).word === "PART" && P.readPart122([0, 0, 1.24, 1.26, 2.5, 2.5], [0, 0, 1.26, 1.26, 2.5, 2.5]).steps === 1
        && P.readPart122([0, 0, 0, 0, 0, 0.1], [0, 0, 0, 0, 0, -0.1]).word === "PART" && P.readPart122([0, 0, 0, 0, 0, -0.1], [0, 0, 0, 0, -0.1, -0.1]).word === "THEY DO NOT PART ON POP-ON DISCS"
        && Math.abs(P.readPart122(sb.map((x, i) => (i === 1 ? x - 0.25 : x)), sb).maxDiff - 0.25) < 1e-12 && /one share/.test(MSG93(() => P.readPart122(sb, [1]))));
    ok("!! the share's error: the mean |model - fly| over the six sizes (mV); six each or refused",
        Math.abs(P.shareError122([1, 2, 3, 4, 5, 6], [2, 2, 2, 2, 2, 2]) - (1 + 0 + 1 + 2 + 3 + 4) / 6) < 1e-12 && P.shareError122(sb, sb) === 0 && /one share/.test(MSG93(() => P.shareError122(sb, [1, 2]))));
    ok("!! reading 2 at its edges, only after PART: DIV lower by 0.2 mV DIV NEARER, SUB lower by 0.2 SUB NEARER, 0.199 apart NEITHER; without PART not read; two numbers or refused",
        P.readNearer122(0.3, 0.5, "PART") === "DIV NEARER" && P.readNearer122(0.5, 0.3, "PART") === "SUB NEARER" && P.readNearer122(0.301, 0.5, "PART") === "NEITHER IS NEARER" && P.readNearer122(0.5, 0.301, "PART") === "NEITHER IS NEARER"
        && P.readNearer122(0.1, 0.9, "THEY DO NOT PART ON POP-ON DISCS") === "NOT READ (reading 1: THEY DO NOT PART ON POP-ON DISCS)" && /two mean errors/.test(MSG93(() => P.readNearer122(NaN, 0.3, "PART"))));
    const S3 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019FigS3B.json"), "utf8"));
    ok("!! THE FLY'S NUMBERS as taken off Figure S3B (committed before any model run): the supplement's sha256; the sizes S3B's; control 1.2866 ... 5.1015 mV, LPLC2 silenced 1.3002 ... 3.3635; the share their difference; e_read under 0.05 mV; the paper credited",
        S3.pdfSha256 === "4cad34a4700b37dd666f8bf14bd8bb4404c5842c2f75ecca13c02ab0fa4179ee" && S3.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 122" && S3.points.map((q) => q.deg).join() === G.sizes.join()
        && J(S3.points.map((q) => q.controlMv)) === J([1.2866, 2.1044, 3.1251, 3.2202, 2.6061, 5.1015]) && J(S3.points.map((q) => q.lplc2SilencedMv)) === J([1.3002, 2.1933, 2.0389, 1.7368, 1.2815, 3.3635])
        && S3.points.every((q) => Math.abs(q.lplc2ShareMv - (q.controlMv - q.lplc2SilencedMv)) < 1e-9) && S3.eRead > 0 && S3.eRead < 0.05 && /10\.1016\/j\.cub\.2019\.01\.079/.test(S3.citation) && /Figure S3B/.test(S3.citation) && /CC BY 4\.0/.test(S3.citation),
        J(S3.points));
    const bs = SRC93.slice(SRC93.indexOf("// PART 122 (registered first)"), SRC93.indexOf("// PART 133 (registered first)"));
    const has22 = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfPopOn.json")), dry = RUN93("--gf", "--per-cell", "--pop-on"), rd = RUN93("--gf", "--per-cell", "--pop-on", "--read");
    const rfs = [RUN93("--pop-on"), RUN93("--gf", "--pop-on"), RUN93("--per-cell", "--pop-on"), RUN93("--gf", "--per-cell", "--pop-on", "--side", "L"), RUN93("--gf", "--per-cell", "--pop-on", "--grid"), RUN93("--gf", "--per-cell", "--pop-on", "--pvlp011"), RUN93("--gf", "--per-cell", "--pop-on", "--lc4-sigmoid")];
    const both = RUN93("--gf", "--per-cell", "--pop-on", "--read", "--write");
    ok("!! the command: the dry run names S3B's sizes, the right grid, Part 121's run, the fly's file, brain/lplc2PopulationGfPopOn.json and Part 122; without --gf or --per-cell, with --side L, --grid, --pvlp011 or --lc4-sigmoid refused; --read with --write refused",
        bs.length > 0 && dry.status === 0 && /5, 10, 20, 30, 60, 90 degrees; 20 ms blank, then held 200 ms/.test(dry.stdout) && /brain\/lplc2PopulationGfGridSigmoidRight\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfPvlp011\.json/.test(dry.stdout)
        && /brain\/ache2019FigS3B\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfPopOn\.json/.test(dry.stdout) && /Part 122 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--pop-on goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr));
    ok("!! the write (its block's own source): Part 102's committed right grid at Ache's position, its delay, Part 121's delay and scale, and S3B's sizes checked; Part 121's gain checked as the budget's on Part 102's r/v 40 ms trace (nothing refitted); the route's r/v 10 ms loom checked against Part 102's frame for frame; then each size's pop-on run on the right per-cell cells and Part 121's forms on it; run once",
        /pos = grid\.positions\.find\(\(q\) => q\.loom\.az === P\.ACHE55\.az && q\.loom\.el === P\.ACHE55\.el\);/.test(bs)
        && /if \(!pos \|\| grid\.delay !== P\.DELAY59 \|\| p121\.delay !== P\.DELAY59 \|\| p121\.scale !== pos\.scale \|\| fly\.points\.map\(\(q\) => q\.deg\)\.join\(\) !== G\.sizes\.join\(\)\) \{[^\n]*process\.exit\(1\); \}/.test(bs)
        && /const gain = P\.pvlpGain110\(pos\.population\.find\(\(p\) => p\.rv === 0\.04\)\.trace, pos\.scale\);\n\s*if \(gain\.b !== p121\.gain\.b \|\| gain\.a !== p121\.gain\.a\) \{[^\n]*process\.exit\(1\); \}/.test(bs)
        && /R = rightPerCellOf93\(\), placed = P\.placeCellsCalibrated\(cal, \{ centre: \{ az: P\.ACHE55\.az, el: P\.ACHE55\.el, inside: true \} \}\);/.test(bs)
        && /const id = P\.runLoom\(0\.01, placed\.cells, \{ cellOf: R\.cellOf \}\), ref = pos\.population\.find\(\(p\) => p\.rv === 0\.01\)\.trace;\n\s*if \(id\.counted !== pos\.counted \|\| id\.trace\.length !== ref\.length \|\| id\.trace\.some\(\(x, k\) => x !== ref\[k\]\)\) \{[^\n]*process\.exit\(1\); \}/.test(bs)
        && /for \(const deg of G\.sizes\) \{\n\s*const r = P\.popOnRun\(deg, placed\.cells, \{ cellOf: R\.cellOf \}\), lc4Of = P\.sigmoidLc4Of96\(P\.popOnStimulus\(deg\), grid\.fit, grid\.sv\);/.test(bs)
        && /rows\.push\(\{ deg, counted: r\.counted, pre: r\.pre, forms: P\.popOnShares122\(deg, r\.trace, pos\.scale, \{ b: p121\.gain\.b, a: p121\.gain\.a, lc4Of, delay: P\.DELAY59 \}\), trace: r\.trace \}\);/.test(bs)
        && /if \(fs\.existsSync\(out\)\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: \$\{rel\(out\)\} exists -- the round is run once`\)/.test(bs) && /flySha256: fly\.pdfSha256, sizes: G\.sizes,/.test(bs)
        && bs.indexOf("id.trace.some((x, k) => x !== ref[k])") < bs.indexOf("for (const deg of G.sizes)") && bs.indexOf("gain.b !== p121.gain.b") < bs.indexOf("for (const deg of G.sizes)") && bs.indexOf("fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED") < bs.indexOf("const grid = JSON.parse"));
    ok("!! the read (its block's own source): every share recomputed from the committed traces with the run's own gain, sigmoid and delay, and the gain, delay, figure and sizes checked, before any reading; the fly's share control less LPLC2 silenced; reading 1 on DIV's and SUB's shares, reading 2 on their mean |error| against the fly's; BASE, NONE and every form's control peak REPORTED, NOT READ",
        /const again = run\.rows\.map\(\(r\) => P\.popOnShares122\(r\.deg, r\.trace, run\.scale, \{ b: run\.gain\.b, a: run\.gain\.a, lc4Of: P\.sigmoidLc4Of96\(P\.popOnStimulus\(r\.deg\), run\.fit, run\.sv\), delay: run\.delay \}\)\);/.test(bs)
        && /if \(!same \|\| run\.gain\.b !== p121\.gain\.b \|\| run\.gain\.a !== p121\.gain\.a \|\| run\.delay !== P\.DELAY59 \|\| run\.flySha256 !== fly\.pdfSha256 \|\| fly\.points\.map\(\(q\) => q\.deg\)\.join\(\) !== G\.sizes\.join\(\)\) \{[^\n]*no reading made"\); process\.exit\(1\); \}/.test(bs)
        && /flyShare = fly\.points\.map\(\(q\) => q\.controlMv - q\.lplc2SilencedMv\), S = Object\.fromEntries\(G\.forms\.map\(\(f\) => \[f, run\.rows\.map\(\(r\) => r\.forms\[f\]\.share\)\]\)\)/.test(bs)
        && /const r1 = P\.readPart122\(S\.div, S\.sub\), E = Object\.fromEntries\(G\.forms\.map\(\(f\) => \[f, P\.shareError122\(S\[f\], flyShare\)\]\)\)/.test(bs)
        && /READING 1 \(do the forms part\?\): \$\{r1\.word\}/.test(bs) && /READING 2 \(which is nearer the fly\?\): \$\{P\.readNearer122\(E\.div, E\.sub, r1\.word\)\}/.test(bs)
        && /REPORTED, NOT READ: BASE \$\{E\.base\.toFixed\(3\)\} mV, NONE \$\{E\.none\.toFixed\(3\)\} mV/.test(bs) && /for \(const f of G\.forms\) \{ const d = CT\[f\]\.map\(\(x, i\) => x - flyCtl\[i\]\);/.test(bs)
        && bs.indexOf("if (!same ||") < bs.indexOf("READING 1"));
    ok(has22 ? "!! --pop-on --read prints every size's peaks and shares, the fly's, and readings 1 and 2" : "!! --pop-on --read before the run is refused, naming the write",
        has22 ? rd.status === 0 && /PART 122: Part 121's forms unchanged/.test(rd.stdout) && /READING 1 \(do the forms part\?\): /.test(rd.stdout) && /READING 2 \(which is nearer the fly\?\): /.test(rd.stdout) && (rd.stdout.match(/ deg \(\d+ counted\): THE FLY control /g) || []).length === 6
            : rd.status === 2 && /does not exist -- run --gf --per-cell --pop-on --write and commit it first/.test(rd.stderr));
}
console.log("\n51. PART 138: LPLC2'S SHARE OF THE LOOMING PEAK -- PART 121'S FORMS AGAINST ACHE 2019'S FIGURE 2E (synthetic traces only: nothing of the round is computed here)");
{
    const G = P.LOOM138, C = GF.CONSTANTS, TRY = (f) => { try { return f(); } catch (e) { return null; } }, J = JSON.stringify, samePk = (x, y) => !!x && !!y && x.t === y.t && x.v === y.v;
    ok("!! as registered: Part 102's four looms (r/v 10, 20, 40, 80 ms); Part 110's four forms; reading 1's line 0.3 mV and reading 2's 0.2 mV (Part 122's, unchanged); reading 3's 0.5 mV; at least 3 r/v in common with the figure",
        J(G.rvs) === "[0.01,0.02,0.04,0.08]" && G.forms.join() === "base,div,sub,none" && G.forms === P.PVLP110.forms && G.part === 0.3 && G.part === P.POPON122.part && G.nearer === 0.2 && G.nearer === P.POPON122.nearer
        && G.carry === 0.5 && G.common === 3 && Object.isFrozen(G) && Object.isFrozen(G.rvs));
    const bump = (rv, h = 1) => { const tl = P.loomTimeline(rv); return Array.from({ length: tl.n }, (_, k) => h * Math.exp(-(((k - 0.7 * tl.n) / (0.1 * tl.n)) ** 2))); };
    const lc4 = (t) => 0.3 * Math.max(0, t + 0.05), b = 0.45, a = 0.43, sc = 1.3, RV = [0.02, 0.04], TR = RV.map((rv) => bump(rv, 1.6)), Z = RV.map((rv) => new Array(P.loomTimeline(rv).n).fill(0));
    const SH = RV.map((rv, i) => TRY(() => P.loomShares138(rv, TR[i], sc, { b, a, lc4Of: lc4 }))), FX = SH.every(Boolean);
    const pv = (i, form, o = {}) => TRY(() => P.gfWithPvlp011(RV[i], o.tr || TR[i], sc, { form, b, a, lc4Of: lc4, ...o }).peak);
    ok("!! each form's control peak IS gfWithPvlp011's (Part 121's coupling, the delay d1 by default), its silenced peak the same form with W_LPLC2 0, and the share their difference; the forms Part 110's four and Ache's",
        FX && SH.every((sh, i) => Object.keys(sh).join() === "base,div,sub,none,ache" && G.forms.every((f) => samePk(sh[f].peak, pv(i, f)) && samePk(sh[f].silenced, pv(i, f, { K: { ...C, W_LPLC2: 0 } })) && sh[f].share === sh[f].peak.v - sh[f].silenced.v)));
    ok("!! LPLC2 silenced IS the population removed: each form's silenced peak is its peak with an all-zero trace; so DIV's, SUB's and NONE's are one run and the base's keeps V_i1 (it differs); the shares of DIV and SUB differ on a fixture whose L passes 1",
        FX && TRY(() => SH.every((sh, i) => G.forms.every((f) => samePk(sh[f].silenced, pv(i, f, { tr: Z[i] }))) && samePk(sh.div.silenced, sh.none.silenced) && samePk(sh.sub.silenced, sh.none.silenced) && !samePk(sh.base.silenced, sh.none.silenced)
            && Math.abs(sh.div.share - sh.sub.share) > 0.01 && sh.base.share > 0)) === true);
    const K2 = { ...C, W_LC4: 0.5, W_i2: 0.7 }, sk = TRY(() => P.loomShares138(0.02, TR[0], sc, { b, a, lc4Of: lc4, K: K2 }));
    ok("!! the constants handed in are the ones used, for control and silenced alike (W_LC4 0.5 and W_i2 0.7: both runs follow them; only W_LPLC2 is set to 0)",
        !!sk && TRY(() => samePk(sk.none.peak, pv(0, "none", { K: K2 })) && samePk(sk.none.silenced, pv(0, "none", { tr: Z[0], K: K2 })) && samePk(sk.base.silenced, pv(0, "base", { tr: Z[0], K: K2 })) && !samePk(sk.none.silenced, SH[0] && SH[0].none.silenced)) === true);
    const acheOn = (rv, w, K = C) => { const tl = P.loomTimeline(rv), s = GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }); return GF.peak(GF.gfResponse(s, { t0: P.frameTime(tl, 0), t1: P.frameTime(tl, tl.n - 1) + 1e-9, dt: P.POP.step, K, weights: w })); };
    ok("!! Ache's model is his PUBLISHED one on the same grid: its control peak IS gfWithPopulation's achePeak, its silenced peak gfResponse with W_LPLC2 0, neither moved by the trace or the forms' gain",
        FX && SH.every((sh, i) => samePk(sh.ache.peak, P.gfWithPopulation(RV[i], TR[i], sc, { delay: P.DELAY59 }).achePeak) && samePk(sh.ache.silenced, acheOn(RV[i], { W_LPLC2: 0 })) && sh.ache.share === sh.ache.peak.v - sh.ache.silenced.v && sh.ache.share > 0)
        && samePk((TRY(() => P.loomShares138(0.02, bump(0.02, 3), 2, { b: 0.1, a: 0.9, lc4Of: () => 0 })) || {}).ache && P.loomShares138(0.02, bump(0.02, 3), 2, { b: 0.1, a: 0.9, lc4Of: () => 0 }).ache.peak, SH[0] && SH[0].ache.peak));
    const tlE = P.loomTimeline(0.02), KL = { ...C, W_LC4: 0, W_i1: 0, W_i2: 0, d2: 0.2 }, KE = { ...C, W_LPLC2: -1, W_LC4: 0, W_i1: 0, W_i2: 0 };
    const eL = TRY(() => P.loomShares138(0.02, TR[0], sc, { b, a, lc4Of: lc4, K: KL })), eE = TRY(() => P.loomShares138(0.02, TR[0], sc, { b, a, lc4Of: lc4, K: KE }));
    ok("!! Ache's model runs over the loom's whole grid, its first frame to its last: with LPLC2 alone, 200 ms late, its peak IS the last frame; with LPLC2 alone and reversed, the first; each IS gfResponse over every frame",
        !!eL && !!eE && samePk(eL.ache.peak, acheOn(0.02, null, KL)) && Math.abs(eL.ache.peak.t - P.frameTime(tlE, tlE.n - 1)) < 1e-9 && samePk(eE.ache.peak, acheOn(0.02, null, KE)) && Math.abs(eE.ache.peak.t - P.frameTime(tlE, 0)) < 1e-9);
    const MS = (o) => MSG93(() => P.loomShares138(0.02, TR[0], sc, { b, a, lc4Of: lc4, ...o }));
    ok("!! loomShares138's refusals: b missing, below 0 or not a number; a missing, outside [0, 1] or not a number; no LC4 term; a trace of the wrong length (gfWithPvlp011's own)",
        [null, -0.1, NaN].every((x) => /div's b a finite number >= 0/.test(MS({ b: x }))) && [null, -0.1, 1.2, NaN].every((x) => /sub's a a number in \[0, 1\]/.test(MS({ a: x }))) && /lc4Of, the LC4 term at a time/.test(MS({ lc4Of: null }))
        && /the trace has/.test(MSG93(() => P.loomShares138(0.04, TR[0], sc, { b, a, lc4Of: lc4 }))) && MS({}) === "" && MS({ a: 1, b: 0 }) === "");
    ok("!! the common r/v: those of the runs the figure also has, in the runs' order, equal to 1e-12; the figure's others ignored; fewer than 3 refused (the round registered again)",
        J(P.commonRvs138(G.rvs, [0.08, 0.04, 0.02, 0.01])) === "[0.01,0.02,0.04,0.08]" && J(P.commonRvs138(G.rvs, [0.01, 0.02, 0.04 + 1e-13, 0.16])) === "[0.01,0.02,0.04]"
        && /2 r\/v in common with the figure \(at least 3 needed; the round is registered again\)/.test(MSG93(() => P.commonRvs138(G.rvs, [0.01, 0.08, 0.16]))) && /2 r\/v in common/.test(MSG93(() => P.commonRvs138(G.rvs, [0.01, 0.02, 0.04 + 1e-9])))
        && /two lists of r\/v/.test(MSG93(() => P.commonRvs138(G.rvs, null))));
    const s4 = [3, 3.5, 3, 2.5];
    ok("!! reading 1 at its edges: 0.3 mV apart at one r/v PARTS, either way round; 0.299 DOES NOT; the largest difference and where; three shares or more, the same number each, numbers, or refused",
        P.readPart138(s4.map((x, i) => (i === 2 ? x + 0.3 : x)), s4).word === "PART" && P.readPart138(s4, s4.map((x, i) => (i === 2 ? x + 0.3 : x))).word === "PART"
        && P.readPart138(s4.map((x, i) => (i === 2 ? x + 0.299 : x)), s4).word === "THEY DO NOT PART ON LOOMS" && P.readPart138(s4, s4).word === "THEY DO NOT PART ON LOOMS"
        && Math.abs(P.readPart138(s4.map((x, i) => (i === 3 ? x - 0.25 : x)), s4).maxDiff - 0.25) < 1e-12 && P.readPart138(s4.map((x, i) => (i === 3 ? x - 0.25 : x)), s4).at === 3 && P.readPart138([1, 1, 1], [1.1, 1, 1]).word === "THEY DO NOT PART ON LOOMS"
        && [[s4, [1, 2]], [[1, 2], [1, 2]], [s4, [1, 2, 3, NaN]], [null, s4]].every(([x, y]) => /one share \(mV\) at each common r\/v \(at least 3\)/.test(MSG93(() => P.readPart138(x, y)))));
    ok("!! the share's error: the mean |model - fly| over the common r/v (mV); the same count each or refused",
        Math.abs(P.shareError138([1, 2, 3, 4], [2, 2, 2, 2]) - 1) < 1e-12 && Math.abs(P.shareError138([3, 4, 1], [1, 1, 1]) - 5 / 3) < 1e-12 && P.shareError138(s4, s4) === 0 && /one share/.test(MSG93(() => P.shareError138(s4, [1, 2, 3]))));
    ok("!! reading 2 at its edges, only after PART: DIV lower by 0.2 mV DIV NEARER, SUB lower by 0.2 SUB NEARER, 0.199 apart NEITHER; without PART not read; two numbers or refused",
        P.readNearer138(0.3, 0.5, "PART") === "DIV NEARER" && P.readNearer138(0.5, 0.3, "PART") === "SUB NEARER" && P.readNearer138(0.301, 0.5, "PART") === "NEITHER IS NEARER" && P.readNearer138(0.5, 0.301, "PART") === "NEITHER IS NEARER"
        && P.readNearer138(0.1, 0.9, "THEY DO NOT PART ON LOOMS") === "NOT READ (reading 1: THEY DO NOT PART ON LOOMS)" && /two mean errors/.test(MSG93(() => P.readNearer138(NaN, 0.3, "PART"))));
    const fs4 = [3, 4, 3, 2.5], add = (d) => fs4.map((x, i) => x + d[i]);
    ok("!! reading 3 at its edges: within 0.5 mV at every r/v (exactly 0.5 counts) AS THE FLY'S; below by more than 0.5 at every r/v BELOW, above ABOVE; exactly -0.5 at one r/v with the rest below IN PART; mixed IN PART; refused unless the counts match",
        P.readCarry138(add([0.5, -0.5, 0, 0.2]), fs4) === "AS THE FLY'S" && P.readCarry138(add([-0.6, -2, -0.51, -1]), fs4) === "BELOW THE FLY'S" && P.readCarry138(add([0.6, 2, 0.51, 1]), fs4) === "ABOVE THE FLY'S"
        && P.readCarry138(add([-0.6, -2, -0.5, -1]), fs4) === "IN PART" && P.readCarry138(add([0.6, -0.6, 0, 0]), fs4) === "IN PART" && P.readCarry138(add([0.6, 0.2, 0.7, 0.8]), fs4) === "IN PART"
        && /one share/.test(MSG93(() => P.readCarry138(fs4, [1, 2]))));
    const F2 = TRY(() => JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019Fig2E.json"), "utf8"))) || { points: [] }, F4 = TRY(() => JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019Fig4b.json"), "utf8"))) || {};
    ok("!! THE FLY'S NUMBERS as taken off Figure 2E (committed before any of Part 138's model code): the article's sha256 (Part 57's file); PDF page 5; r/v 10, 20, 40, 80 ms; control 4.0404 ... 3.2517 mV, LPLC2 silenced 0.9022 ... 0.5117, each SEM above 0; e_read under 0.01 mV; the paper credited",
        F2.pdfSha256 === "79952c907dc2223296bbaf3fda29a09af5379ae5d287116edc8ff2b73082b686" && F2.pdfSha256 === F4.pdfSha256 && F2.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 138" && F2.page === 5
        && J(F2.points.map((q) => q.rv)) === "[0.01,0.02,0.04,0.08]" && J(F2.points.map((q) => q.controlMv)) === J([4.0404, 4.8503, 3.9171, 3.2517]) && J(F2.points.map((q) => q.lplc2SilencedMv)) === J([0.9022, 0.9607, 0.7695, 0.5117])
        && F2.points.every((q) => q.controlSemMv > 0 && q.lplc2SilencedSemMv > 0) && F2.eRead >= 0 && F2.eRead < 0.01 && /10\.1016\/j\.cub\.2019\.01\.079/.test(F2.citation) && /Figure 2E/.test(F2.citation) && /CC BY 4\.0/.test(F2.citation),
        J(F2.points));
    const bs = SRC93.slice(SRC93.indexOf("// PART 138 (registered first)"), SRC93.indexOf("// PART 122 (registered first)"));
    const has38 = fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfLoomShare.json")), dry = RUN93("--gf", "--per-cell", "--loom-share"), rd = RUN93("--gf", "--per-cell", "--loom-share", "--read");
    const rfs = [RUN93("--loom-share"), RUN93("--gf", "--loom-share"), RUN93("--per-cell", "--loom-share"), RUN93("--gf", "--per-cell", "--loom-share", "--side", "L"), RUN93("--gf", "--per-cell", "--loom-share", "--pvlp011"), RUN93("--gf", "--per-cell", "--loom-share", "--pop-on"), RUN93("--gf", "--per-cell", "--loom-share", "--grid")];
    const both = RUN93("--gf", "--per-cell", "--loom-share", "--read", "--write");
    ok("!! the command: the dry run names Part 102's right grid, r/v 10, 20, 40, 80 ms, brain/lplc2PopulationGfLoomShare.json and Part 138; without --gf or --per-cell, with --side L, --pvlp011, --pop-on or --grid refused; --read with --write refused",
        bs.length > 0 && dry.status === 0 && /brain\/lplc2PopulationGfGridSigmoidRight\.json/.test(dry.stdout) && /r\/v 10, 20, 40, 80 ms/.test(dry.stdout) && /brain\/lplc2PopulationGfLoomShare\.json/.test(dry.stdout) && /Part 138 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--loom-share goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr));
    ok("!! the checks before anything (its block's own source): Part 102's grid at Ache's position IS Part 97's and Part 121's (sigmoid, s_v, scale, delay, every r/v); the figure IS Part 138's read of Part 57's article; at least 3 r/v in common; Part 121's gain IS the budget's on the r/v 40 ms trace",
        /const pos = grid\.positions\.find\(\(q\) => q\.loom\.az === P\.ACHE55\.az && q\.loom\.el === P\.ACHE55\.el\);/.test(bs)
        && /if \(!pos \|\| JSON\.stringify\(grid\.fit\) !== JSON\.stringify\(p97\.fit\) \|\| grid\.sv !== p97\.sv \|\| pos\.scale !== p97\.scale \|\| grid\.delay !== P\.DELAY59 \|\| p121\.scale !== pos\.scale \|\| p121\.delay !== P\.DELAY59 \|\| !G\.rvs\.every\(\(rv\) => pos\.population\.some\(\(p\) => p\.rv === rv\)\)\) \{[^\n]*process\.exit\(1\); \}/.test(bs)
        && /if \(fly\.pdfSha256 !== fig4b\.pdfSha256 \|\| fly\.registered !== "brain\/FLY_RETINOTOPY_RF_WIP\.md Part 138"\) \{[^\n]*process\.exit\(1\); \}/.test(bs)
        && /let common; try \{ common = P\.commonRvs138\(G\.rvs, fly\.points\.map\(\(q\) => q\.rv\)\); \} catch \(e\) \{[^\n]*process\.exit\(1\); \}/.test(bs)
        && /const gain = P\.pvlpGain110\(pos\.population\.find\(\(p\) => p\.rv === 0\.04\)\.trace, pos\.scale\);\n\s*if \(gain\.b !== p121\.gain\.b \|\| gain\.a !== p121\.gain\.a\) \{[^\n]*process\.exit\(1\); \}/.test(bs)
        && bs.indexOf("gain.b !== p121.gain.b") < bs.indexOf('if (cli.flags.has("--read"))'));
    ok("!! the write (its block's own source): each r/v's committed trace through loomShares138 with Part 121's gain, von Reyn's LC4 sigmoid on the loom (Part 97's fit and s_v) and d1; every form's control peak time checked as Part 121's, the base's as Part 97's and Ache's as Part 121's before writing; refused if the file exists, before any computing",
        /const compute = \(\) => G\.rvs\.map\(\(rv\) => \{ const p = pos\.population\.find\(\(q\) => q\.rv === rv\), stim = GF\.loomStimulus\(rv, \{ theta0: P\.POP\.theta0, theta1: P\.POP\.theta1 \}\);\n\s*return \{ rv, \.\.\.P\.loomShares138\(rv, p\.trace, pos\.scale, \{ b: gain\.b, a: gain\.a, lc4Of: P\.sigmoidLc4Of96\(stim, grid\.fit, grid\.sv\), delay: P\.DELAY59 \}\) \}; \}\);/.test(bs)
        && /const asPart121 = \(rows\) => rows\.length === p121\.rows\.length && rows\.every\(\(r, i\) => p121\.rows\[i\]\.rv === r\.rv && r\.base\.peak\.t === p97\.rows\[i\]\.peak\.t && G\.forms\.every\(\(f\) => r\[f\]\.peak\.t === p121\.rows\[i\]\[f\]\) && r\.ache\.peak\.t === p121\.rows\[i\]\.achePeak\);/.test(bs)
        && /const rows = compute\(\);\n\s*if \(!asPart121\(rows\)\) \{[^\n]*nothing written"\); process\.exit\(1\); \}/.test(bs)
        && /if \(fs\.existsSync\(out\)\) \{ console\.error\(`\[takeLplc2Population\] REFUSED: \$\{rel\(out\)\} exists -- the round is run once`\); process\.exit\(2\); \}\n\s*const rows = compute\(\);/.test(bs)
        && /flySha256: fly\.pdfSha256, rvs: G\.rvs, common, delay: P\.DELAY59, fit: grid\.fit, sv: grid\.sv, scale: pos\.scale, gain: p121\.gain, rows \}/.test(bs));
    ok("!! the read (its block's own source): every peak recomputed and the gain, delay, figure, common r/v and Part 121's peak times checked before any reading; the fly's share control less LPLC2 silenced on the common r/v; reading 1 on DIV's and SUB's shares, reading 2 on their mean |error|, reading 3 on BASE's share; every form and Ache's reported",
        /const same = run\.rows\.length === again\.length && run\.rows\.every\(\(r, i\) => r\.rv === again\[i\]\.rv && ALL\.every\(\(f\) => samePk\(r\[f\]\.peak, again\[i\]\[f\]\.peak\) && samePk\(r\[f\]\.silenced, again\[i\]\[f\]\.silenced\) && r\[f\]\.share === again\[i\]\[f\]\.share\)\);/.test(bs)
        && /if \(!same \|\| run\.gain\.b !== p121\.gain\.b \|\| run\.gain\.a !== p121\.gain\.a \|\| run\.delay !== P\.DELAY59 \|\| run\.flySha256 !== fly\.pdfSha256 \|\| run\.common\.join\(\) !== common\.join\(\) \|\| !asPart121\(again\)\) \{[^\n]*no reading made"\); process\.exit\(1\); \}/.test(bs)
        && /const rows = run\.rows\.filter\(\(r\) => common\.includes\(r\.rv\)\), fp = rows\.map\(\(r\) => fly\.points\.find\(\(q\) => Math\.abs\(q\.rv - r\.rv\) < 1e-12\)\)/.test(bs) && /flyShare = fp\.map\(\(q\) => q\.controlMv - q\.lplc2SilencedMv\);/.test(bs)
        && /const r1 = P\.readPart138\(S\.div, S\.sub\), r3 = P\.readCarry138\(S\.base, flyShare\);/.test(bs) && /E = Object\.fromEntries\(ALL\.map\(\(f\) => \[f, P\.shareError138\(S\[f\], flyShare\)\]\)\)/.test(bs)
        && /READING 1 \(do the forms part on looms\?\): \$\{r1\.word\}/.test(bs) && /READING 2 \(which is nearer the fly\?\): \$\{P\.readNearer138\(E\.div, E\.sub, r1\.word\)\}/.test(bs) && /READING 3 \(does the model's LPLC2 carry the fly's share\? BASE\): \$\{r3\}/.test(bs)
        && /for \(const f of ALL\) \{ const dc = rows\.map\(\(r, i\) => r\[f\]\.peak\.v - flyCtl\[i\]\), ds = rows\.map\(\(r, i\) => r\[f\]\.silenced\.v - flySil\[i\]\);/.test(bs) && /ALL = \[\.\.\.G\.forms, "ache"\]/.test(bs)
        && bs.indexOf("if (!same ||") < bs.indexOf("READING 1"));
    ok(has38 ? "!! --loom-share --read prints every r/v's peaks and shares, the fly's, and readings 1, 2 and 3" : "!! --loom-share --read before the run is refused, naming the write",
        has38 ? rd.status === 0 && /PART 138: Part 121's forms unchanged/.test(rd.stdout) && /READING 1 \(do the forms part on looms\?\): /.test(rd.stdout) && /READING 2 \(which is nearer the fly\?\): /.test(rd.stdout) && /READING 3 \(does the model's LPLC2 carry the fly's share\? BASE\): /.test(rd.stdout) && (rd.stdout.match(/ ms: THE FLY control /g) || []).length === 4
            : rd.status === 2 && /does not exist -- run --gf --per-cell --loom-share --write and commit it first/.test(rd.stderr));
}
// v4948 -- smoothOn and popTerm110 became exports when line B (brain/lplc2PopulationB.mjs) was lifted beside this module and
// imports them; definitionGates counted both as unmentioned until these rows. Each row exercises the export itself.
// SABOTAGED v4948, each alone on a backup and restored: i + half -> i + half + 1 in smoothOn (16 red, this section's
// "smoothOn averages ..." among them); k - dk -> k in popTerm110 (4 red, "popTerm110 scales ..." among them); the
// trace-length throw made `if (false)` (4 red, "popTerm110 refuses ..." among them).
{
    const K = GF.CONSTANTS, half = Math.round(K.smoothSeconds / P.POP.step / 2);
    const flat = P.smoothOn([2, 2, 2, 2, 2], K), spike = P.smoothOn([0, 0, 0, 3, 0, 0, 0], K);
    ok("!! smoothOn averages a centred window of 2*half+1 frames (half = 1 at 2.5 ms and 1 ms frames), clipped at the ends: a flat trace stays flat and a spike of 3 spreads to 1 on its neighbours",
        half === 1 && flat.every((v) => v === 2) && spike.join() === "0,0,1,1,1,0,0", spike.join());
    const rv = 0.01, tl = P.loomTimeline(rv), tr = [...Array(tl.n).keys()].map((k) => k), d = 0.005, dk = Math.round(d / P.POP.step);
    const { L } = P.popTerm110(rv, tr, 2, d);
    ok("!! popTerm110 scales the population trace and delays it by round(delay / step) frames, holding frame 0 before the delay runs out",
        L.length === tl.n && L[0] === 0 && L[dk - 1] === 0 && L[dk + 7] === 14 && L[tl.n - 1] === 2 * (tl.n - 1 - dk), `${L[dk + 7]} at frame ${dk + 7}`);
    const msg = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
    ok("!! popTerm110 refuses a trace whose length is not the r/v's timeline, and a negative delay",
        /the trace has 3 frames/.test(msg(() => P.popTerm110(rv, [1, 2, 3], 1, 0))) && /the delay is seconds >= 0/.test(msg(() => P.popTerm110(rv, tr, 1, -0.001))));
}
// 2026-12-19 ROUND E (E5) -- the eye-map guard compared the real path to the repository root with startsWith(root + sep), which on win32 reads a differently-cased spelling of a path INSIDE the repository as
// outside it (shown on path.win32 strings; that fs.realpathSync keeps the typed case on win32 is Node's documented behaviour and was NOT run on this Linux box). The command now calls insideRoot (path.relative)
// at all seven sites. SABOTAGED 2026-12-19, each alone on a backup copy of the command and restored (md5 checked), every one red by name: P1 one site back on startsWith 1 red | P2 the helper's body made
// startsWith(root + sep) 1 | P3 the helper's body made startsWith(root) (a sibling folder counts as inside) 2 | P4 the root itself excluded 2 | P5 isAbsolute dropped (another drive counts as inside) 1 | P6 the
// helper renamed 10 (every dry-run row that spawns the command fails too) | P7 the "..\\" prefix test dropped 2 | P8 the exact ".." test dropped 2. Control Q0 (no change) 0 red. P4's FIRST VERSION WENT 0 RED: it
// removed `r === ""` from the helper, a branch that was redundant (relative() of the root to itself is "" and "" passes the other three tests); the branch was deleted from the helper and P4 now excludes the root.
// ===== Round E -- THE EYE-MAP GUARD'S COMPARISON (tools/ship/takeLplc2Population.mjs) ==========================================================================================
{
    const src = fs.readFileSync(path.join(ENG, "tools", "ship", "takeLplc2Population.mjs"), "utf8");
    const line = src.split("\n").find((l) => /^const insideRoot = /.test(l)), fn = line ? (p) => new Function("path", `${line.replace(/\/\/.*$/, "").replace(/^const insideRoot = /, "return ")}`)(p) : null;
    const win = fn && fn(path.win32), pos = fn && fn(path.posix), W = "C:\\Users\\Keith\\SweK_Engine";
    ok("!! the eye-map guard's comparison is ONE line the gate can run: insideRoot, defined once in the command", Boolean(line) && typeof win === "function" && typeof pos === "function", line ? line.slice(0, 90) : "no insideRoot line found");
    ok("!! on win32 a CASE-DIFFERENT spelling of a path inside the repository is INSIDE (the startsWith it replaced said outside), and a sibling folder, another drive and the parent are outside",
        win && win("c:\\users\\keith\\swek_engine\\eyemap.json", W) === true && win(W + "\\eyemap.json", W) === true && win(W, W) === true
        && win("C:\\Users\\Keith\\SweK_Engine2\\eyemap.json", W) === false && win("D:\\maps\\eyemap.json", W) === false && win("C:\\Users\\Keith", W) === false && win("C:\\Users\\Keith\\Documents\\eyemap.json", W) === false);
    const R = "/home/user/SweK_Engine";
    ok("on posix the root, a file under it and a nested one are inside; a sibling whose name only STARTS with the root's, the parent and an unrelated path are outside (case is significant there)",
        pos && pos(R, R) === true && pos(R + "/eyemap.json", R) === true && pos(R + "/a/b.json", R) === true && pos("/home/user/SweK_Engine2/x.json", R) === false && pos("/home/user", R) === false && pos("/tmp/e.json", R) === false && pos("/home/user/swek_engine/x.json", R) === false);
    ok("!! the old comparison is gone from all seven sites and every site calls insideRoot (a site left on startsWith would keep the case bypass)",
        !/emReal\.startsWith\(root/.test(src) && (src.match(/if \(insideRoot\(emReal, root\)\) \{/g) || []).length === 7 && (src.match(/emReal = fs\.realpathSync\(path\.resolve\(em\)\)/g) || []).length === 7,
        `${(src.match(/insideRoot\(emReal, root\)/g) || []).length} calls, ${(src.match(/emReal = fs\.realpathSync/g) || []).length} realpath reads`);
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
