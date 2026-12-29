// WebGLEngine/ui/flyMoments.mjs -- 2026-12-28 -- THE BEST MOMENTS OF A FLY'S GAME: what counts as one, and how good it is. Keith: "Do all six" (6: fly highlights).
//
// Told a dozen times a second how it stands, it says when something happened that is worth another look: a fly shoots the other, or a monster (or several at once), the shot that decides a match, and a NARROW ESCAPE: it was hurt badly, and STAYS seconds later it
// still lives. It goes by the game's own counts, not by the picture: a near miss it does not know of. ui/flyReel.mjs keeps the pictures. Pure. Gate: tools/ship/flyReel-selfcheck.mjs.
"use strict";
export const BEFORE = 3.2, AFTER = 1.4, STAYS = 3, LOW = 30, DROP = 20, TOGETHER = 2.5, KEEP = 12;   // seconds of the game before and after; health; seconds between two that count as one; how many are kept
/** note({ t, duel, final, over, winner, map, flies: [{ name, kills, health }] }) -> [{ who, words, worth, at, from, to }], who being whose eyes to look through. over: the match has just been decided. */
export function createMoments() {
    let was = null, hurt = [], run = [], ended = false;
    return { note(s) {
        const out = [], add = (who, words, worth, at = s.t) => out.push({ who, words, worth, at, from: at - BEFORE, to: at + AFTER }); if (!was || s.t < was.t || s.t - was.t > 5 || s.map !== was.map || s.flies.length !== was.flies.length) { was = s; hurt = []; run = []; ended = !!s.over; return out; }   // another level, or a jump of the clock
        s.flies.forEach((f, i) => {
            const b = was.flies[i], more = f.name === b.name ? f.kills - b.kills : 0, dead = !(f.health > 0); if (more > 0) {
                run[i] = run[i] && s.t - run[i].t < TOGETHER ? { t: s.t, n: run[i].n + more } : { t: s.t, n: more }; const last = s.duel && s.over && !ended && s.winner === i, other = s.duel ? s.flies[1 - i].name : "", n = run[i].n;
                if (last) add(i, s.final ? `${f.name} shoots ${other} and wins the cup` : `${f.name} shoots ${other} and wins`, s.final ? 12 : 8); else if (s.duel) add(i, `${f.name} shoots ${other}`, (s.final ? 7 : 5) + Math.min(3, n - 1)); else add(i, n > 1 ? `${f.name} shoots ${n} at once` : `${f.name} shoots a monster`, 3 + Math.min(5, 2 * (n - 1)));
            }
            if (dead) hurt[i] = null; else if (!hurt[i] && f.health <= LOW && b.health - f.health >= DROP) hurt[i] = { t: s.t, h: f.health }; else if (hurt[i]) { hurt[i].h = Math.min(hurt[i].h, f.health); if (s.t - hurt[i].t >= STAYS) { add(i, `${f.name} gets away with ${Math.max(1, Math.round(hurt[i].h))} health left`, 4 + (LOW - hurt[i].h) / LOW * 2, hurt[i].t); out.at(-1).to = hurt[i].t + STAYS - 0.5; hurt[i] = null; } }
        }); ended = !!s.over; was = s; return out;
    } };
}
/** The best of them, at most `most`, in the order they happened; one that lies within another's time and is worth less is left out. */
export function pick(list, most = KEEP) { const out = []; for (const m of [...list].sort((a, b) => b.worth - a.worth || b.n - a.n)) if (out.length < most && !out.some((o) => o.who === m.who && o.game === m.game && m.at > o.from && m.at < o.to)) out.push(m); return out.sort((a, b) => a.n - b.n); }
/** Where in a clip one is after `s` seconds of looking at it: at half the speed round the moment itself. */
export const SLOWED = [1, 0.5];
export const longOf = (m) => m.to - m.from + Math.min(SLOWED[0], m.at - m.from) + Math.min(SLOWED[1], m.to - m.at);
export function timeIn(m, s) { const a = m.at - Math.min(SLOWED[0], m.at - m.from), b = m.at + Math.min(SLOWED[1], m.to - m.at), first = a - m.from; if (s < first) return m.from + s; if (s < first + 2 * (b - a)) return a + (s - first) / 2; return Math.min(m.to, b + s - first - 2 * (b - a)); }
