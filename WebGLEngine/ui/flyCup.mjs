// WebGLEngine/ui/flyCup.mjs -- 2026-12-28 -- THE FLIES' CUP: four flies with habits of their own, each against each in Quake, and the best two in a final. Keith: "1, 2, and 3, 5, and 6" (5: a fly tournament).
//
// THE HABITS ARE RULES ADDED HERE, NOT A FLY'S BRAIN'S, and all four have the same brain. A habit says how often it goes for the other, how soon and how long it fires, how far its aim is off, how often it takes to the air, and how hurt it runs.
// WHEN THEY HAVE NOT SEEN EACH OTHER for a dozen seconds, one is put down in clear sight of the other (ui/flyQuake.js's faceOff), or most matches would end with nobody shot.
//   createCup({ flies })   cup.pair [a, b] who plays now; cup.done([3, 1]) how that ended; cup.next() on to the next; cup.table(); cup.says(); after the final the next cup begins, and who won is remembered (cup.cups)
//   drawTable(g, w, h, cup)   the table on the big screen, between two matches
// ui/flyQuake.js plays it (its page's address has "-cup"). Pure. Gate: tools/ship/flyCup-selfcheck.mjs.
"use strict";
/** hunts: the share of its starts that go towards the other; again: seconds of the game before it fires anew; hold: how long it fires; off: how many degrees its aim may be off; wings: the share of its starts that are flights; shy: below this health it runs instead of firing back. */
export const PLAIN = Object.freeze({ name: "Fly", hunts: 0.75, again: 2, hold: 1.2, off: 0, wings: 0.2, shy: 0 });
export const FOUR = Object.freeze([
    { name: "Careful", hunts: 0.4, again: 1.8, hold: 1, off: 3, wings: 0.25, shy: 50 },
    { name: "Bold", hunts: 1, again: 0.7, hold: 1.6, off: 5, wings: 0.05, shy: 0 },
    { name: "Good shot", hunts: 0.6, again: 1.8, hold: 1, off: 0, wings: 0.15, shy: 0 },
    { name: "Restless", hunts: 0.75, again: 1.5, hold: 1, off: 4, wings: 0.6, shy: 25 },
].map(Object.freeze));
export const CUP_TO = 3, CUP_LONG = 150, CUP_REST = 10;   // shots that count, seconds of the game, seconds to look at the table: a cup is seven matches
/** Each against each: rounds in which everybody plays once, as far as they go. */
export function fixtures(n) { const ring = Array.from({ length: n + n % 2 }, (_, i) => i), out = []; for (let r = 0; r < ring.length - 1; r++) { for (let i = 0; i < ring.length / 2; i++) { const a = ring[i], b = ring[ring.length - 1 - i]; if (a < n && b < n) out.push(r % 2 ? [b, a] : [a, b]); } ring.splice(1, 0, ring.pop()); } return out; }

