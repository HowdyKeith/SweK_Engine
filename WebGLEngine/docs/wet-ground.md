# Wet ground for the rain scenes

Round WG, backlog entry `rain-scene-wet-ground-from-rayengine`. Written from published optics (Lekner and Dorf 1988; Fresnel). RayEngine's code was not opened; its licence is unsettled (its own files disagree), and only the idea and three numbers in the backlog entry (45 percent, 0.08, 20 s) come from its notes.

The rain garden chat has wet soil in its own page (`world/rainGarden.mjs` on `claude/wizardly-einstein-wr30pd`, WGSL, for the fly's eye; not merged here). It uses the same law for the wet colour, which is the published one. This round is for the two rain scenes on this branch: `rainbow.html` and the game.

## 1. Registered 2026-12-23, before any code

### 1.1 What is built
1. **The colour of soaked ground** (Lekner and Dorf 1988): light enters the water film once, is trapped under it by total reflection and offered to the ground again and again. With a the dry albedo, R the film's reflectance for diffuse light from outside, p = 1 - (1 - R) / n^2 the share turned back from inside: wet = (1 - R)(1 - p) a / (1 - p a), n = 4/3, colour by colour, on linear light. So the darkening is not one number: dark soil loses more of its light than pale stone.
2. **The water**: one store, in mm. While it rains it fills at the rain rate up to 0.2 mm, the rest runs off, and nothing dries. When the rain stops it falls by a factor e every 20 s. A patch of ground holds 0.5 to 1.5 times the store, by its own place, so the first drops show as spots. The colour is fully wet from 0.05 mm on, and the water lies as a film from there to 0.1 mm: so the shine comes after the darkening and goes before it.
3. **The clock is ten times too fast, on purpose, both ways.** 20 s is the backlog's drying time; the same ground in life would take some minutes. The rain fills the store at ten times its real rate, so at 5 mm/h the ground is soaked in 14 s.
4. **The shine**: Fresnel's reflection for water, of the sky's own colours in the mirrored direction, spread by the roughness, which goes from 0.9 to 0.08 as the film closes; and the sun's image when it is not raining.
5. **Where**: the ground in front of the hills in `rainbow.html`, with a switch to stop the rain and watch it dry; and the game's voxel ground, faces that look up only, on while it rains and until it is dry, `weather.wetGround(false)` turns it off. With no water the game draws what it drew before, to the byte.

### 1.2 Rows, with my forecast
| row | claim | line | my odds |
|---|---|---|---|
| WG1 | R, integrated from Fresnel's formula, equals the closed form for diffuse light (Walsh 1926) at n = 4/3 | within 1e-4 | 95 % |
| WG2 | soaked ground of albedo 0.1 to 0.3 loses 40 to 50 percent of its light: the backlog's 45 | all of it | 90 % (I did 0.2 by hand first: 46) |
| WG3 | the page's shader draws what the CPU says, dry, half wet and soaked | within 2 of 255 in every pixel | 70 % |
| WG4 | the game's ground with no water is drawn as before this round | the same bytes | 90 % |
| WG5 | with water it changes the up-facing ground and nothing else (walls, water, glowing blocks) | the same bytes there | 80 % |
| WG6 | the game's ground costs little more with the water on (software drawing, same picture, medians of alternating runs) | under 5 percent | 60 % |
| WG7 | Keith looks at both and says whether it looks like wet ground | his words | 60 % yes |

Rows are read once. No line moves afterwards.

### 1.3 What it will not show
No puddles, no rings where drops land, no water running downhill. Ground under a roof gets as wet as ground in the open. Walls stay dry. The mirrored sky has no hills, houses or rainbow in it. The film's numbers (0.05, 0.1 and 0.2 mm, 20 s, the 0.5 to 1.5) are chosen, not measured.

### 1.4 Changed after a first look, before any row was read (2026-12-23)
Soaked, the first picture was a lake: a film as flat as glass, seen at a few degrees, mirrors nearly the whole sky. Ground is not flat and grass has no closed film. Two things were added, both chosen by eye and not measured: the ground's slopes are about 0.2, so the cosine Fresnel sees is sqrt(c^2 + 0.2^2); and green ground keeps a quarter of the shine. The page's ground also got a bare track and some grain, dry and wet alike.

## 2. Results (2026-12-23, each row read once)

| row | read | |
|---|---|---|
| WG1 | HELD | 0.066458 by integration and by Walsh's closed form |
| WG2 | HELD | soaked ground of albedo 0.1 to 0.3 loses 48.5 to 42.8 percent of its light |
| WG3 | **MISSED** | worst 4.11 of 255, line 2; 202 of the colour samples on 94140 ground pixels were over |
| WG4 | HELD | the game's dry ground is the same bytes as before the round, also against the real old file |
| WG5 | HELD | walls, water, glowing blocks and steep faces do not change |
| WG6 | **MISSED** | software drawing, 1280 by 720, all of it ground: 11.9 ms dry, 27.7 ms soaked, 132 percent more; line 5 |
| WG7 | waits for Keith | |

**WG3.** The fault is in how I compared. The CPU starts from the dry picture's bytes, which are rounded, and the wet colour can multiply that rounding. What the rounding does not explain is at most 0.44 of 255. The row stays missed; the gate holds the shader to 0.6 beyond the rounding.

**WG6.** My line was a guess and a bad one: the wet colour alone needs nine powers a pixel. After the read two things that did not change a byte of the picture were done. Where the store is full every patch is soaked whatever its share, so the spots are not worked out; and the sky's two colours are turned to linear light once a frame, not at every pixel. It is then 10.9 ms dry and 18.5 ms soaked, 71 percent more, still far over the line. That is a processor drawing a full screen of nothing but ground. What it costs a graphics card was not measured. It is paid while the ground is wet and never when it is dry; `weather.wetGround(false)` turns it off.

Forecasts: right on WG1, WG2, WG4 and WG5; wrong on WG3 (70 percent) and WG6 (60 percent).
