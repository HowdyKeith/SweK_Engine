# The rain garden: weather the fly sees

Keith asked (2026-12-22) for the rain scene as a place the fly chat's flies could roam in, and chose: **the fly sees the rain**. So the weather is drawn into what the fly's eye renders, not laid over the
picture afterwards. This note belongs to the rain garden only. The fly chat's files (`brain/flyDay*`, `fly-day.html`, on its own branch) are not touched; its page can take this world when that chat is ready.

## 1. Stage 1, registered before any code (this section is committed alone)

### 1.1 What is built (new files only)

* `world/rainGarden.mjs` -- the world as pure functions: soil, moss, an overcast sky with moving cloud, falling drops, the water film on the ground, rings where drops land, and `look(world, eye, direction)`, the
  answer key: the colour along one direction, no renderer.
* `render/rainGardenGpu.mjs` -- the same world in WGSL. One shader for the fly's six cube faces and for a person's view, so there is one rain and not two.
* `brain/flyRain.mjs` -- the fly's 757 cell values from the answer key (a cone of 64 rays a cell), the flights, the readings. `tools/ship/flyRainRun.mjs` runs them and writes the record.
* `rain-garden.html` -- the page: the garden from outside, the same garden through the fly's eye, the looming neurons and the Giant Fiber, a rain slider, and a predator to send.
* Gates for each. Stage 2 is clouds from the backlog and trees that sway; stage 3 is roaming and the rig; stage 4 offers it to the fly chat.

### 1.2 The physics, and what is only chosen

From memory, not looked up here; parameters, not findings:

* Drop sizes: Marshall and Palmer 1948, N(D) = 8000 exp(-4.1 R^-0.21 D) per cubic metre per mm, R in mm/h, D from 0.5 to 6 mm. Fall speed: Atlas, Srivastava and Sekhon 1973, 9.65 - 10.3 exp(-0.6 D) m/s.
* A drop's brightness: it refracts about 165 degrees of the scene behind it and passes about 94 percent (Garg and Nayar 2004). Here: 0.94 of the mean of sky and ground over the half-sphere about the line of sight.
  A drop falls 4 to 9 cm in one 10 ms frame, so it is averaged over the frame: a faint streak, not a ball.
* Wet soil is darker because light is trapped under the film: Lekner and Dorf 1988, with water's index 4/3. Reflection off water: Fresnel. Sky: the CIE overcast sky, (1 + 2 sin elevation)/3 of the zenith.

Chosen, not measured: the film is full at 0.1 mm and drains with a 20 s time constant (the backlog's figure; real soil differs widely), the soil and moss colours, where puddles lie, the rings' shape (they spread at 23 cm/s,
water's slowest ripple speed), the cloud pattern. The eye stands 2 cm up and walks at 2 cm/s, as the fly chat's does. No splash crowns are drawn and no drop ever hits the fly.

### 1.3 Seen before this was written

A throwaway version in the scratchpad (not committed) was run on seeds 1 to 3. It showed: rain landed at 2.3, 11.3, 26.6 and 52.9 mm/h when asked for 2, 10, 25 and 50; rain alone (5, 25, 50 mm/h) never made a looming
unit active; LOOM first fired at 50.5 degrees dry and in every rain tried; PASS was silent in rain once it had a lead-in (without one it spikes at frame 3 even in the dry, a start-up effect the fly chat met first); and
**RECEDE, silent in the dry, set off the Giant Fiber in 3 of 3 seeds at 50 mm/h and 1 of 2 at 10**. Slowing the rain 10, 30 or 100 times did not set it off. Making each drop 3 or 10 times stronger did not either; 30 times
did (seed 1). So F1 to F4 and F9 below are partly known. F5 to F8 and every graphics-card row are not.

### 1.4 The runs

Fresh seeds 101 to 110. The generic right eye, the MOSAIC map, the 57 right LPLC2 units, the Giant Fiber driven by the active count scaled as `flyChain.readNAct` scales it. The predator is the fly chat's: 1.5 cm, 30 cm/s, 60
degrees to the right. Every flight has a 50-frame lead: LOOM and PASS run up along their own path, RECEDE holds the ball at its first place. The film is at its steady depth for the rate (R x 20 s / 3600 mm); the clouds
stand still during a flight, except in F8. A **false alarm** is one or more Giant Fiber spikes anywhere in a flight with no approaching predator.

| set | flights |
|---|---|
| ALONE | no predator, 300 frames, 2 / 10 / 25 / 50 mm/h, 10 seeds each |
| LOOM, PASS | dry once; 10 and 50 mm/h, 10 seeds each |
| RECEDE | dry once; 2 / 10 / 25 / 50 mm/h, 10 seeds each |
| VANISH | the ball held at 80 degrees for the 50-frame lead, then gone in one frame; dry once; 50 mm/h, 10 seeds |
| ON-OFF | RECEDE and LOOM at 50 mm/h with the model's brightening path switched off (`polarity: "off"`), 10 seeds each |
| RINGS | ALONE at 50 mm/h with the rings on the wet ground drawn, 150 frames, 10 seeds |
| WALK | the eye walks forward at 2 cm/s, clouds moving, dry once and 50 mm/h, 100 frames, 10 seeds |
| STRONGER | ALONE at 50 mm/h with every drop's effect times 3, 10 and 30, seeds 101 to 105 |

### 1.5 The forecasts

| id | forecast | odds |
|---|---|---|
| F1 | ALONE: no false alarm in any of the 40 flights | 90 % |
| F2 | LOOM in rain: a spike in all 20 flights, the first within 5 degrees of the dry flight's angle | 93 % |
| F3 | PASS in rain: no false alarm in 20 flights | 85 % |
| F4a | RECEDE at 50 mm/h: a false alarm in at least 7 of 10; dry none | 85 % |
| F4b | RECEDE: the count of false alarms does not fall as the rate rises, 2 to 10 to 25 to 50 | 65 % |
| F5 | VANISH: dry silent; at 50 mm/h a false alarm in at least 7 of 10. The idea tested: the bright step where the shadow was leaves the model's brightness filter charged (0.25 s), and small flickers of rain are multiplied by that charge. Then no motion is needed, only the step | 60 % |
| F6 | ON-OFF: with the brightening path off RECEDE gives a false alarm in at most 1 of 10 and LOOM still fires in 10 of 10 | 65 % |
| F7 | RINGS: no false alarm in 10 flights, although a ring is an expanding thing on the ground | 75 % |
| F8 | WALK in rain: no false alarm in 10 flights; dry none | 80 % |
| F9 | STRONGER: no false alarm at times 3 and times 10; at least one at times 30 | 60 % |
| G1 | the card's cell values for the still garden (dry, and wet at 50 mm/h) are within 1.5 grey levels of the answer key on average and 8 at most (of 255) | 65 % |
| G2 | the change rain makes, cell by cell at 50 mm/h over 20 frames: card against key correlates at 0.9 or better with a slope of 0.8 to 1.2 | 60 % |
| G3 | seed 101's flights drawn by the card give the key's verdicts: LOOM in rain fires within 3 frames of the key's, RECEDE dry silent, RECEDE at 50 mm/h as the key says | 60 % |

G1 to G3 run on the software renderer here. The world's own facts are gate rows, not forecasts: the rate that lands is within 20 percent of the rate asked, wet soil is darker by Lekner and Dorf's factor, the film dries by 1/e in 20 s.

### 1.6 What this will not say

That real flies behave this way: this is one published looming model on the generic eye, with no gain control and no other visual pathway. That the rain is right for a camera's exposure. Anything about speed on a real card.
Results are read once from the committed record; no bound above moves after that.

### 1.7 Learned while building, before any registered flight ran

* **G1 will be missed, and the reason is known.** On the still garden the registered 64-ray key was 12.2 grey levels from the card in its worst cell (dry; the bound is 8) and 0.94 on average. With 1,024 rays a cell the two differ
  by 0.03 on average and 1.6 at worst: the card and the key are the same garden, and 64 rays are coarse where bright sky meets dark ground. The bound stays and the registered flights stay at 64 rays. The gate
  (`tools/ship/rainGardenGpu-selfcheck.mjs`) holds the card to the fine key. **Added:** the 190 flights are flown once more at 256 rays, to see whether any answer leans on the coarse eye. That repeat is not registered.
* The two rain formulas together land 8 to 15 percent more than the rate asked, and one seed's set of drops can be 5 percent under to 38 over. "Within 20 percent" (1.5) is true of the ten seeds' average, not of each seed.
* A grit of a few millimetres was added to the soil after the first pictures looked smeared. On probe seeds 1 to 3, RECEDE at 50 mm/h still fires in all three, but weakly: one looming unit, active for one frame.
* The luminance the drops show is averaged in light and then stored (the probe averaged stored values); that is the registered rule (1.2).

## 2. RESULT: rain alone never sets off the escape; rain behind a predator that leaves does

Read once from `brain/fly_rain_stage1.json` (190 flights and the card's part, committed unread). **10 of 13 held.** Fired means at least one Giant Fiber spike.

| id | verdict | what happened |
|---|---|---|
| F1 | **HELD** | rain alone, 2 to 50 mm/h: 0 of 40 fired; not one looming cell was active in any of them |
| F2 | **HELD** | a coming predator: 20 of 20 fired, at 50.5 degrees, the dry flight's own angle, every time |
| F3 | **MISSED** | a passing predator: 2 of 20 fired, both at 50 mm/h |
| F4a | **HELD** | a leaving predator at 50 mm/h: 9 of 10; dry 0 |
| F4b | **HELD** | leaving, at 2 / 10 / 25 / 50 mm/h: 0, 1, 3, 9 of 10 |
| F5 | **HELD** | a predator there and then gone, nothing moving: 10 of 10 in rain, 0 dry |
| F6 | **HELD** | brightening path off: leaving 0 of 10, coming 10 of 10 |
| F7 | **MISSED** | rings on the wet ground, no predator: 6 of 10 fired |
| F8 | **HELD** | walking in rain, clouds moving: 0 of 10; dry 0 |
| F9 | **HELD** | rain made stronger: times 3, 0 of 5; times 10, 0 of 5; times 30, 5 of 5 |
| G1 | **MISSED** | still garden, card against the 64-ray key: dry 1.57 on average and 12.2 at most, wet 1.24 and 7.0 (1.7 says why; against 1,024 rays: 0.03 and 1.6) |
| G2 | **HELD** | the change rain makes: r 0.989, slope 0.963 |
| G3 | **HELD** | the card's own flights: coming fires at frame 152 on both, leaving in the dry is silent on both, leaving in rain fires on both (frame 62 in the key, 82 on the card) |

**What it means.** Rain is far too fine for this eye to take for a predator, and it does not hide one. The model is fooled when something dark has just left: the ground or sky behind it brightens, the model's brightening filter stays
charged for about a quarter of a second, and rain's flicker is multiplied by that charge. F5 (no motion, only the brightening) and F6 (that path off, the alarm gone, escape kept) are the two tests of that idea, and both held.
The same cause would explain F3's two; no PASS flight was flown with the path off, so that is a guess.

**F7 was the surprise.** Rings on wet ground, each a small thing that spreads, set off the escape in 6 of 10 flights of 1.5 s where falling drops alone did so in none of 40. So wet ground matters more to this fly than the rain in
the air. Whether it is the spreading or only the flicker close below the eye was not tested.

**Post hoc, from the record's own columns (nothing reflown).** The leaving, passing and ring alarms are nearly all one looming cell of 57, on for one to five frames (there-then-gone: 1 to 5
cells, 8 to 16 frames); a coming predator turns on 8 or 9 at once. The Giant Fiber here fires on a single cell. If it took two at
once, the count at 50 mm/h would be: leaving 0 of 10, passing 0, rings 1 of 10, there-then-gone 7 of 10, coming 10 of 10. If it took six, every false alarm in the record would go and every escape would stay. That threshold was picked
after seeing the numbers and needs fresh seeds before anyone uses it.

**The finer repeat (1.7; not registered).** All 190 flights again with 256 rays a cell, four times the registered eye (`brain/fly_rain_stage1_fine.json`): the same forecasts hold and the same two miss. Six flights of 190 change their
answer: one passing flight goes quiet (F3: 1 of 20), one leaving flight at 25 mm/h fires (F4b: 0, 1, 4, 9), and four ring flights fire, so F7 becomes 10 of 10. The coarse eye was hiding some of the rings' effect, not making it.

**What this does not say:** anything about real flies (1.6), about other eyes or predators of other sizes, or about speed on a real card. G3's 20-frame gap in the leaving flight is why single frames of a one-cell alarm should not be
quoted: whether it comes is repeatable, when it comes is not.

### 2.1 What came of it

`rain-garden.html` is the garden live: from outside, and through the fly's eye, with the rain, the rings and four predators to send. There the rings are on unless switched off, so in heavy rain the fly raises false alarms with nothing
there; that is F7, not a fault. Next, each its own round: clouds and trees that move (a branch in the wind is a large slow edge, nothing like a drop), then the fly chat's flies roaming in it. For whoever takes the looming model
further: rings on wet ground are its hardest weather so far, and asking for more than one cell at once is the first thing to try, on fresh seeds.

## 3. Lightning (registered before its code)

Keith, 2026-12-22: "if we can't use the lightning from the lightning repo we looked at before, then we can generate our own." We cannot (triggered-discharge has no licence), so this is made from published physics, with no line of that code read
or used. It is also the sharpest question stage 1 left: the model is fooled when something brightens while rain flickers (F5, F6), and a flash is the largest brightening there is.

### 3.1 What a flash is here

From memory, not looked up; parameters, not findings:

* **The channel** grows by dielectric breakdown (Niemeyer, Pietronero and Wiesmann 1984): Laplace's equation solved round the channel on a grid, the next cell drawn with probability proportional to the field to the power eta. The path that
  reaches the ground is the channel; the rest are branches, and only the first stroke lights them. It is 1.5 km tall under the cloud and stands in a plane facing the fly.
* **The strokes:** 3 to 5, about 60 ms apart (each gap drawn once, 20 to 200 ms). In some flashes a current of 150 A goes on for 120 ms after the last one; here that is a switch, with it or without.
* **The light follows the charge** that flows in each 10 ms frame. A stroke's charge is the integral of the Heidler current physics/discharge/heidler.mjs already holds: 18.2 C for a first stroke, 1.9 C for a later one, 1.5 C a frame for the
  current that goes on. The first stroke gives 370 kJ of light (Guo and Krider 1982) along 5 km of channel. (18.2 C is what our parameters give; measured first strokes carry less. It makes later strokes dimmer against the first.)
* **How bright that is** depends on how dark the storm is: 2,000 lux for a dark afternoon, 200 lux for dusk under a storm, the eye used to either. A strike's straight light falls off as a tall line's does; the part inside the cloud comes down
  spread out. At 100 m the first stroke's frame has 0.44 times the afternoon's light again, or 4.4 times the dusk's; at 1 km, 0.03 and 0.29.
* **Chosen, not measured:** a fifth of the straight light is spread by rain into a glow about the channel that falls by 1/e in 15 degrees; the channel is drawn white, 0.6 degrees wide (0.3 for a branch), because a picture clips. A real one is far
  thinner and far brighter. No thunder, no afterimage, no adaptation: a real fly's eye would be dazzled, and this model has no such part.

Files: `world/stormLight.mjs` (the flash), `brain/flyStorm.mjs` (flights and scoring), `tools/ship/flyStormRun.mjs` (the command), two gates; stage 1's world, shader, page loop and page learn to take a flash, and must give the same bits without one.

### 3.2 Seen before this was written

A throwaway probe multiplied stage 1's cell values by a flash, the same over the whole eye (no channel, no glow, no cloud), seeds 1 to 3. **Dry: silent at every strength up to 8 times the daylight.** One frame of light alone: silent even in heavy
rain. At 50 mm/h a flash as in 3.1 set off the Giant Fiber in 0 of 3 seeds at 0.1 and 0.4 times the daylight, and at 4 times in 3 of 3 with the current that goes on and 2 of 3 without; at 10 mm/h with it, 2 of 2. So T2, T3, T4 and T7 are partly
known. That the channel, the glow and the unlit lower half of the eye change nothing is not.

### 3.3 The runs

Fresh rain seeds 201 to 210; the flash has the same seed. Stage 1's eye (64 rays), map, cells and Giant Fiber. The predatorless flights last 130 frames with the first stroke at frame 60. The strike stands 20 to 100 degrees to the fly's right (drawn).

| set | rain | flash |
|---|---|---|
| CALM | 50 mm/h | none |
| DRY | none | dusk, 100 m, current goes on |
| AFTERNOON | 50 mm/h | afternoon, 100 m, current goes on |
| DUSK | 50 mm/h | dusk, 100 m, current goes on |
| BRIEF | 50 mm/h | the same without the current that goes on |
| FAR | 50 mm/h | dusk, 1 km, current goes on |
| LIGHT RAIN | 10 mm/h | dusk, 100 m, current goes on |
| OFF | 50 mm/h | as DUSK, the model's brightening path switched off |
| LOOM | 50 mm/h | as DUSK, a predator coming, the first stroke 30 frames before the dry flight's first spike |

### 3.4 The forecasts

| id | forecast | odds |
|---|---|---|
| T1 | CALM: no false alarm in 10 | 95 % |
| T2 | DRY: none in 10 | 75 % |
| T3 | AFTERNOON: at most 1 of 10 | 75 % |
| T4 | DUSK: at least 7 of 10 | 65 % |
| T5 | BRIEF: fewer flights than DUSK | 70 % |
| T6 | FAR: at most 1 of 10 | 75 % |
| T7 | LIGHT RAIN: no more flights than DUSK | 85 % |
| T8 | OFF: at most 1 of 10 | 85 % |
| T9 | LOOM: the escape still comes, a spike within 5 frames of the dry flight's first, in 10 of 10 | 85 % |
| C1 | what the first stroke's frame adds to the picture, cell by cell, dusk at 100 m: the card against the key at 256 rays correlates at 0.95 or better, slope 0.9 to 1.1 | 65 % |
| C2 | seed 201's DUSK flight drawn by the card fires if the key's does, and not if not | 65 % |

Run once by `tools/ship/flyStormRun.mjs`; the record is committed unread and read once; no bound moves after that. **What it will not say:** that lightning scares flies. The model has one looming pathway and no adaptation, and 3.1's light is an estimate.

### 3.5 Seen and settled between the registration and the run

No forecast, bound or set of 3.3 and 3.4 has moved. Written before the run:

* **Practice flights, seeds 1 to 4 (not registered).** They showed that the dry flight can fire: seed 1 did (65 spikes), three others did not. Taken apart, none of the ground's light, the cloud, the glow or the channel set it off alone; only together. So T2,
  written after a probe that was silent in the dry at every strength, is more doubtful than its 75 %. DUSK fired on both practice seeds flown, BRIEF on the one, and the LOOM flight still escaped. These were flown before the two faults below were mended.
* **Two faults the gates found, mended before the run.** The channel wanders on its way down, and it was the cloud end that stood at the drawn direction and distance, so a strike "at 100 m" could land 150 m off to the side; now the foot stands there. And
  the points that spread a piece of channel over the lenses were even in metres, not in angle, which gave a tall piece too much light near its top.
* **3.1 did not say how light falls on the ground.** The 0.44 and 4.4 are the straight light itself. On level ground it arrives at a slant, so the ground, the predator and the drops get 0.30 of an afternoon's light (3.0 of a dusk's) at 100 m, the cloud's part included.
  The glow and the channel are made from the full 0.44 and 4.4. The predator gets the level ground's light on every side, like stage 1's daylight; a real one would be lit on the side facing the strike.
* **The field's power eta is 2.** The first drawings used 3 and had few branches; 2 was taken by looking at the drawings, before any flight.

### 3.6 RESULT (one run, 2026-12-22, `brain/fly_storm.json`, committed unread at 11c9ec259)

Lightning close by at dusk fools the model: it fired in 10 of 10 flights in heavy rain and 8 of 10 in light rain with nothing coming. In a darker-than-usual afternoon it fired once in 10, from 1 km never. A coming predator was still escaped from in 10 of 10. Nine of eleven forecasts held.

| id | | flights that fired, or what was measured |
|---|---|---|
| T1 | **HELD** | no flash: 0 of 10 |
| T2 | **MISSED** | dry: 3 of 10 |
| T3 | **HELD** | afternoon: 1 of 10 |
| T4 | **HELD** | dusk: 10 of 10 |
| T5 | **HELD** | without the current that goes on 9, with it 10 |
| T6 | **HELD** | 1 km: 0 of 10 |
| T7 | **HELD** | 10 mm/h 8, 50 mm/h 10 |
| T8 | **MISSED** | brightening path off: 5 of 10 |
| T9 | **HELD** | the escape came in 10 of 10; 9 also fired early |
| C1 | **HELD** | r 1, slope 0.999 (software renderer) |
| C2 | **HELD** | key 5 spikes, card 10: both fire |

**The two misses.** *T2:* rain is not needed. The probe behind T2 flashed the whole eye evenly and was silent; a flash that is brighter on one side is not. *T8:* stage 1's false alarms all went when the brightening path was switched off (F6), and I carried that over.
Here half stay. A flash is a brightening and, one frame later, a darkening, and the darkening path was left on; that is my explanation, not something the run tested.

**T5 held by one flight,** so the reason I gave for it is not supported: it is the strokes, not the current that goes on after them, that set the model off. (With the current there are more spikes: 175 against 65 over the ten flights.)

**T9 says less than it sounds.** The escape was in time in all ten, but in nine the fiber had fired before it was due, in seven of them in the frame of the first stroke. A fly that acts on the first spike would have jumped at the lightning, 0.3 s early.

**After the fact, on the record's peaks (not registered).** Stage 1 ended with an idea: ask for six looming cells at once instead of one, which removed every false alarm there and kept every escape. In this storm no false alarm reached more than three cells, so four would remove
them all; but five of the ten coming predators never reached six, so asking for six would lose those escapes. The number that suits one does not suit the other. `rain-garden-more-than-one-cell` in the backlog carries this.

**What this does not say.** Not that lightning scares flies: 3.1's light is an estimate from memory, this eye has no adaptation and cannot be dazzled, there is one looming pathway, and a strike 100 m away is rare. The card's rows were run on a software renderer, not a real graphics card.

### 3.7 On the page

`rain-garden.html` has a Strike button with three of the registered storms. The fly gets the real strokes, 10 ms each. A person's picture and the picture of the eye do not: a screen cannot show 10 ms, and strokes 60 ms apart are a strobe. There the flash is held at its brightest and
fades (1/e in 0.18 s), one flash a strike, at most one every 1.2 s of garden time, and a third as bright for someone whose system asks for less motion. The channel in a person's picture also has finer kinks than the fly's; both hang from the same points.

## 4. The swaying tree (registered before its code)

Keith, 2026-12-23: "Build the swaying tree". It is the first big thing in the garden that moves and is not a predator, and the first place a roaming fly could sit. The question the backlog left with it: does a swaying branch set off the escape, dry and
in rain?

### 4.1 What the tree and the wind are here

From memory, not looked up; parameters, not findings:

* **A young birch, 2 m tall**, grown from a seed: one trunk (1.4 cm thick at the foot in radius), 24 limbs a golden angle apart, 6 twigs a limb, 8 leaves a twig: 394 tapered pieces of wood and 1,152 leaves of about 5 cm, 0.7 square metres of them. Two seeds, two trees.
* **It bends as beams do.** Each piece turns by the moment of the wind's drag on everything beyond it, over E I (green wood: 6 GPa, 900 kg/m3). Drag goes with the wind squared, less what the leaves save by folding (Vogel's exponent -0.7 above 3 m/s).
  The wind is weaker near the ground (a log profile over bare soil); "5 m/s" means at 2 m.
* **It rocks.** Each branch has one natural frequency, from Rayleigh's method on its own weight and stiffness (2.2 Hz for the trunk, about 6 for a limb, 7 to 50 for a twig), damped at 0.12 of critical. The gusts have Kaimal's spectrum, 30 % of the mean
  wind, 24 waves from 0.1 to 10 Hz, and pass over the tree at the wind's own speed. Each branch answers each wave as a damped oscillator does, so the pose at any moment is a closed formula: no simulation to keep in step, and the fly's key and the card can ask for the same instant.
* **Leaves flutter** about their own stalks at 2.5 to 7 Hz, up to 50 degrees in a strong wind. Chosen, not derived.
* **The rain slants.** Drops drift with the wind all the way down (they need about half a second to notice a change, and cross the box in less). Each drop still lands where stage 1 put it, so puddles and rings do not change.
* **Not drawn:** the tree's shade on the ground, its reflection in puddles, wet or dripping leaves, a leaf knocked by a drop, sound. The rain falls through the crown as though it were not there, but a leaf hides the drops behind it.
* **The perch:** 60 % of the way out along the limb nearest 90 cm up, the eye 0.5 cm above the bark, facing out along the limb. The eye is carried and turned with the wood.

TreeGen Studio (samg-coder/procthreetree, MIT) was cloned and read. It makes far handsomer trees, but as three.js meshes of many thousands of triangles with the wind in a vertex shader; the fly's answer key has to compute the same moving tree with no renderer. None of its code is used.

Files: `world/swayTree.mjs` (tree, wind, perch, how one look is covered), `brain/flySway.mjs` (flights and scoring), `tools/ship/flySwayRun.mjs` (the command), two gates; stage 1's world, shader, page loop and page learn to take a tree and a wind, and must give the same bits without them.

### 4.2 Seen before this was written

Throwaway probes, trees 1 to 6, not the ones registered below.

* **A sampling fault that looked like a finding.** With stage 1's 64 looks a cell, each hitting a leaf or not, a tree in a 10 m/s wind set off the escape in 4 of 4 flights. With 256 or 1,024 looks it did not. Thin leaves were slipping between the looks. So every part of the tree now counts by the
  share of a look it covers, drawn from far to near, with 128 looks a cell; the frame-to-frame error is then under half of the true change, where hard looks at 64 made it 3.9 times that change. The card draws it the same way.
* **From the ground, silence:** 0 of 6 at 10 m/s and 70 cm, 0 of 6 at 40 cm, 0 of 4 at 20 cm, 0 of 4 at 20 m/s. A predator coming out of the tree was escaped in time in 9 of 9 (0, 5 and 10 m/s).
* **From the branch, false alarms:** 0 of 4 at 1 m/s, 2 of 4 at 2, 4 of 4 at 3, 5 of 5 at 5 and at 10, often dozens of frames in a second. They stand at 256 looks, and with a second drawing method (true nearest hit, 1,024 hard looks, no drawing order): 109 and 133 spikes in 60 frames against 156 and 153.
  Keeping the head level (the eye carried, not turned) left 4 of 4 at 5 m/s. No flutter left 4 of 4. The same ride with no tree drawn gave 2 of 4, with 1 and 2 frames.

So S1, S2, S5, S7, S9, S10 and S11 are partly known. Nothing has been seen of rain with a tree or of slanting rain, of OFF, of a predator coming to the perch, or of the card.

### 4.3 The runs

Trees 301 to 310; the wind, its direction (any) and the rain take the same seed. The tree stands to the fly's right (azimuth 60), stage 1's fly on the ground at 1.2 cm. "Fires" is at least one spike. Clouds still, as in stage 1.

| set | what | flights |
|---|---|---|
| SWAY | tree at 70 cm, dry, 2, 5 and 10 m/s, 200 frames | 30 |
| CLOSE | tree at 20 cm, 10 m/s | 10 |
| GALE | tree at 70 cm, 20 m/s | 10 |
| RAIN | tree at 70 cm, 10 mm/h, 5 and 10 m/s | 20 |
| SLANT | no tree, rain blown at 10 m/s, 10 and 50 mm/h | 20 |
| LOOM | tree at 110 cm, a predator coming from azimuth 60, 25 degrees up, out of the crown's edge; 0, 5 and 10 m/s | 30 |
| LOOM RAIN | the same at 5 m/s, 10 mm/h | 10 |
| PERCH | the eye on the perch, 1, 2, 5 and 10 m/s, 100 frames | 40 |
| HELD | PERCH at 5 m/s, the eye carried but not turned | 10 |
| STIFF LEAVES | PERCH at 5 m/s, no flutter | 10 |
| BARE | PERCH at 5 m/s, the tree not drawn: only sky and ground | 10 |
| OFF | PERCH at 5 m/s, the model's brightening path switched off | 10 |
| PERCH LOOM | the eye on the perch in still air, stage 1's predator coming from its right | 10 |

For LOOM, the same tree's flight in still air says when: **kept** is a spike within 5 frames of that flight's first; **early** is one more than 20 frames before it.

### 4.4 The forecasts

| id | forecast | odds |
|---|---|---|
| S1 | SWAY: none of 30 fires | 92 % |
| S2 | CLOSE and GALE: none of 20 | 85 % |
| S3 | RAIN: none of 20 | 75 % |
| S4 | SLANT: none of 20 | 75 % |
| S5 | LOOM and LOOM RAIN: kept in 40 of 40 | 80 % |
| S6 | LOOM: early in at most 3 of 30 | 75 % |
| S7 | PERCH: at most 1 of 10 at 1 m/s, at least 9 at 5, 10 of 10 at 10 | 80 % |
| S8 | PERCH at 2 m/s: 3 to 8 of 10 | 55 % |
| S9 | HELD: at least 8 of 10, so a level head is no cure | 80 % |
| S10 | STIFF LEAVES: at least 8 of 10, so it is not the flutter | 75 % |
| S11 | BARE: under a tenth of PERCH's spike frames at 5 m/s | 80 % |
| S12 | OFF: at least 5 of 10 still fire | 50 % |
| S13 | PERCH LOOM: a spike while the predator is 10 to 80 degrees wide, 10 of 10 | 65 % |
| C1 | what the tree adds to a frame, cell by cell (SWAY at 10 m/s and PERCH at 5 m/s, tree 301, five frames each): the card against the key at 256 looks correlates at 0.98 or better, slope 0.95 to 1.05 | 65 % |
| C2 | the card flies tree 301's SWAY at 10 m/s, LOOM at 5 m/s and PERCH at 5 m/s: each fires if the key's does, and not if not | 75 % |

Run once by `tools/ship/flySwayRun.mjs`; the record is committed unread and read once; no bound moves after that. **What it will not say:** that a real fly on a twig panics in a breeze. Flies sit in the wind all day. If the model does fire there, it is the model that lacks something a fly has.

### 4.5 Seen and settled between the registration and the run

No forecast, bound or set of 4.3 and 4.4 has moved. Written before the run:

