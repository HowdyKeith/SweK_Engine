# A rainbow for the rain scenes

Round RB, backlog entry `rain-scene-rainbow-geometry`. Written from published optics. Nothing comes from diluuuu10/Rainbow3D's code, which has no licence (brain/RAINBOW3D_OPTICS_REVIEW.md).

## 1. Registered 2026-12-23, before any code

### 1.1 What is built
1. **The water index** from IAPWS R9-97 (read from the release itself): Table 1's coefficients, wavelength in micrometres over 0.589, density over 1000, temperature over 273.15. Note for the next reader: the fourth wavelength term is a4 DIVIDED by the wavelength squared; a web copy of the formula reads as a product.
2. **The bow angles** (Descartes): cos^2 i = (n^2 - 1) / (k(k + 2)), D = 2(i - r) + k(pi - 2r), k = 1 and 2.
3. **The light near a bow**: for each k, the two rays that leave at the same angle, each with its signed Fresnel amplitude for both polarisations, joined by the uniform Airy form of Chester, Friedman and Ursell (1957), which needs no fade between "ray" and "Airy" zones. On the dark side the Airy argument is continued in a straight line. The outside reflection is added; k = 0, diffraction and k >= 3 are left out.
4. **The drops**: Marshall and Palmer 1948, N(D) = 8000 exp(-4.1 R^-0.21 D) per m^3 per mm; and a narrow gamma distribution for comparison.
5. **The sun's disc** (0.53 degrees) and **the colour** (Wyman, Sloan and Shirley 2013, Listing 1; a 5778 K sun counted as white).
6. **The picture**: a table read by scattering angle inside the engine's own sky shader (render/skyRenderer.js), off unless asked for, and a page to look at it. The strength follows from the rain rate and the depth of the rain, not from a slider: extinction is twice the drops' area, light sent to the eye is phase / (4 pi) x (1 - exp(-depth)).
7. **The judge**: exact Mie scattering for one sphere, written separately (inside the gate), itself checked against an outside implementation. The fast formula is graded by it; it is never tuned to it.

### 1.2 Rows, with my forecast
| row | claim | line | my odds |
|---|---|---|---|
| RB1 | the index reproduces the release's own check values for liquid water | within 2e-6 | 97 % |
| RB2 | with the review's indices the angles are its hand values (40.67, 42.34, 50.42, 53.43) | within 0.02 deg | 95 % |
| RB3 | one drop size (radius 0.1 and 0.25 mm; 450 and 650 nm), after the sun's disc: the fast primary peaks where Mie's does | within 0.05 deg | 85 % |
| RB4 | same cases: the primary's peak height against Mie | within 5 % | 70 % |
| RB5 | same cases: the secondary's peak height against Mie | within 10 % | 60 % |
| RB6 | a fog drop (radius 0.01 mm) is outside the formula: its primary peak height is off by more than 10 % | more than 10 % | 65 % |
| RB7 | with Marshall-Palmer drops NO extra inner bow shows at any rate from 0.1 to 50 mm/h (no second maximum in brightness, 1 % or more above the dip before it). The backlog says light drizzle shows them; I expect that to be wrong, because this distribution is broad at every rate | none | 80 % |
| RB8 | a narrow distribution (mean radius 0.25 mm, spread 5 %) does show at least one | one or more | 80 % |
| RB9 | the secondary's peak brightness over the primary's, at 5 mm/h, each above the dark band | 0.30 to 0.55 | 70 % |
| RB10 | the shader draws what the CPU says | within 2 of 255 in every pixel | 80 % |
| RB11 | Keith looks at the page and says whether it looks like a rainbow | his words | 75 % yes |

Rows are read once. No line moves afterwards.

### 1.3 What it will not show
Drops above about 1 mm are flattened in life, which weakens the top of a bow; here every drop is a sphere. No light scattered twice, no fog bow, no polarised view.

## 2. Read 2026-12-23, once

| row | result | what was read |
|---|---|---|
| RB1 | HELD | off by 2e-7, 4e-7 and -2e-7 |
| RB2 | HELD | within 0.004 degrees |
| RB3 | HELD | within 0.03 degrees |
| RB4 | **MISSED** | -2.9, **-5.9**, -2.5 and 2.1 % (line 5 %): the 0.1 mm drop in red |
| RB5 | **MISSED** | -6.3, **-21**, -2.7 and -4.6 % (line 10 %): the same drop |
| RB6 | HELD | -27 and -32 %: fog bows are outside this formula |
| RB7 | HELD | none at any rate: the backlog's "light drizzle shows supernumerary bows" is not so with Marshall-Palmer drops |
| RB8 | HELD | five |
| RB9 | **MISSED** | 0.13, not 0.30 to 0.55: my forecast took the ratio of the two bows' whole light for the ratio of their peaks |
| RB10 | HELD | worst pixel 1.0 of 255 |
| RB11 | not read | waits for Keith |

### 2.1 After the read
- **What the two misses mean for the picture.** They are single small drops. Rain is a mixture: 5 mm/h of it, computed exactly (Mie, 160 sizes, 650 nm), gives a main bow the fast formula matches to 1 %, an outer bow it has 5 % too dim and a dark band 12 % too dark. The exact outer bow is 0.14 of the main one, so RB9's number is right and the forecast was wrong.
- **The judge had a fault first.** The textbook starts its downward recurrence 15 terms past the turning point; for a clear drop at size 1,000 that put the total off by 0.003. Caught against an outside implementation before anything was graded; now it agrees to 10 digits there.
- **Two guesses of mine about the tint were wrong too**, and the exact answer settled it: inside the bow the light is 13 to 16 % bluer from 36 down to 20 degrees and whitens only near the centre.
- **The sweep found three unguarded parts** of the formula (signs, second term, lone ray); section 3b of the gate, one polarisation at a time, now holds them.

### 2.2 In the game
`weather.rainbow()` turns it on, `weather.rainbow(false)` off; the default is ON since 2026-12-23 (Keith, asked whether it should be on when it rains: "Turn rainbow on"); before that it was off. It shows while it rains or storms, opposite a sun lower than about 42 degrees, at the strength 1 km of such rain gives against the sky's own brightness. Seen in the running game in the sandbox (software drawing). The table of the first bow is worked out in pieces, a tenth of each frame (2 to 20 ms), so the bow comes about two seconds after the rain starts and the game does not stop (before the default changed, it stopped for about 0.25 s).

**An older fault found on the way and fixed:** a later part of main.js replaced `window.weather` whole, so `rain()`, `storm()`, `snow()`, `pin()` and `setState()` were gone once the game had started, and Settings' weather buttons, the spoken weather commands and the Home Assistant follow did nothing. The two parts are now one object.

### 2.3 Not measured
The cost on a real graphics card.