export function createCup({ flies = FOUR, cups = null } = {}) {
    const n = flies.length, plan = fixtures(n), fresh = () => flies.map((_, i) => ({ i, played: 0, won: 0, drawn: 0, lost: 0, shot: 0, hit: 0, points: 0 })); let rows = fresh(), at = 0, last = null, final = null, champion = -1;
    const house = flies, wins = new Map(flies.map((f, i) => [f.name, Math.max(0, Math.trunc(cups && cups[i]) || 0)])), won = (i) => wins.get(flies[i].name) || 0, order = () => [...rows].sort((a, b) => b.points - a.points || (b.shot - b.hit) - (a.shot - a.hit) || b.shot - a.shot || a.i - b.i);
    const cup = {
        flies, /** How many each of the first four has won. */ get cups() { return house.map((f) => wins.get(f.name)); }, get number() { return at + 1; }, get of() { return plan.length + 1; }, get final() { return at === plan.length; }, get pair() { return cup.final ? [...final] : [...plan[at]]; }, get champion() { return champion; }, get last() { return last; }, get names() { return cup.pair.map((i) => flies[i].name); },
        /** A match is over: the shots that counted for the one and the other. Once for each match. */
        done(score) {
            if (last) return; const [a, b] = cup.pair, [x, y] = score.map((v) => Math.trunc(v) || 0); last = { pair: [a, b], score: [x, y], final: cup.final };
            if (cup.final) { champion = x === y ? final[0] : x > y ? a : b; wins.set(flies[champion].name, won(champion) + 1); return; }   // a draw: the one who was first in the table
            for (const [i, f, g] of [[a, x, y], [b, y, x]]) { const r = rows[i]; r.played++; r.shot += f; r.hit += g; if (f > g) { r.won++; r.points += 3; } else if (f === g) { r.drawn++; r.points++; } else r.lost++; } if (at === plan.length - 1) final = order().slice(0, 2).map((r) => r.i);
        },
        /** On to the next match; after the final, another cup. */
        next() { if (!last) return; last = null; if (at === plan.length) { at = 0; rows = fresh(); final = null; champion = -1; } else at++; },
        /** Others play the next one, from its first match (ui/flyBreed.mjs). As many as before. */ renew(others) { flies = cup.flies = others.slice(0, n); last = final = null; champion = -1; at = 0; rows = fresh(); },
        table: () => order().map((r) => ({ ...r, name: flies[r.i].name, cups: won(r.i) })),
        /** What there is to say: what is played, or what came of it. */
        says() { const nm = (i) => flies[i].name; if (champion >= 0) return `${nm(champion)} wins the cup`; if (last) { const [a, b] = last.pair, [x, y] = last.score; return x === y ? `${nm(a)} and ${nm(b)} draw, ${x} all` : x > y ? `${nm(a)} beats ${nm(b)}, ${x} to ${y}` : `${nm(b)} beats ${nm(a)}, ${y} to ${x}`; } return `${cup.final ? "The final" : `Match ${at + 1} of ${plan.length}`}: ${cup.names.join(" against ")}`; },
        /** And after that. */
        then() { if (champion >= 0) return "A new cup begins in a moment."; if (!last) return ""; const p = at + 1 === plan.length ? final : plan[at + 1]; return p ? `Next, ${at + 1 === plan.length ? "the final: " : ""}${p.map((i) => flies[i].name).join(" against ")}` : ""; },
    }; return cup;
}
/** cheers: how many friends are for each of the four (ui/flyCupGuests.mjs). The table, over the whole picture: only between two matches, for a friend's big fly reads what it sees out of that picture (ui/flyTv.mjs). */
export function drawTable(g, w, h, cup, cheers = []) {
    const rows = cup.table(), S = "system-ui, sans-serif", top = 0.3 * h, step = Math.min(0.115 * h, 0.52 * h / rows.length), X = [0.1, 0.52, 0.6, 0.68, 0.76, 0.88].map((x) => x * w); g.save(); g.fillStyle = "#101a28"; g.fillRect(0, 0, w, h); g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = "#ffd479"; g.font = `700 ${Math.round(0.078 * h)}px ${S}`; g.fillText(cup.says(), w / 2, 0.11 * h, 0.94 * w);
    g.font = `600 ${Math.round(0.04 * h)}px ${S}`; g.fillStyle = "#9fb3cc"; ["", "won", "drawn", "lost", "shots", "points"].forEach((t, i) => g.fillText(t, X[i], top - 0.07 * h)); rows.forEach((r, k) => {
        const y = top + (k + 0.35) * step, champ = r.i === cup.champion; if (k < 2 || champ) { g.fillStyle = champ ? "#6b5316" : "#1d3049"; g.fillRect(0.06 * w, y - 0.46 * step, 0.88 * w, 0.92 * step); } g.fillStyle = "#fff"; g.font = `600 ${Math.round(0.055 * h)}px ${S}`; g.textAlign = "left"; g.fillText(r.name + (r.cups ? ` \u2605${r.cups}` : "") + (cheers[r.i] ? ` \u2665${cheers[r.i]}` : ""), X[0], y, 0.36 * w); g.textAlign = "center"; [r.won, r.drawn, r.lost, `${r.shot}:${r.hit}`, r.points].forEach((v, i) => g.fillText(String(v), X[i + 1], y));
    }); g.font = `600 ${Math.round(0.046 * h)}px ${S}`; g.fillStyle = "#cfe0f5"; g.fillText(cup.then(), w / 2, 0.92 * h, 0.94 * w); g.restore();
}