* **Practice flights with the real code, tree 1 and 4 (not registered).** From the ground at 10 m/s, and at 5 m/s in 10 mm/h: silent. From the perch at 5 m/s: 14 and 18 of 60 frames with a spike. A predator from the crown's edge at 5 m/s: escaped. **A predator coming to the perch in still air: escaped, at 50 degrees**, so S13 is no longer blind.
* **Mended before the run, all in how the tree is drawn or grown:** pieces of the trunk now reach a little into the next one (a bright seam showed between them); a twig is no thicker than the limb it leaves; a leaf seen nearly edge-on spread its share too wide (the look's spot on it is a slanted ellipse, not a box);
  and the card works out each pixel's direction from the pixel, not from corners that a card snaps to a fraction of one.
* **The physics holds against the textbook** (gate `swayTree-selfcheck`): a rod made by hand rocks at a cantilever's 3.516 / 2 pi sqrt(E I / m L^4) within 1.5 % and bends by w L^4 / 8 E I within 3 %.

### 4.6 RESULT (one run, 2026-12-23, `brain/fly_sway.json`, committed unread at 5863c060d)

A fly on the ground beside a swaying tree is hardly ever fooled: none of 30 flights up to 5 m/s, 4 of 40 at 10 and 20 m/s. A predator coming past the tree was escaped from in 40 of 40. **On the tree's own branch the model cannot rest:** silent at 1 m/s, but 9 of 10 fired at 2 m/s and every one at 5 and at 10.
Eleven forecasts of fifteen held.

| id | | flights that fired, or what was measured |
|---|---|---|
| S1 | **MISSED** | SWAY: 0 of 10 at 2 m/s, 0 at 5, 1 at 10 (tree 305) |
| S2 | **MISSED** | 20 cm off 0 of 10; at 20 m/s 2 of 10 (trees 301 and 305) |
| S3 | **MISSED** | tree and rain: 1 of 20 (tree 305 at 10 m/s, in the same three frames as without rain) |
| S4 | **HELD** | blown rain and no tree: 0 of 20 |
| S5 | **HELD** | kept in 30 of 30 dry and 10 of 10 in rain |
| S6 | **HELD** | early in 1 of 30 |
| S7 | **HELD** | from the perch: 0 of 10 at 1 m/s, 10 at 5, 10 at 10 |
| S8 | **MISSED** | from the perch at 2 m/s: 9 of 10, where I said 3 to 8 |
| S9 | **HELD** | head held level: 10 of 10 |
| S10 | **HELD** | leaves not fluttering: 10 of 10 |
| S11 | **HELD** | tree not drawn: 7 frames with a spike, against 288 with it |
| S12 | **HELD** | brightening path off: 10 of 10 |
| S13 | **HELD** | a predator seen from the perch in still air: 10 of 10, first at 50.5 degrees wide |
| C1 | **HELD** | r 0.9997, slope 1.004 (software renderer) |
| C2 | **HELD** | SWAY 0 spikes and 0; LOOM 65 and 65; PERCH 85 (key), 53 (card): each fires or not alike |

**S1, S2 and S3 are not three misses but one or two trees.** The rain in S3 did nothing: tree 305 at 10 m/s fires in the same frames dry and wet. S1 and S2 rested on six practice trees that never fired at any wind; with ten more, two of them do. The practice was too few to say "none".

**S8:** the step from quiet to never quiet lies between 1 and 2 m/s, lower than the practice (2 of 4 at 2 m/s) had it.

**What sets it off on the perch.** Not the turning head, not the flutter, not the brightening path: each was taken away and all ten still fired. Take the tree away and leave the ride, and almost nothing is left. So it is the tree's own leaves and twigs, near the eye and moving against it. S11's "7" are four flights that fired
with only ground and sky to see, so the ride alone is not quite harmless.

**Looked at after the run (not registered).**

* *Are the false alarms from the ground a sampling fault, like the one in 4.2?* No. Flown again with 512 looks a cell instead of 128, tree 305 still fires at 10 m/s (10 spikes) and 301 and 305 at 20 m/s (20 and 25), at nearly the same frames, and a silent flight (304) stays silent. **The one early alarm of S6 (tree 309, 0.6 s early) does not survive:**
  at 512 looks it is gone. The perch (tree 301 at 5 m/s) fires as before.
* *Would asking for more than one looming cell help?* From the ground, yes: every false alarm was a single cell, and every coming predator reached six. On the perch, no: at 10 m/s nine of ten flights reach six cells by themselves (three of ten at 5 m/s). The rule that would have fixed stage 1 does not fix a branch.
* *S5 and PERCH LOOM are nearly one flight each.* In still air a tree 110 cm off that never moves, or a level view past a still branch, hardly depends on the seed: ten trees gave the same frames. The ten of ten counts there say little more than one would.

**What this does not say.** Flies do sit on moving branches. A real fly has things this model lacks: it feels its own motion, it steadies its gaze, and its escape is held down while it sits or walks. This says that the 57 looming cells and the Giant Fiber alone, with nothing to tell them the eye is moving, are not enough there. It is one
kind of tree, made here and not measured; one place in the crown; and gusts that are the same for the whole crown apart from a delay.

### 4.7 On the page

`rain-garden.html` has the tree, a wind from still to 15 m/s that bends it and blows the rain, a switch that seats the fly on the branch, and a view of the whole tree. The tree is the registered kind, 70 cm off. When the wind, the tree or the seat changes, the looming cells start afresh: without that, climbing down or losing the tree set off a false alarm in 17 of 20 trees, from the jump in the picture alone.
How fast it runs on a real graphics card has not been measured; the sandbox draws in software, at about one percent of real speed.

## 5. A perched fly that stays calm (registered before its code)

Section 4 left a fly that cannot rest on a branch in a breeze. Asked for: let it be calm there, and still flee a predator.

### 5.1 What is tried

A looming cell here multiplies four arms, and is on when the weakest of them passes a level. The level is 2, the paper's number, but the paper gives no unit for it and this repo's scale (grey levels 0 to 255) was a guess (`brain/flyEmdLplc2Gf.mjs` says so). So the level was never pinned. Four rules, all reading the SAME drawn flights:

| rule | the level the weakest arm must pass |
|---|---|
| AS IT IS | 2 |
| FLOOR | 20 |
| FIRM | 1,000 |
| CALM | 20 + 20 e, where e follows the strongest weakest-arm of all 57 cells: up with a time constant of 0.2 s, down with 2 s, as it stood one frame before |

CALM is a cell population that gets used to motion that goes on. Fly motion cells do turn their sensitivity down when what surrounds them is busy (Drews et al. 2020, Current Biology 30:209-221; known to me from its abstract and highlights, not read in full). That paper places it before the motion detectors and in space; here it is after them and in time, one level for the whole eye.
**That is my simplification, and 20, 20, 0.2 and 2 were picked by looking at the practice below.** Nothing here is a claim about where a fly does it. The Giant Fiber itself is unchanged.

### 5.2 Seen before this was written

Practice, trees 1 to 6 (not registered), 207 frames a flight, the predator flying at the moving fly:

* The weakest arm of the best cell on a swaying branch reaches 2 to 11 at 2 m/s, 39 to 220 at 5, 330 to 970 at 10. A predator at 30 cm/s takes it to 15,000 and more. The two hardly overlap.
* FIRM: silent on every branch, 0 of 18; every predator at 30 cm/s escaped from, 18 of 18. CALM: the same. FLOOR: 12 of 18 still false.
* The cost of FIRM: on quiet ground the escape comes at 62 degrees wide, not 50. A pale predator, 5 or 10 percent of the usual contrast, is never escaped from; at 20 percent it is, at 70 degrees. CALM keeps 50 degrees on quiet ground and escapes from the palest.
* Dividing the detectors' input by the picture's activity (nearer to the published way) also worked with a raised level, no better than FIRM and with FIRM's cost.
* On the ground's old false alarms (a predator leaving in heavy rain, one vanishing, rings, lightning at dusk) CALM left 1 of 12, FIRM none.
* At 90 cm/s FIRM and CALM fired only in the last frame or near it.

### 5.3 The runs

Trees and seeds 401 to 410, new. 128 looks a cell. On a branch: seat 70 cm off as in section 4, 207 frames; the first 50 frames let the rule settle and are not scored (their spikes are kept in the record). The predator (radius 1.5 cm) comes from 60 degrees to the right, level, straight at the fly's eye where the eye is at each moment.

| set | flights | what |
|---|---|---|
| PERCH | 40 | on the branch, no predator, 2, 5, 10 and 15 m/s |
| PERCH RAIN | 10 | 5 m/s and 25 mm/h |
| PERCH LOOM | 30 | predator at 30 cm/s, wind 2, 5 and 10 m/s |
| PERCH SPEED | 20 | predator at 15 and at 60 cm/s, wind 5 m/s |
| PALE PERCH | 10 | PERCH LOOM at 5 m/s with a fifth of the predator's contrast |
| RECEDE, VANISH, RINGS, DUSK | 40 | the ground's false alarms of sections 1 and 3, 50 mm/h, ten each |
| LOOM | 10 | on the ground, 25 mm/h |
| PALE | 10 | on the ground, 10 mm/h, a tenth of the contrast |

170 flights, each read by all four rules. **False:** any spike in a flight with no coming predator (from frame 50 on a branch). **A clean escape:** from frame 50 on, the first spike comes when the predator is at least 30 degrees wide and before the last frame. Pale: the cells' change due to the predator, times the contrast.

On the card: tree 401's PERCH and PERCH LOOM at 5 m/s drawn by the renderer and read by CALM.

### 5.4 The forecasts

| id | forecast | odds |
|---|---|---|
| K1 | AS IT IS: PERCH false in at least 9 of 10 at 5 and at 10 m/s | 95 % |
| K2 | CALM: PERCH false in at most 2 of 40 | 75 % |
| K3 | FIRM: PERCH false in at most 2 of 40 | 75 % |
| K4 | FLOOR: PERCH false in at least 8 of 10 at 10 m/s, so the small raise alone is no cure | 90 % |
| K5 | CALM: PERCH LOOM a clean escape in at least 28 of 30 | 75 % |
| K6 | FIRM: the same | 75 % |
| K7 | CALM: PERCH SPEED a clean escape in at least 18 of 20 | 60 % |
| K8 | CALM: PERCH RAIN false in at most 1 of 10 | 75 % |
| K9 | CALM: RECEDE, VANISH, RINGS and DUSK together false in at most 5 of 40 | 75 % |
| K10 | LOOM: CALM's first spike comes at most 1 frame after AS IT IS's first at 30 degrees or more, 10 of 10 | 75 % |
| K11 | LOOM: FIRM's first spike comes at least 2 frames after AS IT IS's first at 30 degrees or more, 10 of 10 | 75 % |
| K12 | PALE: CALM escapes (a spike at 30 degrees or more, before or in the last frame) in at least 9 of 10, FIRM in at most 1 | 80 % |
| K13 | PALE PERCH: CALM makes a clean escape in at most 5 of 10: getting used to the wind costs it the pale predator | 55 % |
| C1 | the card and the key agree on both flights: CALM silent (from frame 50) in PERCH, a clean escape in PERCH LOOM | 75 % |

Run once; the record committed unread and read once; no bound moves after that. **What it will not say:** that flies do it this way. It will say whether one simple habit is enough for this model, and what it costs.

### 5.5 Seen and settled between the registration and the run

No forecast, bound, set or rule of 5.1 to 5.4 has moved. Written before the run:

* **Practice with the real code, seed 7 (not registered), one flight of every set.** CALM fired once or twice in the first 16 frames on a branch in wind of 5 m/s or more, while it settled, and then not again until the predator was 55 to 70 degrees wide. FIRM fired once too early, 27 frames before the end, in one flight at 10 m/s. The pale predator seen from the branch was escaped from at 70 degrees, so K13 looks doubtful now.
* **Not said in 5.3:** on the branch nothing is in sight for the first 50 frames, then the predator is there at 3.5 degrees wide. On the ground it comes from further off for 50 frames, as in section 1.

### 5.6 RESULT (one run, 2026-12-23, `brain/fly_calm.json`, committed unread at a1f125887)

**The fly can sit in the wind, and still flees.** With looming cells that get used to motion (CALM), 50 flights on a swaying branch, up to 15 m/s and in rain, gave no false alarm once settled; as the model stood, all 40 dry ones did. A coming predator was escaped from cleanly in 50 of 50, at three speeds and three winds. On quiet ground it reacts in the same frame as before. The price is a pale predator seen from a swaying branch: 6 of 10.
Eleven forecasts of fourteen held.

| id | | what was measured |
|---|---|---|
| K1 | **HELD** | AS IT IS: false in 10 of 10 at every wind |
| K2 | **HELD** | CALM: 0 of 40 |
| K3 | **MISSED** | FIRM: 0 of 10 at 2 and at 5 m/s, 2 at 10, 7 at 15 |
| K4 | **HELD** | FLOOR: 0 at 2 m/s, 10 of 10 at 5, 10 and 15 |
| K5 | **HELD** | CALM: clean escapes 30 of 30 |
| K6 | **MISSED** | FIRM: 10, 10 and 7 of 10 at 2, 5 and 10 m/s |
| K7 | **HELD** | CALM: 10 of 10 at 15 cm/s and 10 of 10 at 60 |
| K8 | **HELD** | CALM in rain: 0 of 10 |
| K9 | **HELD** | CALM: leaving 0, vanishing 1, rings 0, lightning 0 |
| K10 | **HELD** | CALM later by 0 frames, 10 of 10 |
| K11 | **HELD** | FIRM later by 2 frames, 10 of 10 |
| K12 | **HELD** | pale, on the ground: CALM 10, FIRM 0 |
| K13 | **MISSED** | pale, from the branch: CALM 6 clean of 10, where I said 5 at most |
| C1 | **HELD** | card and key: silent with no predator, a clean escape with one |

**K3 and K6 are one miss:** no fixed level is right. Practice had seen the branch reach 970, and 1,000 was set just above it; new trees at 10 m/s reached 2,060, and 15 m/s, not practised, 3,450. A level that follows the wind needed no such guess.

**K13** was missed the good way, and only just. In the other four, the escape came in the last frame (once) or never (three times).

**It startles when the wind first reaches it.** In the first half second, not scored, CALM fired in 2 of 10 flights at 5 m/s, 7 of 10 at 10 and 9 of 10 at 15. Then it was used to it.

**FLOOR did more on the ground than expected (not forecast).** Raising the level from 2 to 20 alone left 2 false alarms in the 40 flights with a leaving or vanishing predator, rings or lightning, where there were 38, and cost no frame in LOOM. CALM's habit leaves 1. So on the ground the trouble was the level, and only on the branch is the habit needed.
Ten LOOMs in rain are nearly one flight; the ten zeros of K10 and ten twos of K11 count for little more than one.

**Looked at after the run (not registered).** Two seconds cannot show a lull and then a gust. So eight sits of ten seconds, trees of the run, 2 to 15 m/s: after the first 0.3 s CALM did not fire once. AS IT IS fired in 99 frames of 1,000 at 2 m/s and in 405 to 518 at the others.

**What this does not say.** That a fly does it so. The paper it leans on puts the turning-down before the motion detectors and across space; this is after them, in time, one level for the whole eye, with four numbers chosen by hand on six trees. Every predator was the same dark ball, coming level from the right; one that hides behind a leaf, or comes from in front, was not flown.
A predator that comes just as a fly lands on a moving branch, inside that first half second, was not flown either.

### 5.7 On the page

"It gets used to motion" is on when `rain-garden.html` opens; off, the cells are as the paper has them. What the eye has got used to outlasts a change of wind or seat. A predator sent at a fly on the branch now aims at the fly, not at where the branch hangs in still air.

## 6. Clouds with shape (registered before their code)

Asked for: clouds in the garden. Until now the sky was one drifting grey. Now it gets broken cloud, blue between, a sun that comes and goes, and the light on the ground that goes with it.

### 6.1 What the clouds are here

`world/cloudSky.mjs` (new), in plain arithmetic, so the answer key and the shader both have it. The layout is that of the ocean page's sky (vendor/web-ocean, MIT): a low layer and a high veil, each a flat sheet of noise seen from below, shaded by looking a little way toward the sun. The noise, the light and the numbers are this garden's.

* **Low cloud** at 1.2 km, noise cells of 1.3 km, six octaves. `cover` (0 to 1) is the share of the sheet that is cloud. **Veil** at 5 km, thin, half the sky.
* **They drift with the wind:** the low cloud at 5 m/s plus 2.5 times the wind at 2 m, the veil at 5 plus 3.5 times. The shapes do not change as they go.
* **The sun** stands 35 degrees up. The light on the ground is the open sky's plus the sun's, times the share of the sun's disc seen through the clouds. In sun it is about 3.5 times what it is in shade. At full cover there is no sun and the light is the old overcast's.
* **Measured shadows it can be held against** (Lappalainen 2017, thesis, Tampere, 43,456 transitions of 40 percent or more): shadow speed 13.1 m/s on average; shadow length 315 m median, 759 mean; the edge 98 to 106 m median; a fall takes 16.5 s on average, 1.0 at the fastest.

**Only chosen, or left out:** every brightness; how the picture's exposure goes with cover; that the light is even over the garden (an edge is a hundred metres, the garden one); that nothing but the clouds casts a shadow, not the tree, not the predator; that the fly's eye does not adapt.

### 6.2 Seen before this was written

A prototype in a scratch folder, seeds 1 to 4, 64 looks a cell:

* Along a line, cells of 1.3 km give shadows of 276 m median, 686 mean, and edges of 100 m median. The size and softness were picked for that.
* Drifting cloud changes a cell by 0.1 to 0.3 grey levels a frame. No false alarm in 8 flights. Nor in 8 with the fastest shadow edge of 25 minutes going over.
* A predator under cloud is escaped from at 50 to 56 degrees wide, also as the shade falls.
* The whole sky hurried 10 times: 2 false of 4. A hundred times: 8 of 8. With CALM none.
* One predator leaving and one vanishing in front of cloud, dry, gave a false alarm (seed 3, in shade); the other three seeds did not.

Published, for the real cells: LPLC2 does not answer darkening without motion (its abstract, Ache et al. and Klapoetke et al. as told in later papers; not read in full).

### 6.3 The runs

Seeds 501 to 510, new. On the ground, dry, 64 looks a cell, wind 4 m/s, unless said. Every flight read by AS IT IS (level 2) and CALM (section 5).

| set | flights | what |
|---|---|---|
| DRIFT | 60 | nothing but the sky, 2 s: cover 0.5 at wind 0, 4, 10, 15; cover 0.3 and 0.85 at wind 10 |
| SHADE, SUN | 20 | 2 s about the fastest fall, or rise, of the light in 25 minutes; cover 0.5, wind 10 |
| LOOM | 20 | the predator comes; cover 0.5 and 0.85 |
| LOOM SHADE | 10 | the same, the fastest fall in the middle of its last second; cover 0.5 |
| RECEDE, VANISH | 20 | cover 0.85 |
| SNAP | 30 | the sky held still, the ground's light alone falls from sun to shade, in 1 s, in 0.1 s, in one frame; it starts at frame 50 of 150 |
| RAIN | 10 | 25 mm/h, wet ground, cover 0.85, 2 s |
| PERCH, PERCH LOOM | 20 | section 5's flights on the branch, wind 5, cover 0.5, 128 looks |

190 flights. **False** and **clean escape** as in section 5.3. On the card: three still skies (cover 0.5, 0.85, 1), and seed 501's SHADE and LOOM (cover 0.5) drawn whole.

### 6.4 The forecasts

| id | forecast | odds |
|---|---|---|
| N1 | AS IT IS: DRIFT false in at most 1 of 60 | 85 % |
| N2 | AS IT IS: SHADE and SUN false in at most 1 of 20 | 80 % |
| N3 | AS IT IS: LOOM's first spike with the predator 43 to 63 degrees wide, 20 of 20 | 80 % |
| N4 | the same for LOOM SHADE, AS IT IS and CALM, 10 of 10 each | 70 % |
| N5 | AS IT IS: RECEDE and VANISH false in at least 5 of 20: cloud alone, with no rain, is enough | 60 % |
| N6 | CALM: RECEDE and VANISH false in at most 1 of 20 | 80 % |
| N7 | AS IT IS: SNAP false in at most 1 of 10 in 1 s and in at least 5 of 10 in one frame | 50 % |
| N8 | CALM: SNAP false in at most 1 of 30 | 75 % |
| N9 | AS IT IS: RAIN false in at most 1 of 10 | 80 % |
| N10 | CALM: PERCH false in at most 1 of 10, PERCH LOOM clean in at least 9 of 10 | 80 % |
| W1 | the low cloud's shadows, cover 0.5, 200 km for each seed: median length 200 to 450 m, median edge (from over 93 percent of the sun to under 9) 65 to 150 m | 85 % |
| C1 | the card's still skies: 757 cells within 1.5 grey levels of the key on average, 8 at most, all three | 75 % |
| C2 | the card and the key agree on both flights: SHADE silent, LOOM's first spike within 3 frames | 80 % |

Run once; the record committed unread and read once; no bound moves after that. **What it will not say:** what a fly feels about a cloud. It will say whether this sky can be put over the garden without frightening this model, and what in it would.

### 6.5 Seen and settled between the registration and the run

No forecast, bound or set of 6.1 to 6.4 has moved. Written before the run:

* **A fault found by the card.** The first code blurred the cloud's noise over a look and then asked "cloud or gap?". Low in the sky, where one look covers kilometres, that turned broken cloud into an even haze: the key at 64 looks was up to 60 grey levels off, and at 1,024 looks still up to 6. The prototype of 6.2 had it too. A look now averages cloud and gap over what it cannot tell apart, in the key and in the shader; the two agree to 0.1 grey levels on average, 2 at most.
* **Practice with the real code, seeds 7 and 8 (not registered), one flight of every set.** No false alarm in any ground flight under either rule, SNAP in one frame included, and none from the predator leaving or vanishing. So N5 and N7 look doubtful now. They stay as they are.
* **Settled:** the predator's lead-in, rain and light are section 1's; LOOM SHADE's edge is at frame 157 of 207; in SNAP the light starts to fall at frame 50 and is down at frame 49 + n. Shadow lengths are along the wind, on the cloud sheet, the veil left out.

### 6.6 RESULT (one run, 2026-12-23, `brain/fly_clouds.json`, committed unread at 495f28c12)

**This sky can go over the garden.** In 120 flights with nothing but clouds, their shadows, rain or a sudden loss of the sun, the fly on the ground never fled, under either rule. A predator under broken cloud was escaped from in 30 of 30, no later when the shade fell in its last second. On the branch the calm fly sat still in 10 of 10 and fled cleanly in 10 of 10. The one false alarm on the ground was a predator leaving.
Eleven forecasts of thirteen held.

| id | | what was measured |
|---|---|---|
| N1 | **HELD** | AS IT IS: 0 of 60 false; a cell changed by at most 0.7 grey levels a frame |
| N2 | **HELD** | AS IT IS: shade 0, sun 0 of 10 |
| N3 | **HELD** | 20 of 20, at 50 to 56 degrees |
| N4 | **HELD** | AS IT IS 10 of 10 at 50 to 56 degrees, CALM 10 of 10 at 56 |
| N5 | **MISSED** | AS IT IS: leaving 1, vanishing 0 of 10, where I said 5 of 20 at least |
| N6 | **HELD** | CALM: leaving 1, vanishing 0 of 10 (the same flight) |
| N7 | **MISSED** | AS IT IS: 0 of 10 in 1 s, and 0 of 10 in one frame, where I said 5 at least |
| N8 | **HELD** | CALM: 0 of 30 |
| N9 | **HELD** | AS IT IS: 0 of 10 in rain |
| N10 | **HELD** | CALM on the branch: 0 of 10 false, 10 of 10 clean |
| W1 | **HELD** | 1,304 shadows, median 256 m (mean 796); 643 edges, median 100 m (mean 134) |
| C1 | **HELD** | card against key: 0.10, 0.07 and 0.04 grey levels on average, 2.0 at most |
| C2 | **HELD** | shade: both silent; predator: both from frame 202 |

**N7 was missed the good way.** The ground lost two thirds of its light in a hundredth of a second, up to 54 grey levels in a cell, and the model did not stir. The real cells are reported not to answer darkening without motion; here that comes out of the wiring and was not put in.

**N5:** cloud behind a leaving predator is not enough by itself. One practice flight in eight of the prototype had given an alarm, and I made too much of it.

**Fewer than they look.** With cover 0.5 the same ten skies serve several sets, four of them in shade from start to end at 4 m/s. The skies of LOOM at 0.85, RECEDE, VANISH and RAIN are the same ten.

**Looked at after the run (not registered).** A cloud that changes shape is another matter. With the cover going from 0 to all, or back, in 20 steps within 0.2 to 1 s, seeds 1 to 24, the model fired in nearly every sky, CALM too. Only the page's slider can do that, so there the looming cells start afresh at each step, and then none fired. Real cloud takes minutes.

**What this does not say.** That a fly ignores clouds: this is one path, the looming cells to the Giant Fiber. The skies are seen from ten places for two seconds each. At a wind of 10 m/s these shadows go at 30 m/s, over twice the measured average of 13; the harder case, but not the usual one. A shadow here falls on the whole garden at once. The shadow of a predator, which a fly may well heed, is not drawn.

### 6.7 On the page

`rain-garden.html` opens with 70 percent cloud. "Clouds" sets the cover; the wind drives them; a line says whether the sun is out. "Look at: the sky" turns the person's view up.

## 7. The pond (registered before its code)

Asked for: a pond with ripples, seen by the fly and by the person. Nothing was flown or drawn before this was written, not even in a scratch folder. So the forecasts are guesses from sections 1 to 6.

### 7.1 What the pond is here

`world/pondWater.mjs` (new), in plain arithmetic, for the key and the shader.

* **The place:** to the fly's right, where its right eye looks, about 68 by 44 cm, with a wavy shore that starts some 5 cm off. The birch stands behind it. The bed falls to 4 cm; the soil at the shore is wet. The water lies level with the ground.
* **The ripples:** a sum of 16 straight waves, as the submarine pages' sea is a sum (`physics/ocean/oceanSurface.mjs`), 1.4 to 7 cm long, within 50 degrees of the wind. Two things are not the sea's: the speed of a wave has surface tension and depth in it, w^2 = (g k + (sigma / rho) k^3) tanh(k h), and the slopes are small. Published: the slowest wave is 1.7 cm long and goes 23 cm/s; wind raises the first ones from a friction speed of about 2 cm/s (Kahma and Donelan 1988), here half a metre a second at 2 m.
* **What it shows:** the sky and its clouds mirrored by Fresnel's law, the predator mirrored too, and under that dark water with the bed showing at the shore. Rain's rings run over it. Where one look covers many ripples it averages the sky over their slopes, seen and unseen ones weighted by how far they face the eye; section 6.5's lesson.

**Only chosen, or left out:** the steepness, half of what Cox and Munk measured at sea for the same wind (no figure for a pond this small was found); the same ripples from shore to shore but for the last 4 cm; the water's colour. A ripple has slope but no height, so it hides nothing behind it. The tree is not mirrored, nor is the fly. A drop's ring does not bounce off the shore.

### 7.2 The runs

Seeds 601 to 610, cloud cover 0.5, 64 looks a cell on the ground and 128 on the branch, both rules of section 5, as in section 6.

| set | flights | what |
|---|---|---|
| POND | 40 | no predator, 200 frames, wind 0, 4, 10 and 15 m/s |
| LOOM | 20 | a predator comes, wind 4 and 10 |
| RECEDE, VANISH | 20 | wind 10 |
| RAIN | 10 | no predator, 25 mm/h, wind 4, with rings on the pond and on the wet ground |
| PERCH, PERCH LOOM | 20 | from the branch, looking down at the pond, wind 5 |

On the card: the first seed's pond in still air, at 10 and at 15 m/s against a key of 1,024 looks, and its POND and LOOM flights at 10 m/s whole.

### 7.3 The forecasts

| id | forecast | odds |
|---|---|---|
| Q1 | AS IT IS: POND in still air false in 0 of 10 | 85 % |
| Q2 | AS IT IS: POND in wind false in at least 10 of 30 | 60 % |
| Q3 | AS IT IS: no fewer false at 10 m/s than at 4, and no fewer at 15 than at 10 | 65 % |
| Q4 | CALM: POND false in at most 1 of 40 | 65 % |
| Q5 | CALM: LOOM a clean escape in at least 18 of 20 | 70 % |
| Q6 | CALM: RECEDE and VANISH false in at most 2 of 20 | 60 % |
| Q7 | RAIN: AS IT IS false in at least 5 of 10, CALM in at most 1 | 50 % |
| Q8 | CALM: PERCH false in at most 1 of 10, PERCH LOOM clean in at least 9 of 10 | 75 % |
| C1 | the card's still ponds: 757 cells within 1.5 grey levels of the key on average, 8 at most, all three | 65 % |
| C2 | the card and the key agree under CALM: POND both silent or both not, LOOM's first spike within 3 frames | 65 % |

"Clean" is section 5's word. Run once; the record committed unread and read once; no bound moves after that. **What it will not say:** what a fly makes of water. Real flies see its polarised light, and this eye does not.

### 7.4 Seen and settled between the registration and the run

No forecast, bound or set has moved. Written before the run:

* **Practice with the real code, seeds 7 and 8 (not registered), one flight of every set.** The ripples alone set nothing off at any wind, under either rule. So Q2 looks doubtful, and Q3 may hold for no reason but zeros. A predator leaving or vanishing over the ripples did set off the model as it is, 4 of 4; CALM none. Rain with rings: as it is 2 of 2, CALM none. Every coming predator was escaped from cleanly under CALM.
* **Settled:** a look's patch is taken as long along its way and narrow across, so ripples running at the eye blur first. The slopes it cannot tell are taken at five points. The ripples on the page keep their places when the wind changes, and only grow or flatten. The predator's image is drawn in the pond alone, not in puddles.
* Card against key in practice: 0.14 grey levels on average, 1.9 at most.

### 7.5 RESULT (one run, 2026-12-23, `brain/fly_pond.json`, committed unread at c82cd9134)

**The pond does not frighten the fly; it makes it easier to frighten.** Ripples alone set the model off once in 40 flights as it is, and never under CALM. But a predator leaving or vanishing beside rippling water set it off in 18 of 20 as it is, and in 4 of 20 under CALM. A coming predator was escaped from cleanly in 20 of 20 on the ground and 9 of 10 from the branch.
Seven forecasts of ten held.

| id | | what was measured |
|---|---|---|
| Q1 | **HELD** | AS IT IS: 0 of 10 in still air |
| Q2 | **MISSED** | AS IT IS in wind: 0 at 4, 1 at 10, 0 at 15 m/s, where I said 10 of 30 at least |
| Q3 | **MISSED** | 0, 1, 0: one false alarm, and not at the strongest wind |
| Q4 | **HELD** | CALM: 0 of 40 |
| Q5 | **HELD** | CALM: clean in 20 of 20 |
| Q6 | **MISSED** | CALM: leaving 2, vanishing 2 of 10, where I said 2 of 20 at most; AS IT IS 8 and 10 |
| Q7 | **HELD** | rain and rings: AS IT IS 9 of 10, CALM 0 |
| Q8 | **HELD** | CALM on the branch: 0 of 10 false, 9 of 10 clean |
| C1 | **HELD** | card against key: 0.12, 0.13 and 0.14 grey levels on average, 1.7 at most |
| C2 | **HELD** | no predator: both silent; predator: both from frame 201 |

**Q2 and Q3.** From two centimetres up, one look takes in a dozen ripples running at the eye, and their glitter averages out: a cell changes by at most 4 grey levels a frame. I had thought of the pond as a person sees it.

**Q8's one unclean flight** (seed 608) fled early, with the predator 22 degrees wide. That is an escape from a real predator, but not by section 5's word.

**Looked at after the run (not registered): what in the pond does it.** The 20 leaving and vanishing flights again, changed in one thing each:

| | AS IT IS, false of 20 | CALM |
|---|---|---|
| as registered | 18 | 4 |
| without the predator's mirror image | 18 | 4 |
| with flat water | 8 | 1 |
| with no pond | 7 | 1 |

So it is the moving ripples, not the image. It is section 1's finding with rain in another dress: when something large leaves, small motion all round tips the model over. And 7 of 20 with no pond, against 1 of 20 in section 6, says that broken cloud (0.5, 10 m/s) is worse than nearly closed cloud (0.85, 4 m/s) for this.

**What this does not say.** That a fly would. Real water glints with polarised light, which flies see and this eye does not. One pond, one place, always on the right. The steepness of the ripples is a guess for so small a water.

### 7.6 On the page

"A pond" is on when `rain-garden.html` opens. "Look at: the pond" takes the person's view there. It may appear or go at once: in 576 trials that never set the model off, so nothing is started afresh for it.

## 8. The predator's shadow (registered 2026-12-23, before any of its code)

**Question.** The sun has stood in the garden since section 6, and the predator has had no shadow. Can a shadow alone, running over the ground, set the looming cells off? And does it change how the fly escapes from a predator it sees?
Gibson and others (2015, Current Biology 25:1401, doi 10.1016/j.cub.2015.03.058, the abstract read) moved a thing over flies again and again: they ran, hopped, and sometimes froze. Those flies saw the thing itself; which part its shadow had is not said there. This asks only what the model does.

### 8.1 What is built

* **The sun's part.** A place on the ground loses the share of the sun's disc that the ball covers from there: nothing outside the shadow, all inside, and a soft edge between as wide as the sun is (0.53 degrees), softer where the look is wide. How much the sun gives is section 6's: behind a cloud there is no shadow.
* **The sky's part.** The ball also hides a share of the sky, which for a sky of one brightness is exactly h r^2 / d^3 (h its height, d its distance from the place). So under cloud a low predator still has a soft dark patch beneath it.
* It darkens soil, wet soil, the bed and the pond's murk. It does not darken what water mirrors.
* **Left out, and said:** no shadow on the tree, on falling drops, or in a lightning flash; none from the tree; the fly's own body casts none.
* In the key and in the shader; the note's flights are from the key.

### 8.2 The runs

Seeds 701 to 710. Clear sky (cover 0), sun 35 degrees up, its direction from the seed; dry ground, no wind, no pond, no tree; 64 looks a cell. Both rules read every flight.

* **OVER**: a predator flies level, and its shadow comes in along the ground from 60 degrees to the fly's right, straight at the fly and over it. SMALL: radius 1.5 cm, 20 cm up, 30 cm/s, the shadow from 55 cm out to 10 cm beyond. BIG: radius 10 cm, 150 cm up, 300 cm/s, from 350 cm out to 50 beyond. Each flown three ways: SHADOW (the predator casts but is not drawn), BODY (drawn, casts nothing), BOTH. 60 flights.
* **PAST**: the shadow alone goes by from front to back, 12 cm off (SMALL) and 40 cm off (BIG), as far to each side as OVER begins. 20 flights.
* **GREY**: OVER BIG SHADOW under a closed sky (cover 1). 10 flights.
* **LOOM, HIGH, RECEDE, VANISH**: section 1's predator, level, and HIGH the same coming down from 45 degrees up; each with its shadow and without. 80 flights.

170 flights. On the card: stills from OVER BIG BOTH, HIGH and LOOM with shadows, against a key of 1,024 looks; and OVER BIG SHADOW and HIGH with its shadow whole, seed 701.

### 8.3 Forecasts (fires: any spike; clean: section 5's word)

| id | forecast | sure |
|---|---|---|
| S1 | OVER SMALL SHADOW: AS IT IS fires in 3 of 10 at least | 55 |
| S2 | OVER BIG SHADOW: AS IT IS fires in 8 of 10 at least | 65 |
| S3 | OVER BIG SHADOW: CALM fires in 5 of 10 at least | 50 |
| S4 | PAST: CALM fires in 2 of 20 at most | 70 |
| S5 | GREY: neither rule fires, 0 of 10 | 90 |
| S6 | LOOM and HIGH with shadows: CALM clean in 18 of 20 at least | 70 |
| S7 | HIGH: the shadow moves CALM's first spike by 3 frames at most, on average over the pairs in which both fire (8 pairs at least) | 65 |
| S8 | RECEDE and VANISH with shadows: CALM fires in 3 of 20 at most | 60 |
| S9 | OVER BODY, both sizes: CALM fires in 2 of 20 at most | 65 |
| C1 | card stills: mean at most 1 grey level, most at most 8, each | 75 |
| C2 | card and key agree under CALM: OVER BIG SHADOW both fire or both do not, HIGH's first spikes within 3 frames | 65 |

### 8.4 Seen, settled and added between the registration and the run

Written before any registered seed was flown. No forecast, bound or set of 8.1 to 8.3 has moved.

* **Practice, seed 7, one flight of each set at 64 looks.** The shadow alone set nothing off, small or big, though in the big one a cell changed by up to 53 grey levels in a frame. So S1, S2 and S3 look doubtful. LOOM was seen with and without its shadow: with it, both rules spiked early, from frame 197 at 35 degrees against 202 at 51.
* **HIGH set nothing off, with or without a shadow. That is the model, not the shadow.** Flown without shadows from other heights (seed 7, 32 looks, three skies): it fires for a predator from 0, 15 and 30 degrees up and from 15, 30 and 45 degrees below; from 45 and 60 degrees up not one looming cell becomes active. The model's flat screen (118 degrees across, 200 by 150) ends 51 degrees up, so a loom centred at 45 has its upper part cut off, and a looming cell wants motion outward on every side. So S6, S7 and C2 will miss, for a reason that has nothing to do with shadows. They stay.
* **Added, to ask what HIGH was meant to: SLANT**, the same predator from 30 degrees up, with its shadow and without, the ten seeds: 20 more flights, 190 in all; and on the card, seed 701 with its shadow, whole.

| id | forecast | sure |
|---|---|---|
| S10 | SLANT with shadows: CALM clean in 8 of 10 at least | 60 |
| S11 | SLANT: the shadow moves CALM's first spike by 3 frames at most, on average over the pairs in which both fire (8 pairs at least) | 55 |
| C3 | SLANT on the card and in the key: CALM's first spikes within 3 frames | 65 |

* **Settled:** the soft edge falls off in a straight line across its width, which is the sun's or half the look's, whichever is wider. However soft, a shadow takes the same light in all. (The gate found this before the run: at first a small shadow seen from far off came out up to six times too faint.) A predator's light is not dimmed by its own shadow.
* Card against key in practice, five stills: 0.04 to 0.09 grey levels on average, 1.6 at most.

### 8.5 RESULT (one run, 2026-12-23, `brain/fly_shadow.json`, committed unread at 437a09326)

**A shadow alone frightens nobody; a shadow with its predator makes the fly flee sooner.** No shadow on its own set either rule off, in 40 flights under the sun and 10 under cloud. But when the predator came in level with its shadow on the ground, CALM fled 12 frames sooner on average (0.12 s), with the predator 26 degrees wide on average and not 51. From 30 degrees up, where the shadow lies apart from the predator, it changed nothing.
Eight forecasts of fourteen held.

| id | | what was measured |
|---|---|---|
| S1 | **MISSED** | OVER SMALL SHADOW, AS IT IS: 0 of 10, where I said 3 at least |
| S2 | **MISSED** | OVER BIG SHADOW, AS IT IS: 0 of 10, where I said 8 at least |
| S3 | **MISSED** | the same, CALM: 0 of 10, where I said 5 at least |
| S4 | **HELD** | PAST, CALM: 0 of 20 |
| S5 | **HELD** | GREY: 0 of 10 by either rule |
| S6 | **MISSED** | CALM clean: level 2 of 10, from 45 degrees up 0 of 10 |
| S7 | **MISSED** | HIGH: only 2 pairs in which both fired, at contact (81 degrees wide) |
| S8 | **HELD** | leaving and vanishing with shadows: CALM 2 of 20, AS IT IS 3; without them 0 and 0 |
| S9 | **HELD** | OVER BODY, CALM: 0 of 20 |
| S10 | **HELD** | SLANT, CALM clean: 9 of 10 |
| S11 | **HELD** | SLANT: 10 pairs, moved by 0.1 frames on average |
| C1 | **HELD** | card against key: 0.08, 0.09 and 0.08 grey levels on average, 2.1 at most |
| C2 | **MISSED** | shadow alone: both silent; HIGH: neither fired, as 8.4 said it would not |
| C3 | **HELD** | SLANT: both from frame 197 |

**S1 to S3.** I had pictured the shadow from above. From two centimetres up, a shadow on the ground is a thin line until it is almost there, and then darkness takes the whole lower half of the view at once. A looming cell wants an edge moving outward on every side; this one only comes down.

**S6 is not a worse escape.** "Clean" is section 5's word for a spike once the predator is 30 degrees wide, meant to tell an escape from a false alarm. Eight of the ten level flights fled a real predator before that.

**HIGH** fired in 2 of 10, with and without the shadow alike. 8.4 said "not one looming cell" from one seed; ten seeds say: hardly ever, and only at contact.

**Shadow and body together** in OVER set CALM off in 2 of 20, each alone never.

**Looked at after the run (not registered): what in the shadow does it.** LOOM's ten flights again:

| | CALM's first spike, frame |
|---|---|
| no shadow (registered) | 202 in all ten |
| the sky's part alone | 202 in all ten |
| the sun's part alone | 183 to 202, on average 191 |
| the whole shadow, the predator not drawn | never |

It is earliest (183 to 189) with the sun within about 60 degrees of standing behind the predator, so that the shadow falls toward the fly, and hardly earlier (197, 202) with the sun on the fly's other side. A likely reason: ball and shadow together are one larger dark thing that grows faster.

**What this does not say.** Whether a real fly flees sooner on a sunny day: that would be a test for real flies, and I know of none. Gibson's flies saw the thing itself overhead. One sun height, flat ground, a ball. The model is all but blind to a dive from 45 degrees up, where real predators often come from.

### 8.6 On the page

"Its shadow" is on when `rain-garden.html` opens. "Diving at it" sends the predator from 30 degrees up, where one can see the shadow run apart from it. The predator comes in over the pond, whose dark water shows its mirror image but hardly its shadow; with the pond off the shadow is plain on the ground. When the sun is behind a cloud there is only the soft patch beneath it.

## 9. The steep dive (registered 2026-12-23, before any of its code)

**The fault, found in section 8.** The looming model hardly ever sees a predator that comes down from 45 degrees or more.
**Its cause, worked out from the fly chat's files (read, not changed).** The model's screen is flat, 200 by 150 pixels. A looming cell looks at a cross 100 pixels across and is active only when edges move outward in all four of its arms. Yet the 57 cells sit all over the screen, up to its rim (rows 2 to 145, columns 11 to 184), and past the rim an arm sees nothing. So 17 cells have some of their upper arm cut off, 19 of their lower, 13 and 12 of the side ones. A dive from 45 degrees is centred on row 14: every cell that could see it as a loom lacks its upper arm. The eye itself sees up to 74 degrees; the picture is thrown away between eye and model.

### 9.1 What is built

* **WIDE**: the same flat screen carried on for 50 pixels on every side, 300 by 250 (136 degrees across, 64 up and down). 50 is half a cross, so no cell is cut off. Pixel for pixel the middle is the old screen, and the cells look where they looked. Every new pixel lies within the eye.
* **Nothing else changes**: the cells, their number, their crosses and thresholds, CALM's level, and the weight with which each counts for the Giant Fiber (30,000 / 57, the paper's screen). **OLD** is the screen as it was.
* The fly chat's files are used as they are: the size of the screen is already an option of theirs. A new file holds this.

