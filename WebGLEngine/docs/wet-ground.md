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
