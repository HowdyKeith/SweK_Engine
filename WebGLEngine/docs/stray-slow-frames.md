# The stray slow frames of the engine page

REGISTERED 2026-12-27, before any of its code. Keith: "Find the stray frames" (backlog stray-slow-frames, from docs/cave-search-hitch.md section 8).

## 1. What is known

With the water and the cave search mended, a frame of 50 to 100 ms still comes once in 20 to 60 s on the GTX 1080, where the usual one takes 16 to 18. One was traced: 99.9 ms, the page waiting in getParameter in the sky's render. A getParameter waits for everything asked of the graphics process before it, so it may only be where the wait shows. What that process was doing was not recorded.

## 2. What is built

* The engine page, standing still on its hill, traced for 5 minutes in stretches of 30 s: the page's own functions, and also what every other thread and the graphics process were doing. A slow frame is one of more than its stretch's median plus 30 ms, as before.
* A control: a page with nothing in it but a WebGL canvas that is cleared and read back, frames no faster than the engine's (it is kept busy to 16 ms), traced for 2 minutes in the same browser on the same card.
* A cause is NAMED when one function of the page, or one piece of work on another thread or in the graphics process, holds at least 6 tenths of what the frame took over the usual one. A function that only waits for the card (readPixels, getParameter, getError, finish) is a named wait, and counts only together with what the graphics process did meanwhile.

## 3. The rows

| row | what is asked | hard |
|---|---|---|
| SA1 | How many strays in 5 minutes, when, and how long? | reading |
| SA2 | At least 8 in 10 of them have a named cause as above. | yes |
| SA3 | How many a minute has the control page? | reading |

A repair, if the cause is in the engine, gets its own rows here before its code.

## 4. Forecasts

J1: 4 to 20 strays in the 5 minutes. J2: the control page has less than half as many a minute. J3: in more than half of them the page is waiting for the card. J4: the graphics process is then compiling a shader or moving a buffer or a texture that the engine sent, and not drawing.

## 5. What this will not say

As docs/frame-hitch.md section 5. A trace this wide slows the page, and strays may come more or less often under it.

## 6. The score (2026-12-27)

Read once on the GTX 1080 by job gate-strayframesrun-47421cc8-tqpi8i, 7 of 7 green, in stretches of 15 s and not 30.

- SA1, reading: 1 slow frame in the 300 s. ONLY 180 OF THEM COUNT: after 5 minutes without input the engine drops to 8
  frames a second (main.js, idleAfterMs), and from the thirteenth stretch the usual frame is 3 ms, not 17. The check
  should have switched that off.
- SA2 held, on one frame only: 179.2 ms, of which 162 are the browser's own gpu_info_collector::CollectDawnInfo in the
  graphics process. The sky's getParameter was only where the page waited. It is not the engine's.
- SA3, reading: none in 120 s on the control page.
- J1 MISSED: 1, not 4 to 20. J2 held, with nothing to count. J3 held for the one. J4 MISSED: neither a shader nor data.

It does not explain the others. Without a trace, the new code of the jobs before it had 8 or 9 strays in about 180 s that
belong to no search; under the trace with the profiler, none in 266 s but the one of section 1 and this one. Either the
trace keeps them away, or they come with something those jobs did (they put in dwellers far more often).

## 7. A lighter look, registered 2026-12-27 after the score and before its code

The engine page again, new code, standing still, the 5 minute rest switched off, dwellers every 18 s as they come. No
profiler. Six stretches of 90 s: without a trace, with a light one (the graphics process and the garbage collector, no
profiler), and so on in turns. In all six the page itself writes down, for each frame, how long the engine's own frame code took, the reading
back that ends it, and the rest; every graphics call of more than 8 ms, with its caller; the browser's own report of long
frames; the size of the heap; and a worker, which does nothing but wake every 2 ms, writes down when it could not.

| row | what is asked | hard |
|---|---|---|
| SB1 | How many strays a minute without a trace, and with the light one? | reading |
| SB2 | At least 8 in 10 strays are PLACED: 6 tenths of the extra time is in one graphics call, or in the engine's own frame code, or in the reading back, or in another script of the page; or the worker stood still as well, which is the machine. | yes |
| SB3 | Of those under the light trace: what did the graphics process do? | reading |

Forecasts. K1: at least 3 strays in the 9 minutes. K2: more than half of them are waits for the graphics process. K3: the
worker stands still in fewer than half.