### 9.2 The runs

Seeds 801 to 810. Each flight's cell values are made once, from the key, and read by both screens under both rules (AS IT IS, CALM), so every comparison is of the same flight. 190 flights.

* **DIVE**: section 8's predator with its shadow, clear sky, from 0, 30, 45 and 60 degrees up. 40 flights.
* **UP THERE, NO THREAT**: from 45 degrees up, RECEDE, VANISH and PASS (section 1's, raised); and section 8's OVER BIG BOTH. 40.
* **QUIET**: section 7's POND at 10 m/s and RAIN; PERCH at 5 and at 10 m/s with the pond; section 2's lightning at dusk, dry. 50.
* **LEAVING OVER WATER**: section 7's RECEDE and VANISH. 20.
* **PERCH LOOM**: section 7's. 10.
* **FROM THE SIDES**: DIVE's predator, level, from straight ahead (azimuth 10) and from behind (azimuth 110), and from 30 degrees below the level of a fly on the branch in still air. 30.

### 9.3 Forecasts

"In time": the first spike comes with the predator 10 to 70 degrees wide. "False": any spike. All under CALM unless said.

| id | forecast | sure |
|---|---|---|
| D1 | DIVE 45, OLD: in time in 2 of 10 at most | 90 |
| D2 | DIVE 45, WIDE: in time in 8 of 10 at least | 65 |
| D3 | DIVE 60, WIDE: in time in 5 of 10 at least | 40 |
| D4 | DIVE 0 and 30, WIDE: in time in 18 of 20 at least | 75 |
| D5 | DIVE 0 and 30: WIDE's first spike within 5 frames of OLD's on average | 60 |
| D6 | QUIET: WIDE false in at most 3 more of 50 than OLD | 55 |
| D7 | LEAVING OVER WATER: WIDE false in at most 2 more of 20 than OLD | 50 |
| D8 | UP THERE, NO THREAT: WIDE false in 6 of 40 at most | 50 |
| D9 | PERCH LOOM, WIDE: in time in 9 of 10 at least | 70 |
| D10 | FROM THE SIDES: WIDE in time in at least as many of 30 as OLD | 80 |

**What will be done with it, said now.** If D2, D4, D6 and D9 hold, WIDE becomes the page's screen. If not, OLD stays the page's and WIDE is offered as a switch, with the reason beside it.

### 9.4 Seen between the registration and the run

Nothing has moved. Practice with the real code, seed 7 (not registered), one flight of each kind: from 45 degrees up WIDE fled at 33 degrees wide and OLD not at all; from 60 up neither did, so D3 looks doubtful: the highest cell looks 50 degrees up, and a screen without cells sees nothing. A predator passing at 45 degrees up set WIDE off, under CALM too, so D8 looks doubtful. A level one from behind (azimuth 110) set off neither under CALM. The other flights gave both screens the same first spike under CALM.

The first start of the run was cut off by a ten-minute limit of the shell's, before it had written or shown anything. It was started again unchanged.

### 9.5 RESULT (`brain/fly_wide.json`, 190 flights, run once, committed unread, then read once): 8 of 10

| id | result | what was seen |
|---|---|---|
| D1 | **HELD** | from 45 degrees up, in time: OLD 0 of 10 (one spike, at 81 degrees wide) |
| D2 | **HELD** | from 45 up, in time: WIDE 10 of 10, all with the predator 31 to 33 degrees wide |
| D3 | **MISSED** | from 60 up, in time: OLD 0, WIDE 0 of 10 |
| D4 | **HELD** | level and from 30 up, in time: OLD 20, WIDE 20 of 20 |
| D5 | **HELD** | 20 pairs, the first spike in the same frame in every one |
| D6 | **HELD** | QUIET, false: OLD 0, WIDE 0 of 50 |
| D7 | **HELD** | LEAVING OVER WATER, false: OLD 4, WIDE 4 of 20 |
| D8 | **MISSED** | UP THERE, NO THREAT, false: OLD 2, WIDE 8 of 40 |
| D9 | **HELD** | PERCH LOOM, in time: OLD 10, WIDE 10 of 10 |
| D10 | **HELD** | FROM THE SIDES, in time: OLD 22, WIDE 23 of 30 |

**The dive from 45 degrees is seen, and the cause was the one given**: nothing was changed but the rim of the screen. What the fly did before, it still does, nearly always in the same frame.

**D3.** The highest cell looks 50 degrees up (on the flat screen), so a predator that comes from 60 is centred above every cell, and a cell off its centre does not see edges leave in all four directions. No screen mends that; it would take cells that look higher.

**D8.** All six new false alarms are of one kind: a predator that only passes by, 45 degrees up (6 of 10 under CALM, 10 of 10 AS IT IS). Post hoc, the same ten passing level: OLD 2, WIDE 0. So it goes with being high, not with passing. Why was not worked out; that a flat screen stretches what is far from its middle is a guess.

**Done with it, as section 9.3 said it would be:** D2, D4, D6 and D9 held, so WIDE is the page's screen. The old one is a switch.

**What this does not say.** The cells' places are the fly chat's (one column 5 degrees, their middle at the eye's axis); where a real fly's highest LPLC2 cells look was not looked up. 45 and 60 were flown, nothing between. That the false alarm at a high passer is wrong for a real fly is not known either. One predator, one speed, clear sky for the dives.

## 10. The dive from overhead (registered 2026-12-23, before any of its code)

**What section 9 left:** a predator that dives from 60 degrees up is never seen, and one that only passes, 45 degrees up, startles the fly in 6 of 10.

**The cause, looked up.** This note has a second measure of where the looming cells look: Parts 48 and 49 of `brain/FLY_RETINOTOPY_RF_WIP.md` gave each of the male fly's cells its direction from Zhao et al. 2025's eye map (doi 10.1038/s41586-025-09276-5). By that the right eye's highest LPLC2 cells look 69 degrees up. The looming model places them by a rule of thumb instead (5 degrees a lattice column both ways); that puts 34 of the 91 off its screen, and they are dropped, all the high ones among them. And the screen is flat, so its scale is not one scale: a cell's cross is 80 degrees wide in the middle and much less near the rim, and a thing that keeps its size and passes far from the middle changes size on the screen.

### 10.1 What is built

* **EVEN**: a screen that keeps angles from its middle true: a pixel at n pixels from the middle looks n times 0.59 degrees from the eye's axis, every way. 0.59 is the model's own figure (118 degrees over 200 pixels), so nothing is chosen. On it stand the right eye's LPLC2 cells that Part 48 found inside the map (88), each where it was measured to look. It reaches as far as the eye does.
* **CELLS**: the same measured cells on section 9's flat WIDE screen, those it can hold. It tells what the cells do from what the screen does.
* **WIDE**: section 9's, the page's now.
* The crosses (100 pixels), thresholds, CALM and the Giant Fiber are as they were; each cell counts 30,000 / (the number of cells), the fly chat's rule. A cross is then 59 degrees wide everywhere. Their files are not touched. The measured angles come from the repository's own file; nothing of the eye map itself is used.

### 10.2 Seen before this was written

Practice, seed 7 (not registered), one flight of each kind, a throwaway script. Under CALM EVEN fled dives from 0, 30, 45, 60 and 75 degrees up, with the predator 20, 33, 28, 29 and 35 degrees wide, and had no false alarm in passes at 0, 45 and 60, in RECEDE and VANISH at 60, over water, in wind, rain and on the branch. CELLS missed the dive from 75. Two other scales of EVEN (0.80 and 0.95) also saw every dive, later. A dive from 90 was not tried.

### 10.3 The runs

Seeds 811 to 820, section 9's flights and way of reading, three screens at once. 220 flights: **DIVE** from 0, 30, 45, 60, 75 and 90 degrees up (60); **PASS** at 0, 45 and 60 (30); **UP**: RECEDE and VANISH at 60 (20); **QUIET** (50), **LEAVE** (20), **PERCH LOOM** (10), **SIDE** (30) as in 9.2.

### 10.4 Forecasts (EVEN, under CALM, unless said)

| id | forecast | sure |
|---|---|---|
| V1 | DIVE 45 and 60: in time in 18 of 20 at least | 80 |
| V2 | DIVE 75: in time in 7 of 10 at least | 60 |
| V3 | DIVE 90: in time in 2 of 10 at most | 55 |
| V4 | DIVE 0 and 30: in time in 18 of 20 at least | 80 |
| V5 | PASS: false in 3 of 30 at most | 65 |
| V6 | UP: false in 2 of 20 at most | 65 |
| V7 | QUIET: false in 3 of 50 at most | 65 |
| V8 | LEAVE: false in at most 2 more of 20 than WIDE | 60 |
| V9 | PERCH LOOM: in time in 9 of 10 at least | 75 |
| V10 | SIDE: in time in at least as many of 30 as WIDE | 75 |
| V11 | CELLS: in time in 5 of 10 at least from 60 up, and in 2 of 10 at most from 75 up | 60 |

**What will be done with it, said now.** If V1, V4, V5, V7 and V9 hold, EVEN becomes the page's "Wide view" and the dive's button comes from 60 degrees up. If not, the page stays as it is and EVEN is written up only.

### 10.5 Seen between the registration and the run

Nothing has moved. The built screen gives the practice flights' first spikes in the frames the throwaway script gave them. EVEN is 287 pixels square, as nothing past the eye's rim can move; CELLS holds 80 of the 88.

### 10.6 RESULT (run once on 2026-12-23, `brain/fly_even.json`, committed unread at eaf8b660f)

| id | result | what was read (of the flights named in 10.4) |
|---|---|---|
| V1 | **HELD** | from 45 and 60 up, in time: EVEN 20 of 20 (WIDE 10, CELLS 20) |
| V2 | **HELD** | from 75 up: EVEN 10 of 10 (WIDE 0, CELLS 0) |
| V3 | **MISSED** | from 90 up: EVEN 10 of 10, where 2 at most was forecast: it sees straight up better than I thought it could |
| V4 | **MISSED** | level and from 30 up: EVEN 17 of 20 (WIDE 20, CELLS 20) |
| V5 | **HELD** | passing: EVEN false in 0 of 30 (WIDE 8, CELLS 0) |
| V6 | **HELD** | leaving or gone, 60 up: 0 of 20 on all three |
| V7 | **HELD** | nothing there: EVEN false in 2 of 50 (WIDE 0, CELLS 1): one in rain on the pond, one at dusk |
| V8 | **HELD** | leaving or gone over water: EVEN 4 of 20, WIDE 3 (CELLS 6) |
| V9 | **HELD** | at the perched fly: 10 of 10 on all three |
| V10 | **HELD** | from the sides: EVEN 25 of 30, WIDE 22 (CELLS 29) |
| V11 | **HELD** | CELLS: from 60 up 10 of 10, from 75 up 0 |

**So:** with the looming cells where they were measured, on a screen true to angle, a dive from any height is seen, straight overhead too (40 of 40 from 45 up), and a passer 45 degrees up no longer startles. But three of ten level dives are now missed (seeds 811, 813, 817: no spike at all under CALM; AS IT IS sees them). V4 decided with four others whether the page takes EVEN, and it missed: **the page stays as it is.**

**Looked at afterwards (post hoc, nothing here was forecast).** The three silent level dives were flown again on EVEN at other scales. At 0.796 and at 0.95 degrees a pixel all three are seen in time; at 0.7 two of three. At 0.59 a cell's cross is 59 degrees wide, where in the middle of the flat screen it is 80. So the likely cause is the narrower cross, not the places of the cells: CELLS, with the same places and the flat screen's crosses, saw all ten. Section 12 asks it properly.

**What this does not say.** Nothing about a real fly's cells' widths: 0.59 is the model's figure for its flat screen, taken over to another one by me. Ten seeds a kind. The predator is one ball at one speed.

## 11. The birch's shadow (registered 2026-12-23, before any of its code; section 10's run is under way and unread)

**The question.** Under a tree the ground is a moving net of sun and shade. The birch has thrown none. Does the net set the looming cells off, and is a predator still seen through it?

### 11.1 What is built

* **How much of the sun gets through the tree to each place on the ground**, as a map: 256 by 256 squares of 1.25 cm (320 cm a side, laid over where the shadow falls), made afresh every 10 ms step from the same posed leaves and wood that are drawn. Every leaf and piece of wood is laid down along the sun's direction with its own shape, blurred by the sun's width (which is wider the higher the leaf) and by the square's; where two overlap, their open shares multiply, as in the drawing of the tree. Coarser copies of the map, each half as fine, are for wide looks.
* The light at a place loses the sun's part times what the tree takes. The predator's shadow and the tree's take from the same sun: in one's the other takes only of what is left.
* The answer key and the card read the same map; the pond's floor, too, as the light there is that of the ground.
* **Left out, said now:** the tree's own shading of its leaves, the bit of open sky it hides from the ground (soft and still), its shadow on the predator and on the fly, and the predator's on it. No shadow under a full overcast.

### 11.2 The runs

Seeds 831 to 840; clear sky, so the sun is always out; the birch 70 cm off as in section 2; no pond, no rain. Every flight with the shadow and without it, else the same. 140 flights, each read on both WIDE and EVEN by both rules. The forecasts are for the screen the page has after section 10.

* **NET**: the fly on the ground, the sun behind the tree so that the shadow lies over the fly; wind 5 and 10 m/s; nothing comes. 40.
* **ASIDE**: the same, the sun a quarter turn away, 10 m/s: the shadow lies to one side. 20.
* **PERCH**: the fly on its branch, the sun behind the tree as the ground fly has it, 5 and 10 m/s. 40.
* **LOOM** and **DIVE**: as NET at 5 m/s, a predator coming level and from 45 degrees up, with its own shadow. 40.

### 11.3 Forecasts (CALM unless said)

| id | forecast | sure |
|---|---|---|
| T1 | NET with the shadow: false in 3 of 20 at most | 60 |
| T2 | NET, AS IT IS: the shadow adds false alarms in 5 of 20 at most | 55 |
| T3 | ASIDE with the shadow: false in 1 of 10 at most | 75 |
| T4 | PERCH with the shadow: false after settling in 2 of 20 at most | 65 |
| T5 | LOOM with the shadow: in time in 9 of 10 at least | 65 |
| T6 | DIVE with the shadow: in time in 8 of 10 at least | 55 |
| T7 | LOOM and DIVE: the shadow moves the first spike by 5 frames at most on average | 55 |
| T8 | the map against the sun's disc looked at through the leaves ray by ray, at 2,000 places in the shadow of the first seed: 0.03 of the sun apart at most on average | 65 |
| T9 | the card against the key, NET and PERCH as stills: within section 8's bounds for its stills | 60 |

**What will be done with it, said now.** The page gets the shadow, with a switch, whatever the forecasts say, as it is what the sun does; what it costs the fly is said beside it.

### 11.4 Written between the registration and the run

* Section 10's result is in: the page stays on WIDE, so **the forecasts are read on WIDE**. Every flight is also read on EVEN, as registered, and on section 12's BROAD; those two are reported and not scored.
* The clear sky here lets the sun through always, and the sets, seeds and bounds are as registered. 128 looks a cell.
* **Practice, seed 7, 64 looks, seen before the run:** under the tree the shadow changes some cells by 50 grey levels. On WIDE under CALM nothing fired in NET, ASIDE or PERCH, and both dives were seen, the level one 14 frames later with the shadow than without (203 to 189), the other in the same frame. AS IT IS, NET at 5 m/s fired with the shadow and not without it, which counts toward T2.
* **T8 will probably miss, and its bound stays.** On seeds 7 and 8 the map is 0.039 to 0.046 of the sun from the rays, square by square, with almost no bias (0.001): overlapping leaves multiply their open shares, as registered, where the rays see the true overlap, and each leaf's soft edge is an approximation. T8's places are 2,000 of the squares that the shadow touches, taken evenly among them, at the first moment of seed 831's NET at 5 m/s, with 600 rays each.
* T9's three stills are NET at 5 m/s, frame 20; NET at 10 m/s, frame 120; PERCH at 5 m/s, frame 60; the key at 1,024 looks a cell.
* Up to 7 of the tree's 1,546 parts reach past the map's edge and throw no shadow there.

### 11.5 RESULT (run once on 2026-12-23, `brain/fly_tree_shade.json`, committed unread at 29bc3a5bb; read on WIDE)

| id | result | what was read |
|---|---|---|
| T1 | **HELD** | NET, false: 0 of 20 with the shadow, 0 without |
| T2 | **HELD** | NET, AS IT IS: 19 of 20 with the shadow, 16 without: 3 more |
| T3 | **HELD** | ASIDE: 0 of 10 |
| T4 | **HELD** | PERCH: 0 of 20 |
| T5 | **HELD** | LOOM: in time in 10 of 10, and 10 of 10 without |
| T6 | **HELD** | DIVE from 45 up: 10 of 10, and 10 of 10 without |
| T7 | **HELD** | the first spike comes 1.4 frames later with the shadow, on average over 20 pairs; one pair by 15 |
| T8 | **MISSED** | the map is 0.040 of the sun from the rays square by square, 0.03 was the bound; bias -0.002; the worst square 0.31; as practice had said it would |
| T9 | **HELD** | the card against the key: 0.10 to 0.11 grey levels on average, 1.3 at most |

**So:** the moving net of leaf shade does not startle the calm fly, on the ground or on its branch, and hides neither dive from it. The leaves waving above already kept the model as it is firing in most flights; the shade adds little to that. The map is as dark as it should be on the whole, but not true square by square where leaves overlap.

**Not forecast: the other two screens.** EVEN: one false alarm in 20 NET flights with the shadow; the level predator in time in 9 of 10 with it and 8 without. BROAD: no false alarm; the dive from 45 in 10 of 10; **the level predator in time in 8 of 10 with the shadow, 10 without** (seeds 834 and 836: no spike). Section 12 puts BROAD on the page, so there the shade may cost a level attack now and then. Ten flights cannot say how often.

**What this does not say.** Nothing of a tree's shade on its own leaves, or of a predator in it; one tree, one distance, one height of the sun, an open sky. Practice picked the sun's side so that the shade falls on the fly.

## 12. The dive from overhead, again, with crosses as wide as they were (registered 2026-12-23, before its code and its run)

**The question.** Section 10's EVEN sees every high dive and misses three of ten level ones, and by its own rule stayed off the page. Is that its narrower cross?

### 12.1 What is built

* **BROAD**: section 10's EVEN with one number changed: the scale is the one at which a cross is as wide everywhere as it is in the middle of the flat screen the model was made on: 2 atan(50 / f), f = 100 / tan 59 degrees, over its 100 pixels = 0.795 degrees a pixel (79.5 degrees a cross). Computed, not tuned; but I looked at this scale (as 0.796) in practice and on section 10's three silent dives before taking it, so it is a choice made after seeing those, and only new seeds can say if it is right.
* The same 88 cells at the same measured directions, the same detector, CALM and Giant Fiber.

### 12.2 Seen before this was written

Seeds 701 and 702 (not registered), 32 looks a cell, one flight each of all of section 10's kinds: BROAD was in time in dives from 0, 30, 45, 60 and 75 up, at the perched fly and from the sides, every one; **blind to the dive from 90** (0 of 2, where EVEN saw it: the wider cross runs off the eye's edge); no false alarm in PASS, UP, rain, wind; one at dusk (of 2) and two in VANISH over water (of 2). Level dives on seeds 701 to 712: 12 of 12.

### 12.3 The runs

Section 10's 220 flights with new seeds, 841 to 850, on WIDE, EVEN and BROAD at once.

### 12.4 Forecasts (BROAD, under CALM, unless said)

| id | forecast | sure |
|---|---|---|
| X1 | DIVE 45 and 60: in time in 18 of 20 at least | 85 |
| X2 | DIVE 75: in time in 8 of 10 at least | 75 |
| X3 | DIVE 90: in time in 2 of 10 at most | 75 |
| X4 | DIVE 0 and 30: in time in 18 of 20 at least | 80 |
| X5 | PASS: false in 3 of 30 at most | 80 |
| X6 | UP: false in 2 of 20 at most | 80 |
| X7 | QUIET: false in 3 of 50 at most | 50 |
| X8 | LEAVE: false in at most 5 more of 20 than WIDE | 50 |
| X9 | PERCH LOOM: in time in 9 of 10 at least | 85 |
| X10 | SIDE: in time in at least as many of 30 as WIDE | 80 |
| X11 | EVEN: in time in fewer of DIVE 0's 10 than BROAD | 60 |

**What will be done with it, said now.** Section 10's rule again: if X1, X4, X5, X7 and X9 hold, BROAD becomes the page's "Wide view" and the dive's button comes from 60 degrees up; what it does not see is said beside it. If not, the page stays as it is. There will be no third scale tried on these questions without a reason from outside these flights.

### 12.5 RESULT (run once on 2026-12-23, `brain/fly_broad.json`, committed unread at 29bc3a5bb)

| id | result | what was read |
|---|---|---|
| X1 | **HELD** | from 45 and 60 up, in time: BROAD 20 of 20 (WIDE 10, EVEN 20) |
| X2 | **HELD** | from 75 up: BROAD 10 of 10 (WIDE 0, EVEN 10) |
| X3 | **HELD** | from 90 up: BROAD 0 of 10 (WIDE 0, EVEN 10): still blind straight overhead |
| X4 | **HELD** | level and from 30 up: BROAD 20 of 20 (WIDE 20, EVEN 16) |
| X5 | **HELD** | passing, false: BROAD 0 of 30 (WIDE 5, EVEN 0) |
| X6 | **HELD** | leaving or gone, 60 up: 0 of 20 on all three |
| X7 | **HELD** | nothing there: BROAD 0 of 50 (WIDE 1, EVEN 1) |
| X8 | **HELD** | leaving or gone over water: BROAD 3 of 20 (WIDE 2, EVEN 5) |
| X9 | **HELD** | at the perched fly: BROAD 10 of 10 (WIDE 9, EVEN 10) |
| X10 | **HELD** | from the sides: BROAD 29 of 30 (WIDE 25, EVEN 26) |
| X11 | **HELD** | level: EVEN 6 of 10, BROAD 10 |

**So, by the rule of 12.4: BROAD is the page's "Wide view", and "Diving at it" comes from 60 degrees up.** The narrow cross was what cost EVEN its level dives. The price is the dive from straight overhead, which EVEN sees and BROAD does not.

**What this does not say.** The scale was chosen after looking at section 10's misses, and confirmed on new seeds of the same kinds of flight only. In the birch's shade BROAD lost 2 of 10 level attacks (11.5). Whether a real fly's cells are 60 or 80 degrees wide is not asked here.

**On the page.** `rain-garden.html` has BROAD, and its sun stands behind the birch so that the shade falls over the fly, as in section 11's flights. When BROAD went in, the page still gave each cell the weight it has among 57 cells, not 88, so its Giant Fiber was driven 1.5 times too hard; that is mended, and a check now holds the page's fly to the tested one frame by frame, voltage and all. In the dive tried the spikes came in the same frames with the fault as without. The registered flights never went through that code.

## 13. The dive from straight overhead (registered 2026-12-23, before its code and its run)

**What section 12 left:** a predator from straight overhead is never seen (0 of 10), and section 12 promised no third width of cross without a reason from outside its flights.

**The cause, looked up.** It is not the width. The garden's eye is the generic one of `brain/flyEyeView.mjs`: every lens within 78 degrees of an axis that looks level to the side. So it ends about 75 degrees up, and what is straight overhead is outside it until it is so near that its rim comes down into view. A real eye does not end there: Zhao et al. 2025 (Nature, doi 10.1038/s41586-025-09276-5, the text of the paper) measured that the field of view "spans from directly above to -70 degrees in elevation, and in azimuth, from less than 10 degrees into the opposite hemisphere in front to around 155 degrees behind".

### 13.1 What is built

* **TALL**: the same lens lattice (5 degrees, the same axis) carried on over the whole of that published field: every lens of the lattice between 10 degrees across the front and 155 behind, from 70 down to straight up, and the 757 that were there already. 886 lenses. The three limits are the paper's; nothing is chosen. The eye of the other chats' files is not touched.
* The cells, the scale (BROAD), the detector, CALM and the Giant Fiber are section 12's. **NOW** is section 12's BROAD on the 757 lenses, the page's now.
* An honest limit: near the zenith the lattice is Lambert's and its lenses there stand up to 7 degrees apart one way; the highest lens looks 86 degrees up.

### 13.2 Seen before this was written

Seeds 701 to 706 (not registered), 32 or 64 looks. On TALL the calm fly spikes for a dive from 90 up with the predator 69.9 degrees wide (both seeds; the line for "in time" is 70, so this is at its edge), from 85 at 56, from 80 at 43, from 75 at 35 (NOW: 56). Dives from 0 to 60 gave the same frames as NOW. No false alarm in PASS or UP. With section 10's narrow cross TALL does not see 90 at all, so what EVEN fired at there was the predator's rim coming in at the eye's edge. The cells of the LEFT eye, some of which look higher (76 against 69 degrees), mirrored onto TALL, spike for 90 with it 56 degrees wide, 20 ms sooner: a fly with both eyes would do better, and that is not built here.

### 13.3 The runs

Seeds 851 to 860, sections 10 and 12's flights on NOW and TALL at once, with a dive from 85 up added: 230 flights. And **SHADE**: section 11's LOOM under the birch at 5 m/s, seeds 851 to 870, with its shade and without, at 128 looks: 40 flights, as ten were too few to say what the shade costs the page's fly (2 of 10).

### 13.4 Forecasts (TALL, under CALM, unless said)

| id | forecast | sure |
|---|---|---|
| Y1 | DIVE 45 and 60: in time in 18 of 20 at least | 85 |
| Y2 | DIVE 75 and 85: in time in 18 of 20 at least | 80 |
| Y3 | DIVE 90: in time in 7 of 10 at least | 60 |
| Y4 | DIVE 0 and 30: in time in 18 of 20 at least | 85 |
| Y5 | PASS: false in 3 of 30 at most | 85 |
| Y6 | UP: false in 2 of 20 at most | 80 |
| Y7 | QUIET: false in 3 of 50 at most | 65 |
| Y8 | LEAVE: false in at most 3 more of 20 than NOW | 70 |
| Y9 | PERCH LOOM: in time in 9 of 10 at least | 85 |
| Y10 | SIDE: in time in at least as many of 30 as NOW, less one | 80 |
| Y11 | DIVE 75: the first spike comes 3 frames or more sooner than NOW's, on average | 80 |
| Y12 | SHADE, with the shade: in time in 16 of 20 at least | 60 |
| Y13 | SHADE: the shade costs 4 of 20 at most, against the same flights without it | 65 |

**What will be done with it, said now.** If Y1, Y2, Y3, Y4, Y5, Y7 and Y9 hold, TALL becomes the page's eye, with a dive button from straight overhead beside the one from 60. If only Y3 of them misses, TALL still becomes the page's eye (it sees 75 to 85 sooner) and the page says that straight overhead comes too late. Else the page stays as it is.

### 13.5 RESULT (one run, 2026-12-23, `brain/fly_tall.json`, committed unread at 7c78ac15a)

**With an eye that reaches the zenith the fly sees the dive from straight overhead: 10 of 10, where it was 0. It is a late escape. And the birch's shade costs more than was thought: 6 of 20 level attacks.** Eleven forecasts of thirteen held.

| id | result | said |
|---|---|---|
| Y1 | **HELD** | from 45 and 60 up, in time: NOW 20, TALL 20 of 20 |
| Y2 | **HELD** | from 75 and 85 up: NOW 10, TALL 20 of 20 |
| Y3 | **HELD** | from 90 up: NOW 0, TALL 10 of 10 |
| Y4 | **HELD** | level and from 30 up: 20 and 20 of 20 |
| Y5 | **HELD** | passing, false: NOW 0, TALL 1 of 30 |
| Y6 | **HELD** | leaving or gone, 60 up, false: 0 and 0 of 20 |
| Y7 | **HELD** | nothing there, false: 0 and 0 of 50 |
| Y8 | **HELD** | leaving or gone over water, false: 7 and 7 of 20 |
| Y9 | **HELD** | at the perched fly: 10 and 10 of 10 |
| Y10 | **HELD** | from the sides: 30 and 30 of 30 |
| Y11 | **HELD** | from 75 up: TALL 5.2 frames sooner on average |
| Y12 | **MISSED** | level under the birch with its shade: NOW 15, TALL 14 of 20 |
| Y13 | **MISSED** | the same without the shade: NOW 20, TALL 20 of 20, so it costs 6 |

By the rule of 13.4 TALL becomes the page's eye.

**Looked at after the run (not registered).**

* From straight overhead every first spike is at frame 205 with the predator 69.9 degrees wide, a tenth of a degree inside the line. The model as it is spikes one frame sooner, at 62. From 85 up it is 56 degrees wide, from 75 it is 35.
* The dives are over dry ground in still air, so the ten seeds differ in the sky only and give the same frame: it is one flight seen ten times more than it is ten flights.
* The one false alarm in PASS is at frame 6 of seed 859, level, with the predator 30 degrees wide at the very start.
* In the shade, five of TALL's six misses have no calm spike at all, and one (seed 870) spikes at frame 7, long before the predator is near, and so is a false alarm. Where it does spike it is later: frame 202 in three flights, against 188 without the shade. The model without CALM spikes in all twenty, mostly far too early. So it reads as section 11.5 guessed: the moving patches keep the cells busy, CALM turns them down, and a predator then has to be larger. That is a reading of the numbers and was not tested.

**What this does not say.** That a fly has these cells' blind end at the zenith or not: the highest measured cell of the right eye looks 69 degrees up and the left's 76, and both eyes together saw the dive sooner in 13.2. That 70 degrees is soon enough for a real fly to get away. Anything about dives in wind, rain or shade from above 45.

## 14. The birch's shade on its own leaves (registered 2026-12-23, before any of its code; section 13's run is under way and unread)

**The question.** Section 11 put the birch's shade on the ground; its own leaves and wood are still all lit alike. Now each is lit by what of the sun gets to it, and as the wind moves the leaves above, its light flickers. The fly on its branch sits among them. Does that flicker set its looming cells off, and is a predator still seen through it?

### 14.1 What is built

* **What of the sun reaches each part of the tree** (1,152 leaves and 394 pieces of wood), afresh each 10 ms step. The parts are laid down on section 11's map from the one nearest the sun to the one farthest; just before a part is laid, the map holds what those above it let through, and its mean over the part's own shadow is what the part gets. So one part has one light: the edge of a shadow across a leaf is not drawn.
* The light of a part is then the open sky's plus its share of the sun's, over the two together, times the share of daylight it had. A flash of lightning is not dimmed by it.
* **The predator's shadow falls on the leaves and wood too**, by the ball's own formula from the part's height.
* The answer key and the card both read a part's light from the words they read now, so neither has a new formula.
* **Left out, said now:** how a leaf is turned to the sun, light through a leaf, a leaf's shine, the predator darkened in the tree's shade, and the crown's hiding of the open sky, which section 2's share of daylight stands for.

### 14.2 The runs

Seeds 871 to 880; section 11's clear sky with the sun behind the tree and all its shadows on the ground, on every flight; each flight with the shade on the leaves and without, else the same; the page's eye and screen after section 13; 128 looks a lens. 120 flights.

* **NET**: on the ground under the tree, nothing comes, 10 m/s. 20.
* **PERCH**: on the branch, nothing comes, 5 and 10 m/s. 40.
* **PERCH LOOM**: on the branch, a predator at 30 cm/s in 5 m/s of wind, section 5's. 20.
* **LOOM** and **DIVE**: on the ground, 5 m/s, a predator level and from 45 up. 40.

### 14.3 Forecasts (CALM)

| id | forecast | sure |
|---|---|---|
| Z1 | NET with it: false in 2 of 10 at most | 75 |
| Z2 | PERCH with it: false after settling in 2 of 20 at most | 65 |
| Z3 | PERCH LOOM with it: in time in 8 of 10 at least | 65 |
| Z4 | LOOM with it: in time in 7 of 10 at least | 60 |
| Z5 | DIVE with it: in time in 9 of 10 at least | 75 |
| Z6 | PERCH LOOM, LOOM and DIVE: it moves the first spike by 5 frames at most on average | 65 |
| Z7 | what the parts get against rays to the sun from places all over them, 400 parts of the first seed: 0.08 of the sun apart at most on average, and 0.03 at most in bias | 60 |
| Z8 | the card against the key, NET, PERCH and PERCH LOOM as stills: within section 8's bounds for its stills | 75 |

**What will be done with it, said now.** The page gets it under the switch "Its shade", whatever the forecasts say, as it is what the sun does; what it costs the fly is said beside it.

### 14.4 Seen, settled and added between the registration and the run

Written before any registered seed was flown. No forecast, bound or set of 14.1 to 14.3 has moved.

* **Z7 is a coin toss, and that was seen first.** On seed 7 (not registered) 400 parts were 0.0805 of the sun from the rays on average, against a line of 0.08, with a bias of 0.004. The worst are twigs lying along the shade of other twigs (0.6): both are far thinner than a square of the map, which can only say how much of the square is shaded and not whether it is the same strip.
* Seed 7 flown once at 32 looks: every flight the same with the shade on the leaves as without, but for one spike on the branch at 10 m/s in the first 50 ms, before the fly is settled, which does not count.
* It costs a page 2.6 ms more a step on this machine's processor (4.6 to 7.2 ms for the whole map), for putting the parts in order and adding up what each gets.
* The stills of Z8 are frame 120 of NET, 60 of PERCH at 5 m/s and 190 of PERCH LOOM, all of seed 871 with the shade on the leaves.
* For a person's view a flash of lightning fades slowly while the fly's is over at once; the leaves' shade is worked out with the fly's, so while it fades the leaves are shaded a little too much in the person's picture.

### 14.5 RESULT (one run, 2026-12-23, `brain/fly_crown.json`, committed unread at bb1cb88e9)

**The fly does not notice the shade on the leaves.** No flight with it differs from its twin without it in whether the fly got away in time; looked at after the run, in 5 of the 60 pairs a spike moved by a frame. All eight forecasts held.

| id | result | said |
|---|---|---|
| Z1 | **HELD** | under the tree, false: with it 0, without 0 of 10 |
| Z2 | **HELD** | on the branch, false: 0 and 0 of 20 |
| Z3 | **HELD** | a predator at the perched fly, in time: 10 and 10 of 10 |
| Z4 | **HELD** | level predator, in time: 9 and 9 of 10 |
| Z5 | **HELD** | from 45 up, in time: 10 and 10 of 10 |
| Z6 | **HELD** | 29 pairs, the first spike 0.1 frames later with it on average |
| Z7 | **HELD** | 400 parts, 0.0792 of the sun apart on average, bias -0.008, most 0.55; 0.21 of the sun is taken from a part on average |
| Z8 | **HELD** | the card against the key: 0.09 to 0.10 grey levels on average, 1.5 at most |

Z7 held by 0.0008, a coin toss as 14.4 said: read it as "about 0.08", not as a pass.

**What this does not say.** That shade on leaves never matters: the birch is thin, and only a fifth of the sun is taken from a part of it on average. A dense crown was not tried. The shade on the ground is there in both halves of every pair, so nothing here is about what that costs; section 13.5 has it (6 of 20 level attacks), and here one of ten was missed with both.

**On the page** it comes with "Its shade".

## 15. The shade's misses, and the left eye (registered 2026-12-23, before its code and its run)

Section 13 left a level predator unseen in 6 of 20 flights in the birch's moving shade. And the fly has had one eye, the right.

### 15.1 Why it missed, and what is built

**The cause is not the one the backlog guessed.** It guessed that one level for the whole eye is too coarse: the shade stirs one part and the bar goes up everywhere. On practice flights (seeds 1 to 12) the bar is raised by *the predator itself*. CALM's level follows the strongest cell with a gain of 20 and a rise of 0.2 s, so one frame of 10 ms lifts the level by 20 x 0.01 / 0.2 = 1.0 times that cell's own signal. A signal that grows over a few frames therefore pushes its own bar ahead of it. In still light the first frames get through, as the level starts low. In the shade the level is up already (practice seed 4: 515 against a signal of 333 some 160 ms before contact), the first frames do not get through, and from there the signal never catches the bar (9,000 against 26,792 four frames before the end).

* **SURE**, a rule beside CALM. (1) The level is what the eye was used to **50 ms ago** (5 frames; CALM: 1 frame), so a predator is held against what came before it. (2) **One cell alone counts only at three times the level**; two or more count at the level, as before. Everything else is CALM's: level 20, gain 20, up 0.2 s, down 2 s. The second part is there because the first alone let one more leaving predator through (4 of 5 against 3 of 5 on practice), and two eyes are twice the chances to be wrong. **LATE** is the first part alone; it is read too, with no forecast on it.
* **The left eye**: the right eye's 886 lenses mirrored, and the 93 left LPLC2 cells the calibration has inside the field (the same measured positions the right eye's 88 come from), on section 13's screen. Each eye has its own level, so what one side sees does not deafen the other.
* **Two Giant Fibers.** In the male CNS wiring this repo holds (`vendor/male-cns/lplc2-loom-circuit.json`), 94 left LPLC2 cells give the left Giant Fiber 2,642 synapses and 91 right ones give the right Giant Fiber 2,220; none crosses. So each eye drives the one on its own side, and an escape is a spike in either. What crosses in that wiring, PVLP151, is not modelled, and neither is LC4. That LPLC2 cells end on the Giant Fiber and that its spike sets off the short takeoff is published: Klapoetke et al. 2017 (doi 10.1038/nature24626), Ache et al. 2019 (doi 10.1016/j.cub.2019.01.079), von Reyn et al. 2014 (doi 10.1038/nn.3741).

