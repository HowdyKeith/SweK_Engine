// WebGLEngine/render/underBar.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FIGHT LOG AND THE HELP NOTE UNDER A FIGHT PAGE'S BAR (2026-12-24, Keith: "Fix the fight log", then "Fix those too"). space-battleship.html, bomber.html and dogfight.html each stood them a fixed number of pixels down, while the bar of controls
// wraps onto more rows the narrower the window is, so it covered them. Here they follow it: each stands where the page wants it, or under the bar when that comes further down. The note is on the right and the log on the left; where the two would share
// width the log starts under the note. The log ends above the cards at the foot of the page, and with no room for all its lines the oldest go, by whole lines (the page's own style keeps the newest at the bottom and cuts at the top).
// Held by the page gates, in a browser: battleshipPage, bomberPage and dogfightPage.
"use strict";

const GAP = 6, NOTE_GAP = 4;
/** As wide as a log line usually gets, so the log does not move up and down as short lines and long ones come and go; a line longer than this counts at its own width. */
const USUAL = 640;

/** Lay the log (and the note, if it goes under the bar too) and keep them laid as the bar, the cards, the note or the window change size. `logTop`, `noteTop`: where the page wants them, in pixels down. Returns the laying itself, to call when the
 * log's text has changed. */
export function layUnderBar({ bar, log, cards, logTop, note = null, noteTop = 0 }) {
    const lay = () => {
        const under = bar.offsetTop + bar.offsetHeight + GAP; let top = Math.max(logTop, under);
        if (note) {
            const at = Math.max(noteTop, under); note.style.top = `${at}px`;
            if (note.textContent && note.offsetLeft < log.offsetLeft + Math.max(USUAL, log.offsetWidth) + GAP) top = Math.max(top, at + note.offsetHeight + NOTE_GAP);
        }
        const line = parseFloat(getComputedStyle(log).lineHeight), frame = log.offsetHeight - log.clientHeight, lines = Math.max(1, Math.floor((cards.offsetTop - GAP - top - frame) / line));
        log.style.top = `${top}px`; log.style.maxHeight = `${lines * line + frame}px`;
    };
    const watch = new ResizeObserver(lay); for (const e of [bar, cards, note]) if (e) watch.observe(e);
    addEventListener("resize", lay); lay();
    return lay;
}
