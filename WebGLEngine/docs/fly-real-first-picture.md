# The lifelike fly's first picture (registered 2027-01-01, before its code)

Keith, 2027-01-01: "do the first picture, garden fly misses, and faster release checks, and 5", and then "actually lets resume now"; this is the first. On the rig's GTX 1080 the first finished picture comes 2.08 s after the page is opened in a new browser (`docs/fly-real-flight.md`, the rig's result), where 2 s were asked for. Two things run side by side and end together: the surroundings that light the fly (1.06 to 1.16 s in a new browser, 0.05 when opened again), and the worker that builds the model (1.25 s).

## Seen before this was written

* The surroundings are one picture of 768 x 1024 half floats that three.js's PMREMGenerator makes from two soft boxes and a strip: always the same one. Read back here and packed with deflate it is 288 KB.
* The model's build in node here, the first time round: hairs 277 ms, skin 132, decoding 44, the block of noise 36, the rest 24; 513 in all. The hairs and the skin make small arrays for every point.
* How long the card's own programs take once the surroundings no longer stand in front of them is not known for the page; in the rig's other measurement of the same night they took 0.6 to 0.7 s.

## What is built

1. **The surroundings come as a file.** `render/flyRealRoom.bin`, made by a command from the same boxes, asked for as soon as the page's script runs and unpacked by the browser. If it does not come, or is not what it should be, they are made on the card as before.
2. **The model's build is written out**: the same operations in the same order on plain numbers.
3. **The worker is begun before the page asks which card there is**, which takes 0.25 s in a new browser.

## Forecasts

| id | forecast | chance |
|---|---|---|
| FP1 | **HARD.** Every array of the model, hers and his, is byte for byte what it was | 95 |
| FP2 | The build takes at most half as long, here in node, the median of five first rounds | 70 |
| FP3 | The pictures with the surroundings from the file and made on the spot: no dot of the fly differs by more than 2 of 255, in rest, walk and flight, here; and on the rig too | 80 |
| FP4 | Without the file, with half of it or with another one in its place, the fly is there and looks the same | 95 |
| FP5 | On the rig: the first finished picture within 2.0 s (row FD6 of `flyRealCost-selfcheck.mjs`, as it is) | 85 |
| FP6 | and within 1.7 s | 50 |
| FP7 | On the rig: every state's picture within a tenth of the last reading (rest 5.96, groom 5.94, walk 5.98, feed 6.17, freeze 6.09, sing 9.53, takeoff 10.06, flight 10.08, caught 5.82 ms) | 85 |

**What the outcomes mean, written now.** FP1 or FP4 missed: not shipped until mended. FP3 missed here: the file is not used. FP3 missed on the rig alone: looked at, and told to Keith, who decides. FP5 held: the backlog's entry is closed. FP5 missed: what is left is named from the marks; the bound is not moved.

## What came here (2027-01-01, before the rig was asked)

| id | what came | |
|---|---|---|
| FP1 | hers and his, every array byte for byte | held |
| FP2 | 246 ms against 537, the middle of five first rounds each, taken in turn: 0.46 | held |
| FP3 | here: not one number of any picture differs, at rest, walking, in the air and settled, at 420 x 230 and 1280 x 720 (the file was made by the same program that draws here, so the rig's reading is the one that says something) | held here |
| FP4 | half the file, none, a smaller one, another: the fly is there, lit on the card | held |

* `Math.hypot` of three numbers was most of what was left after the small arrays were gone. It is written out now as V8 works it out (`length3`), and gives the same bits on 5 million random threes.
* The page's fly needs four programs fewer than before: those that blurred the room.
* Two gates told of the older start and were changed: `flyRealHaze-selfcheck` held that the page's wait for the worker brings the model half a second sooner (RB1, read and held in the last round). With the file, a worker can begin while the page waits for that, so the row now holds the order by the worker's own clock: it begins at 0.1 s, before the card is asked for, and without the page's wait at 2.1 s. `flyRealThin-selfcheck` counted as many programs put together with the early start as without; now they are fewer, and it holds that none is made twice.

## RESULT on the rig (GTX 1080, 2027-01-01, peer jobs `gate-flyrealcost-d46829c7-tqy1no` and `gate-flyrealfirst-d46829c7-tqy1nt`, read once)

| id | asked | came | |
|---|---|---|---|
| FP3 | no dot of the fly more than 2 of 255 apart | 1 at the most, in all six pictures | held |
| FP5 | first picture within 2.0 s | **1.43 s** (2.08 before) | held |
| FP6 | within 1.7 s | 1.43 s | held |
| FP7 | each state's picture within a tenth of the last reading | rest 5.91, groom 5.91, walk 5.90, feed 6.10, freeze 6.00, sing 9.40, takeoff 9.94, flight 10.00, caught 5.75 ms: all within 2 percent | held |

All seven held. The larger view, in a browser of its own, has its first picture after 1.75 s. The model is in memory 0.63 s after the page's script began. FD2 to FD5 hold as before: 4.8 percent of the thread, 1.43 and 6.10 ms on the card, 99.3 percent of the pictures on time. One start was timed a job, as registered, so 1.43 s is one reading; the other gate's own log, which draws more around it, has 1.85 s to the first made picture.
