# The glow and outlines in a headset: ten minutes with a real one

The engine can draw its glow, outlines and corner shading in a headset. They are off there, because nobody has worn one with them on. This check says whether they can be on by default.
It has run only with a pretend headset (tools/ship/vrTrial-selfcheck.mjs).

**You need** a PC headset, or a standalone one linked to the PC (Quest Link, Air Link, SteamVR), already working with other VR apps, and Chrome or Edge on that PC.
Opening the page in the headset's own browser does not work over the home network without https.

1. Start the engine as usual, and the headset's own software.
2. On that PC open `http://localhost:8787/index.html?vrtrial=1` (your engine's port, if it is another).
3. Wait until the land is built, then press **Enter VR** and put the headset on. It begins with the effects **off**.
4. Look around for 20 seconds or more: near things, far things, and turn your head quickly.
5. Squeeze a grip. The controller buzzes and the effects are **on**. Look around for as long again. Squeeze to go back and forth as often as you like.
6. Leave VR. Two seconds later the results are on the page. Press **Copy the results** and send them.

**And say, in your own words:**
- Is it comfortable with the effects on? Any swimming, flicker, or a line that only one eye sees?
- Does the glow sit in the same place for both eyes?
- Which would you leave on?
- Which headset is it, and did the engine go on drawing on the monitor after you left?

**What decides it.** The effects become the default if they are comfortable and keep up: at most 1 % more late frames than without them (`latePercent`), over at least 20 seconds each way.
Sun rays and heat haze stay off in a headset: each needs its place worked out for each eye first.