### 15.2 Seen before this was written

86 practice flights on seeds 1 to 12, each drawn once through both eyes and read by about 40 rules; SURE's two numbers were chosen on them, so its practice scores flatter it. Counted from frame 50 (15.3), over both eyes, CALM then SURE:

| practice | CALM | SURE |
|---|---|---|
| level, in the shade, from the right (12) / from the left (6), in time | 8 / 6 | 12 / 6 |
| the same at 10 m/s (4) | 1 | 4, at 46° wide on average |
| at the perched fly over the pond (6), at 60 cm/s (2), pale (3), in time | 6, 2, 3 | 6, 2, 3 |
| dives level, from 60, from 90 up (3), in time | 3 | 3 |
| from 12 ways round, those tried (10), in time | 8 | 9; none from straight behind |
| nothing comes: under the tree 3, on the branch 10, pond 3, pond in rain 2, dusk 3, passing 2, false | 0 | 0 |
| leaving or gone over water (10), false | 5 | 3 |

Where both rules see it, SURE's first spike comes 0.4 frames later on average (27 pairs), 2 at most. CALM's own record is not touched: its flights stay as they were scored.

### 15.3 The runs

Every flight is drawn once through both eyes and read by CALM, LATE and SURE on each. Seeds 881 to 890 unless said; 128 looks a lens where there is a tree, else 64. 286 flights.

* **SHADE**: section 11's level predator under the birch with every shadow, section 14's shade on the leaves not drawn as it made no difference, 5 m/s, seeds 881 to 900. 20. **SHADE LEFT**: the same from the left (-60°). 20. **SHADE GUSTY**: from the right at 10 m/s. 10.
* **NET**: under the tree, nothing comes, 10 m/s. 10. **PERCH**: on the branch with the shade below, nothing comes, 5, 10 and 15 m/s. 30.
* **QUIET**: section 13's by the pond, in rain, and dusk lightning. 30. **LEAVE** 20, **PASS** 30, **UP** 20: section 13's.
* **DIVE**: from 45, 75 and 90 up. 30. **PERCH LOOM** (30 cm/s) and **FAST** (60 cm/s): at the perched fly over the pond, 5 m/s. 20. **PALE**: section 5's pale predator in rain. 10.
* **AROUND**: a level predator from 12 ways round, every 30°, seeds 881 to 883. 36.

**From which frame a spike counts.** In a flight with the tree's shade the first half second does not count, as already on the branch (`CALM_RUNS.settle`, 50 frames): the first frame puts a moving net of light before an eye that is used to nothing. Section 13 counted from frame 0 and one of its six misses, seed 870, was such a spike at frame 7. The early spikes stay in the record and will be said. On the page the eye is fed all the time.

### 15.4 Forecasts (SURE, unless said)

"Both" is a spike in either eye's Giant Fiber; "in time" is the first spike with the predator 10 to 70° wide.

| id | forecast | sure |
|---|---|---|
| A1 | SHADE, the right eye: in time in 18 of 20 at least | 80 |
| A2 | SHADE, the right eye: in time in at least 3 more than CALM | 75 |
| A3 | SHADE LEFT, the left eye: in time in 18 of 20 at least | 75 |
| A4 | SHADE GUSTY, both: in time in 7 of 10 at least | 65 |
| A5 | NET and PERCH, both: false in 3 of 40 at most | 70 |
| A6 | QUIET, both: false in 2 of 30 at most | 75 |
| A7 | LEAVE, both: false in at least 1 fewer than CALM | 65 |
| A8 | PASS and UP, both: false in 3 of 50 at most | 75 |
| A9 | DIVE 45 and 75, both: in time in 18 of 20 at least | 85 |
| A10 | DIVE 90, both: in time in 8 of 10 at least | 70 |
| A11 | AROUND, both, from the 11 ways that are not straight behind: in time in 30 of 33 at least | 75 |
| A12 | AROUND, straight behind: no spike in either eye in 3 of 3 | 70 |
| A13 | PERCH LOOM and FAST, both: in time in 18 of 20 at least | 80 |
| A14 | PALE, both: in time in 9 of 10 at least | 80 |
| A15 | SHADE aside, where CALM and SURE both fire in time in the same eye: SURE's first spike 2 frames later at most on average | 80 |
| A16 | the card against the key through both eyes, NET and PERCH LOOM as stills: within section 8's bounds for its stills | 80 |

**What will be done with it, said now.** If A1, A5, A6, A9 and A13 hold, SURE takes CALM's place on the page. If A3, A5, A6 and A10 hold, the page's fly gets the left eye, with its own cells and Giant Fiber, and a predator can be sent from the left. A half that fails stays off the page. There will be no third rule tried on these flights.

### 15.5 Seen, settled and added between the registration and the run

* **A16 was seen on a practice seed** (7) while its code was tried: NET 0.082 grey levels apart on average and 2.4 at most, PERCH LOOM 0.138 and 1.4. It is a check of the drawing rather than a forecast from here on.
* `netScene` (section 11's) takes a way for the predator to come from (`az`); without one it is what it was.
* Nothing of the registered seeds has been flown. The gate holds the code, 46 sabotages red.

### 15.6 RESULT (one run, 2026-12-23, `brain/fly_both.json`, committed unread at 75ab34cba)

286 of 286 flights, 73 minutes. **15 of 16 held.** Counts are CALM, LATE, SURE.

| id | result | CALM, LATE, SURE |
|---|---|---|
| A1 | **HELD** | level in the shade, the right eye, in time: 15, 18, **20** of 20 |
| A2 | **HELD** | the same: SURE sees 5 more than CALM |
| A3 | **HELD** | from the left in the shade, the left eye, in time: 20, 20, **20** of 20 |
| A4 | **HELD** | in the shade at 10 m/s, in time: 6, 9, **9** of 10 |
| A5 | **HELD** | nothing comes, with the shade, false: 3, 4, **2** of 40 |
| A6 | **HELD** | nothing comes, false: 0, 1, **0** of 30 |
| A7 | **MISSED** | leaving or gone over water, false: 4, 9, **7** of 20 |
| A8 | **HELD** | passing, or leaving or gone 60 up, false: 2, 2, **2** of 50 |
| A9 | **HELD** | from 45 and 75 up, in time: 20, 20, **20** of 20 |
| A10 | **HELD** | from 90 up, in time: 10, 10, **10** of 10 |
| A11 | **HELD** | from every way but straight behind, in time: 31, 33, **33** of 33 |
| A12 | **HELD** | straight behind: no spike, 3 of 3 |
| A13 | **HELD** | at the perched fly, 30 and 60 cm/s, in time: 20, 20, **20** of 20 |
| A14 | **HELD** | a pale one in rain, in time: 10, 10, **10** of 10 |
| A15 | **HELD** | 106 pairs: SURE's first spike 0.2 frames after CALM's on average, 2 at most |
| A16 | **HELD** | NET 0.088 grey levels apart on average and 2.7 at most, PERCH LOOM 0.130 and 1.6 |

**What it means.** The shade's misses are gone, and the cause was the one 15.1 gives: letting the level lag 50 ms behind takes the right eye from 15 to 18 of 20 by itself, and the five flights in which CALM never spiked all end in a spike. What LATE still gets wrong are two spikes at a predator 4 degrees wide (seeds 894 and 900), each of one lone cell, which SURE does not count. The left eye sees what comes from its side, and with both eyes the fly flees from all round but for straight behind, where neither looks.

**What it costs, A7.** I forecast fewer false alarms for a predator leaving or gone over water and got more: 7 of 20 against CALM's 4. On practice it was 3 against 5 of 10, on which SURE's two numbers had been chosen; that is what the warning in 15.2 was about. All of the extra ones are VANISH (5 of 10 against 2), all in the right eye, 6 to 23 frames after the predator is gone. The likely reason, not tested: the ripples it hid come back into view, that signal grows for some frames, and it now gets past the level as a predator's does. LATE alone would be worse (9).

**Seen in the record, not forecast:**
* From straight overhead the left eye is first in 10 of 10, with the predator 56 degrees wide against 70 for the right one: 20 ms sooner, as in the one practice dive.
* The left eye never missed in the shade, by CALM either, though the shade stirs it much as it does the right one (on practice its level was the higher of the two in 5 of 12 flights). What differs is that a predator from the right comes at the fly out of the birch's own direction and one from the left out of the open; whether that is why has not been tested. So A3 says that the left eye works, not that SURE mends anything there.
* In the shade SURE comes later than LATE: the predator is 36 degrees wide at the first spike against 30, as the lone cell that sees it first has to be sure.
* Spikes before frame 50, which do not count: SURE in 3 of 20 SHADE (and of SHADE LEFT, the same seeds), 2 of 10 SHADE GUSTY, 2 of 10 NET, 20 of 30 PERCH and 12 of 20 of the predators at the perched fly; CALM in 2, 1, 1, 17 and 12. The fly still startles when it is put before moving leaves with an eye used to nothing.
* The one flight SURE misses is in the shade at 10 m/s (seed 888). CALM misses it too; LATE sees it, with the predator 24 degrees wide, by lone cells that SURE does not count.

**Added while the flights were in the air:** `pageEyes`, three lines of `brain/flyBothEyes.mjs` that hand these eyes to the page. Nothing the flights use was touched, and the gate flies three of them again with the file as it is now and gets the same lines.

**What was done with it.** A1, A5, A6, A9 and A13 hold, so SURE takes CALM's place on the page. A3, A5, A6 and A10 hold, so the page's fly has its left eye, 93 cells and the Giant Fiber of that side, and a predator can be sent from the left. The page says what leaving costs. Two eyes make the page's step about 5% longer on this machine's software card (1.24 s against 1.18 s; two runs of 12 steps each, and the runs differ among themselves by as much, so roughly); on a real card it has not been measured.

**What this does not say.** Nothing about a real fly's habituation: the rule and its numbers are this repo's. LC4, the other large input of the Giant Fiber, and the crossing cells (PVLP151) are not modelled; nothing here says how a fly picks which way to jump. The left eye is the right one's mirror, not a measured left eye; only its LPLC2 cells are measured. (The fly chat's flies have a mirrored left eye too, since their stage 9, on the flat screen and the shorter eye.) One predator size, one tree, and a birch that always stands to the right.

## 16. The pond's alarms (registered 2026-12-23, before its code and its run)

A predator that leaves the fly, or is suddenly gone, beside the rippling pond still startles it: 7 of 20 in section 15.

### 16.1 Why, and what is built

**The cause, on practice.** It takes two things at once. Five flights in which the predator vanishes (seeds 1 to 5) were flown again with one thing changed: with the pond's water stopped at the moment it goes, no looming cell answers at all; with the ripples but never a predator, none does either. When a dark thing goes, the patch it covered brightens, and the detector's first filter holds on to a change for a quarter of a second. While it does, every ripple in that patch counts for many times what it should. That is section 1's finding in the rain (F5, F6). Section 7.5's, that the ripples matter, is the other half. Section 15.6's guess, that what comes back into view does it, is half right: it is the brightening of that patch, not what is in it.

**And not only at the pond.** On practice SURE is wrong as well when the predator leaves or vanishes in the birch's shade (16 of 26), beside the perched fly (4 of 8) and in heavy rain (5 of 8). So the mend has to be in the cells, not in the water.

**What a real cell does.** Klapoetke et al. 2017 (doi 10.1038/nature24626) recorded these cells, LPLC2: "highly responsive to dark looming" and "slightly responsive to bright looming", and they "did not respond to dark receding looming". The model here counts brightening for as much as darkening.

* **HUSH**, a rule on top of SURE. Each cell gets a bar of its own beside the eye's level: **one thousandth of how much has just brightened in its four arms**. How much: of what the detector's first filter holds at a pixel (0.25 s), the part above zero, squared, added up over the arms; the arms' motion signals are sums of products of two such numbers, so the two can be held against each other. A cell counts when its weakest arm passes the level and its bar; one cell alone counts only at three times both, as SURE has it. The level goes on following the strongest cell, hushed or not.
* So HUSH only takes cells away. No cell counts that did not count under SURE, and its first spike cannot come before SURE's.
* It is this repo's device. That these cells answer brightening weakly is published; that it is done like this is not.

**What it should cost.** A light predator before a dark ground brightens what it covers, so it will be noticed later or not at all. The paper's cells are weak there too, but how weak they are was not used to set the number.

### 16.2 Seen before this was written

211 practice flights (seeds 1 to 25, some of them section 15's), each drawn once through both eyes. One number was chosen on them, so their score flatters it.

| practice | SURE | HUSH |
|---|---|---|
| leaving or gone: over the pond 50, in the birch's shade 26, at the perched fly 8, from the left 6, in rain 8, false of 98 | 38 | 0 |
| nothing comes 23, false | 0 | 0 |
| a dark one comes, 65 flights of all the kinds in 15.2, and from under the branch: seen in time | 64 | 64, each in the same frame |
| a second one comes 0.15 to 0.4 s after the first has vanished (9), in time | 9, at 24° wide | 9, at 38° |
| one comes just as the sun comes out (8), in time | 8, at 27° | 8, at 31° |
| one comes in a flash of lightning (4), in time | 4, at 33° | 4, at 40° |
| a light one, half as much lighter than its background as the usual one is darker (4), in time | 4, at 40° | 4, at 50° |

* **The number.** At 0.0003 one of the 98 is still false; from 0.0004 to 0.003 none is, and none of the 64 is a frame later. The light one is seen in time up to 0.003. 0.001 lies between.
* The light one from other ways (one flight each, 10 ways round and three heights): in time in 11 of 13 by SURE and 8 by HUSH, which loses those from straight overhead and from 120 and 150° round to the left.
* **Tried and left:** a higher level for all (150 for 20: silent too, but a pale predator is seen at 50 to 56° instead of 46°); a bar from every change in the cell's arms, dark or bright, or in the whole eye (silent too, but the attack from behind on the right, seen by one cell at the eye's rim, is lost at a third of the number needed); the brightening path turned down to a quarter (3 of the 98 left, and one new false alarm on the branch); that path off (none of the 98, but the same new one, and a light predator is never seen).

### 16.3 The runs

Every flight is drawn once through section 15's two eyes and read by SURE and HUSH on each. Seeds from 901, none flown before. 128 looks a lens where there is a tree, else 64. 239 flights.

* **LEAVE**: over the pond, cloud cover 0.5, 10 m/s, from the right: leaving and gone, seeds 901 to 920. 40. **LEAVE LEFT**: the same from the left, 901 to 905. 10. **LEAVE RAIN**: at 4 m/s in 50 mm/h with every ring, 901 to 905. 10.
* **LEAVE SHADE**: under the birch with every shadow, 5 m/s, 901 to 910. 20. **LEAVE PERCH**: beside the fly on the branch over the pond, 5 m/s, 901 to 910. 20.
* **STILL**: nothing comes: under the birch and on its branch, 10 m/s, 901 to 905. 10.
* **COME**, a dark one: SHADE, SHADE LEFT (5 m/s) and SHADE GUSTY (10 m/s) as in 15.3, 901 to 910, 30; DIVE from 45, 75 and 90 up, 901 to 905, 15; PERCH LOOM, FAST and BELOW (from under the branch), 901 to 905, 15; PALE, 901 to 910, 10; AROUND, from the 11 ways that are not straight behind, 901 and 902, 22. 92.
* **AGAIN**: the first vanishes, and at that moment a second is on its way, 0.25 or 0.4 s from the fly, over the pond, 901 to 905. 10. **SUN OUT**: the sun comes out 0.17 s before the predator is there, 901 to 905. 5.
* **LIGHT**: AROUND's 22 with the predator lighter than what is behind it, half as much as it was darker. 22.

A spike counts from frame 50 where there is a tree and in AGAIN, else from the first, as in 15.3.

### 16.4 Forecasts

"False" is a counted spike in either eye; "in time" is the first one with the predator 10 to 70° wide.

| id | forecast | sure |
|---|---|---|
| H1 | LEAVE: SURE false in 6 of 40 at least (else these flights test nothing) | 85 |
| H2 | LEAVE: HUSH false in 1 of 40 at most | 85 |
| H3 | LEAVE SHADE: HUSH false in 1 of 20 at most | 80 |
| H4 | LEAVE PERCH: HUSH false in 1 of 20 at most | 75 |
| H5 | LEAVE LEFT and LEAVE RAIN: HUSH false in 1 of 20 at most | 80 |
| H6 | STILL: HUSH false in no more than SURE, and in 1 of 10 at most | 75 |
| H7 | COME: HUSH in time in 88 of 92 at least, and in at most 1 fewer than SURE | 80 |
| H8 | COME, where both are in time: HUSH's first spike in the same frame in 9 of 10 at least, and never more than 2 frames later | 80 |
| H9 | AGAIN: HUSH in time in 8 of 10 at least | 80 |
| H10 | SUN OUT: HUSH in time in 5 of 5 | 85 |
| H11 | LIGHT, the price: HUSH in time in 2 to 10 fewer than SURE | 65 |

**What will be done with it, said now.** If H2, H3, H4, H6, H7 and H8 hold, HUSH takes SURE's place on the page and the backlog's item is closed. If H7 or H8 fails it stays off the page, whatever the rest say. If only H3 or H4 fails it goes on the page all the same, as it can only take alarms away, and the item stays open for that case. The page says what it costs. No other number will be tried on these flights.

**What it will not say.** How a fly's cells tell a thing that goes from one that comes, or that they would be right in this garden.

### 16.5 Seen, settled and corrected between the registration and the run

No forecast, bound or set has moved. Written before the run:

