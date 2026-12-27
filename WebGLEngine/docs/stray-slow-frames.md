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
