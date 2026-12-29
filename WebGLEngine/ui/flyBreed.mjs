// WebGLEngine/ui/flyBreed.mjs -- 2026-12-28 -- FLIES THAT GET BETTER: after each cup the winner's habits carry over, with small changes, and the next four begin. Keith: "Do all six" (4: a fly that gets better).
//
// WHAT IS PASSED ON ARE HABITS (ui/flyCup.mjs), rules added there: NOT THE FLY'S BRAIN, which is the same in all of them. Nobody teaches them anything: a cup is played, and who wins it has children.
// NOTHING COMES FOR FREE: who shoots again sooner aims worse (`haste` is both), or every line would end at "at once and never off", and that would be no better fly but an easier rule.
//   FIRST                     four beginners, generation 1
//   breed(table, random)      four from the table of a cup, best first, champion at the top: the champion itself; a child of its own; a child of it and the second; and one changed a great deal, so that they do not all end the same
//   temperOf(habits)          what the game plays it by
//   createLine({ kept })      the whole line: .flies, .generation, .won(table, champion) on to the next, .measured(shots, hits) how the champion did against the YARDSTICK, .log, .save()
//   drawLine(g, w, h, line)   how each generation did, on the big screen
// THE YARDSTICK: a cup says who is best of four, never whether the four are better than those before. So each champion also plays one match against the same plain fly, always the same, and that is what the picture shows.
// MEASURED 2026-12-28 in LibreQuake's arenas, eyes shut and nothing drawn, or it would have taken a day: three lines of 20 to 25 generations, 533 matches in all. How many shots the champion was ahead of the plain fly, by quarters of
// each line: -0.4, -0.1, 0.6, 1.3 (give or take 0.3 to 0.4): in the first quarter 6 matches won and 9 lost, in the last 13 and 2. What they learn is above all to take their time and hit: of a pool with every habit by itself the hasty one won 2 of
// 31 matches; long bursts may help a little, and for the others 80 matches were too few to tell. A first try began with the cup's own four, who shoot well already, and went nowhere in 67 generations: so the first here are beginners.
// WITH EYES OPEN, against the same plain fly (2026-12-29, the last champions of those three lines beside three beginners). DOOM, the arena the town makes, 147 matches of a minute: the bred ones 0.55 ahead (give or take 0.18; 37 won, 14 lost), the beginners
// 0.09 behind (0.18; 26 won, 31 lost). So what they learned in Quake without looking holds in Doom when they look. QUAKE, 44 matches: bred 0.05 (0.20), beginners 0.13 (0.13): no difference seen, but a match ends about 1:1 there and 44 are too few to tell.
// ONE MATCH IS MOSTLY LUCK: a line that goes up over many generations says something, a step up says nothing. ui/flyQuake.js plays it (its page's address has "-breed"). Pure. Gate: tools/ship/flyBreed-selfcheck.mjs.
"use strict";
/** What a habit may be: [least, most, how far a small change goes]. */
export const GENES = Object.freeze({ hunts: [0, 1, 0.12], haste: [0, 1, 0.12], hold: [0.3, 2.5, 0.25], wings: [0, 0.8, 0.08], shy: [0, 80, 9] });
const KEYS = Object.keys(GENES), held = (k, v) => { const [lo, hi] = GENES[k]; return Math.round(1000 * Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo))) / 1000; };
export const habitsOf = (o) => Object.fromEntries(KEYS.map((k) => [k, held(k, o && typeof o === "object" ? Number(o[k]) : NaN)]));
const AGAIN = [2.8, 0.5], OFF = [0, 7];   // seconds until it shoots again and degrees it aims off, for haste 0 and 1
export const temperOf = (h) => ({ name: h.name, hunts: h.hunts, again: AGAIN[0] + h.haste * (AGAIN[1] - AGAIN[0]), hold: h.hold, off: OFF[0] + h.haste * (OFF[1] - OFF[0]), wings: h.wings, shy: h.shy });
/** Four beginners: they shoot soon and miss. A line that began with the cup's four had nothing left to learn (measured, above). */
export const FIRST = Object.freeze([["Hasty", 0.7, 0.9, 1, 0.2, 20], ["Wild", 0.4, 0.75, 0.8, 0.5, 0], ["Jumpy", 0.8, 0.65, 1.2, 0.3, 50], ["Dizzy", 0.5, 0.85, 0.6, 0.4, 30]].map(([name, ...v]) => Object.freeze({ name, ...Object.fromEntries(KEYS.map((k, i) => [k, v[i]])) })));
/** Always the same: a beginner as they are, by the rules that hold for all. */
export const YARD = Object.freeze(temperOf({ name: "Plain fly", hunts: 0.6, haste: 0.75, hold: 1, wings: 0.3, shy: 20 }));
const NAMES = ["Buzz", "Dot", "Zip", "Moss", "Pip", "Rye", "Fig", "Soot", "Wren", "Tuft", "Bean", "Flint", "Juno", "Mote", "Nip", "Opal", "Quill", "Rook", "Sprig", "Thorn", "Umber", "Vesper", "Wisp", "Yarrow", "Zest", "Ash", "Bramble", "Clover", "Dusk", "Ember"];
export const nameOf = (n) => NAMES[n % NAMES.length] + (n >= NAMES.length ? " " + (1 + Math.floor(n / NAMES.length)) : "");