## 8. The score of the lighter look (2026-12-27)

Read once on the GTX 1080 by job gate-strayframesrun-a72daa48-tqpjie, 9 of 9 green. The idle clock ran in the check's own
process and not in a worker of the page, which section 7 asked for: the page's worker made the gate's records wrong.

- SB1, reading: 2.9 strays a minute without a trace (13 in 270 s), 4.7 with the light one (21 in 270 s). 34 in all.
- SB2 held: 33 of 34 placed, 32 of them in the engine's own frame code, with no graphics call to blame.
- SB3, reading: the graphics process has one of the 21 (CollectDawnInfo, 181 ms, the browser's own, as in section 6). In the
  other 20 the page's own garbage collector was at work in every one: a MAJOR collection, 42 to 79 hundredths of the extra
  time in its last pause alone, and more in the marking steps before it. The heap falls by 5 to 38 MB in all 33 frames
  but the first.
- K1 held. K2 MISSED: 1 of 34 waits for the graphics process, not more than half. K3 held: none.

So the stray frame is the browser clearing away what the engine threw away, about once in 10 s.

NOT ASKED FOR AND SEEN: the usual frame grows, stretch by stretch: 16.8, 17.6, 18.4, 19.9, 21.4, 23.2 ms, and nearly all of it is
the frame code: 7.3, 8.3, 9.0, 10.5, 11.2, 12.4 ms. Nobody touched the page. Something in the engine gathers.

## 9. Who makes the garbage, and the repair, registered 2026-12-27 before its code

Found here, with the engine page in software and the browser's own record of memory (scratch scripts, not kept):

- With 50 cave dwellers a frame throws away 2.1 MB. 1.45 MB of it is their steps, and 1.07 MB of that one question, how high
  the ground is under them (surfaceProbe standHeightAt). Of what lives long enough to need a major collection, 99 of 162 KB
  a frame are the steps.
- Each such question asks the world for some blocks, and for every block getChunk (world/world.js) builds a text such as
  "3,-7" to look up its tile. Nothing else is thrown away there worth naming.
- The dwellers are why the frame grows: two more come every 18 s, none ever leaves, and there is no limit. 60 after 9 minutes.

The repair: a tile's text is built once and kept, so that the same questions get the same answers without garbage. The
text is kept and never the tile, so that land which is loaded or dropped is seen at once, as before. HOW MANY dwellers there may
be is what the engine's owner decides, and is not changed here.

| row | what is asked | hard |
|---|---|---|
| SC1 | Every block and height asked is the same as from the code before, also at negative, broken and missing places, and after a tile was dropped, put back or replaced. | yes |
| SC2 | A question of getChunk throws away less than a tenth of what it did. | yes |
| SC3 | On the card, 50 dwellers on both, the page with the code before and the page with the new one in turns, 2 times 75 s each: strays a minute with the new code are at most half of those with the old. | yes |
| SC4 | The engine's frame code in the usual frame, before and after. | reading |

Forecasts. L1: at most a quarter of the strays are left. L2: the frame code of the usual frame falls by 2 ms or more.

## 10. Written before the card was asked, 2026-12-27

Section 9 said that nothing but the tiles' text is thrown away in a ground question worth naming. THAT WAS WRONG. With the
text kept, a frame with 50 dwellers still throws away 1.0 MB here (2.1 before), 0.29 of it in standHeightAt, which made a small
function anew for every question. It is made once now: 160 bytes a question before, see the gate for after, and the same
answer in all of 80000 made-up columns. SC1 and SC2 stand as they are and SC3 reads both changes together.
A rehearsal in software, where the numbers mean nothing for the card: the frame code of the usual frame 33.1 ms before and 21.5 after.

## 11. The score of the repair (2026-12-27): SC3 MISSED

Read once on the GTX 1080 by job gate-strayframesrun-8cf1efc4-tqpllz, 12 of 13.

- SC1 and SC2 held (here, tools/ship/tileKey-selfcheck.mjs).
- SC3 MISSED: 8 strays in 150 s with the new code (2 and 6), 6 with the old (6 and 0): 3.2 a minute against 2.4. The repair
  does not take the strays away.
- SC4, reading: the frame code of the usual frame 9.9 and 9.6 ms before, 8.4 and 8.3 after; the whole frame 19.4 and 19.0
  against 18.0 and 18.1. The memory thrown away in 75 s: 5.6 GB before, 1.7 after.
- L1 MISSED (not a quarter: none gone). L2 MISSED (1.4 ms, not 2).

What was wrong in section 9: it counted all the garbage. Garbage that dies young is cleared in short stops which no frame
shows. A major collection comes from what lives longer, and the measure for that in section 9 also held whatever happened to
be young when it was taken. The new code stays for its 1.4 ms. The cause of the MAJOR collections is still to be found.

## 12. How many dwellers there may be (2026-12-28)

The owner has said it: 12 (backlog cave-dwellers-without-end). The limit is in world/caveDwellerSpawns.js and main.js asks for it. It counts
the living ones the wave maker put in itself. When there are 12, no wave is sent, unless some are more than 80 blocks
away: then for each that comes the farthest of those leaves. Held by section 4 of tools/ship/caveSearch-selfcheck.mjs, and seen once on
the engine page in software: 12 after 6 waves and no more; with 5 of them put 300 blocks off, 5 new ones came, those 5 were gone and the
other 7 were still there.

NOT READ: what it does for the frame on the card after nine minutes. It is not the repair of the stray frames, whose cause is
still to be found (section 11). The check of section 9 lifts the limit, so that its 50 dwellers still come.

## 13. What fills the page's memory, registered 2026-12-28 before the card was asked and after its code

Taken up again after section 11. Read here, with the engine page in software, from the browser's own log of its collections: a major one is
started by the "global allocation limit": the engine's own memory was at 23 of 46 MB, the page's as a whole at 130 of 130. It counts
browser objects and large blocks as well. Once the land is loaded the blocks are 1 KB a frame, so it is the browser's objects.

Where they come from: any change of the page in a frame makes the browser lay out and record its drawing again. On a plain page of 2700
elements, one text that changes in every frame costs 113 KB of objects a frame; with nothing that changes, 0. The engine page did it in every frame:

- The seven counters of the graphics panel were to be written 5 times a second. The test asked whether the millisecond had changed, so it was every frame.
- ui/minitabLayout.js laid out all 30 tabs after any change anywhere on the page, so in every frame too. Two tabs were not even still under
  it: World Settings was cleared of its place twice a second by main.js, and one of a long row went from one corner to the other and back.
- Both canvases were given the size they had. The clock, the peer radar and the status panel wrote what stood there already.

Now each writes only what is different, and the tabs are laid out when a tab or a drawer changes. Here, in software at 1.5 frames a second, a frame
makes 163 KB of objects where it made 266, and most of what is left comes some times a second and not in every frame.

The run: the engine page with 12 dwellers, with the seven files as they were at 1b2cab47c and with the new ones, in the order old, new, new, old, 120 s each.

| row | what is asked | hard |
|---|---|---|
| SE1 | On the card, strays a minute with the new code are at most half of those with the old. | yes |
| SE2 | Browser objects made in a second, before and after, in 10 s after each stretch. | reading |
| SE3 | The usual frame and its frame code, before and after. | reading |
| SE4 | Every tab and drawer stands where a full layout puts it, whatever happens to one, and a busy page asks for no layout. | yes |

Forecasts. M1: at most a third of the strays are left. M2: the objects of a second fall to a third or less. M3: the usual frame is 1 ms shorter
or more. SE4 is tools/ship/minitabLayout-selfcheck.mjs and was held here before this was written.

## 14. Written before the card was asked, 2026-12-31

- The check of section 13 could not run on v4955. The old main.js calls itself v4953, the server says v4955, and the page then
  loads itself again, every 20 s. That one act is taken out of the old main.js that the check hands over; nothing else in it is.
- When section 13 was written the seven files differed by the repair alone. SINCE THEN main.js was taken apart and other chats' work
  went into it. So SE1 now compares the old page with v4955 as a whole, and a difference may have another cause than the repair.
  SE2, the browser's objects, is the row that speaks for the repair itself.

## 15. The score of section 13 (2026-12-31): SE1 MISSED

Read once on the GTX 1080 by job gate-strayframesrun-41156039-tqxb07, 18 of 19, 240 s for each page.

- SE1 MISSED: 5 strays with v4955 (4 and 1), 4 with the old page (4 and 0): 1.3 a minute against 1.0.
- Of the old page's four, two were waits for the card (93.9 and 192.0 ms, no memory cleared; the kind of section 6). In the
  other two and in all five of v4955 the heap fell by 9 to 29 MB: a collection of the engine's garbage, 46 to 58 ms.
- SE2, reading: browser objects made in a second 6.0 and 6.0 MB before, 2.5 and 2.6 after.
- SE3, reading: the usual frame 17.1 and 15.6 ms before, 15.5 and 14.6 after; its frame code 7.7 and 6.3, then 6.1 and 5.5.
- SE4 held (tools/ship/minitabLayout-selfcheck.mjs).
- M1 MISSED. M2 MISSED: to 43 hundredths, not a third. M3 held (1.6 and 1.0 ms, 1.3 on average), but see section 14: v4955 differs from
  the old page by more than the repair.

What it says and does not say. With 4 or 5 strays on a side and 4 against 1, or 4 against 0, between two runs of the SAME page, this
run cannot tell a half from a whole: it shows neither that the repair helps against strays nor that it does harm. A next reading needs to count
the major collections themselves, which come many times as often, or to run far longer.

Where it stands: about one stray a minute, some 50 ms. Section 8 had 2.9 a minute without a trace, but on a page whose dwellers grew without end.

## 16. The list of the land's tiles, registered 2026-12-31 before its code

Taken up again by the owner's word ("Keep going"). Found here on v4955, 12 dwellers, the WebGL drawing calls doing nothing so that the page runs at 130 to 180
frames a second in software (scratch scripts, not kept):

- Of all that the scripts made and that outlived the small collections in 60 s (177 MB), 69 MB come from one line: render/voxelrenderer.js
  empties its list of the land's tiles in every frame and fills it again, nearly always with the same tiles. Emptying such a list gives
  its memory away, and filling it takes new.
- With the list not emptied, and nothing else changed, the browser made 6 major collections in 70 s; as it is, 12 and 13 in two runs.
  With the radar's sweep and the box of the idle workers stopped as well: 6.
- ui/idleWorkersHUD.js writes its box and its closed list anew after each piece of idle work, in 3 frames of 4.

The repair: the list is filled again only when the tiles are not the ones it holds. The box is written at most 4 times a second, its
list only while it is open. The radar's sweep and the robot's animations are left as they are: they are seen, and gain little here.

| row | what is asked | hard |
|---|---|---|
| SF1 | The list holds in every frame the tiles that are handed over and no others: after one comes, goes, is replaced by another at the same place, all go. With the same tiles it is not emptied. | yes |
| SF2 | The box shows the last state within 0.3 s, also when nothing follows; its list is right when it is opened, and its buttons work. 100 pieces of work in a row write it at most twice. | yes |
| SF3 | On the card, the page as it was and the new one in turns (old, new, new, old), 120 s each, 12 dwellers: major collections of the page's engine a minute with the new code are at most two thirds of those with the old. Counted from the browser's record, the workers' not. | yes |
| SF4 | Strays a minute, before and after. Too few to decide by, see section 15. | reading |
| SF5 | The usual frame, before and after. | reading |

Forecasts. N1: at most 6 tenths of the collections are left. N2: the usual frame is not changed by 0.5 ms or more.

## 17. The score of section 16 (2026-12-31): SF3 MISSED

Read once on the GTX 1080 by job gate-strayframesrun-0c1e645c-tqxcs0, 15 of 16, 240 s for each page.

- SF1 and SF2 held (tools/ship/tileList-selfcheck.mjs).
- SF3 MISSED: 15 major collections with the new code (8 and 7), 17 with the old (9 and 8): 3.8 a minute against 4.3, where two thirds
  were asked.
- SF4, reading: 7 strays with the new code (5 and 2), 2 with the old (2 and 0). One of the old page's two was a wait for the card (224.6 ms).
  Few again, but this time not even in favour of the repair.
- SF5, reading: the usual frame 15.1 and 14.9 ms before, 15.4 and 14.8 after.
- N1 MISSED: 88 hundredths are left, not 6 tenths. N2 held (0.3 and -0.1 ms).

What went wrong: the finding of section 16 was made without a card, at two to three times the frames a second and with the drawing calls doing
nothing. There 12 and 13 collections in 70 s became 5 and 6. On the card there were only some 5 in 70 s to begin with, and the
list was not what started them. What does start them there has not been read: the job counted them and did not keep the reason the browser
writes beside each.

So a next step is a reading and not a repair: on the card, for each major collection, the browser's reason, how full its memory was and
what its limit was, how long it took, and whether a stray frame lies on it. The old list and the new one are not to be told apart by strays yet;
until then the repair is on its branch only.

## 18. Why each clear-up starts, on the card: registered 2026-12-31 before its code

By the owner's word ("Build the reading"). No repair and nothing to be reached: a reading of what the browser writes about its own memory, on
the GTX 1080. The page with the old list and with the new one of section 16 in turns (old, new, new, old), 12 dwellers, 120 s of frames each under the
browser's record, and after that 45 s each without it, in which the browser samples which code makes the memory that outlives
the small collections.

| row | what is asked | hard |
|---|---|---|
| GR1 | At least 9 in 10 of the page's major collections are read with their start, its reason, the fill and both limits (that of the scripts' old memory, that of all memory together). | yes |
| GR2 | How many are started by which limit, and how far apart they are. | reading |
| GR3 | What filled the memory from one to the next: script objects, the browser's own objects, buffers, in MB a second. | reading |
| GR4 | For each stray frame: how much of it was clearing up, and the three largest parts of that by the browser's names. | reading |
| GR5 | The code that made most of what outlives, old list and new, in MB a minute. | reading |
| GR6 | Strays with either list, added to those of section 17 (2 and 7, already seen when this was written). If the new list then has more than twice as many, of 10 or more in all, it is taken out again. | rule |