* **16.2 is wrong about two of the things tried and left.** "Silent too" was measured on the pond's 50 practice flights and not on all 98. Flown over all of them: a level of at least 150 leaves 14 false, sees the pale one at 56° in every flight and loses the attack from behind on the right; a bar from every change in the cell's arms leaves 14 at 0.00003 and 4 at 0.0002, and loses that attack at both. So they are worse than I wrote, and HUSH is as it was.
* **"Its first spike cannot come before SURE's"** holds because a flight starts with no cell counting: the detector's first frame gives nothing. In made-up flights that start with cells on it does not hold.
* **What HUSH does not mend:** when a light thing goes its patch gets darker, and there HUSH counts as SURE does (seen in the gate's small film). The predator in this garden is always dark.
* **LIGHT** is turned over against what is behind it at the same moment. 16.2's "from other ways" was turned over against the first frame; a thin high cloud drifts even without wind, 0.2 grey levels in a flight. **SUN OUT** has no pond, as on practice.
* The finished code gives the practice scripts' spikes in 128 of 128 readings of kept flights, and the same lens values in the ten kinds of flight compared.
* Nothing of the registered seeds has been flown. The gate holds the code: 41 rows, 70 sabotages red.

### 16.6 RESULT (one run, 2026-12-23, `brain/fly_hush.json`, committed unread at 60c9cea23)

239 of 239 flights, 56 minutes. **11 of 11 held.** Counts are SURE, HUSH.

| id | result | SURE, HUSH |
|---|---|---|
| H1 | **HELD** | leaving or gone over the pond, SURE false: 11 of 40 |
| H2 | **HELD** | the same, false: 11, **0** of 40 |
| H3 | **HELD** | leaving or gone in the birch's shade, false: 7, **0** of 20 |
| H4 | **HELD** | leaving or gone beside the perched fly, false: 9, **0** of 20 |
| H5 | **HELD** | leaving or gone from the left, and in heavy rain, false: 6, **0** of 20 (all six in the rain) |
| H6 | **HELD** | nothing comes, false: 0, **0** of 10 |
| H7 | **HELD** | a dark one comes, in time: 92, **92** of 92 |
| H8 | **HELD** | those 92: HUSH's first spike in the same frame in all of them |
| H9 | **HELD** | a second one comes as the first vanishes, in time: 10, **10** of 10 |
| H10 | **HELD** | one comes as the sun comes out, in time: 5, **5** of 5 |
| H11 | **HELD** | a light one comes, in time: 20, **18** of 22 |

**What it means.** In 100 flights the predator left or was gone, over the pond, in the birch's shade, on its branch and in heavy rain. SURE startled in 33 of them and HUSH in none, with a number that had been chosen on other flights. Nothing was paid for it with a dark predator: 92 of 92, each in the frame in which SURE saw it. None of 100 still leaves room for about one in 30 (95%).

**What it costs, H11.** Light predators. The two that HUSH lost both came from 150° round to the left, where SURE saw them late (50° wide); neither rule sees in time what comes from as far round on the right. In the 18 that both saw, the predator was 37° wide at the first spike against 27° (medians), 4 frames later, 15 at most. The forecast held on its lower edge: the price is smaller than practice made me expect. No light one from straight overhead was flown; on practice HUSH lost the one there was.

**Seen in the record, not forecast:**
* 30 of SURE's 33 false alarms come within 0.2 s of the predator's going, and all 33 in the right eye, the one it was in front of (none of the ten from the left was false).
* A second predator that comes as the first vanishes is seen later by HUSH: 6 to 14 frames when it is 0.25 s away, 2 to 25 when it is 0.4 s away, and then 35 to 37° wide where SURE had it at 14 to 31. SURE's early spike is mostly not the false alarm for the first one: in the same world without the second, SURE was silent for four of the five seeds. Likely, not tested: the cells that had just been uncovered are that touchy to a small dark thing as well. As the sun comes out HUSH is 2 or 3 frames later.
* The start: on the branch SURE had spikes in the first half second in 20 of 40 flights and HUSH in 4. They do not count here, but it is the startle at landing that 15.6 names.

**What was done with it.** H2, H3, H4, H6, H7 and H8 hold, so HUSH takes SURE's place on the page and the backlog's item is closed. The page says what it costs. On this machine's processor a step of one eye takes 1.6 to 1.8 ms where it took 0.9 to 1.4 (120 garden frames, three times each). One row of the page's gate had to change: clouds growing over the whole sky at once no longer startle the calm fly when its cells are not started afresh, as they brighten the view, so the row now drags the slider both ways and shows it with clouds that clear.

**In the live page** (after the scoring; seed 1, the pond alone, 10 m/s, clouds 50%, `?at=16`, "There, then gone" pressed at step 1604, on this machine's software card): by the old rule a false alarm 0.60 s after the press, the predator having vanished at 0.50; by the new one none. The answer key had said 0.61 and none. In that garden the key, at 16 looks a lens, has the old rule startled at 13 of 21 start times a second apart and the new one at none. With rain and the swaying birch in view just before the press neither rule startled in the live page, though the key, begun at rest, had said that the old one would: most likely the fly had got used to motion by then.

**What this does not say.** How a fly's cells tell a thing that goes from one that comes, or that they would be right here. Nothing about a light thing that goes, which HUSH does not mend, nor about light predators as light as the usual one is dark. A predator that only passes was not flown again; HUSH cannot startle where SURE does not. One predator size, one speed when it leaves, one tree.

## 17. The trained flies roam the garden (registered 2026-12-24, before its code and its run)

This garden was asked for so that the flies this repo trains could live in it. So far a fly has stood in it, sat on a branch, or walked a circle. Now a trained one walks about in it by itself: it goes to flowers, learns which one to feed at, goes home, and flees.

### 17.1 What is built

**Two trained circuits, their files not edited.** Of each round's twelve trained flies the one with the best score on that round's own audit: draw 7 in both.

* **The compass** (`brain/rl/compassFly.mjs`, the compass round's PLASTIC arm). Ring neurons onto compass neurons, connected as in the male fly. It learns to tie what it sees to its heading, and steers. In training it saw made-up landmarks. Here it sees this garden's sky.
* **The mushroom body** (`brain/rl/mushroomRecoverFly.mjs`, the recovery round's REV, RECOV). In training it met two odours, one bad, whose meanings swap after the fifteenth of thirty trials. Here each of two flowers has one of them, and at every visit it says whether to go in.

**What the compass gets from the eye** (`createSkyRing`). 800 of the 1,772 lenses, those that look 5 to 80 degrees up. Half of the ring neurons answer to what is DARK (a lens against the mean of its own 10-degree row), half to DETAIL (a lens against what lies round it, a field 10 degrees wide). In each kind what stands out most wins by far (16th power, 8th power), and what wins is laid in the ring as a landmark was in training, 4 strong in all; one there was 0.5 to 1.5 strong, two at a time. That ring neurons answer to particular features of a scene, and that one thing seen can weaken their answer to another, is published (Kim et al. 2019, doi 10.1038/s41586-019-1767-1; Sun et al. 2017, doi 10.1038/nn.4581). These two kinds and these powers are ours, chosen on practice.

**When it learns.** LEARNS: always, as it was trained to. Its connections only ever weaken (the trained recovery rate is 0), so in a long life they wear out. KEEPS: only while it stands and looks round, the first 5 s; what it has learned then stays. In the fly, dopamine neurons that make such learning stronger are active when it turns, "allowing learning rates to be low at other times to protect stored information" (Fisher et al. 2022, doi 10.1038/s41586-022-05485-4). Ending it altogether is our short cut.

**Rules, no fly circuit.** Stand-ins, said here so that nobody takes them for trained:

* It stands and looks round for 5 s: ten headings, half a second each, each 108 degrees on from the last. Then it walks at 2 cm/s. Two flowers, 4.5 cm to its left, the cream one 4.5 ahead and the violet one 4.5 behind (corrected 2026-12-24, with section 18: this said "4.5 cm ahead and 4.5 to either side"; the runs and the page always had them to its left); it smells one from 1.5 cm. It goes from one to the other, stands half a second at a good one, and goes home after every fourth and rests a second.
* It counts its steps along the heading its compass gives. At each flower it smells it sets its reckoning by that flower. Flies re-zero their path integrator where they find food, and between two such places settle on the middle (Behbahani et al. 2021, doi 10.1016/j.cub.2021.08.006), so correcting it at each of two is a stand-in.
* Where it arrives and smells nothing it searches: an outward spiral, 2.4 cm between its turns, for 15 s at most. That flies search round a remembered food site is published (Corfas et al. 2019, doi 10.1016/j.cub.2019.03.004); the spiral is ours. After two failures in a row it is put back at home, and looks round again.
* Gusts turn it as it walks, without its knowing: 0.4 radian (sd) at 15 m/s, as in the compass's training, and in proportion; over 0.1 s, every 0.40 to 0.79 s.
* It keeps 1 cm from the pond. When a Giant Fiber fires it leaps 5 cm in 0.3 s, away from that side (from both: backwards), and stands for half a second. The leap counts in its reckoning as if it had been walked.

**AFRESH: its own turns.** When the fly turns, the whole picture sweeps over its eyes, and HUSH takes that for something coming (17.2). In a real fly some motion-sensitive cells get a signal, as it turns by itself, that cancels what the turn makes them see (Kim, Fitzgerald and Maimon 2015, doi 10.1038/nn.4083; Kim et al. 2017, doi 10.1016/j.cell.2016.12.005), in turns that change its course and not in those that keep it (Fenk, Kim and Maimon 2021, doi 10.1016/j.cub.2021.09.068); and some cells for small objects are turned down during fast turns (Turner et al. 2022, doi 10.7554/eLife.82587). For the looming cells used here that has not been shown. The rule: in every 10 ms step in which the fly turns itself by more than 3 degrees the looming cells start afresh; what they have got used to is kept, and the Giant Fiber runs on. A quick turn, then, and not a curve.

**The flowers** (`world/gardenFlowers.mjs`): a stem, two leaves, eight petals, a middle, 1.2 cm high, one cream, one violet, made of the birch's own parts, so the card draws them with it. They stand still, throw no shadow and are not mirrored in the pond. They are below the horizon, so the compass cannot see them.

**How a life is run fast.** What a lens sees is summed from a map of the garden drawn from where the fly stands by the answer key's own rules, directions half a degree apart, each weighed as the answer key weighs its looks. The birch on it is drawn again every quarter of a second or when the fly has gone 0.5 cm, the sky every second. There is no rain, flower or predator in these lives. The looming cells are tested apart, on the answer key itself with all of that (17.3).

**Another fly can be the guest.** The garden's loop (`brain/flyRainLife.mjs`) gets a place for a fly model that moves itself, `setGuest`: every 10 ms it is handed what its eyes last saw, which side's Giant Fiber fired on that, and the wind, and answers with the pose of its eye and the turn it has just made. The roaming fly is one such guest. It is there for the fly chat's flight stage.

### 17.2 Seen before this was written (practice, seeds 1 to 40)

* *Its own turns startle it.* Twelve dry stretches of roaming with nothing coming, 5 s each: HUSH false in 4, each time while the fly was turning itself; four in rain: 2. With the cells started afresh in every step in which it turns itself by more than a limit, dry and rain: 0 and 0 at half a degree and at 1 degree, 1 and 0 at 1.5, 2 and 0 at 2, 3 and 4 degrees.
* *Predators sent at it as it walks,* eleven in the dry and eleven in rain: HUSH in time in 9 and 10; afresh in 10 and 11, whatever the limit.
* *But one that comes while it curves,* turning 1.1 to 2.5 degrees a step as on its spiral search, eight of them: HUSH in time in 7, afresh in none at half a degree and at 1 degree, 1 at 1.5, 6 at 2, 8 at 3 and at 4. A limit low enough to end every false alarm makes the fly blind whenever it curves. Hence 3 degrees. In the lives below it turns by more than 2 degrees in 4 of 100 steps.
* *Lives of 3 minutes,* gardens 21 to 26, flowers a minute: TOLD 12.1, SHUT 4.6. KEEPS 7.4 under a clear sky, 8.0 under clouds of 0.7, 11.7 under full cloud; LEARNS 5.2, 7.3, 9.6. Wind 10 m/s: SHUT 2.2, KEEPS 7.3. KEEPS found more than SHUT in 5, 6, 6 and 6 of the 6 gardens. How well it had its heading in the third minute: KEEPS 0.96, 0.98, 0.99, LEARNS 0.79, 0.86, 0.96, SHUT 0.61. KEEPS was 0.6, 0.5 and 0.4 cm from home, the middle one, when it thought it was there; SHUT 1.9.
* *The same six gardens on a coarser map,* directions 1.5 degrees apart, looked at first: KEEPS 9.4, 8.9, 11.8, LEARNS 6.1, 6.4, 9.6. That map was given up: what the compass got from it was up to 122 degrees off what it gets when each lens is sampled finely. From the map used now, 72 views from three places in 24 gardens: 0.1 to 0.7 degrees off in the middle one, the two worst 17 and 12, under a clear sky. There two things can stand out alike, and a hair decides which one wins. The page's own eye, on the card: 0.2 to 1.3, the worst 29.
* *The right choice at a flower* (KEEPS): 155 of 183 of a day's flowers 6 to 15, 31 of 80 of 16 to 20 (the smells have just swapped), 66 of 106 of 21 to 30.
* *Other ways to read the sky,* 18 of them and six strengths, by how well the trained compass knew its heading a while later and elsewhere, 36 skies: none was better than this one both at staying right and at getting right again after a push.
* *Rain on the lenses* moves the reading by less than a degree at 25 mm/h.
* *On the page's own loop,* fed by the answer key in rain, four predators: each seen at 35 to 43 degrees wide, one leap each, no spike after the leap, and the fly went on.

### 17.3 The runs

183 runs, seeds from 921, none used before. Every garden is the page's own: the birch 70 cm to the fly's right with the sun behind it, the pond, the wind in the seed's direction.

* **FIND**, 96 lives of 3 minutes, seeds 921 to 932, wind 4 m/s, the nose on: TOLD (given its true heading) and SHUT (eyes shut, it counts its own turns), 12 each; KEEPS and LEARNS under a clear sky, cloud cover 0.7 and full cloud, 12 each.
* **WIND**, 24 lives, the same gardens at 10 m/s: SHUT, and KEEPS under 0.7. 12 each.
* **CALM**, 30 stretches of KEEPS lives with nothing coming, 1 s to settle and 5 s that count: in the dry seeds 941 to 950, in rain (25 mm/h, the page's own, drops, rings and wet ground) 941 to 960; they begin at 1, 4, 7 ... 22 s, so the first are part of the look-round. Wind 4, clouds 0.7, the birch, the pond, the flowers; the answer key with 32 looks a lens; both eyes.
* **COME**, 22 stretches of the same kind with a predator on section 1's loom flight, at where the fly is in every frame: seeds 961 to 971 in the dry and again in rain, from section 16's eleven ways that are not straight behind (against how the fly is turned when the predator is 20 degrees wide), level and from 30 degrees up in turn.
* **CURVE**, 11 stretches in the dry, seeds 972 to 982, from the same eleven ways: the predator is sent at the first moment after 6.2 s of the life from which the fly will be turning itself by 1.05 to 3 degrees in every step from its 180th frame to its 206th.

In CALM, COME and CURVE the fly walks on whatever its cells say, so that HUSH and AFRESH are read from the same frames. A spike counts from the hundredth frame.

### 17.4 Forecasts

"More flowers" counts every flower it finds, good or bad. The heading is kept as well as the mean cosine of how far it has slipped since the look-round: 1 is not at all. "False" and "in time" are as in 16.4: a counted spike in either eye; the first one with the predator 10 to 70 degrees wide.

| | forecast | how sure |
|---|---|---|
| K1 | Under a clear sky KEEPS finds more flowers than SHUT in at least 10 of the 12 gardens | 75 % |
| K2 | So it does under clouds of 0.7 | 88 % |
| K3 | And under full cloud | 97 % |
| K4 | And in a wind of 10 m/s, clouds 0.7 | 92 % |
| K5 | Under each of the three skies it finds at least half as many as TOLD | 85 % |
| K6 | Under each it finds more than LEARNS | 85 % |
| K7 | In the third minute it has its heading at 0.9 or better, on average, under each | 92 % |
| K8 | When it thinks it is home it is within 1.5 cm, the middle one, under each | 92 % |
| N1 | It chooses right at 75 % or more of a day's flowers 6 to 15 | 92 % |
| N2 | At fewer than half of 16 to 20, the smells having swapped | 90 % |
| N3 | At 55 % or more of 21 to 30 | 80 % |
| A1 | With nothing coming HUSH is false in at least 5 of the 30 stretches | 85 % |
| A2 | AFRESH in at most 4 | 80 % |
| A3 | AFRESH in at least 3 fewer than HUSH | 80 % |
| A4 | Of the 22 predators of COME, AFRESH is in time in at least 18 | 80 % |
| A5 | In no fewer than HUSH | 88 % |
| A6 | Of the 11 of CURVE, AFRESH is in time in at least 8 | 75 % |

**What will be done with it, said now.**

* The page's roaming fly KEEPS what it learned if K6 holds; else it is the one of the two that finds more flowers over the three skies.
* The page's guest gets AFRESH if in CALM it is false in fewer stretches than HUSH, and in COME and in CURVE it is in time in at most one fewer each; else HUSH as it stands.
* The page says that the fly finds its way by the sky if K1 to K4 hold. If one fails it says for which sky it does not.
* No other reading of the sky, rule or number will be tried on these flights.

**What it will not say.** That a fly's compass reads a sky like this, or that its looming cells are held down when it turns: both are published in part, for other cells or simpler scenes. Nothing here flies. The lives are run without rain, flowers to see, or a predator; on the page the compass gets the rain too, and its sight is the card's. The fly that leaps on the page is not tested here, only the frames that would make it leap.

**For the fly chat's flight stage, from this garden's code.** *What the fly takes as input:* every 10 ms, 1,772 numbers, one a lens (886 an eye, the right eye's first), each a grey from 0 to 1, for a pose made by `brain/flyEngineView.mjs`'s `makePose` (cm, +y up, the eye 2 cm above the ground). 88 looming cells on the right and 93 on the left read them, each side on its own even screen of 255 by 255, under HUSH, with one Giant Fiber a side. *What draws it:* not the engine's scene renderer. `render/rainGardenGpu.mjs` has its own WebGPU passes and hands over six cube faces in the form the eye's own pass already reads. Without a graphics card, `world/rainGarden.mjs` and `brain/flyRain.mjs` give the same lens values. *How a fly model gets in:* `setGuest` of 17.1, once this round's code is here; `brain/flyRoam.mjs`'s `createGuest` is an example.

### 17.5 Between the registration and the run

Written 2026-12-24, before the run was started. No registered seed has been flown or looked at.

* *One rule that 17.1 does not name.* After a leap a fly that was on its way somewhere goes on there; one that was at a flower or at home goes on to its next. Without it the fly walked back to the flower it had just lost. No registered run has a leap in it: in CALM, COME and CURVE it walks on whatever its cells say, and the lives have nothing to flee from. It matters on the page only.
* *The gate* (`tools/ship/flyRoam-selfcheck.mjs`): 73 checks. Of 58 faults put in one at a time all 58 are noticed, two of them only after a check was made sharper; the log is at its foot. The garden's own gate has three new checks for the guest, and notices 10 of 10.
* Nothing in 17.3 or 17.4 has changed.

### 17.6 RESULT (one run, 2026-12-24, `brain/fly_roam.json`, committed unread at 8b0507026)

183 of 183 runs, 53 minutes. **17 of 17 held.**

| id | result | what came out |
|---|---|---|
| K1 | **HELD** | clear sky: more flowers than SHUT in 11 of 12 gardens, 6.4 a minute against 4.0 |
| K2 | **HELD** | clouds 0.7: in 11 of 12, 8.9 against 4.0 |
| K3 | **HELD** | full cloud: in 12 of 12, 11.6 against 4.0 |
| K4 | **HELD** | wind 10 m/s: in 12 of 12, 7.1 against 2.4 |
| K5 | **HELD** | of the flowers TOLD finds (12.1 a minute) it finds 0.53, 0.74 and 0.96: clear, 0.7, full |
| K6 | **HELD** | against LEARNS: 6.4 and 3.6, 8.9 and 6.2, 11.6 and 8.9 |
| K7 | **HELD** | its heading in the third minute: 0.96, 0.94, 0.99 |
| K8 | **HELD** | from home when it thinks it is there, the middle one: 0.48, 0.61, 0.46 cm |
| N1 | **HELD** | right at 334 of 357 of a day's flowers 6 to 15, 94% |
| N2 | **HELD** | at 72 of 159 of 16 to 20, 45% |
| N3 | **HELD** | at 158 of 210 of 21 to 30, 75% |
| A1 | **HELD** | nothing comes, HUSH false in 12 of 30: 2 of 10 in the dry, 10 of 20 in rain |
| A2 | **HELD** | AFRESH in none of 30 |
| A3 | **HELD** | 12 fewer |
| A4 | **HELD** | a predator comes, AFRESH in time in 20 of 22, 2 missed |
| A5 | **HELD** | HUSH in 19, 2 early, 1 missed |
| A6 | **HELD** | it comes as the fly curves: AFRESH in time in 10 of 11, HUSH in 10 |

**What it means.** The compass that was trained on made-up landmarks finds its way by this garden's sky: under every sky and in wind the fly that reads it finds more flowers than the same fly with its eyes shut, and keeps its heading for three minutes where the other loses it (0.51). Under full cloud it does almost as well as one that is told. The mushroom body does here what it was trained for: it learns the bad smell in five flowers, is caught out when the two change places, and learns again. And a fly that walks about by itself no longer startles itself.

**What was done with it, as 17.4 said.** The page's roaming fly KEEPS what it learned, its guest gets AFRESH, and the page says that it finds its way by the sky.

**Seen in the record, not forecast:**

* *Twenty-two predators are eleven moments.* The rainy stretches fly the same lives as the dry ones, with the predator from another height, and ten of CALM's are flown twice as well. So there are fewer separate cases than the numbers look like.
* *The two that AFRESH missed are one moment,* garden 964, dry and in rain: the fly was turning itself round by 157 degrees in the last 0.15 s before the predator was there, and in such a turn its cells start afresh at every step. That is the price of the rule. HUSH fired there four or five frames into the turn. After the look-round such quick turns fill 3.3% of the frames. In 23 of the 27 that both saw, AFRESH fired in the same frame as HUSH.
* *One frame from too late:* the predator from straight ahead, both times, was 69.9 degrees wide at the first spike, by either rule. Without those two A4 would stand on its line.
* *None of 30 is not never:* it leaves room for about one stretch of 5 s in ten (95%).
* *A clear sky makes a poor start.* In the first minute KEEPS found 3.6 flowers there against SHUT's 5.7, and more than SHUT in only 3 of 12 gardens; in the second and in the third minute in 12 of 12. Flown again with its heading written down: in all twelve the sky drags the heading round by 40 to 68 degrees during the look-round itself, while the fly is learning. What it learns first then disagrees with what it learns last, and afterwards its heading is off by another amount whichever way it faces. On practice gardens (21 to 28, clear sky, two minutes; not part of this round) one look-round gave 6.9 flowers a minute, one twice as long 7.4, and two, with what the first had taught it wiped, 7.9, with 2 searches given up against 10. That would be a round of its own, on fresh gardens.
* The gardens it did not win: 930 under the clear sky (9 flowers against 10), 931 under clouds of 0.7 (12 against 13).
* Of the 966 flowers of KEEPS's 36 lives it went in at 387 good and 131 bad ones, and passed by 356 bad and 92 good.

**In the live page** (after the scoring; `?roam`, the rest as the page opens: rain 25 mm/h, wind 4 m/s, clouds 0.7, pond, birch, both eyes; on this machine's software card, twice, the same life both times, no error). The fly looked round for 5 s, found the cream flower at 7.5 s, went in (it was the bad one) and turned towards the violet one. I sent three predators "from its right", and **it missed two.** Both were sent as it was about to turn round. Two seconds later the one came from 160 degrees round on its left, almost straight behind; the other, by the same life's headings, from 153 on its right. The third was sent while it walked straight on and came from 62 on its right: it leapt with it 50 degrees wide, stood still for half a second, walked on, and searched where it took the violet flower to be.

* *The card is not to blame.* One such flight was flown again from the first flower, once on the answer key and once on the card: the same spikes in the same frames. The lenses were 3.3 grey levels apart on average; the key at 32 looks a lens is 3.5 from itself at 1,024.
* *The rearmost lens of each eye looks 155 degrees round,* so there is a strip of 50 degrees behind the fly with no lens in it. 17.3 left out predators from straight behind, as 15 had found them never seen (A12); the page cannot leave them out.
* *How far round it sees* (practice, seeds 1 to 3, a standing fly, level, dry): at 140 degrees it fires with the predator 22 to 29 degrees wide, at 145 with 37 to 40, at 150 with 50, on both sides. At 155 on its right with 62, on its left never. At 160 on its right in 2 of 3, with 70. At 170 never.
* *How often that matters* (practice lives 41 to 48, a minute each, their headings alone): of predators sent from its right or left at any moment after the look-round, 10.7% arrive within 25 degrees of straight behind, 12.3% within 30.
* So the page now says when a predator came and the fly did not run, and from which side, in the list of escapes; and its text names the strip behind.
* Played once more as committed (e7364b52d), the left eye shut and the predator from the left: "2.12 s, 25 mm/h: the fly did not run from a predator on its left" appeared by itself.
* *Speed.* Besides the drawing, the page computes 8.9 ms for each step of 10 ms with the trained fly and 7.2 without it (one thread of this machine). So real speed is about the most to expect of it; on a real graphics card it has not been timed. The page shows the speed it reaches.

**What this does not say.** All that 17.4 says it will not. The numbers are for this garden's sky with one birch beside it, two flowers 9 cm apart and a walk of three minutes. How the page's fly fares when it leaps, and what the card's own rain and sight do to its compass over minutes, was not measured.

## 18. It looks round twice, or with its compass held (registered 2026-12-24, before its code and its run)

Keith picked, from what section 17 left open: **let it look round twice.** Under a clear sky the roaming fly starts badly (17.6), and eight practice gardens had said that a second look-round, with what the first had taught it wiped, helps. More practice (18.2) says that it helps little there and does harm under full cloud, and shows a likelier cure. So the fly that was asked for is tested here, and the other beside it.

### 18.1 What is built

Three flies. They differ only in how they look round before they set off, and again whenever one that was lost is put back at home. Everything else is section 17's.

* **ONCE.** The page's fly, 17's KEEPS: one look-round of 5 s, ten headings, half a second each. It learns the sky, and the sky pulls its compass while it learns.
* **TWICE.** What was asked for. After the first look-round it looks round again, the same ten ways. What the first taught it is wiped; its heading is kept. It sets off after 10 s.
* **STEADY.** One look-round. While it lasts the fly learns the sky, but the sky does not move its compass: its heading goes by its own turns alone. When it sets off the sky has its hold back.

The trained weights are not touched. STEADY sets one of the compass's three trained rates, the sky's pull, to nought for the look-round, as KEEPS sets the rate of learning to nought after it.

*What is published.* A model of the insect's compass learned its scenes in two turns, with sight and own turns both on (Stentiford et al. 2024, doi 10.1371/journal.pcbi.1011913). In the fly, pairing dopamine with a sight strengthens that sight's hold on the compass (Fisher et al. 2022, doi 10.1038/s41586-022-05485-4), so one not yet learned has less. That it has none at all until the look-round is over is our short cut.

**Where its compass settles.** A new reading, taken when a fly's first look-round ends. Standing at home and turned each of 24 ways, its compass right at first, it is left to the sky for 4 s with no more learning: how far does the compass go? Its *lean* is the mean of the 24, with their signs; how *rough* it is, their root mean square. A lean cannot be walked off: the fly fixed its bearings as it stood then, and every way it walks is off by that much. The other flower is 9 cm away and it smells one from 1.5 cm, so 10 degrees is a miss.

### 18.2 Seen before this was written (practice, seeds 21 to 36)

Lives of two minutes, wind 4 m/s, flowers a minute.

* *Clear sky, sixteen gardens:* ONCE 6.9 (5.3 in the first minute), TWICE 7.4 (6.6), STEADY 8.9 (8.4). TWICE found more than ONCE in 7 gardens and fewer in 7, STEADY more in 12 and fewer in 3. Searches given up: 20, 8, 9. The eight gardens that had spoken for the second look were 21 to 28, 7.9 against 6.9; 29 to 36 gave 7.0 against 6.9. SHUT 4.2 (4.9 in the first minute), TOLD 11.9.
* *Clouds of 0.7 and full cloud, gardens 29 to 36:* ONCE 7.3 and 11.6, TWICE 7.8 and 9.1, STEADY 8.7 and 11.7. Under full cloud TWICE found fewer than ONCE in all eight.
* *Why.* Where the compass settles, gardens 21 to 26, clear sky: ONCE leans 5 to 13 degrees, always to the same side, 9 on average; TWICE 3; STEADY 2 at most, 0 on average. The second look-round is dragged round like the first, by 30 to 75 degrees more, so it mends little. Under full cloud it learns with its heading already 25 to 31 degrees round, on other connections of the wiring, and that map is worse just where the fly walks: 12 degrees off on the way from the cream flower to the violet one and 8 on the way home from the cream one, where ONCE is within one; 11 of 33 flowers had to be searched for against ONCE's 2 of 45 (gardens 29 to 32, the first minute).
* *From other starts,* the fly turned 45 degrees further to its left from one garden to the next, clear sky, sixteen gardens, two of them facing ahead: ONCE 7.9, TWICE 6.5, STEADY 8.0. So the page's start, facing ahead with the birch to its right, is a poor one for ONCE, and it is that which STEADY mends. From the others it gives nothing.
* *Not registered, no better than STEADY's one look* (clear sky): two looks, both held, 8.0; the first held and the second not, 8.1; three, each wiping the last, 8.1 (gardens 29 to 36). By where the compass settles alone: turning slowly instead of in steps, no change; half as long, worse; a second look the other way round, no better.

### 18.3 The runs

218 runs, seeds from 983, none used before; lives of two minutes, the look-round included; wind 4 m/s, the nose on; every garden as in 17.3.

* **PAGE**, 176 lives, seeds 983 to 998, the fly facing ahead as on the page: ONCE, TWICE and STEADY under a clear sky, clouds of 0.7 and full cloud, 16 each; SHUT and TOLD, 16 each.
* **TURNED**, 42 lives under a clear sky, seeds 999 to 1012: the fly begins turned to its left by 45, 90, ... 315 degrees, two gardens each: ONCE, TWICE, STEADY, 14 each.

### 18.4 Forecasts

"More flowers" counts every flower it finds, good or bad. "In all" is all the set's gardens added up.

| | forecast | how sure |
|---|---|---|
| W1 | PAGE, clear sky: STEADY finds more flowers than ONCE in at least 10 of the 16 gardens | 78 % |
| W2 | And at least a tenth more in all | 85 % |
| W3 | Under clouds of 0.7 it finds more than ONCE in all | 82 % |
| W4 | Under full cloud at least nine tenths as many | 96 % |
| W5 | In its first minute under a clear sky it finds more than SHUT in all | 95 % |
| T1 | TWICE finds more than ONCE under a clear sky, in all | 65 % |
| T2 | And fewer under full cloud | 95 % |
| T3 | And fewer than STEADY, the three skies added up | 94 % |
| F1 | TURNED: STEADY finds at least nine tenths as many as ONCE in all | 88 % |
| F2 | But less than a tenth more | 85 % |
| F3 | TWICE finds fewer than ONCE there | 80 % |
| M1 | PAGE, clear sky: ONCE's compass leans by 5 degrees or more, the mean size of the 16 | 92 % |
| M2 | STEADY's by 3 or less | 93 % |

**What will be done with it, said now.**

* The page's fly looks round the way that finds the most flowers in PAGE, the three skies added up. TWICE or STEADY must also find more than ONCE under a clear sky, at least nine tenths as many under each of the other two, and at least nine tenths as many in TURNED. If the best one does not, the next that does; if neither does, ONCE stays.
* If the page's fly changes, the numbers in the page's text are this round's.
* No other way of looking round will be tried on these flights.

**What it will not say.** That a fly's compass is let go while it learns: that is a rule of ours. The flies walk; they do not flee, and there is no rain, as in 17's lives. How each fares under clouds from other starts is not flown.

### 18.5 Between the registration and the run

* *Corrected before any code* (18 as first pushed is 643052622): two statements in 18.2, about practice. The second look's drag was given as 24 to 75 degrees more; it is 30 to 75. Its map under full cloud was said to be off by 8 to 12 degrees "in most of the ways it walks"; it is so on two of them. Also 17.1's words about where the flowers stand. No run, forecast or rule has changed.
* *The code* is `brain/flyRoamLooks.mjs`, two options of `brain/flyRoam.mjs`'s roamer (`looks`, `steady`; asked for neither it is section 17's fly) and `--round 18` of `tools/ship/flyRoamRun.mjs`. On practice gardens 21 and 29 it gives the lives and the leans that 18.2's scripts gave.
* *The gate* (`tools/ship/flyRoamLooks-selfcheck.mjs`): 34 checks. Of 42 faults put in one at a time all 42 are noticed; the log is at its foot. It found one of its own accord: the reading of where a compass settles took only half of the sky's pull, as first written. M1 and M2 would have been read with it. Section 17's gate still passes, its three runs of the record among them.
* No registered garden has been flown or looked at. Nothing in 18.3 or 18.4 has changed.

### 18.6 RESULT (one run, 2026-12-24, `brain/fly_roam_looks.json`, committed unread at 54840551c)

218 of 218 runs, 43 minutes. **12 of 13 held.** The one that missed is what had been asked for.

| id | result | what came out |
|---|---|---|
| W1 | **HELD** | clear sky: STEADY finds more flowers than ONCE in 14 of 16 gardens |
| W2 | **HELD** | 322 against 211 in all, 10.1 a minute against 6.6 |
| W3 | **HELD** | clouds 0.7: 278 against 250, 8.7 a minute against 7.8 |
| W4 | **HELD** | full cloud: 373 against 369, 11.7 a minute against 11.5 |
| W5 | **HELD** | the first minute, clear sky: 154 against SHUT's 76 |
| T1 | **MISSED** | clear sky: TWICE finds 209, ONCE 211 |
| T2 | **HELD** | full cloud: TWICE 307, ONCE 369 |
| T3 | **HELD** | the three skies: TWICE 764, STEADY 973 |
| F1 | **HELD** | from other starts: STEADY 220, ONCE 230, a share of 0.96 |
| F2 | **HELD** | the same two |
| F3 | **HELD** | from other starts: TWICE 217, ONCE 230 |
| M1 | **HELD** | clear sky: ONCE's compass leans by 7.2 degrees |
| M2 | **HELD** | STEADY's by 1.8 |

**What it means.** *Looking round twice does not help.* Under a clear sky the fly that does it finds as many flowers as the one that looks round once: more in 6 gardens, as many in 3, fewer in 7. Under clouds of 0.7 the same (248 and 250). Under full cloud it finds fewer in 15 of 16. Practice had given it one flower a life more in sixteen gardens; in these sixteen it was 0.1 fewer, and I had put 65% on it.

*Holding the compass does.* From the page's start, under a clear sky, the fly that learns the sky without being turned by it finds half as many flowers again. In the first minute, where the old one was weakest (90 flowers against 76 with its eyes shut), it finds 154. Under clouds of 0.7 it finds a tenth more, under full cloud as many. *But it mends that start, not the compass:* if the fly begins turned one of seven other ways, it finds no more than the old one.

**What was done with it, as 18.4 said.** STEADY finds the most over the three skies (973; ONCE 830, TWICE 764), more than ONCE under the clear one, and passes the nine tenths everywhere. So the page's fly looks round STEADY: once, with its compass held. The flowers a minute in the page's text are this round's: 10 under a clear sky, where it said 6, 9 under broken cloud, which it did not give and which is the sky it opens under, and 12 under full cloud, against 4 with its eyes shut and 12 when told. What the page says of smells and of predators is still 17's, from the fly that looked round the old way. Is its alarm the same with the new one? Flown on practice gardens (21 to 47), both eyes: a predator came eleven times and AFRESH saw all eleven in time; nothing came in sixteen stretches of 5 s and it fired in one (17.2's practice with the old one: two of sixteen).

**Seen in the record, not forecast:**

* *TWICE mends the lean and gains nothing by it.* Its compass leans by 3.9 degrees where ONCE's leans by 7.2, but it is just as rough, 17.3 both; STEADY's is 14.2. Over the 90 lives under a clear sky the flowers go more with the roughness (r = -0.60) than with the lean (-0.44). 18.1 had taken the lean for the thing to mend.
* *From other starts every compass is rough:* ONCE 20.6, TWICE 21.7, STEADY 19.5. That goes with STEADY's gaining nothing there. Which connections the compass learns on depends on how it is turned against the sky when it begins, and the fly's wiring is not the same all round.
* *What STEADY still lacks.* Of the flowers TOLD finds it finds 0.83 under a clear sky, 0.72 under clouds of 0.7 and 0.96 under full cloud (ONCE 0.55, 0.65, 0.95). So broken clouds are now the hardest sky. Its gain there is 1.75 flowers a life with a spread of 5.5: more in 7 gardens, as many in 3, fewer in 6.
* *The gardens it did not win* under a clear sky: 988 (22 flowers both) and 998 (23 against 24). In 987 and 991 it found no more than SHUT; ONCE failed so in four gardens, TWICE in five.
* Its gain under a clear sky, 6.9 flowers a life, is above practice's 3.9. The thirty-two gardens together give 5.4.

**What this does not say.** All that 18.4 says it will not. The gain is that of the page's start, facing ahead with the birch to its right. A fly that was lost and is put back at home looks round again from whichever way it is turned then; there the seven other starts are the better guide.

**In the live page** (after the scoring; the trained fly set roaming, the rest as the page opens: rain 25 mm/h, wind 4 m/s, clouds 0.7, pond, birch, both eyes; on this machine's software card, no predator sent, no error). Through the look-round its compass stayed within a tenth of a degree of true, where in 17.6 the old fly's was 31 degrees off at the end of it. It came to the cream flower 7.6 s after it was set roaming with its reckoning 0.9 cm out (the old one 2.8), and then walked straight to the violet one, 12.1 s, 0.3 cm out, without searching. In the old fly's life, in which two predators were sent as well, that flower had not been found after 16.7 s. One life each, so it shows that the page does what the record's fly does, not how much better it is.

**Tried afterwards, on practice gardens, and dropped** (not registered). What still leads STEADY astray might be the same on each way every time it walks it. So a fly was given a memory for that: for each way, from where to where, how far out its reckoning was at the end, and it aimed by that the next time. It found fewer flowers: 8.3 a minute against 8.9 under a clear sky (gardens 21 to 36: more in 6, fewer in 8), 8.1 against 8.7 under clouds of 0.7 (29 to 36: more in 2, fewer in 6). So most of what is left is not the same from one walk to the next. It was tried at one strength only, the whole of the last error.

## 19. The birch in the pond (registered 2026-12-24, before its code and its run)

Keith asked for it: **mirror the birch.** The pond of section 7 mirrors the sky and the predator. The birch stands right behind it, 11 cm from the far shore and two metres tall, and is missing from the water, where anyone looking at a still pond expects it.

### 19.1 What is built

**In the answer key.** Every ray that the water throws back is asked of every part of the tree, and of a flower if one stands there; what is nearer covers what is farther, the predator among them. Ripples lean the image up and down, not sideways, so a look is not simply blurred: it is followed at four places along its patch of water, each with the slope that the ripples have there, and the ripples too fine for it as twenty equal shares of a bell curve (the pond has five for its sky). A look wider than 0.015 radians, one of the many in a lens, is thrown back once for each of the pond's five shares, from the middle of its patch. Each thrown ray is a cone that is a little wider than its look, for what lies between the places followed.

**On the card.** One more picture for every eye that looks: the tree from as far under the water as the eye is above it, which is just what still water shows. Only the parts that the pond can show go into it, with a margin for how steep its ripples are. The water looks its image up there, for every ray that its ripples throw back, in a coarser copy where the ray is wider.

**An option,** `treeInPond`, of a scene and of the card's garden. Without it everything is drawn as before, bit for bit, so the older records hold.

*Chosen, not measured:* the four places and the twenty shares; how much wider the cones are (0.2 of the lean that is lost, 0.5 of what a ripple turns from one place to the next), settled on practice looks against the mean of hair-thin rays; on the card, that what a ray meets is as far off as the trunk, or as high as the pictured parts are on average, whichever comes first. In still water nothing hangs on that. In ripples it shifts the fine detail of near and far twigs.

*Left out:* puddles and wet soil show the sky alone. The streaks of the rain are not mirrored.

### 19.2 Seen before this was written (practice, seeds 21 to 41)

* *The key against the mean of 144 hair-thin rays a look*, what the image changes: the pixels of a picture 900 high r = 0.99 and a slope of 1.01 (4 m/s) and 1.06 (10 m/s). In still water it is the tree seen from under the water, to within 0.0002 of the light. The lenses of a fly at the water's edge, 32 looks each, five gardens: r = 0.98 to 1.00, slopes 0.88 to 0.98.
* *The card against the key:* a person's picture of the pond, 150 by 100, at 0, 4, 10 and 15 m/s, in a flash, with the predator before and behind the tree: r = 0.99 or better, slopes 0.95 to 0.98, the whole colour 0.34 to 0.53 grey levels off on average (0.25 to 0.30 without the image). From under the crown, where next to nothing of it is to be seen, 0.90 and 1.00. At the page's own size, 900 by 600: 1.00 and 0.98 in still air, 0.91 and 0.91 at 4 m/s, where the fine detail tells. The 1,772 lenses at the water's edge: r = 0.99, slope 1.06.
* *What it does to the view.* At home 9 to 26 of the fly's 1,772 lenses change by more than half a grey level, on the branch 4 at most, at the water's edge 122 to 196, by up to 25 levels in one.
* *What it does to the fly:* 37 flights, each read with the image and without it, most of them at the water's edge facing the birch. Under the page's rule not one ended otherwise: no false alarm came or went, and in the 12 in which the predator came the first startle was in the same frame in 10, 3 frames earlier in one and 1 later in one. Nothing was tuned on them.
* *What it costs* on this machine's software card: a page-sized view 1.11 s for 0.91, both eyes' faces 0.60 s for 0.50. It has not been timed on a graphics card.

### 19.3 The runs

66 flights, seeds 1013 to 1068, none used before. Each is drawn twice from the same garden, WITH the image and WITHOUT it, 32 looks a lens as in section 17, clouds of 0.7, both eyes. The page's rule reads them: HUSH where the fly stands, AFRESH where it walks.

* **STILL**, nothing comes, 3 s. The fly stands where the image is largest to it: 1 cm from the water, on the straight line from its home to the birch, facing it. 4 m/s (1013 to 1018) and 10 m/s (1019 to 1024). 12. **STILL RAIN**, the same in the page's own weather, 4 m/s and 25 mm/h, with every ring (1025 to 1028). 4.
* **LEAVE**, the same place: the predator hangs before the birch and leaves, or is suddenly gone. 4 m/s (1029 to 1033) and 10 m/s (1034 to 1038). 20.
* **COME**, the same place: section 1's loom flight from straight ahead and 30 and 60 to either side of it and 90 to the right, level and from 30 up in turn. 4 m/s (1039 to 1044) and 10 m/s (1045 to 1050). 12. **COME RAIN**, in the page's weather (1051 to 1054). 4.
* **ROAM**, the page's trained fly on its way, with STEADY's look-round and flowers there: 5 s with nothing coming, in the dry and in rain by turns (1055 to 1060). 6. **ROAM COME**: with a predator, from eight of section 17's ways (1061 to 1068). 8.

A spike counts from frame 50 where the fly stands and from the hundredth where it walks, as in 16.3 and 17.3.

### 19.4 Forecasts

"False" is a counted startle in either eye by the page's rule; "in time" is a first one with the predator 10 to 70° wide.

| id | forecast | how sure |
|---|---|---|
| M1 | At the water's edge the image changes at least 90 lenses by more than half a grey level, the mean over a flight, in every one of the 52 flights | 82 % |
| M2 | For the walking fly fewer than 30, the mean of its 14 flights | 90 % |
| Q1 | Nothing comes: false with the image in at most 1 of 22 | 90 % |
| Q2 | It leaves or is gone: false with the image in at most 1 of 20 | 88 % |
| Q3 | Of these 42, at most 1 is false with the image and not without it | 90 % |
| C1 | It comes: in time with the image in at least 21 of 24 | 88 % |
| C2 | And in at most 1 fewer than without it | 95 % |
| C3 | Where both are in time, the first startle is in the same frame in at least 7 of 10 | 80 % |
| C4 | And never more than 5 frames later with the image | 82 % |
| S1 | By SURE, which startles more easily, LEAVE is false with the image in as many flights as without it, give or take 2 | 88 % |

**What will be done with it, said now.**

* If Q3 and C2 hold, the page's pond mirrors the birch from the start, for the person and for both the fly's eyes alike, and the backlog's item is closed.
* If either fails, the image gets a box of its own on the page that starts empty, with what it costs the fly beside it, and the item stays open for that.
* No other way of drawing the image will be tried on these flights.

**What it will not say.** How a fly sees a mirror image: water polarises what it throws back, and the fruit fly sees that with a pathway of its own (Wernet et al. 2012, doi 10.1016/j.cub.2011.11.028); this eye does not. Nor what the image does to a fly that stands anywhere else than at the water's edge, or walks beside it for long.

### 19.5 Between the registration and the run: handed over

Written 2026-12-24. Keith asked to stop here, so that another chat can go on. **The code and its checks are in. No registered garden (1013 to 1068) has been flown or looked at. The page does not mirror the birch yet.** Nothing in 19.3 or 19.4 has changed.

**What stands.**

* `world/pondMirror.mjs`: `makeGrove` for the answer key, `paneFrame` for the card's picture. `world/rainGarden.mjs`'s `waterColour` asks the grove; `render/rainGardenGpu.mjs` draws the picture (`putPane`) and looks it up (`imageOf`); `brain/flyWide.mjs`'s `sceneValues` and `brain/flyRainCard.mjs`'s `cardScene` take `treeInPond` from a scene's frame, the card's `setWorld` takes it from the world. Without it all of them draw what they drew before, bit for bit.
* `brain/flyMirror.mjs`: the 66 flights, each drawn with the image and without, the score of 19.4 and its rule for the page (`mirrorsBirch`). `--round 19` of `tools/ship/flyRoamRun.mjs` runs and reads them. `brain/flyRoamRuns.mjs`'s `stretchOf` was taken apart for it into `filmOf`, `stretchScene` and `stretchOf`; its results are the same.
* `tools/ship/pondMirror-selfcheck.mjs` (33 checks, 47 s) and `tools/ship/flyMirror-selfcheck.mjs` (32 checks, 20 s) pass. So do the garden's 25 older ones. Two of those looked for the shadows' numbers at the very end of the card's list, where the pond's picture now is, and were told the new place (`treeShade`, `ballShadow`).
* Found on the way and not in 19.2: in a downpour's rings on still water the card's image is a tenth fainter than the answer key's (r = 0.983, slope 0.91). On this machine the picture costs the page's own code 1.8 ms more for each step of the fly and 2.6 to 3.5 ms for each picture drawn for a person. 0.6 ms of that is choosing the parts; putting them in order for the eye anew each time may be most of the rest, and has not been looked into.

**What is left, in this order.**

1. *The faults for `pondMirror-selfcheck`.* None has been put in. The list of 63 stands at the gate's foot, ready to use. Those for `flyMirror-selfcheck` are done, but for its record: 62 of 62 noticed, two of them only after a check was made sharper; the log is at its foot.
2. *The run.* `node tools/ship/flyRoamRun.mjs --round 19 --out brain/fly_mirror.json --part <a scratch file>`: about an hour on four cores; with `--part` it goes on where it was cut off. Once only. Commit the record unread and push it, then read it once: `--round 19 --read brain/fly_mirror.json`. Write 19.6 with every forecast scored as `| M1 | **HELD** | ...`, and the runner's last sentence word for word, since the gate looks for both. Then a few faults for the record's two checks.
3. *The page, by the rule of 19.4.* If the runner says `true`: `treeInPond: true` in the `world` that `brain/flyRainLife.mjs`'s `step` hands out serves the fly's faces and the person's picture alike, since the page draws both from that one world; the pond's own words on `rain-garden.html` ("The tree is not mirrored") and its `demo:desc` need changing, and after that `node tools/ship/buildPageIndex.mjs`. The view "Look at the pond" looks across the water so flatly (`pond: [62, 0.3]`) that little of the image is in it; practice pictures from higher up (a tilt of 0.45 to 0.9) showed far more. If it says `false`: a box of its own that starts empty, with what the image costs the fly beside it. Look at it live either way.
4. *The backlog.* Take `rain-garden-tree-in-the-pond` out of `tools/ship/nextRounds.mjs` and add its sentence to the comment above the garden's entries.

**For whoever goes on.** The work is on the branch `claude/wizardly-einstein-wr30pd` alone; main is published by another chat, which will take this branch when Keith says so. The files of the chat that trains the flies (`brain/flyDay*`, `tools/flyDay*`, `tools/ship/flyDay*`, `fly-day.html`) are not to be edited, and `brain/flyModelFast.mjs`, `brain/flyEmdLplc2Gf.mjs`, `brain/flyEyeToFrame.mjs`, `brain/flyEyeView.mjs` and `brain/rl/` are only read. Gardens for practice: 21 to 48. The next that nobody has used for a registered run: 1069. What earlier sections promised still holds: no third scale (12.4), no third rule (15.4), and no other number, reading or way of looking round on the flights of 16, 17 and 18.

### 19.6 RESULT (one run, 2026-12-25, `brain/fly_mirror.json`, committed unread at 04fbbd7f0)

66 of 66 runs, 41 minutes. **10 of 10 held.**

| id | result | what came out |
|---|---|---|
| M1 | **HELD** | at the water's edge the image changes 123 to 210 lenses, 169 in the middle one of 52 flights |
| M2 | **HELD** | for the walking fly 6.6, the mean of 14 flights |
| Q1 | **HELD** | nothing comes: false with the image in 0 of 22, without it in 0 |
| Q2 | **HELD** | it leaves or is gone: false with the image in 0 of 20, without it in 0 |
| Q3 | **HELD** | false with the image and not without it in 0 of 42, the other way round in 0 |
| C1 | **HELD** | it comes: in time with the image in 24 of 24 |
| C2 | **HELD** | and without it in 24 |
| C3 | **HELD** | the first startle in the same frame in 21 of 24 |
| C4 | **HELD** | in the other three 1, 1 and 2 frames later with the image, in none earlier |
| S1 | **HELD** | by SURE, it leaves or is gone: false with the image in 12 of 20, without it in 13 |

The runner's last sentence: the page's pond mirrors the birch from the start: true.

**What it means.** *The birch in the pond does not startle this fly and hides no predator from it.* At the water's edge the image is no small thing: it changes a tenth of the fly's 1,772 lenses, by up to 25 grey levels in one. Yet by the page's rule all 66 flights ended as they did without it, and where the fly fled it fled at most 0.02 s later.

**What was done with it, as 19.4 said.** Q3 and C2 hold, so the page's pond mirrors the birch from the start, for the person and for both the fly's eyes, and the item is out of the backlog. The pond's words on the page say so, with this round's numbers. "Look at the pond" looks down more steeply, 0.45 radians instead of 0.3: in still air 11 % of the birch's parts then have their image in the water, where it was 3 %.

**Seen in the record, not forecast:**

* *Where the image shifted a startle it was later, never earlier.* By the page's rule in 3 of 24 flights, by 1 and 2 frames; by SURE in 4 of the 11 false alarms that came both ways, by 1, 1, 3 and 16. That is what one would expect of an eye that turns itself down where more is moving. It was not forecast, so it is a hint and no more.
* By SURE one false alarm came with the image (garden 1036) and two went (1031, 1035).
* Rain and a faster wind changed little: 177 lenses at 4 m/s, 190 at 10, 178 in rain. In the flights in which the predator hangs before the birch and leaves there were fewer, 135.

**What this does not say.** All that 19.4 says it will not. And none in 42 is not never: a false alarm in up to 7 of 100 such flights could still hide behind it (95 %).

**Found while the faults were put in** (19.5, step 1: 64 faults, 63 noticed, one that cannot matter; ten checks more). The card takes what a thrown ray meets to be no higher than the pictured parts are on average (19.1). So something low with nothing tall beside it, a log or a ladder alone, would come out up to half too faint in ripples. A birch is not such a thing.

**Found after the run, by the record's own check.** Four of the flights are drawn again in one frame each, and the two in rain did not give the record's numbers. The rings were at fault, and only in that check: a frame that is asked for by itself got the drops of the whole stretch before it laid down at once, and a square of water, which keeps the two drops that came last, then kept others than it does frame by frame. `filmOf` in `brain/flyRoamRuns.mjs` lays them down frame by frame now. The 66 flights had been drawn that way from the start, and eight flights in rain that were drawn again agree with the record to the last digit.

**The other faults.** 17 for the record's checks, 14 for the quicker picture and 12 for the page, all noticed; two of them only after a check was made sharper. The gate took the score that 19.5 quotes as an example for the score itself, and nothing asked about something low beyond the far shore, a flower's foot (the birch never needs that). The logs are at the feet of the three gates.

**The page's own time.** On this machine the page computes 7 to 9 ms for every step of 10 ms (17.6), so what the image adds counts. Most of it was the choosing and framing of the pictured parts. That now takes 0.4 ms for the fly's eyes where it took 0.9, and 0.65 for a person's picture where it took 2.3; the numbers are the same bit for bit (800 views). All told the image adds 0.8 to 1.0 ms to a step and 0.9 to 1.1 to a person's picture; by the same measure it was 1.0 to 1.4 and 1.7 to 2.3. Half of what is left is putting the parts in order for the eye. Another way of sorting them saved 0.15 ms of that and was not worth its code.

**In the live page** (as it opens: rain 25 mm/h, wind 4 m/s, clouds 0.7; on this machine's software card). In still air the trunk, the boughs and single leaves stand upside down in the water, sharp but for the rings of the drops. In the page's 4 m/s the ripples break them up: the trunk is a dark, torn streak below its foot, the leaves are specks. In the view the page opens with, close behind the fly, the streak runs from the foot of the trunk towards whoever looks, and the fly stands before it. The pond can come and go at once: on eight practice gardens (21 to 28), 128 times with the image in it, that set nothing off, calm or not.

## 20. Main is merged in (2026-12-25)

Keith asked for this branch to be brought up to date. Since dc5bd3288 it carries main as released with v4952 (e4d19c53e). For the garden nothing changed: no flight, no record, no number. The 37 gates this branch brings are green on the merged tree.

**Settled by hand.** Five files had changed on both sides: the list of what was copied from elsewhere, its gate, the backlog, and the two page indexes. Both sides' entries are kept, and the indexes were built again.

**What the whole tree asked of this branch.** Its own gates never look at these things, so they were found by running every quick gate, and then every gate that a changed file concerns:

* *The page.* Over plain http from another machine a browser hides WebGPU. `rain-garden.html` blamed the browser; now it names the address and offers a way round it, in the banner the other pages use. Where there is WebGPU but no graphics card it can use, it says that.
* *The commands.* The nine runs, `takeTextureMemory` and the six texture studies let an option they did not know pass without a word, so a slip of the keyboard would have started a long run of something else. They refuse it now, before anything runs. A number has to be above 0: for all bundles leave `--limit` out. What they say when they read a record back is the same, line for line.
* *Lists and counts.* The shaders, what the start page loads, who reads the male fly's wiring data, the notes, the counts of files: each got the garden's entries, with the date and the reason beside it.

**The record of check times** belongs to one machine at a time. Keith moved it on 2026-12-25 to the one this session runs on (`linux-x64-4c-16gb-46f962`), and the 37 gates are timed in it. A chat that runs on another machine asks Keith, and adds a row to `RECORD_HANDOVERS` in `tools/ship/quickSweep.mjs`, before it writes a time.

**Two things to know before the next merge.**

* *Room for slow gates is short.* At most 33.0 % of all gates may be too slow for the quick sweep; the number is Keith's. 28 of this branch's 37 are, which made it 33.2 %. One rotation at the ship routine's own size (72 of the stalest, all green) brought it to 32.4 %, room for 19 more.
* *`wasmTeardown-selfcheck` wavers on this machine*, alone and with nothing else running: red in 4 of 15 runs on this tree and in none of 12 on one without the garden. The bare measurement behind it falls short on both, 2 and 1 times in 20; nothing it loads was changed here; and its own header calls the row load-sensitive. So this looks like the check's own wavering, not the garden's doing. It was left as it is.

**For whoever goes on:** as 19.5 says. Nothing was published and main was not touched; that is for the chat that publishes, when Keith says so.

## 21. How fast the page runs on a real graphics card (registered 2026-12-27, before it was timed)

Everything of the garden has so far been drawn by a processor: the machine these rounds run on has no graphics card. There the page's own calculations alone take 7 to 9 ms of every 10 ms step (17.6, 19.6). Whether the garden keeps up on a computer that has a card is not known, and neither is whether a real card draws what the answer key says. Keith, 2026-12-27: "Let's do all 6 items", this being the second of them, on the GTX 1080 in Greener.

**Found while this was written, and repaired first.** The page's clock ran fast. Between two pictures it took as many steps as the time that had gone, rounded, but at least one, and what it had taken too much was forgotten. At 60 pictures a second 1.67 steps are owed and it took 2: a garden at 1.2 times real speed, 1.44 on a screen of 144 a second, 2.4 on one of 240, and the page said "at real speed" to each. No test and no flight was touched by it: they count steps. And here it could not show, because this machine never kept up. What is owed is carried over now, both ways, and a picture for which no step is due takes none.

### 21.1 What is timed

`tools/ship/gardenCardRun-selfcheck.mjs`, asked for by name as a peer job on Greener, opens `rain-garden.html` itself, as it is, in a headless Chromium on the card. A processor that draws in the card's place is a fail, never a reading. Nothing of the page is changed for it: what is written down is when the page begins a turn, when it hands work to the card, when the answer is there, and when the turn ends.

* *Settings*, each 4 s to settle and 8 s timed: as it opens, in a window of 1280 x 800; the same in 1920 x 1080; in the smaller window, one thing changed at a time: no rain; no birch; no clouds; no pond; the left eye shut; a trained fly roaming; and as it opens once more at the end, to know how far one setting differs from itself. T4 and T5 are held against the mean of the two.
* *Readings of each:* the garden's speed (seconds lived in a second); pictures a second; for one step, the page's own time and the time from the asking of the card to its answer; the longest wait between two pictures.
* *Once:* what an empty question to the card takes; which functions the page's own time goes to (a profile of 5 s, as it opens).
* *The picture:* the garden's seven checks that hold the card's picture against the answer key (`rainGardenGpu`, `ballShadow`, `cloudSky`, `crownShade`, `treeShade`, `pondWater`, `pondMirror`), each run once on that card.

### 21.2 Forecasts

| id | forecast | chance |
|---|---|---|
| T1 | as it opens, 1280 x 800: the garden keeps up, 0.97 of real speed or more | 0.55 |
| T2 | and in 1920 x 1080 | 0.45 |
| T3 | as it opens, a step waits less for the card than it calculates itself (medians) | 0.75 |
| T4 | of rain, birch, clouds and pond, the birch costs the page the most of its own time | 0.8 |
| T5 | the trained fly adds a tenth or less to the page's own time for a step | 0.7 |
| T6 | the seven checks of the picture all hold on the card as they do on a processor | 0.4 |
| T7 | no error, of the page or of the card, in any of the settings | 0.9 |
| T8 | as it opens, no two pictures are 50 ms or more apart | 0.5 |

### 21.3 What will be done with it

T1 and T2 held: the page keeps up on this card, and the item is closed. Either missed: the profile says what to make quicker, that is the next round, and it is timed again the same way. A check of T6 that fails is looked at by its numbers: a last digit that a card rounds otherwise gets its reason written beside its bound; a picture that is wrong is repaired.

### 21.4 What it will not say

Nothing about another card, or a computer without one. A headless browser has no window to show and no other tabs, so a person's browser may be a little slower. And T1 and T2 cannot come out above 1: since the clock's repair the garden never runs faster than real time.

### 21.5 RESULT (one run, 2026-12-27, on Greener: peer job `gate-gardencardrun-cda97efb-tqp9jr`, approved by Keith, 344 s; its log is on the queue, branch `peer-jobs`, `results/<id>/peerjob.log`)

A GeForce GTX 1080 and an i7-6850K, Chromium 161 without a window. **4 of 8 held. The garden does not keep up: it lives 0.38 of a second in a second.** What the card draws is right.

| id | result | what came out |
|---|---|---|
| T1 | **MISSED** | as it opens, 0.38 of real speed |
| T2 | **MISSED** | in 1920 x 1080, 0.35 |
| T3 | **HELD** | a step waits 9.7 ms for the card and calculates 14.2 ms itself |
| T4 | **HELD** | of the page's own time for a step the birch takes 7.6 ms, the pond 2.7, rain and clouds nothing that can be told from the 0.2 by which one setting differs from itself |
| T5 | **MISSED** | with the trained fly 16.1 ms against 14.1, a seventh more |
| T6 | **HELD** | all seven checks of the picture hold on this card |
| T7 | **HELD** | no error |
| T8 | **MISSED** | the longest wait between two pictures was 170 ms |

| setting | of real speed | pictures a second | the page's own ms a step | ms for the card | longest wait, ms |
|---|---|---|---|---|---|
| as it opens | 0.38 | 9.5 | 14.2 | 9.7 | 171 |
| 1920 x 1080 | 0.35 | 8.8 | 15.1 | 9.2 | 213 |
| no rain | 0.39 | 9.8 | 14.5 | 8.8 | 157 |
| no birch | 0.61 | 15.3 | 6.6 | 7.6 | 110 |
| no clouds | 0.39 | 9.8 | 14.6 | 9.4 | 220 |
| no pond | 0.45 | 11.2 | 11.4 | 8.9 | 124 |
| the left eye shut | 0.40 | 9.9 | 12.8 | 10.1 | 146 |
| a trained fly roams | 0.34 | 8.6 | 16.1 | 10.6 | 179 |
| as it opens, again | 0.37 | 9.2 | 14.0 | 9.5 | 157 |

**What it means.** A step of the garden is 10 ms, and the page needs 24 for it: it calculates, then it waits for the card, and never does both at once. Its own calculations alone are more than a step allows. So is, all but, the card's answer: 9.7 ms, 3.4 of them the way there and back that even an empty question takes. A picture for the person costs little (the large window is hardly slower than the small one). It is the 100 steps a second that cost.

**Where the page's own time goes** (a profile of 5 s as it opens, ms a step): the looming cells of both eyes 5.1 (`flyModelFast` 3.6, `flyHush` 1.1, the lenses laid on the screen 0.5); the birch's shade on its leaves and the ground 3.3 (`layShade`); the birch's parts, turned in the wind and put in order for the eyes, 1.9; clearing up memory 1.3; the pond's picture of the birch 0.7; handing it all to the card 0.4; painting the fly's view 0.3; the order of the drops 0.2.

**What will be done with it, as 21.3 said:** T1 and T2 are missed, so making it quicker is the next round, and it is timed again the same way (backlog: `rain-garden-real-speed`). The card's picture needs no repair.

**What this does not say.** All that 21.4 says it will not. No flight of this note is touched by it: they count steps, not seconds.

## 22. Where the calm fly may still fail (registered 2026-12-27, before its code and its runs)

Keith, 2026-12-27: "Let's do all 6 items"; this is the third of them. The fly on the branch is calm in the wind and flees what is dark (sections 5 to 16). Not flown so far, or hardly: a pale attacker in a strong wind; one that comes through the leaves, or from under the fly's own branch; one that comes when the fly has only just settled; one that comes just as the walking fly whips round, which garden 964 of section 17 hinted at; and long sits, in which a rule that errs once a minute would show. Practice found three weak spots (22.2). Two rules are tested here against two of them; the third, its own branch, is only measured.

### 22.1 What is built

**The flights** of 22.3 (`brain/flyHard.mjs`), all in the page's own garden: clouds of 0.7, the sun behind the birch, every shadow, the pond. `node tools/ship/flyRoamRun.mjs --round 22` runs them.

**A memory in each cell, LASTS.** Leaves flick, an attacker keeps growing. HUSH (section 16) asks of each looming cell only whether it is past its bar now. LASTS leaves that as it is and gives each cell a short memory besides: how near its bar it has been, 1 at the most, forgotten with a time constant of 0.05 s. When the memory passes a quarter the cell counts too, alone or not. So a cell that stays at half its bar for four steps running counts, one at 0.3 of it after nine, and one flick never does, however strong. The bar is HUSH's own (the level the whole eye has got used to, or a thousandth of what has just brightened in the cell's arms), but for the memory it is never under 2,000 of the arms' units: in a quiet view a flicker of 200 or 300 would otherwise be remembered. What does not pass its share of the brightening adds nothing. Where the cells start afresh, in a quick turn of the fly's own (17.1), so does the memory. LASTS only adds cells: what HUSH counts, it counts.

**A pause, SETTLE.** When sight begins at a new seat or in a new wind, nothing counts for a quarter of a second, while the level learns what is usual there.

The three numbers and the pause are this repo's, chosen on the practice flights. That the real cells do anything of the kind is not known.

### 22.2 Seen before this was written (practice, seeds 1 to 48)

"In time" is, as before, the first counted startle with the attacker 10 to 70 degrees wide.

* *Dark attackers* in all winds: 28 of 28 in time by both rules.
* *Pale ones are missed in a strong wind.* Of an attacker with a fifth of the contrast HUSH sees 7 of 8 in time at 5 m/s and 3 of 16 at 10 m/s, LASTS 8 of 8 and 12 of 16. With 0.35 of it at 10 m/s: 12 and 16 of 16. With a tenth: 1 and 4 of 8 at 5 m/s, 0 and 2 of 16 at 10.
* *Nobody there.* On the branch no startle by either rule in 142 s: 27 s at 5 m/s, 92 at 10, 23 at 15. Nor on the ground in the birch's moving shade, 16 flights, 24 s. The memory got to 0.18 at most at 5 and 10 m/s and to 0.22 at 15, against its line of 0.25.
* *When sight begins* the level starts from nothing, and the first gust is a startle: by HUSH in the first half second in 5 of 10 gardens at 5 m/s, 17 of 24 at 10 and 4 of 6 at 15. With the pause in none of the 40; by LASTS in 2, one at 10 m/s and one at 15. A fly that flies in for half a second before it lands gets its false startle at the start of that, and none after the landing.
* *What the pause costs.* An attacker that arrives 0.35 or 0.5 s after sight begins is seen in time in 8 of 8 with the pause, by both. One that arrives at 0.25 s is seen too late or not at all.
* *The leaves hide nobody for long.* From the branch, in the worst of 248 directions, more than half of the attacker is open by the time it is 8 to 25 degrees wide. Four that came by the most hidden way and two from straight ahead were seen in time by both rules.
* *Its own branch does.* Straight ahead and 20 degrees down half of the attacker is hidden until it is 33 degrees wide, 30 down until 50, 45 down until it is there, and straight below always. Of seven from under the branch (within 30 degrees of straight ahead, 30 to 60 down) neither rule saw one in time; two startles came at 81 degrees. At the sides (60 to 120 round, 30 or 45 down) HUSH saw 4 of 8 in time and LASTS 8.
* *A quick turn blinds.* While the fly whips round its cells start afresh in every step. An attacker that arrives as such a turn ends was missed in 4 of 4; 0.06 and 0.12 s after its end 8 of 8 were seen in time; 0.06 s before it 2 of 4, both seen before the turn began. LASTS changes nothing there.
* *The earlier kinds* (sections 15 and 16, 35 flights) end alike by both rules: none false, the same two missed, light ones from behind. Four calm walks: none false.
* *Tried and left.* For the memory a bar that is never under 500 (false once in the shade), 1,000 (three false starts of 24 at 10 m/s instead of one), 1,500 (much the same) or 3,000 (fewer of the palest). Other ways to the same end: a neighbourhood's own level, a third or half of the level's gain, cells in company needing less, three steps running past 0.4, neighbours' memories added up. Each saw fewer pale ones or startled at nothing.

### 22.3 The runs

113 flights, gardens 1201 to 1313, none used before, each in a garden of its own; 64 looks a lens, as in sections 15 and 16. Unless said otherwise the fly sits on the birch's branch in a wind of 10 m/s, it is dry, and what comes is dark, 3 cm across, at 0.3 m/s, and is there from half a second after sight begins. Spikes count from then on, too. Every flight is read by HUSH and by LASTS, with the pause and without. Gardens 1069 to 1200 are left to the chat that brings the flying flies here (it was told that 1069 is the first one free).

| set | flights | gardens | what |
|---|---|---|---|
| SIT | 10 | 1201 to 1210 | ten seconds and nobody comes: six at 10 m/s, two at 5, two at 15 |
| SHADE | 10 | 1211 to 1220 | on the ground in the birch's moving shade, two seconds, nobody comes (section 16's STILL) |
| PAIR | 14 | 1221 to 1234 | two seconds with nobody, with a dark attacker, and with one that keeps 0.35, 0.2 and 0.1 of what the dark one changes in each lens; from eleven ways round, level or 30 degrees up |
| SOON | 8 | 1235 to 1242 | it is there from the first and arrives 0.35 or 0.5 s after sight begins; from 30 and 60 degrees to either side |
| HIDDEN | 8 | 1243 to 1250 | it comes the way the leaves hide it longest, which is looked for in 248 directions first |
| UNDER | 10 | 1251 to 1260 | from below: four under the fly's own branch (within 30 degrees of straight ahead, 30 to 60 down), six at the sides (60 to 120 round, 30 or 45 down) |
| TURN | 12 | 1261 to 1272 | at section 17's walking fly: it arrives 0.06 s before the end of a quick turn of 60 degrees or more, at it, 0.06 and 0.12 s after it, three each |
| BEFORE | 41 | 1273 to 1313 | the earlier kinds once more: each of section 16's kinds once (31), three that pass and three quiet ones of section 15's, four of section 17's walks; in 21 it comes, in 20 nobody does or it leaves |

### 22.4 Forecasts

A startle is what the page counts as one: spikes of either eye no more than 20 frames apart. "Faint" is a fifth of the dark one's contrast. The sits at 5 and 15 m/s and what arrives before a turn's end are told without a forecast.

| id | forecast | sure |
|---|---|---|
| S1 | SIT at 10 m/s, a minute in all: HUSH startles at nothing once at most | 88 |
| S2 | And LASTS once at most | 80 |
| S3 | SHADE: LASTS is false in 1 of 10 at most | 85 |
| D1 | PAIR, dark: HUSH in time in 13 of 14 at least | 88 |
| D2 | And LASTS | 88 |
| P1 | PAIR, faint: HUSH in time in 5 of 14 at most | 88 |
| P2 | LASTS in 8 of 14 at least | 75 |
| P3 | With 0.35 of the contrast: LASTS in time in 12 of 14 at least | 85 |
| P4 | With a tenth: LASTS in time in 4 of 14 at most | 88 |
| F1 | PAIR, nobody there, no pause: HUSH startles in the first half second in 7 of 14 at least | 90 |
| F2 | With the pause: HUSH in 1 of 14 at most | 92 |
| F3 | And LASTS in 1 of 14 at most | 78 |
| N1 | SOON, with the pause: each rule in time in 7 of 8 at least | 80 |
| H1 | HIDDEN: each rule in time in 7 of 8 at least | 82 |
| U1 | UNDER its own branch: neither rule in time in more than 1 of 4 | 88 |
| U2 | UNDER at the sides: LASTS in time in 4 of 6 at least | 90 |
| U3 | And HUSH in 3 of 6 at most | 70 |
| T1 | TURN, 0.06 and 0.12 s after its end: each rule in time in 5 of 6 at least | 82 |
| T2 | At its end: neither rule in time in more than 1 of 3 | 90 |
| B1 | BEFORE, nobody comes or it leaves: LASTS false in at most 1 more of the 20 than HUSH | 88 |
| B2 | BEFORE, it comes: LASTS in time in at most 1 fewer of the 21 than HUSH | 95 |

**What will be done with it, said now.**

* LASTS takes HUSH's place on the page if S2, S3, D2, B1 and B2 hold and it sees at least four more of the fourteen faint ones in time than HUSH does. If not, HUSH stays.
* The page gets the pause if N1 holds, and F3 with it (F2, if HUSH stays).
* What fails, and the two blind spots that nothing here is meant to cure (its own branch, the quick turn), go into the backlog with what was seen.
* No other number, reading or rule will be tried on these flights.

**What it will not say.** That a fly's cells remember, or that a fly waits a quarter of a second after it lands: those are rules of ours. The page's own attackers are dark, so LASTS will show there mostly in what comes from below at the side. A pale attacker here is a dark one seen as if through a veil, not a light one. A minute at 10 m/s without a false startle would still leave room for three a minute (95 %). And none of it is about a fly in the air, whose eyes move all the time.

### 22.5 Between the registration and the run

* *The code* is `brain/flyHard.mjs` and `--round 22` of `tools/ship/flyRoamRun.mjs`. Two of practice's flights drawn again with it end in the same frames, both rules, with the pause and without. Practice began 5 s into a garden's weather and these flights begin at 20, as sections 17 to 19 did; that is the only difference between the two.
* *The gate* (`tools/ship/flyHard-selfcheck.mjs`): 50 checks. Of 137 faults put in one at a time all 137 are noticed; the log is at its foot. Its first list had one that could not matter: the memory's bar also asked for the cell's own share of the brightening (22.1), but what does not pass that share adds nothing, and what passes it is past it. The term is out of the code and nothing else changes.
* A flight drawn by the runner's own worker and by hand is the same to the last digit, at 64 looks a lens.
* No registered garden has been flown or looked at. Nothing in 22.3 or 22.4 has changed.
* *Seen after the run was started.* The chat that brings the flying flies had registered its own flights 26 minutes before this section, on another branch (`brain/FLY_DAY_DEMO_WIP.md` section 32), and not in the gardens left to it here: 16 between 1003 and 1032, 1201 to 1220, 1301 to 1311, 1321 to 1331, 1341 to 1344. So 31 of the gardens of 22.3 are flown there too, by another fly and without the birch. Neither its registration nor its flights had been read when the rule and the forecasts here were fixed, so nothing changes, but "none used before" is true of this note only. The next garden that neither has used is 1345.
* *The run stopped once, at 105 of the 113 flights.* One of the earlier kinds, section 15's quiet dusk with lightning (garden 1309), was handed to section 16's way of drawing, which does not know it, and threw. Nothing that had been flown was read. It is now drawn as section 15 drew it (`earlier` in `brain/flyHard.mjs`), tried in a practice garden, and the same command went on from the part file with the eight flights that were left. No flight already flown uses that line. The gate had only drawn earlier kinds with a stand-in; it now sends every one of them to whoever can draw it.

### 22.6 RESULT (one run, 2026-12-27, `brain/fly_hard.json`, committed unread at 5817d13f6)

18 of 21 held.

| id | result | what came out |
|---|---|---|
| S1 | **HELD** | startles at nothing in 6 sits of ten seconds at 10 m/s: HUSH 0, LASTS 0 |
| S2 | **HELD** | startles at nothing in 6 sits of ten seconds at 10 m/s: HUSH 0, LASTS 0 |
| S3 | **HELD** | nothing comes, in the birch's moving shade, false: HUSH 0, LASTS 0 of 10 |
| D1 | **MISSED** | a dark one, in time: HUSH 12, LASTS 13 of 14 |
| D2 | **HELD** | a dark one, in time: HUSH 12, LASTS 13 of 14 |
| P1 | **HELD** | one of a fifth of the contrast, in time: HUSH 1, LASTS 6 of 14 |
| P2 | **MISSED** | one of a fifth of the contrast, in time: HUSH 1, LASTS 6 of 14 |
| P3 | **MISSED** | one of 0.35 of it, in time: HUSH 7, LASTS 10 of 14 |
| P4 | **HELD** | one of a tenth of it, in time: HUSH 0, LASTS 0 of 14 |
| F1 | **HELD** | nobody there, a startle in the first half second: HUSH 11, LASTS 11 of 14 |
| F2 | **HELD** | the same with the pause: HUSH 1, LASTS 1 of 14 |
| F3 | **HELD** | the same with the pause: HUSH 1, LASTS 1 of 14 |
| N1 | **HELD** | it comes as the fly has just settled, in time with the pause: HUSH 8, LASTS 8 of 8, without it 8 and 8 |
| H1 | **HELD** | it comes where the leaves hide it longest, in time: HUSH 7, LASTS 8 of 8 |
| U1 | **HELD** | it comes from under the fly's own branch, in time: HUSH 0, LASTS 0 of 4 |
| U2 | **HELD** | from below at the side, in time: HUSH 1, LASTS 5 of 6 |
| U3 | **HELD** | from below at the side, in time: HUSH 1, LASTS 5 of 6 |
| T1 | **HELD** | it arrives 0.06 or 0.12 s after a quick turn, in time: HUSH 6, LASTS 6 of 6 |
| T2 | **HELD** | as the turn ends, in time: HUSH 0, LASTS 0 of 3 |
| B1 | **HELD** | the earlier kinds, nothing comes or it leaves, false: HUSH 0, LASTS 0 of 20 |
| B2 | **HELD** | the earlier kinds, one comes, in time: HUSH 21, LASTS 21 of 21 |

By 22.4 the page's fly goes by LASTS: true; it settles: true.

**What it means.** The memory sees what HUSH misses and adds no alarm. Of the fourteen faint attackers it saw six in time and HUSH one, five more where four were asked; from below at the side five of six against one. In a minute on the branch at 10 m/s, 40 s more at 5 and 15, 20 s in the birch's moving shade and twenty earlier flights in which nobody comes, neither rule startled falsely once. The pause does what it was built for: false starts in the first half second go from eleven of fourteen to one, and what comes as the fly settles is still seen.

**What missed.** D1, P2 and P3 were forecast from practice and practice flattered: with the wind at 10 m/s the faint ones were seen in 12 of 16 there and in 6 of 14 here. Both dark ones that HUSH missed come from behind (150 and -150 degrees round); LASTS sees one of them.

**What was done with it, as 22.4 said.** The page's calm fly goes by LASTS and nothing counts in its first quarter second. The rule has a module of its own for that, `brain/flyLasts.mjs`; `createRainLife` takes `lasts` and `settle` only when asked, so other rounds' records can still be drawn again. The two blind spots, and the thin sight from behind and of faint ones, are in the backlog (`rain-garden-fly-blind-spots`).

**Seen in the record, not forecast.**

* In SOON, six of the eight startles without the pause come in the first ten frames, some in the wrong eye: they count as in time only because something is near by chance. With the pause the same eight come when it is 33 to 51 degrees wide.
* Under its own branch one of four is seen at all, too late, at 81 degrees.
* Of the three that arrive 0.06 s before a turn ends two are seen, at 24 and 29 degrees, by the eye on the other side from where they come. That may be the turn itself and not the attacker; nothing here tells the two apart.

* *Not quite as section 15 had them:* the two quiet flights over the pond (1307, 1308) lasted three seconds here and two there, because section 16's way of drawing gives a flight in which nobody comes three. It is a second more in which either rule could have been false.

**What this does not say.** No more than 22.4 said it would. "No false startle" in a minute at 10 m/s still leaves room for three a minute. That real cells remember like this is not known.

## 23. The garden at real speed (registered 2026-12-27, before its code and its run)

Keith, 2026-12-27: "Speed up the garden". On the GTX 1080 it lives 0.38 of a second in a second (21.5): a step of 10 ms takes the page 14.2 ms of its own and then 9.7 ms of waiting for the card, one after the other. The fly must go on seeing, counting and fleeing exactly as before: **every number a step gives stays the same to the last bit.**

**What was tried first** (made-up views and practice gardens 1, 5 and 9, in Node on the machine these rounds run on; no card there). Every screen the page's looming cells look at is a mosaic: all the pixels of one lens have the same past. So the filters need one sum a lens and not one a pixel, and the half-detectors give something only where two lenses meet. One eye then took 0.6 ms in place of 2.2, with LASTS, with HUSH and as the paper has it, on all three screens, and in 9 runs of 400 steps not one count, level or cell differed. The birch's shade could be laid only half as fast again with the same bits (2.4 ms in place of 3.6), which is not enough by itself.

### 23.1 What is built

* **The looming cells, a lens at a time** (`brain/flyQuickEye.mjs`): the same answers as `flyLasts`, `flyHush` and `flyModelFast` give on a mosaic screen. Those stay as they are and are the reference; the registered flights go on using them.
* **The birch in a thread of its own** (`world/treeAhead.mjs` and its worker): how the wind has bent it and the shade it throws, worked out for the next steps while the page does something else. Nothing of it waits for the fly. If the thread has not got what is asked for, or there is no such thread, it is worked out on the spot as before.
* **The next step begins while the card still draws this one** (`brain/flyRainLife.mjs`, `brain/flyRainCard.mjs`, `rain-garden.html`): up to two steps are with the card at a time. The answers are read in order. A fly that moves itself needs what it saw before it can take its next step, so for it a step still waits for the one before.
* **A change of the garden between two steps** (another wind, a predator sent) starts the looming cells afresh for the steps that begin after it. Until now, a change made while the card was drawing let the fresh cells see the old picture first and then the jump.
* **The order from far to near** of the birch's parts starts from the last step's, which is nearly right already.
* `?hear` in the page's address: it asks the card "done?" over and over while it waits (section 29 of `FLY_ENGINE_VIEW_WIP.md`, where that took a lone trip from 3.0 to 0.9 ms on this very card). Off unless asked for; timed here for the roaming fly.

### 23.2 What is timed

`tools/ship/gardenCardRun-selfcheck.mjs` again, on Greener, by name. The settings, windows and times of 21.1 stay, and one is added: the trained fly roaming with `?hear`. Because steps now overlap, a step's "own time" can no longer be read off the turns, so the readings are:

* *the garden's speed:* steps begun, times 10 ms, over the time that went by;
* *pictures a second,* and *the longest wait between two pictures;*
* *for the card:* from handing a step over to its answer, the median;
* *the page's own work a step:* from a profile of 5 s, as it opens and with the fly roaming: all the main thread did, idle time left out, over the steps it took;
* *the picture:* the seven checks, once each.

### 23.3 Forecasts

| id | forecast | chance |
|---|---|---|
| U1 | as it opens, 1280 x 800 (mean of the two): 0.97 of real speed or more | 0.6 |
| U2 | and in 1920 x 1080 | 0.55 |
| U3 | as it opens, the page's own work is 7 ms a step or less | 0.6 |
| U4 | with the fly roaming: 0.6 of real speed or more | 0.6 |
| U5 | with the fly roaming, `?hear` makes it a tenth faster or more | 0.5 |
| U6 | as it opens, 40 pictures a second or more | 0.55 |
| U7 | as it opens, no two pictures are 100 ms or more apart | 0.5 |
| U8 | the seven checks of the picture all hold | 0.9 |
| U9 | no error, of the page or of the card | 0.85 |

### 23.4 What will be done with it

U1 and U2 held: the backlog's entry is closed. U1 missed: the profile and the card's time say which of the two is the limit, and that is the next round. U5 held: the page asks the card that way whenever a fly roams on a real card; missed: `?hear` goes again.

### 23.5 What it will not say

Nothing about another card or a slower processor, and the speed cannot come out above 1. That the numbers stay the same is not a forecast: it is a condition, held by a gate before anything is timed.

## 24. More than one cell (registered 2026-12-31, before its code and its run)

Keith, 2026-12-31, from a list of rounds: "1 through 4, and 6"; this is the third. The Giant Fiber of the paper's model fires when one of 57 looming cells is active for one frame, and in the rain garden nearly every false alarm is that. Sections 1.10, 3.6 and 4.6 saw afterwards, in flights already read, that asking for more cells at once would have removed many of them. That was a guess; here it is asked beforehand, with rain nobody has flown in. And section 5's calm fly, which the page now uses (22), may have made the question needless: it is read on the same flights.

### 24.1 What is built

`brain/flyMany.mjs`: every flight is read five ways. By the paper's cells, asking for **1** (the model as it is), **2**, **4** or **6** at once, a frame with fewer counting as none; and by the page's **calm** fly (LASTS, nothing counting in its first 25 frames). The ground, the rain, the lightning and the lenses are those of sections 1 to 3. New are predators of other sizes and speeds, and rings drawn in three ways:

* **spread**: as they are;
* **shrink**: the same pictures the other way round, each ring running inwards;
* **still**: each ring stays as wide as at one moment of its life, a moment of its own, for as long as it would have lived. It comes at once and goes at once, so it flickers and does not move.

### 24.2 Seen before this was written (practice, seeds 21 to 30)

False alarms, in ten flights each, asking for 1 / 2 / 4 / 6 / calm: nobody there 0 all; passing by 2 / 0 / 0 / 0 / 0; leaving 10 / 0 / 0 / 0 / 0; vanishing 10 / 9 / 0 / 0 / 0; spreading rings 8 / 1 / 0 / 0 / 0, still ones 0, shrinking ones 1 / 0; lightning at dusk 10 / 4 / 0 / 0 / 0. Every coming predator was seen by every rule in rain; the more cells, the later: the usual one at 50, 50, 62, 81 and (calm) 56 degrees, a small or a fast one at 50, 62, 81, 81 and 62. So small and fast ones light too few cells until it is too late for 4. Of eight that came just after a flash, 4 cells had six in time, 6 cells four, the calm fly eight; with 1 and 2 cells the flash itself set it off first.

### 24.3 The runs

165 flights, seeds 1401 to 1410 (rain) and 1411 to 1420 (storm), none used before. Rain 50 mm/h unless said.

| set | flights | what |
|---|---|---|
| ALONE, PASS, RECEDE, VANISH | 40 | as in section 1, in ten rains each |
| RECEDE LIGHT | 10 | the leaving one in 10 mm/h |
| RINGS | 30 | three ways, 1.5 s, the same ten rains |
| LOOM | 50 | five predators in ten rains: usual (1.5 cm in radius, 30 cm/s), small (0.75, 30), fast (1.5, 60), slow (1.5, 15), slower and larger (3, 15) |
| DRY | 5 | the same five without rain |
| DUSK, DUSK LOOM | 20 | section 3's lightning at dusk, alone and with the usual predator coming |

"False" is any spike where nobody comes (90 flights: the first four rows but LOOM, and DUSK). "In time": a spike while the predator is 20 to 70 degrees wide. (Earlier sections said 10, and the first spike; with lightning that would call the flash's false alarm at 14 degrees an escape in time. For predators in rain alone it makes no difference.)

### 24.4 Forecasts

| id | forecast | chance |
|---|---|---|
| M1 | leaving, 50 mm/h: 1 cell is false in 8 of 10 or more, 2 cells in 1 or none | 0.9 |
| M2 | vanishing: 2 cells are still false in 7 of 10 or more, 4 cells in 1 or none | 0.85 |
| M3 | 4 cells: at most 2 of the 90 quiet flights are false | 0.85 |
| M4 | and the price: of the 20 small and fast ones 4 cells see at most 2 in time | 0.85 |
| M5 | 1 and 2 cells each see 48 of the 50 coming predators in time or more | 0.9 |
| M6 | the calm fly is false in at most 2 of the 90 and sees 48 of the 50 in time or more | 0.88 |
| M7 | rings, 1 cell: spreading ones set it off in 5 of 10 or more, still ones in 1 or none, shrinking ones in 3 or fewer | 0.75 |
| M8 | spreading rings, 2 cells: at most 2 of 10 | 0.8 |
| M9 | lightning, nobody there: 1 cell false in 9 of 10 or more, 2 cells in 2 or more, 4 cells in 1 or none | 0.7 |
| M10 | lightning with a predator: the calm fly has 9 of 10 in time or more, and 4 cells have fewer than the calm fly | 0.6 |
| M11 | rain does not delay the calm fly: for each of the five predators the median width at its first spike in rain is within 6 degrees of the dry flight's | 0.8 |

### 24.5 What will be done with it

If the calm fly has as few false alarms as the best number of cells that loses no more escapes than it does, or fewer, the page keeps it, no number is built in, and the backlog's entry is closed. If some number beats it (fewer false among the 90, and no fewer in time among the 60 that come), that number is worth a round of its own on the calm fly's cells. M7 held says what the rings do to it: they are motion outwards, small comings, and not flicker.

### 24.6 What it will not say

Which number real flies use: here a cell is on or off and all 57 weigh the same. Nothing about moving branches (from there no number does, 4.6) or a fly that walks.

### 24.7 Between the registration and the run

* The table of 24.3 adds up to **155** flights. The line above it says 165; that was a slip in adding, found by the gate before any registered flight was flown. The table is what is flown.

### 24.8 RESULT (one run, 2026-12-31, `brain/fly_many.json`, committed unread at 14fafb125)

Nine of the eleven forecasts held.

| id | | what was seen |
|---|---|---|
| M1 | **MISSED** | leaving, false: 1 cell in 5 of 10 (forecast 8 or more), 2 cells in 1 |
| M2 | **HELD** | vanishing, false: 1 cell 10, 2 cells 9, 4 cells 0 of 10 |
| M3 | **HELD** | nobody comes, 90 flights, false: 1 cell 32, 2 cells 14, 4 cells 0, 6 cells 0 |
| M4 | **HELD** | small and fast ones: 4 cells see 0 of 20 in time; 1 and 2 cells and the calm fly see all 20 |
| M5 | **HELD** | coming in rain, in time: 1 and 2 cells 50 of 50, 4 cells 30, 6 cells 20 |
| M6 | **HELD** | the calm fly: 0 of 90 false, 50 of 50 in time |
| M7 | **HELD** | rings, 1 cell, false: spreading 8 of 10, still 0, shrinking 0 |
| M8 | **HELD** | spreading rings, 2 cells: 0 of 10 |
| M9 | **MISSED** | lightning, nobody there, false: 1 cell in 7 of 10 (forecast 9 or more), 2 cells 4, 4 cells 0 |
| M10 | **HELD** | lightning and a predator, in time: 1 and 2 cells 10 of 10, 4 and 6 cells 7, the calm fly 10 |
| M11 | **HELD** | the calm fly starts at the same width in rain as dry, to the tenth of a degree, for all five predators |

Both misses are the same kind: the paper's fly was wrong less often than in practice, not more.

**What it says.** Asking for more cells does stop the false alarms, and the price is what sections 3.6 and 4.6 feared: 4 cells are free of false alarms and blind to small and to fast predators until those are 81 degrees wide. No number of cells is both. The calm fly is: none false in 90, and all 60 that came seen in time, the ones after a flash included. As 24.5 said, **the page keeps the calm fly, no number is built in, and the backlog's entry is closed.**

**The rings** set the paper's fly off because they spread. The same rings coming and going without moving, or running inwards, never did it in ten rains each: to these cells a spreading ring is a small coming thing, and flicker is not.

**Seen in the record, not forecast.** without lightning and without anything vanishing, 2 cells would have done nearly as well as the calm fly (1 false in 70); what they do not stand is a predator that vanishes, and lightning.

## 25. The fly's blind spots: turning and its own branch (registered 2026-12-31, before its code and its run)

Keith, 2026-12-31: "1 through 4, and 6"; this is the fourth. Section 22 left two places where the calm fly does not see a dark predator in time: one that arrives as a quick turn of 60 degrees or more ends (0 of 3), because its looming cells start afresh in every step of such a turn, and one from under its own branch (0 of 4), because the branch is in the way.

### 25.1 What is built

`brain/flyBlind.mjs`, two things, each by itself:

* **Turning in small steps.** After every 15 degrees of quick turn the roaming fly stands still for 8 ticks (0.08 s) and then turns on. In such a rest nothing of it goes on: its compass, its nose and its clock are not stepped either, only its eyes see. A jump ends a rest at once. This is laid round the trained fly from outside; not one of its weights changes.
* **A seat at the end of the limb.** The fly now sits on the third piece of its limb, with more of the limb in front of and under it. The new seat is the far end of the limb's last piece, looking the same way out.

### 25.2 Seen before this was written (practice, gardens 1 to 64)

* *Tried and left:* carrying the cells through a quick turn, with the picture shifted back by the turn. It sees attackers during the turn and also startles at nothing in 5 of 6 quiet turns: the lenses are too coarse to take a turn out of a picture cleanly.
* *Small steps:* 12 of 12 attackers seen in time that arrived 0.08 or 0.16 s before the turn's end, at it, or 0.04 s after, against none of those at the end as it is; no false startle in 8 quiet turns. In 90 s a stepping fly visits 10, 15, 13 and 12 flowers where the fly as it is visits 12, 17, 11 and 15.
* *The limb's end:* by drawing lines, none of 73 directions stays hidden there until the attacker is 40 degrees wide, against 22 or 23 at the seat as it is. Of eight from below seven were seen in time (missed: 30 round, 60 down). One from the front 30 down was seen at 46 degrees; steeper ones and ones from right behind, five, were missed but one. The end swings more: in 13 sits of 2.3 s, two startles in the first 0.1 s after the pause of 25 frames and one later; in two sits of 10 s none.

### 25.3 The runs

90 flights, gardens 1345 to 1394, 10 m/s, dry; 64 looks a lens. What comes is section 22's dark predator. Read by the calm fly (LASTS); nothing counts in the first 25 frames of a flight, at the limb's end the first 40.

| set | flights | gardens | what |
|---|---|---|---|
| TURN | 24 | 1345 to 1356 | it arrives 0.08 s before the end of a quick turn, at the end, or 0.06 s after it, four gardens each; the turn is the first one after tick 700, 2000 or 3500. Each garden with small steps and with the turn as it is |
| CALM | 12 | 1357 to 1368 | the same with small steps and nobody coming, from 0.5 s before the turn to 0.4 s after |
| DAY | 12 | 1369 to 1374 | 90 s of roaming, nobody comes, nothing is drawn for the looming cells: with small steps and as it is |
| BELOW | 20 | 1375 to 1384 | section 22's ten ways from below: four under the branch, six at the sides. At the limb's end and at the seat as it is |
| LEVEL | 4 | 1385 to 1388 | level, from 60 and 30 degrees to either side, at the limb's end |
| SIT | 18 | 1389 to 1394 | ten seconds and nobody comes, at the limb's end and at the seat as it is, 10 m/s; and at the limb's end at 5 m/s |

"In time" is, as in section 22, the first counted startle with the attacker 10 to 70 degrees wide.

### 25.4 Forecasts

| id | forecast | chance |
|---|---|---|
| B1 | small steps: 11 of the 12 attackers in time or more | 0.8 |
| B2 | the turn as it is: of the 8 that arrive before its end or at it, 2 in time or fewer | 0.7 |
| B3 | small steps, nobody comes: false in 1 of 12 or none | 0.8 |
| B4 | small steps cost it little: over the six days it visits at least 0.8 times as many flowers as it does now | 0.8 |
| B5 | and it gets home as well: the median distance from home when it stops there is at most 0.5 cm more | 0.65 |
| B6 | from under the branch, at the limb's end: 3 of 4 in time or more | 0.6 |
| B7 | and at the seat as it is: 1 of 4 or none | 0.88 |
| B8 | from below at the sides, at the limb's end: 5 of 6 in time or more | 0.75 |
| B9 | level, at the limb's end: 4 of 4 in time | 0.8 |
| B10 | nobody comes, the limb's end at 10 m/s: 2 startles or fewer in the six sits together (a minute) | 0.6 |
| B11 | and at 5 m/s: none or 1 | 0.75 |

### 25.5 What will be done with it

* B1, B3 and B4 held: the page's roaming fly turns in small steps. One missed: it turns as it does now.
* B6, B8 and B10 held: the page's fly sits at the limb's end, with a pause of 40 frames there. One missed: it stays where it sits.

Either way the backlog's entry says what is left. Section 22's thinner spots (right behind, faint ones) are not tried here.

### 25.6 What it will not say

Whether real flies turn like this: they do turn in jumps of about 15 degrees and not of 60 (Geurten et al. 2014), but the rest between them here is a choice of mine, and a real fly's brain does not stop meanwhile. The attacker flies through leaves and limbs as if they were not there, as before.

### 25.7 Between the registration and the run

* 25.3 says "10 m/s" of all flights. That is right for the sitting fly. The roaming fly (TURN, CALM, DAY) has flown in 4 m/s since section 17, in section 22's turns and in the practice of 25.2 too, and it does here; the gate found the difference, before any registered flight, by holding my scene against section 22's.
* A gate drew the lines of 25.2 again in other gardens: at the limb's end one way of eight was hidden in one garden of three (straight below or near it), not none. At the seat as it is, six of the eight.
* Two more practice sits of ten seconds at the limb's end: one startle. So one in the 40 seconds of the four.

### 25.8 RESULT (2026-12-31)

90 flights, committed unread, read once. 9 of 11 held.

| id | | what came out |
|---|---|---|
| B1 | **HELD** | small steps: 12 of 12 attackers in time |
| B2 | **MISSED** | the turn as it is: of the 8 that arrive before its end or at it 4 in time, where at most 2 were expected; of the 4 that arrive after it all |
| B3 | **HELD** | small steps, nobody comes: false in 1 of 12 |
| B4 | **HELD** | flowers visited in six days: 69 with small steps, 77 without (0.9 times as many; 0.8 was asked for) |
| B5 | **HELD** | the median distance from home when it stops there: 0.51 cm and 0.44 |
| B6 | **HELD** | from under the branch, at the limb's end: 4 of 4 in time |
| B7 | **HELD** | and at the seat as it is: 0 of 4 |
| B8 | **MISSED** | from below at the sides, at the limb's end: 4 of 6 in time, where 5 were asked for; at the seat as it is 0 of 6 |
| B9 | **HELD** | level, at the limb's end: 4 of 4 |
| B10 | **HELD** | a minute and nobody comes: 1 startle at the limb's end, 1 at the seat as it is |
| B11 | **HELD** | and in half the wind: none |

**By the rule of 25.5 the page's roaming fly turns in small steps, and its sitting fly stays where it sits.**

* **The turn.** It was less of a blind spot than section 22's three flights said: with whole turns 8 of the 12 were seen in time. The three it saw nothing of all arrived in the very frame in which the turn ended. (The fourth was seen, but had been given a false alarm 37 frames before, which by the rule spoils the flight.) With small steps none was lost at any of the three moments.
* **The limb's end.** One seat, ten ways: 8 of 10 in time against 0 of 10, and no more false alarms. One of the two that spoiled B8 came from behind on the right and was not seen at all; the other was seen, but after a startle too many 126 frames before. I would take that seat on these numbers, but it was B8 that was to decide and it missed. To try it again it wants fresh gardens and a row of its own, not a softer reading of this one.
* The small steps live in brain/flySteps.mjs now, word for word as they flew, so that the page need not load the tests.

## 26. The seat at the limb's end, again (registered 2027-01-01, before its run)

Keith, 2027-01-01: "1, 2, and 3, and 5"; this is the third. In section 25 the sitting fly at the end of its limb saw 8 of 10 attackers from below in time, against 0 of 10 at the seat as it is, with no more false alarms; but one of the three rows that were to decide missed (4 of 6 from the sides, 5 asked for), so the page kept the old seat. Ten flights are few. Here are more, in gardens nothing has flown in, and **one row decides**.

Nothing new is built: the seat, the flights and the calm fly (LASTS) are section 25's, `sitBy` and `runBlind` of `brain/flyBlind.mjs`. A new file only names the flights and scores them. Nothing was practised for it; what was seen before is section 25.

### 26.1 The runs

88 flights, gardens 1395 to 1453, one way a garden, 10 m/s, dry, 64 looks a lens, the page's clouds. Nothing counts in the first 40 frames at the limb's end, 25 at the seat as it is. "In time" as before: the first counted startle with the attacker 10 to 70 degrees wide; a startle at nothing before it spoils the flight.

| set | flights | gardens | what |
|---|---|---|---|
| BELOW | 40 | 1395 to 1434 | section 22's ten ways from below, four gardens each, at the limb's end |
| NOW | 10 | 1395 to 1404 | the first ten of them at the seat as it is |
| LEVEL | 16 | 1435 to 1442 | level, from 60 and 30 degrees to either side, two gardens each; both seats |
| SIT | 22 | 1443 to 1453 | ten seconds and nobody comes; both seats |

### 26.2 Forecasts

| id | forecast | chance |
|---|---|---|
| S1 | **THE ROW THAT DECIDES.** From below, at the limb's end: 28 of 40 in time or more | 0.68 |
| S2 | and at the seat as it is: 2 of 10 or fewer | 0.9 |
| S3 | of the 16 from under the branch (30 degrees or less to a side), at the limb's end: 12 in time or more | 0.7 |
| S4 | level, at the limb's end: at most one fewer in time than at the seat as it is, of 8 | 0.8 |
| S5 | nobody comes: at the limb's end at most 3 startles more than at the seat as it is, in 110 seconds | 0.7 |

### 26.3 What will be done with it

S1 held: the page's fly sits at the limb's end, with a pause of 40 frames there, **unless** S4 or S5 missed, which would mean that the new seat costs what it gains; then it stays. S1 missed: it stays where it sits, and the backlog's entry says that the seat has been tried twice and is not to be tried a third time without a new idea. S2 and S3 decide nothing.

### 26.4 RESULT (2027-01-01; `brain/fly_seat.json`, committed as 187ab0095 before it was read, read once)

| id | forecast | what came | |
|---|---|---|---|
| **S1** | 28 of 40 in time from below, at the limb's end (0.68) | **30 of 40** | held |
| S2 | at the seat as it was: 2 of 10 or fewer (0.9) | 3 of 10 | missed |
| S3 | from under the branch: 12 of 16 or more (0.7) | 10 of 16 | missed |
| S4 | level: at most one fewer of 8 (0.8) | 8, against 7 | held |
| S5 | nobody comes: at most 3 startles more in 110 s (0.7) | 1, against 0 | held |

S1, S4 and S5 held, so **the page's fly sits at the limb's end**, and nothing counts in its first 40 frames there.

* **The gain is real and smaller than section 25 made it look.** Ten flights said 8 against 0; forty and ten say 30 against 3. In S3's rows, from under the branch, where section 25 had 4 of 4, it is 10 of 16: the end of the limb still has its last piece and its leaves below it.
* By way, four gardens each: both sides ahead (60 and -60 degrees, 45 down) 8 of 8, the left behind (-120) 4 of 4, the left (-90) 4 of 4; straight under (0, 45 down) 3 and (0, 30 down) 2; steep under (30 and -30, 60 down) 2 and 3; the right behind (120) 3; **the right (90) 1 of 4**. Read after the scoring, so no more than a hint: of its three, one was noticed only at 81 degrees wide, one never, and one was noticed in time (62 degrees) but spoilt by an earlier startle of the other eye.
* Of the ten missed at the limb's end, four were never noticed, one was noticed beyond 70 degrees, and five were spoilt by a startle before the attacker was 10 degrees wide: three in the first frames that counted (40, 40 and 44), two when it was under 6 degrees wide. Four of those five were noticed in time afterwards. The pause is as registered; it was not moved.
* Nobody was there in 110 seconds and the fly at the limb's end jumped once, 0.24 s after the pause.

In the code: the seat is now `limbEnd` and `limbEndFrame` of `world/swayTree.mjs` (word for word what `brain/flyBlind.mjs` had, which hands them on); `createRainLife` has `seat: "end"`, which only `rain-garden.html` asks for, so every earlier flight sits where it sat.

## 27. An eye that gets used to light, and the fly's misses (registered 2027-01-01, before its code and its run)

Keith, 2027-01-01: "do the first picture, garden fly misses, and faster release checks, and 5." Two of these are here, for the look at the misses ended at the eye: what the garden's fly still misses (26.4), and the eye that does not get used to bright and dim (section 6).

### 27.1 What the misses look like through the fly's eye

Read after section 26 was scored, in its own flights, drawn again:

* In the four attacks from below that the fly never noticed, its strongest looming cell stayed under a third of its bar to the end, and the bar hardly moved: **it is not the leaves that hold the bar up.** In two of the three looked at without the birch, the same attacker passes the bar at 62 to 81 degrees; in the third it does not pass it at any width.
* What is there to see is faint: under the fly lie dark ground and dark water, and a dark attacker before them takes little light away. The sky above is two and a half times as bright, and leaves that move before it make the strongest signals in the eye. One eye, one sensitivity: what is set for the sky is blind below.
* The five that were spoilt by a startle at nothing were startled by exactly those leaves.

### 27.2 The eye

`brain/flyAdapt.mjs`. What a lens hands on is its light times (`mid` / what it is used to) to the power 0.8; what it is used to follows its light with a time constant of 1.38 s. Every lens minds only itself. Everything after it, the cells, the bar, the memory, the pauses, stays as it is.

* **1.38 s** is the time constant of adaptation of the fly's large monopolar cells, the first cells after the photoreceptors, in bright light: "LMCs: dim, 5.42 s; middle, 3.74 s; bright, 1.38 s" (Zheng et al. 2009, PLoS One 4(1):e4307, fig. 2E). A garden by day is their bright.
* **0.8** is the power of Weber's law in insects (Howard's value, as Clark et al. 2013, PLoS Comput Biol 9(11):e1003289, table 1, lists it).
* This repo's own choices: each lens by itself, `mid` 0.3, `floor` 0.02. That a real lens changes its gain and does not subtract something too is known to be too simple.

**Practice, so that the forecasts are read as ones that saw it.** On section 26's 40 flights from below, of which 33 were read: in time 32 with the new eye, against 26 as it is. Power 1: 33 of 34. 5.42 s: 30 of 32. `mid` 0.5: 29 of 33. **One sensitivity for the whole eye, as fast: 25 of 32, no gain**, so it is the lens by lens that does it. A bar for each cell from its own neighbourhood instead of a new eye: 9 of 16, against 6 as it is and 15 with the new eye. The eye with the published numbers was taken, not the best one. Then the other kinds: 8 level attacks and 6 round a quick turn, all in time by both; 4 walks with nobody, one false startle as it is and none with the new eye; 3 sits of ten seconds, none by either; 29 of section 22's 41 earlier kinds and 6 passing clouds, no difference but a frame or two. Not looked at: pale attackers on the limb, passing predators, lightning.

**Put right the same day, before any of the round's code and flights; no forecast is changed.** The practice reading was still going when this was written. All 40 flights from below: as it is 30 (section 26's own number), the new eye **38**, power 1: 39, 5.42 s: 37, `mid` 0.5: 35, one sensitivity for the whole eye: 29. And a sentence about the birch standing still is taken out of 27.1: that trial read nothing at all in any flight, which looks like a fault of the trial.

### 27.3 The runs

145 flights, gardens 1454 to 1598, each in a garden of its own, each **drawn once and read twice**: by the page's fly as it is, and by the same fly behind the new eye.

| set | flights | gardens | what |
|---|---|---|---|
| BELOW | 40 | 1454 to 1493 | section 22's ten ways from below, four each, at the limb's end, 10 m/s |
| LEVEL | 8 | 1494 to 1501 | level, from 60 and 30 degrees to either side |
| SIT | 12 | 1502 to 1513 | ten seconds at the limb's end and nobody comes |
| TURN | 12 | 1514 to 1525 | section 25's attackers round a quick turn, in small steps |
| CALM | 6 | 1526 to 1531 | such a turn and nobody comes |
| CLOUD | 16 | 1532 to 1547 | on the ground, the sun goes or comes back at its fastest, 10 m/s: half with an attacker, half with nobody |
| PALE | 10 | 1548 to 1557 | at the limb's end, an attacker with a fifth of its contrast, level or from 30 degrees up |
| EARLIER | 41 | 1558 to 1598 | one each of section 22's earlier kinds |

A garden whose fly makes no such turn, or too early, is replaced by the garden 200 further on, and so on until one does; that is found out before anything is drawn.

"In time" as before. Something that is not to be fled from: predators that leave, pass or vanish, and the earlier kinds with nobody.

### 27.4 Forecasts

| id | forecast | chance |
|---|---|---|
| U1 | **From below: 33 of 40 in time or more with the new eye, and 3 or more above the eye as it is** | 0.85 |
| U2 | every other way a dark one comes: at most one fewer in time | 0.85 |
| U3 | nobody, or nothing to flee from: no more startles than as it is | 0.75 |
| U4 | as the sun goes or comes back, 8 attackers: no fewer in time | 0.85 |
| U5 | where both see it in time, the attacker is at most 4 degrees wider when it is fled from (medians) | 0.85 |
| U6 | a fifth of the contrast: no fewer in time | 0.6 |

### 27.5 What will be done with it

U1, U2 and U3 held: the page's fly gets this eye, and the picture of what the fly sees stays the light itself, with a line that says the eye gets used to it. Any of them missed: the page keeps the eye it has and the note says why. U4 to U6 decide nothing.

### 27.6 What it will not say

That a real fly sees an attacker from below this well: the eye's two numbers are published, the rest of the chain is this repo's. That the time constant is right at dusk, where a real one is four times slower. And nothing about the colour of light.

### 27.7 RESULT (2027-01-01): the forecast that decides missed by one flight, and the page keeps its eye

145 flights, each drawn once and read twice, 2,719 s; committed unread (`brain/fly_adapt.json`, 4ef08de47), then read once.

| id | as it is | gets used | |
|---|---|---|---|
| U1 from below, in time, of 40 | 32 | 34 | **MISSED**: 34 is above the 33 asked for, but 2 more, where 3 were asked for |
| U2 every other way a dark one comes, of 45 | 45 | 45 | held |
| U3 startles at nobody, or at nothing to flee from, in 46 flights | 3 | 0 | held |
| U4 as the sun goes or comes back, of 8 | 8 | 8 | held |
| U5 the attacker's width when it is fled from, degrees, in the 77 both saw in time | 42.7 | 42.7 | held |
| U6 a fifth of the contrast, of 10 | 8 | 8 | held |

**By 27.5 the page's fly keeps the eye it has.** The practice had said 38 against 30; in fresh gardens it was 34 against 32. The eye as it is did better here than in section 26's gardens and the new one worse than in practice, so most of the practice's gain was those gardens.

Read after the scoring, so it decides nothing: no flight was lost to the new eye, two from below were won, and the three false startles it did away with were all in two of the twelve ten-second sits. Of the six from below that neither saw in time, five come from its right (3 of 4 from 30 degrees to the right and 60 below, 2 of 4 from 90 to the right and 45 below); from the same places on its left, none of 8. Section 26 had found the right side the worse one too. That is the next thing to look at: what stands on that side of the limb's end.

`brain/flyAdapt.mjs` stays, with its gate, for who wants to try it again; nothing on a page uses it. A new try needs a new registration and gardens from 1599 on (no garden had to be replaced in this round).

## 28. Alien plants where the roaming fly feeds (registered 2027-01-01, before any picture was drawn for the fly)

Keith asked for the backlog's alien plants in the rain garden. They are off unless somebody asks for them, so the garden that was measured is the one with flowers.

### 28.1 What is built

`world/gardenAliens.mjs` takes a forged plant apart into at most 150 of the garden's own parts (leaves and rods), at most 1.6 cm tall and 1 cm to each side, each in a colour of its own, which the picture on the card and the answer key read from the same word of the part. Two stand where the two flowers stood. They smell as the flowers did: the fly chooses by smell alone, so what it learns and where it goes cannot change unless its compass sees the plants.

### 28.2 The runs

Each stretch of section 17's life (STEADY, the page's clouds, 4 m/s) is flown once and seen twice, with the flowers and with the plants (`heartbulb.5` and `coilfern.5`, detail 0.15, 2,000 triangles); read by the page's rule (LASTS, afresh in the fly's own quick turns), both eyes.

- Nobody there: gardens 1599-1608, 300 frames that count after 100 that do not, from tick 200 + 300 i (i = 0 to 7, then again); the first five dry, the rest in 25 mm/h.
- A predator: gardens 1609-1616, at tick 620 + 170 i, dry, from 0, 30, -30, 60, -60, 90, -90 and 120 degrees to the right, level and 30 degrees up by turns.

"In time" as before.

### 28.3 Forecasts

| id | forecast | chance |
|---|---|---|
| A1 | nobody there: at most one startle more with the plants than with the flowers | 0.8 |
| A2 | predators: at most one fewer in time with the plants | 0.85 |
| A3 | in no frame of any stretch does the compass read another sky with the plants | 0.8 |

A1 and A2 held: the page's words on the option say that the fly was tested with them. Either missed: the words say what they cost. The option is there either way, and off.

### 28.4 RESULT (2027-01-01): all three forecasts held

18 stretches, each drawn with the flowers and with the plants, 1,220 s beside other work; committed unread (`brain/garden_aliens.json`), then read once.

| id | flowers | plants | |
|---|---|---|---|
| A1 startles in 10 stretches with nobody there | 2 | 2 | held: the same two frames of one stretch, neither plant near |
| A2 predators fled from in time, of 8 | 7 | 7 | held |
| A3 frames in which the compass reads another sky, of 5,656 | | 0 | held |

In eleven of the 18 the fly came within 1.5 cm of a plant, in five of them closer than a millimetre. The one predator missed with both came from 30 degrees to the left: a startle when it was still 3 degrees wide came first, so the count is not its being seen. The page's words on the option say what was measured.

The plants do not glow in the dark: the garden's picture has no light of its own for a part, and the town's glow was made for a night the garden does not have.

## 29. Why the fly on its branch misses some from below (read 2027-01-01; nothing forecast, so it decides nothing)

Sections 26 and 27 together had 12 of 24 attackers from below on the right missed, and 1 of 24 on the left. But each garden there had met only one attacker, from one way. So twelve gardens of section 26 (1395-1406) were drawn again, each with all six ways, and every picture was read more than once (pause 40, the page's rule).

| from | right, in time | left, in time |
|---|---|---|
| 30 degrees aside, 60 below | 6 of 12 | 9 of 12 |
| 90 aside, 45 below | 10 of 12 | 9 of 12 |
| 120 aside, 30 below | 11 of 12 | 9 of 12 |
| all | **27 of 36** | **27 of 36** |

- **The right side is not worse.** With the same gardens on both sides they come out equal. Most of the difference was which gardens each side had met. At 30 aside and 60 below the right may still be a little worse (6 against 9 of 12); so few flights cannot say.
- **Not the eye or its wiring:** the same pictures given to the other side's cells gave 28 of 36 for the right's and 29 of 36 for the left's.
- **Not the pond**, which was my guess (it lies to the fly's right, and dark water might hide a dark predator): with the pond taken out, the right side's 36 came out the same one by one.
- **Its own swaying.** With the branch, the leaves and the light held as they were when the attack began, and only the attacker moving, the same cells saw **72 of 72** in time. In the wind (10 m/s) the whole view moves, the cells turn themselves down for it, and an attacker from below is now and then lost in that. Without the turning down the fly is never at rest (section 5), so that cannot simply go.

Nothing in the code was wrong, and the fly stays as it is. What could help is what a real fly does: hold its gaze still while its body is carried about. The view then moves less and the cells stay awake. That is a round of its own, with fresh gardens from 1617 on.

## 30. A head that holds still on the branch (registered 2027-01-01, before its run)

Keith: "Steady the fly's gaze". Section 29 found that the fly's own swaying hides one attacker in four from below.

### 30.1 What is known, and a correction to section 29

In 10 m/s the limb's end turns the eye by up to 15 degrees, two to three times a second, and shifts it by up to 15 cm. A neck can take back the turning, not the shifting.

Section 29 called this "what a real fly does". That is too much said. Flesh flies (Neobellieria) **on the move** take back about 90 % of a roll that is put on them; **motionless** ones let it stand (J. Exp. Biol. 201:2735, 1998), and fruit flies that do not fly do not steady their gaze on a moving scene (J. Exp. Biol., doi 10.1242/jeb.146282). Both are read from search summaries; the papers could not be opened from here. So a fly that sits and does this is a supposition: a sitting fly with a moving fly's neck. The page would have to say so.

`brain/flyGaze.mjs`: the head turns against the body's turn from its pose in still air, by 0.9 of it, as the body stood 0.01 s before (my choice: halteres answer within about 0.005 s), at most 20 degrees in yaw and pitch and 90 in roll (the blowfly's limits). Its code and the runs' were written before this section was committed; nothing of 30.2 was flown.

**Practice** (section 29's twelve gardens, every one with all six ways, nobody before frame 120): in time, of 72: as it is 54, a perfect head 62, this head 61. The weak way, 30 degrees to the right and 60 below, stays at 6 of 12. Practice has promised too much before (section 27: 38 against 30, then 34 against 32).

### 30.2 The runs

Each garden is flown once with the neck as it is ("still neck") and once with the head, the same wind and the same attackers; the page's rule and pause (LASTS, 40 frames), both eyes, 10 m/s.

- From below: gardens 1617-1628, each with all six ways (30, 90 and 120 degrees aside on either side, 60, 45 and 30 below): 72 attacks a head.
- Level: gardens 1629-1634, from 60, -60, 30, -30, 90, -90.
- Nobody comes: gardens 1635-1640, ten seconds each.

### 30.3 Forecasts

| id | forecast | chance |
|---|---|---|
| G1 | **From below: at least 4 more of the 72 in time with the head** | 0.65 |
| G2 | level: at most one fewer in time | 0.9 |
| G3 | nobody: at most one startle more | 0.85 |
| G4 | where both see it in time, the attacker is at most 4 degrees wider when it is fled from (medians) | 0.9 |

### 30.4 What will be done with it

G1, G2 and G3 held: the page's sitting fly gets the head, as a box that is ticked and can be cleared, and its words say that a real sitting fly may not do this. Any of them missed: the page keeps the fly it has. G4 decides nothing.

### 30.5 RESULT (2027-01-01; recorded unread at 64b2c4f0c, then read once)

| id | forecast | still neck | steady head | |
|---|---|---|---|---|
| G1 | **from below, in time, of 72: at least 4 more** | 56 | 63 | **held** |
| G2 | level, of 6: at most one fewer | 6 | 5 | held |
| G3 | nobody for 60 s: at most one startle more | 1 | 1 | held |
| G4 | width when fled from (medians): at most 4 degrees more | 55.6 | 55.6 | held |

By 30.4 the page's sitting fly gets the head: "On its branch it holds its head steady", ticked.

What lies under it, looked at afterwards:

- By way, of 12 each, without and with: 30 right 5 and 9, 30 left 10 and 11, 90 right 10 and 11, 90 left 11 and 11, 120 right 10 and 10, 120 left 10 and 11. Most of the gain is from ahead on the right.
- The 72 attacks are twelve gardens six times over, not 72 that have nothing to do with each other. Eight gardens got better, three stayed, one got worse, and that one by all it had: in 1619 the head brought a false startle 0.4 s before the attacker shows, which is counted against all six ways (4 in time without, 0 with). It noticed five of the six in time after it.
- The level one that was lost (1634) is the same thing: a startle at 0.95 s, before the attacker is 5 degrees wide, then one in time.
- Such early startles came in two of the eighteen gardens with attackers with the head, in none without it. The sits, 60 s a head, have one each. So G3 may have been too short to see that the head startles the fly more often: 30.6.

Nine of 72 are still missed. The head cannot undo that the eye is carried about, and section 29's 72 of 72 had the leaves and the light standing still too.

### 30.6 A longer look at false startles (registered 2027-01-01, before its run; mine, not asked for)

Twelve more sits of ten seconds, gardens 1641-1652, nobody comes, 10 m/s, both heads, read as in 30.2: 120 s a head.

| id | forecast | chance |
|---|---|---|
| G5 | with the head at most two startles more than without | 0.7 |

Held: the box stays ticked. Missed: the box stays on the page but is not ticked, and its words say why.

**Result (recorded unread at 0c1ac63ed, then read once):**

| id | forecast | still neck | steady head | |
|---|---|---|---|---|
| G5 | startles in 120 s with nobody there: at most two more | 0 | 0 | held |

The box stays ticked. All sits together: one startle in 180 s with either. The two early startles of 30.5 fell in the second before an attacker shows, in gardens where the sits say such things are rare; they remain two against none.

## 31. The nine that the steady head still misses (read 2027-01-02; nothing forecast, so it decides nothing)

Keith: "Look at the nine misses". The gardens of 30.2 were drawn again with the steady head: all twelve from 30 degrees right and 60 below, 1620's from 120 right, and the misses twice more, once with the birch carried along with the eye (only the ground, the pond and the sky move past it) and once with the eye held and the birch moving against it. The nine are three different things:

- **Six are one false start.** In 1619 one cell of the left eye counted for three frames 1.1 s into the film, before the attacker shows, and one cell is enough for the Giant Fiber. Its signal was 0.6 of the level; it is the short memory (LASTS) that let it count. With either half of the motion taken away it does not happen. The attacker itself was then noticed in time in all six ways (30.5 says five; it is six).
- **One is late** (1620, from 120 right, 30 below): the birch's motion past the eye raised the level from 5 to 15 (thousands) just as the attacker came, and the fly left at 81 degrees, 70 being the limit. With the birch carried along it left at 62.
- **Two are never seen** (1621 and 1626, from 30 right, 60 below), **and swaying is not why.** With everything but the attacker held still, 1626 and 1621 still miss. There is hardly anything there to see them with.

**How many cells look down there.** A dark ball coming out of an even, empty view, the right eye, how many of its 88 looming cells count at most before it is 70 degrees wide, against a middling (0.45) and a dark (0.2) view:

| from, below or above | 30 right | 60 right | 90 right | 120 right |
|---|---|---|---|---|
| 45 above | 3, 4 | 6, 6 | 6, 6 | 4, 4 |
| level | 7, 5 | 11, 6 | 8, 10 | 4, 3 |
| 45 below | 6, 6 | 9, 6 | 3, 3 | 3, 2 |
| 60 below | 3, **0** | 2, 2 | 1, 1 | 0, 0 |
| 75 below | 1, 0 | 1, 0 | 0, 0 | 0, 0 |

Four of the 88 look lower than 45 degrees below the eye's equator. In the garden every one of the ten caught from 30 right and 60 below was caught by one to three cells, mostly by one. The ground ahead of and under the attacker is dark there (0.26 in both gardens that missed, the attacker 0.12), and a cell wants an edge moving out on all four sides. Three gardens as dark as that were caught, by one cell each. So it is a matter of luck there, and the two lost it.

That is not a fault of the page's: the cells stand where the connectome's eye map has them (Zhao et al. 2025, by brain/flyLatticeCalibration48Run.json), and of the right eye's 91 only three were left out for lying off the map, at 12, 29 and 51 below and 106 to 135 to the right, none of them there.

**What follows.** Nothing is changed. Asking for two cells would stop the false start and lose most of the ten caught from ahead and far below. What the swaying still costs is one or two of 72. I had written in the backlog that most of the nine come from ahead on the right; that counted the false start's share in with them, and two of nine is the truth.

## 32. Faint attackers (read 2027-01-02; nothing forecast, so it decides nothing)

Keith: "Look at faint attackers". The backlog's "a fifth of the contrast: 8 of 14 missed" was section 22's, at the fly's old seat further in on the limb, with its neck as it was. So it was read again where the page's fly sits now: gardens 1221 to 1232 (section 22's own), at the limb's end, 10 m/s, four attackers a garden (60 to one side and 60 to the other, and a pair from 0 to 150 round; level or from 30 up), with either head. Every garden was drawn with nobody and with the dark attacker; a faint one is the first and a share of the difference, so each share is the same flight.

In time, of 48:

| share of the contrast | still neck | steady head | steady head, all but the attacker held still |
|---|---|---|---|
| 1 (dark) | 46 | 41 | |
| 0.35 | 43 | 40 | |
| **0.2** | **40** | **39** | 39 |
| 0.15 | 32 | 34 | 37 |
| **0.1** | **20** | **22** | 34 |
| 0.05 | 0 | 4 | 12 |

- **A fifth of the contrast is no blind spot any more.** 40 and 39 of 48, as good as with everything held still; nobody had counted it again since the seat was moved, though section 27's 8 of 10 had said so already. Of the steady head's nine lost, four are one false start (1229, before the attacker shows), four come from 150 round, where no cell or one looks (section 31's map), and one comes from 90 round while the birch has the level up at 11.
- **At a tenth it is lost, and there is no bar that would save it.** A cell's signal goes with the square of the contrast. At a tenth the attacker's best cell gives 0 to 2.9 (thousands) in the flights that are missed; the leaves alone had given 0.1 to 1.6 in the half second before, and the level stands at 0.4 to 13. So the attacker moves the cells no more than the birch does. Held still, 12 more are seen; of the other 14, four are the false start and ten are not seen even then.
- **Behind** (150 round) it is the same at every contrast: none of four seen in time at a fifth.

**The steady head and false starts: a doubt.** 1229 is the third garden in which the steady head startles about a second into the film, after 1619 and 1634. All gardens with either head, sections 30 and 32 together (48 gardens, about 210 s that count): **4 startles with the steady head, 1 with the neck as it was**. Three of the four fell outside the sits that G3 and G5 counted, so both forecasts stand as they were registered, and they may have been lucky. In these twelve gardens, where nothing comes from below, the head also brought nothing for dark attackers: 41 against 46, four of the five by that one false start.

All four came between 20.95 and 21.35 s on the garden's clock, which looked like a fault. It is not one that could be found: they come at the same moment whether the eye opened at 18.5 or at 20 s; the change in the picture and the light have no such moment over twelve gardens; the gusts of 300 gardens have none; the films mostly end there. From 30.4 to 31.5 s thirty of these gardens have none.

**What follows.** Nothing is changed. For faint ones nothing is open. What wants to be known is whether the steady head startles the fly more often, in many short sits in fresh gardens with either head, registered first, with a rule for the page's box. About 300 s a head would tell 4 against 1 from luck better than the 180 s so far.

## 33. Does the steady head startle the fly? (registered 2027-01-02, before its run)

Keith: "Test the false starts". Section 32 counted 4 false startles with the steady head and 1 without it in about 210 s, found by looking and not by a test.

**The runs.** 65 gardens, 1653 to 1717, none used before; nobody comes; 10 m/s; 500 frames from 20 s on, the first 40 not counted, each garden with either head and read as in 30.2: 299 s a head. Many short sits and not a few long ones, as gardens differ more than seconds do. All of them take in the moment (20.95 to 21.35 s) at which the four came.

| id | forecast | chance |
|---|---|---|
| G6 | **with the steady head at most two startles more than without** | 0.45 |

If both startled alike, at the 1.4 in 299 s that the neck as it was would have, three or more extra would come by chance about once in twenty tries (worked out after this was committed: once in fifteen); if section 32's 4 to 1 is the truth, this finds it in about three of four. Told without a forecast: how many gardens startle, and how many startles come from 20.95 to 21.35 s.

**What will be done.** Held: the page's box stays ticked. Missed: the box stays on the page but is not ticked, and its words give both numbers, what the head wins from below and what it costs. No third run decides it again.

### 33.1 RESULT (2027-01-02; recorded unread at ece7d6a42, then read once)

| id | forecast | still neck | steady head | |
|---|---|---|---|---|
| G6 | startles in 299 s with nobody there: at most two more | 5 | 2 | held |

(The computer was started again after 46 of the 65 gardens; the other 19 were flown after it. Nothing was flown twice.)

**The box stays ticked.** The doubt of section 32 was chance: with these sits added, both heads have startled 6 times in about 510 s, or once in a minute and a half. Seven gardens of 65 startle, none with both heads. Of the seven startles two, both without the head, come from 20.95 to 21.35 s, a stretch that holds a twelfth of the time that counts; so there is still no sign that the moment has a cause, and it is not followed further. Nor do the sits say that the head makes the fly calmer: 2 against 5 is chance's size too.

## 34. A second fly in the garden (registered 2027-01-02, before its code is in the tree and before its run)

Keith, 2027-01-02: "1, 4, 5, 6" -- 6 was the roaming flies: flight, a second fly, a smell on the wind. **Flight and the smell are there already:** the fly-day chat built them (stages 14a to 14j, `brain/FLY_DAY_DEMO_WIP.md` sections 32 to 42; rain-garden-flight.html). What is missing is a second fly for the first one to see.

**The question.** The male of the fly's day follows a female by his own wiring (275 LC10a cells on to AOTU019, AOTU025 and DNa02, section 11 there), but he is TOLD where she is. Can he follow her in this garden by what his own 1,772 lenses see?

### 34.1 What is built

* **She** walks at 2 cm/s with the chase's wandering (up to 0.2 radian a step either way). She is as large as the garden's fly (1.2 cm) and at its height, three pieces of dark wood for the card and for the answer key alike, so nothing that draws has to change. A path, not a circuit. Neither walks through the other: no step is taken that brings their middles within 1.2 cm.
* **His eye for her** (ours, a plain rule and not a circuit of the fly): the lenses from 15 degrees below level to 20 above. Each place (the lenses within 6 degrees) is compared with what the lenses 14 to 24 degrees off, no more than 5 higher or lower, would lead one to expect there, by a straight line in height; so a skyline, which changes with height alone, cancels. The darkest place by that measure, the last one favoured (25 degrees), is where he takes her to be, if it is darker by more than 0.2 of what lies round it. Her bearing is the middle of what is dark within 12 degrees of it.
* **His steering** is the chase's, unchanged: `wiringOf("fly:medial")`, gain -3, at most 3.6 degrees a step, 30 ms late. He walks at 3 cm/s. He stands when what he sees of her comes to 8 or more in sum (about 2.5 cm off). With nothing seen he walks on in a curve, 1.8 degrees a step.

### 34.2 Seen before this was written (practice, a scratch script, seeds 1 to 17, 4 s each, 6 looks a lens)

Four forms of the eye failed before this one: against all that lies round a place he locked on to the skyline or on the ground ahead (2 of 3 gardens); against the sides at the same height still in 1 of 3; with the straight line, from 30 below level and a limit of 0.15, in 2 of 9. In the form above, nine gardens: he found her in all nine, in front of him (within 15 degrees) 0.34 to 1 of the time from 2 s on, 0.78 on average. In the worst three she walked through him, which she now cannot. His Giant Fiber fired in 3 of the 9, each time with her within 1.5 cm.

### 34.3 The runs (none flown or looked at)

8 s each at 8 looks a lens, both eyes, the birch, the pond, wind 4 m/s; she begins 6 cm off in any direction, walking towards him give or take 45 degrees. Scored from 2 s on, as in the chase. What his Giant Fiber says is written down and not acted on.

* SEES, TOLD (her true bearing, the same wiring; he stands at 2.5 cm) and BLIND (walks straight on): the same 24 gardens, seeds 3101 to 3124, clouds 0.7, dry.
* RAIN (25 mm/h), CLEAR (no cloud), FULL (all cloud): SEES in 12 gardens each, seeds 3131, 3151 and 3171 on.
* ALONE: nobody else there, 12 gardens, seeds 3191 on, clouds 0.7, dry.

### 34.4 Forecasts

"In front" is the share of scored steps in which she is within 15 degrees of straight ahead, all gardens together.

| id | forecast | how sure |
|---|---|---|
| E1 | SEES has her in front at least 0.75 of the time | 72 % |
| E2 | In at least 21 of 24 gardens he has her in front for half a second on end | 88 % |
| E3 | BLIND has her in front at most 0.25 | 92 % |
| E4 | Where he takes her to be is within 15 degrees of where she is in at least 0.85 of the steps in which he takes her to be somewhere | 72 % |
| E5 | In RAIN in front at least 0.65 | 65 % |
| E6 | So under CLEAR and under FULL, each | 60 % |
| E7 | ALONE he sees somebody in at most 0.2 of the scored steps | 50 % |
| E8 | His Giant Fiber fires in at most 8 of the 24 gardens of SEES | 60 % |

**What will be done with it, said now.** rain-garden.html gets a box "a second fly" if E1, E2 and E3 hold, and says there what the others showed. There he leaps when his Giant Fiber fires, as the roaming fly does, whoever set it off. No other rule or number will be tried on these gardens.

**What it will not say.** That a fly finds another one by such a rule: the circuit after it is his, the eye before it is ours. She is a path; she does not hear or answer him (sections 25 and 45 of the fly-day note have that, without a garden). Nobody flies here.

### 34.5 Between the registration and the run

* *She has a fourth piece.* The garden's wood has no ends, so from straight behind, which is where he follows from, one looks through all three pieces: 3 cm off she was darker than the sky beside her by 0.09, and from the side by 0.42. A fourth piece stands upright in her abdomen. Found by the gate, before any registered run.
* The gate (`tools/ship/flySuitor-selfcheck.mjs`) and the record's writer (`tools/ship/flySuitorRun.mjs`) are there. Nothing else in 34.1, 34.3 or 34.4 has changed, and no registered garden has been flown or looked at.

### 34.6 RESULT (2027-01-02, 120 gardens, committed at 62ee05a60 before being read)

| | Forecast | Read | |
|---|---|---|---|
| E1 in front, by his own lenses | 0.75 or more | 0.95, at 3.2 cm (told where she is: 1.00, at 2.3) | held |
| E2 half a second on end | 21 of 24 | 24 of 24 | held |
| E3 blind | 0.25 or less | 0.00 | held |
| E4 takes her to be where she is | 0.85 or more | 0.99 | held |
| E5 in heavy rain | 0.65 or more | 0.97 | held |
| E6 clear sky, and full cloud | 0.65 or more each | 0.99 and 0.97 | held |
| E7 alone, sees somebody | 0.2 or less | 0.36 | MISSED |
| E8 his Giant Fiber fires | 8 of 24 or fewer | 4 | held |

* *The one miss.* Alone he sees somebody in 0.36 of the steps: in a third to two thirds of them in seven of the twelve gardens, hardly ever in the other five. Looked at afterwards in three of them: he turns away from the garden and walks towards one and the same place, 205 degrees round, 0.2 to 0.26 darker than its surround, where the line is 0.2. It is the far end of the pond, seen edge-on (without the pond he sees nothing there). With her there he took it for her in one garden of the 24 (3113, 9 cm behind her). No rule has been changed for it; the page says so.
* *How near.* He stands 3.2 cm off on average, not the 2.5 meant: the fourth piece made her darker, and the sum he stands at was chosen before it.
* *The page.* E1, E2 and E3 hold, so `rain-garden.html` has the box "A second fly to follow", off unless asked for (`?mate` opens with it). There he leaps when a Giant Fiber of his fires. No test has measured that.
* *How she looks.* To him she is the four pieces of wood. In a person's picture round parts lie over them, as with the garden's own fly (`herBodies`); he never sees those.