/** Near a normal draw, never far out. */
const about = (random) => random() + random() + random() - 1.5;
export const changed = (h, random, far = 1) => Object.fromEntries(KEYS.map((k) => [k, held(k, h[k] + far * 1.4 * GENES[k][2] * about(random))]));
export const child = (a, b, random) => Object.fromEntries(KEYS.map((k) => [k, random() < 0.6 ? a[k] : b[k]]));
/** ranked: the four, best first. born: how many have had a name before. */
export function breed(ranked, random, born = 0) { const [a, b] = ranked; return [{ name: a.name, ...habitsOf(a) }, { name: nameOf(born), ...changed(a, random) }, { name: nameOf(born + 1), ...changed(child(a, b || a, random), random) }, { name: nameOf(born + 2), ...changed(a, random, 3) }]; }

const MOST = 400, whole = (v, most) => (Number.isFinite(v) ? Math.max(0, Math.min(most, Math.trunc(v))) : 0), word = (v) => String(v ?? "").replace(/[^\p{L}\p{N} .'-]/gu, "").trim().slice(0, 16) || "Fly";
/** kept: what save() gave, from the browser's storage: anything in it that is not so is left out. */
export function createLine({ kept = null } = {}) {
    const ok = kept && typeof kept === "object" && Array.isArray(kept.flies) && kept.flies.length === 4, line = {
        flies: ok ? kept.flies.map((f) => ({ name: word(f && f.name), ...habitsOf(f) })) : FIRST.map((f) => ({ ...f })), generation: ok ? Math.max(1, whole(kept.generation, 1e6)) : 1, born: ok ? whole(kept.born, 1e6) : 0,
        log: ok && Array.isArray(kept.log) ? kept.log.filter((r) => r && typeof r === "object").slice(-MOST).map((r) => ({ n: whole(r.n, 1e6), name: word(r.name), shots: whole(r.shots, 99), hits: whole(r.hits, 99) })) : [],
        get tempers() { return line.flies.map(temperOf); },
        /** The champion's match against the yardstick is over. */
        measured(champion, shots, hits) { line.log.push({ n: line.generation, name: line.flies[champion].name, shots: whole(shots, 99), hits: whole(hits, 99) }); if (line.log.length > MOST) line.log.shift(); },
        /** On to the next. order: the numbers of the four, best first, the champion at the head. */
        next(order, random) { line.flies = breed(order.map((i) => line.flies[i]), random, line.born); line.born += 3; line.generation++; },
        /** From the first four again. */ reset() { line.flies = FIRST.map((f) => ({ ...f })); line.generation = 1; line.born = 0; line.log = []; },
        save: () => ({ flies: line.flies, generation: line.generation, born: line.born, log: line.log }),
        /** The average lead over the plain fly in the last `n` generations, and in the first. */
        lead(n = 5) { const L = line.log.map((r) => r.shots - r.hits), mean = (a) => a.reduce((s, v) => s + v, 0) / a.length; return L.length < 2 * n ? null : { first: mean(L.slice(0, n)), last: mean(L.slice(-n)) }; },
        says() { const r = line.log.at(-1), l = line.lead(); return `Generation ${line.generation}` + (r ? `. The last champion, ${r.name}, ${r.shots === r.hits ? "drew with" : r.shots > r.hits ? "beat" : "lost to"} the plain fly, ${r.shots} to ${r.hits}` : "") + (l ? `. Lead over it: ${l.first.toFixed(1)} in the first five generations, ${l.last.toFixed(1)} in the last five` : "") + "."; },
    }; return line;
}
/** A bar for each generation, up when its champion shot the plain fly more often than it was shot; and what the champion of now is like. */
export function drawLine(g, w, h, line) {
    const S = "system-ui, sans-serif", L = line.log.slice(-60), most = Math.max(3, ...L.map((r) => Math.abs(r.shots - r.hits))), X = 0.1 * w, W = 0.84 * w, mid = 0.41 * h, up = 0.2 * h, step = W / Math.max(12, L.length); g.save(); g.fillStyle = "#101a28"; g.fillRect(0, 0, w, h); g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = "#ffd479"; g.font = `700 ${Math.round(0.07 * h)}px ${S}`; g.fillText(`Generation ${line.generation}`, w / 2, 0.08 * h, 0.94 * w);
    g.fillStyle = "#9fb3cc"; g.font = `600 ${Math.round(0.036 * h)}px ${S}`; g.fillText("Each champion against the same plain fly: how many shots ahead", w / 2, 0.155 * h, 0.94 * w); g.fillRect(X, mid - 1, W, 2); g.textAlign = "right"; for (const v of [most, 0, -most]) g.fillText(v > 0 ? "+" + v : String(v).replace("-", "\u2212"), X - 0.012 * w, mid - v / most * up);
    L.forEach((r, i) => { const v = r.shots - r.hits, y = v / most * up; g.fillStyle = v > 0 ? "#6fbf73" : v < 0 ? "#d9705f" : "#9fb3cc"; g.fillRect(X + i * step + 0.12 * step, v > 0 ? mid - y : mid - (v ? 0 : 2), 0.76 * step, v ? Math.abs(y) : 4); });
    const k = L.map((_, i) => { const a = L.slice(Math.max(0, i - 4), i + 1); return a.reduce((s, r) => s + r.shots - r.hits, 0) / a.length; }); if (k.length > 4) { g.strokeStyle = "#ffd479"; g.lineWidth = 0.006 * h; g.beginPath(); k.forEach((v, i) => g[i ? "lineTo" : "moveTo"](X + (i + 0.5) * step, mid - v / most * up)); g.stroke(); }
    g.textAlign = "center"; g.fillStyle = "#cfe0f5"; g.font = `600 ${Math.round(0.04 * h)}px ${S}`; g.fillText("Now playing", w / 2, 0.69 * h); line.flies.forEach((f, i) => { const x = (0.125 + 0.25 * i) * w; g.fillStyle = "#fff"; g.font = `700 ${Math.round(0.045 * h)}px ${S}`; g.fillText(f.name, x, 0.765 * h, 0.23 * w); g.fillStyle = "#9fb3cc"; g.font = `600 ${Math.round(0.031 * h)}px ${S}`; words(f).forEach((t, j) => g.fillText(t, x, (0.825 + 0.048 * j) * h, 0.225 * w)); }); g.restore();
}
/** What a fly is like, in three short lines. */
export const words = (f) => [f.hunts > 0.8 ? "always after the other" : f.hunts > 0.5 ? "often after the other" : f.hunts > 0.25 ? "sometimes after it" : "keeps to itself", f.haste > 0.66 ? "shoots fast, aims badly" : f.haste > 0.33 ? "shoots now and then" : "shoots slowly, aims well", (f.wings > 0.35 ? "flies a lot" : f.wings > 0.12 ? "flies at times" : "stays on foot") + (f.shy > 45 ? ", runs early" : f.shy > 15 ? ", runs when hurt" : ", never runs")];