Forecasts. V1: at least 8 in 10 start at the limit of all memory together. V2: buffers grow the most of the three. V3: in at least two thirds
of the strays that are no wait for the card, 20 ms or more are clearing up.

## 19. What was read of section 18 (2026-12-31)

Read once on the GTX 1080 by job gate-strayframesrun-ba3425a3-tqxdsz, 19 of 20, 240 s for each list. The red row: one page with the new list got
14 dwellers where 12 or 13 were allowed (two came at once). It bore more work than the others; its figures are kept.

- GR1 held: 30 of 30 major collections read.
- GR2: 28 started at the limit of all memory together, 2 at that of the scripts' memory; 13.6 s apart by the middle one. Old list 9 and 8,
  new 6 and 7. With section 17: 34 against 28 in 480 s each.
- GR3, MB a second that came: the browser's own objects 1.76 (old list) and 1.98 (new), script objects 0.56 and 0.19, buffers 0.10 and 0.09.
- GR4: 22 strays, one of them a wait for the card (200.0 ms). Of the other 21, 19 had 20 ms or more of clearing up, 20 had it for at least half
  of what they took too long. The largest part in most is V8.GC_MC_CLEAR_JOIN_JOB, 6 to 10 ms.
- GR5: 154 MB a minute outlive the small collections with the old list, 63 with the new.
- GR6: 13 strays with the old list, 9 with the new; with those of section 17 15 and 16. By the rule the new list stays.
- V1 held (28 of 30). V2 MISSED: not the buffers, the browser's own objects, by far. V3 held (19 of 21).

