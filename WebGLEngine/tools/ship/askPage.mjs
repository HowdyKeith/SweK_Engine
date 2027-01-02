// WebGLEngine/tools/ship/askPage.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/askPage-selfcheck.mjs. Registered first: docs/slow-gates-under-the-line.md.
//
// A GATE THAT WAITS 700 MS AND THEN READS waits 700 ms on every run, and is red on a computer that needs 800. Here it asks instead: read again and again until the row's own condition holds, or `ms` is over, and hand back the last reading either way. So a page that is right costs what it takes, and
// a page that is wrong gets all the time it had before and is judged on the same late reading as before. For rows that say NOTHING happened, or that no error came, this is the wrong tool: keep the pause, or wait for drawn frames (framesOf).
"use strict";

/** Read until good(reading) or until `ms` are over (then once more): the last reading. A read or a good that throws counts as "not yet"; what the last read throws goes to the caller. */
export async function until(read, good, ms, { every = 20, now = () => performance.now(), sleep = (t) => new Promise((r) => setTimeout(r, t)) } = {}) {
    const end = now() + ms;
    for (;;) {
        const last = now() >= end;
        try { const v = await read(); if (last) return v; if (good(v)) return v; } catch (e) { if (last) throw e; }
        await sleep(Math.max(0, Math.min(every, end - now())));
    }
}

/** Wait until the page has drawn `n` more frames, at most `ms`: how many it drew. For "no error while it draws". */
export function framesOf(page, n, ms) {
    return page.evaluate(([want, cap]) => new Promise((done) => { let k = 0; const t = setTimeout(() => done(k), cap), go = () => { if (++k >= want) { clearTimeout(t); done(k); } else requestAnimationFrame(go); }; requestAnimationFrame(go); }), [n, ms]);
}
