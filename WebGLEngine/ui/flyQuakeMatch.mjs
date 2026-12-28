// WebGLEngine/ui/flyQuakeMatch.mjs -- 2026-12-28 -- FLY AGAINST FLY: who is ahead, who has won, and where the next match is.
//
// Keith: "Let's do 2 through 5" (flies against each other, with a score on the town's big screen). Quake counts who shot whom, and takes one off whoever does it to himself; here that is a match: first to TO, or whoever is ahead when the time
// is up, then REST seconds to look at it, and on to the next arena. ui/flyQuake.js plays it (its page's address has "-duel"), ui/townScreen.mjs shows it. Pure: no page, no game, no clock of its own. Gate: tools/ship/flyQuakeMatch-selfcheck.mjs.
"use strict";
export const TO = 5, LONG = 300, REST = 8;
/** What the score looks like to nobody in particular. */
export const NAMES = Object.freeze(["Fly one", "Fly two"]);
/** to: how many it takes; long: seconds of the game it lasts at most; rest: how long the end is shown. */
export function createMatch({ to = TO, long = LONG, rest = REST } = {}) {
    const m = { score: [0, 0], wins: [0, 0], played: 0, over: false, winner: -1, left: long, since: null, seen: 0, ended: 0, to, long, rest };
    /** Once a frame: what Quake has counted, and the game's own clock. True once: it is time for the next. A clock that goes back is another level, and a new match. */
    m.step = (frags, now) => {
        if (m.since === null || now < m.seen) { m.since = now; m.over = false; m.winner = -1; } m.seen = now;   // than when it was last looked at: the next level may begin a little later than this one did
        if (m.over) { if (m.ended === null || now - m.ended < m.rest) return false; m.ended = null; return true; }
        m.score = frags.slice(0, 2).map((x) => Math.trunc(x) || 0); m.left = Math.max(0, m.long - (now - m.since)); const [a, b] = m.score; if (Math.max(a, b) < m.to && m.left > 0) return false;
        m.over = true; m.ended = now; m.played++; m.winner = a === b ? -1 : a > b ? 0 : 1; if (m.winner >= 0) m.wins[m.winner]++; return false;
    };
    /** In words, once it is over, or "". who: their names. */
    m.says = (who = NAMES) => (!m.over ? "" : m.winner < 0 ? `A draw, ${m.score.join(" all ").replace(/ all .*/, " all")}` : `${who[m.winner]} ${who[m.winner] === "You" ? "win" : "wins"}, ${m.score[m.winner]} to ${m.score[1 - m.winner]}`);
    return m;
}
const BEST = ["lqdm1", "lqdm2", "lqdm10", "dm4", "dm6", "dm2"];   // small, or with one middle that everybody comes through: there they meet
/** The arenas there are, the ones worth beginning with first. */
export const arenas = (names) => { const all = [...new Set((Array.isArray(names) ? names : []).filter((n) => /^(lq)?dm\d{1,2}$/.test(n)))], rank = (n) => { const i = BEST.indexOf(n); return i < 0 ? BEST.length : i; }; return all.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, "en", { numeric: true })); };
/** The one after this; a game with none stays where it is. */
export const after = (all, now) => (all.length ? all[(all.indexOf(now) + 1) % all.length] : now);
/** The score on a picture of w by h with the fly's two eyes in it (ui/flyTv.mjs): in the upper corners, which the eyes leave free. seen: whose eyes they are, 0 or 1. */
// 2026-12-28 -- in the lower corners: the large picture has its button in the upper one
export function drawScore(g, w, h, { score, wins = [0, 0], who = NAMES, seen = -1, says = "" }) {
    const W = 0.132 * w, H = 0.125 * h, top = h - H; g.save(); g.textBaseline = "middle"; g.textAlign = "center";
    for (const i of [0, 1]) { const x = i ? w - W : 0; g.fillStyle = i === seen ? "#a3181f" : "#1c2530"; g.fillRect(x, top, W, H); g.fillStyle = "#fff"; g.font = `600 ${Math.round(0.03 * h)}px system-ui, sans-serif`; g.fillText(who[i] + (wins[i] ? ` \u2605${wins[i]}` : ""), x + W / 2, top + 0.27 * H, W - 6); g.font = `700 ${Math.round(0.072 * h)}px system-ui, sans-serif`; g.fillText(String(score[i]), x + W / 2, top + 0.68 * H); }
    if (says) { g.font = `700 ${Math.round(0.062 * h)}px system-ui, sans-serif`; g.fillStyle = "#a3181f"; g.fillRect(W, 0, w - 2 * W, 0.085 * h); g.fillStyle = "#fff"; g.fillText(says, w / 2, 0.045 * h, w - 2 * W - 12); } g.restore();
}