What it says. A stray frame is a usual frame of 15 ms with a clear-up of 24 to 42 ms in it. All 30 clear-ups lay in frames of 35 ms or more, and
whether one is written down as a stray is a matter of some ms: that is why their number jumps about, and why the clear-ups are the better count.
They come when all memory together nears its limit, only some 10 to 45 MB above what lies there at the start of one, and what fills that room is
the browser's own objects, some 2 MB a second or 30 KB a frame. The new list does what it was made for (script objects a third, what outlives four tenths),
but script objects are the small part, so it could not halve the clear-ups.

Where the 30 KB may come from, read without a card before section 16 (one run, KB a frame): 30 as it is; 21 with the radar's sweep not turned; 25 and,
with the robot's and the lamps' animations stopped as well, 14; 9 with the engine's loop skipped too. So these two small moving pictures may be about
half of it. Section 16 left them alone as gaining little, by a count of clear-ups that was not the card's.

## 20. The little robot moves in layers of its own, registered 2026-12-31 before its code

By the owner's word ("Lighten the animations"). Read without a card first, 12 dwellers, KB of the browser's own objects a frame (scratch scripts, two pages):

- 25, 25 and 28 as it is; 18 with the robot's lamps still, 16 with its bob still, 20 with its eyes still, 8 and 9 with all three.
- With the robot still, the radar's sweep makes no difference any more: 9.0 with it turning in the drawing, 9.9 in a layer of its own, 10.0
  gone. Section 19 took it for about a third; that was wrong. The radar is left as it is.

The robot (ui/swekRobot.js) is one drawing, and a browser can move only whole boxes without drawing them anew. The repair: the lamps, their glow, the
swirl and the spark of the brain each get a drawing of their own over the robot, moved by the same keyframes, and the whole is moved up and
down as one box. Its eyes blink when it is time and have no movement in between.

| row | what is asked | hard |
|---|---|---|
| RL1 | Next to the robot as it was, at the same moments of the same movements, at rest, in each move, in alarm, with the brain on and in each state of its lamps, at two sizes: no picture has more than 1 in 100 of its points off by more than 40 of 255 in a colour. | yes |
| RL2 | At rest, and with the brain on, everything that moves on it is a whole box whose place or opacity alone changes, except during a blink. It blinks every 5.5 s. | yes |
| RL3 | On the card, the page with the old robot and with the new in turns (old, new, new, old), 120 s each, 12 dwellers: major collections a minute with the new robot are at most two thirds of those with the old. | yes |
| RL4 | The browser's own objects that came, MB a second, old and new. | reading |
| RL5 | Strays a minute and the usual frame, old and new. | reading |

Forecasts. W1: the browser's own objects fall to 6 tenths or less. W2: at most 6 tenths of the major collections are left. W3: fewer strays with the
new robot than with the old.

## 21. An addition to section 20, 2026-12-31, before any reading on the card

The first form of the repair, layers alone, drew nothing anew (0 drawings in 100 frames against 202) but still cost 18 KB a frame on the page without a card, against 9 with
the robot still, and the major collections there did not fall (8 in 70 s). A browser that runs a script in every frame works out anew, in every
frame, the style of each thing that moves, also of those it moves by itself. So what the robot does all the time (bob, lamps, swirl, spark) goes on 15
times a second and stands still in between. Its moves, its alarm and its blink are short and stay as they are.

RL1 to RL5 and W1 to W3 stay as registered. One hard row more:

| row | what is asked | hard |
|---|---|---|
| RL6 | At rest and with the brain on, what moves on the robot takes 10 to 20 new places a second and no more, on a page that asks for every frame. | yes |

## 22. The score of sections 20 and 21, 2026-12-31: RL3 missed

Read once on the GTX 1080 (job gate-strayframesrun-d24cc0fc-tqxfow, commit d24cc0fca4), old, new, new, old, 120 s each, 12 dwellers in each.

| row | read | held |
|---|---|---|
| RL1 | 70 pictures, the furthest 0.13 in 100 (without a card) | yes |
| RL2 | 0 drawings in 100 frames against 202 (without a card) | yes |
| RL3 | 11 major collections (5 and 6) against 15 (8 and 7): 73 in 100, two thirds were asked | **no** |
| RL4 | the browser's own objects 1.36 MB a second against 1.90 | reading |
| RL5 | 15 strays (4 and 11) against 10 (4 and 6); the usual frame 14.3 and 14.6 ms against 14.8 and 15.1 | reading |
| RL6 | 16 places a second (without a card) | yes |

W1 missed: 72 in 100 of the browser's own objects are left, not 60. W2 missed: 73 in 100 of the collections. W3 missed: more strays, not fewer.

Of the 15 strays with the new robot 4 are not memory: three waits for the card in getParameter (sky and clouds) and one in the reading back, all in
the first 23 s of one page. The old robot's pages had one of that kind. That leaves 11 strays from clearing up against 9, so nothing gained there
either. Two of the 11 are short clear-ups of young objects (17 ms each), not major ones.

What it says: the robot was a real maker of objects, about a quarter of the browser's own on the card, where without a card it was half. Both pages of
the new robot had fewer major collections than either of the old, but four pages are few, and each collection that is left still takes 25 to 35 ms.
Fewer strays were not seen.

The register did not say what becomes of the robot when RL3 misses. It stays, a choice made here and not registered: it looks the same, it is not
drawn anew, and nothing read got worse by it that can be laid to it.

Closed 2026-12-31 by the owner's word ("Close stray frames"). The stray frames are still there, three or four a minute; what makes them is known.
