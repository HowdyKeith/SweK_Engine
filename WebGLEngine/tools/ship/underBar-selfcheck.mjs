// WebGLEngine/tools/ship/underBar-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/underBar-selfcheck.mjs      (~9 s: a real browser, the three pages side by side)
//
// THE GATE FOR render/underBar.mjs's layUnderBar, IN THE THREE PAGES THAT USE IT (2026-12-24, Keith: "Fix the fight log", then "Fix those too", "Fix dogfight note"): space-battleship.html, bomber.html and dogfight.html. Each stood its log, and the first two their help note, a
// fixed number of pixels down, and the bar of controls covered them wherever the window was narrow enough for it to wrap onto more rows. Every page flies its fight to the end, so its log is a real one, and is then laid out at nine sizes and states.
// SABOTAGED 2026-12-24 on temporary copies of the module, the pages and this gate beside a control copy that stayed green, each by name: V1 the log where the page wants it whatever the bar 2 | V2 the note so 3 | V3 the bar's height read once 5 |
//   V4 the cards' height read only with the bar's 4 | V5 the window's height not asked again 2 | V6 the log beside the note always 3 | V7 under it always 5 | V8 a long line counted as a usual one 1 | V9 the cards not asked about 3 |
//   V10 half a line left 2 | V11 one line too few 3 | V12 the log up under a short bar too 5 | V13 the note so 2 | V14 not laid again when the text changes 1 | on each page: the newest lines cut and not the oldest 1, a padding where a
//   cut line shows 1, the log never laid 4, 3 and 3 | F1 the dogfight's note 96 px up whatever the cards 2 |
//   F2 right over them on a wide page too 1 | F3 the log not stopping above it 1 | F4 the page not handing it over 2 | F5 it under the bar instead 4. V4 and V5 went 0 red the first time: the bar and the cards had been changed in one step, and the window's height never by itself.
// dogfight.html's note stands at the foot of the page, over its cards, which covered it in the same way.
"use strict";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
/** The pages, the hook each is driven through, where it wants its log and its note (null: at the foot of the page, FOOT px up), and the fight flown for its log. */
const PAGES = [["space-battleship.html", "__battleship", 128, 112, {}], ["bomber.html", "__bomber", 128, 112, {}], ["dogfight.html", "__dogfight", 84, null, { kind: "duel", seed: 1 }]];

const FOOT = 96;

const skip = webgpuSkipReason(createRequire(import.meta.url));
if (skip) { console.log(`  SKIP  ${skip}\n  ----  *** NOT A PASS. ***`); fails++; }
else {
    const run = await runInEngineOrigin({
        engineRoot: ENG, timeoutMs: 240000,
        script: `async () => Object.fromEntries(await Promise.all(${JSON.stringify(PAGES)}.map(async ([page, hook, , , fight]) => {
            const f = document.createElement("iframe"), wait = (ms) => new Promise((r) => setTimeout(r, ms)); f.style.width = "2600px"; f.style.height = "1000px"; f.src = "/" + page; document.body.appendChild(f); await new Promise((r) => { f.onload = r; });
            const win = f.contentWindow, doc = win.document, errors = []; win.addEventListener("error", (e) => errors.push(e.message)); for (const t = performance.now(); performance.now() - t < 60000 && !win[hook];) await wait(100);
            const B = win[hook], el = (id) => doc.getElementById(id), box = (e) => { const q = e.getBoundingClientRect(); return { left: q.left, right: q.right, top: q.top, bottom: q.bottom }; }; await B.ready; B.hold(true);
            const lay = async (w, h) => {
                if (w) { f.style.width = w + "px"; f.style.height = h + "px"; } await wait(300);
                const L = el("log"), t = L.firstChild, texts = t.data.split("\\n"); let at = 0; const lines = texts.map((l) => { const g = doc.createRange(); g.setStart(t, at); g.setEnd(t, at + l.length); at += l.length + 1; return box(g); }), inside = box(L).top + L.clientTop;
                return { bar: box(el("hud")), log: box(L), note: box(el("note")), said: el("note").textContent.length, cards: box(el("board")), high: win.innerHeight, lines, shown: [inside, inside + L.clientHeight] };
            };
            const out = {}, small = (q) => q.cards.top - q.log.bottom + 40, more = doc.createElement("div"); B.newFight(fight); B.step(9000); out.over = B.state().done ?? true;
            for (const [w, h] of [[2600, 1000], [1400, 860], [1100, 900], [1024, 768], [800, 900], [1100, 560], [1100, 760]]) out[w + "x" + h] = await lay(w, h);   // the last by its height alone
            more.style.cssText = "flex:0 0 100%; height:40px"; el("hud").append(more); out["a row more in the bar"] = await lay(); more.remove(); await wait(200); el("board").style.minHeight = el("board").offsetHeight + small(out["1100x760"]) + "px"; out["taller cards"] = await lay(); el("board").style.minHeight = "";
            if (page === "space-battleship.html") { out["usual lines"] = await lay(1600, 900); B.newFight({ rocks: true, nav: true }); B.step(1); out["a long line"] = await lay(); B.newFight({ rocks: false, nav: false }); B.step(9000); out["and gone"] = await lay(); }
            out.errors = errors; f.remove(); return [page, out];
        })))`,
    });
    const R = run.ok === false || !run.result ? null : run.result;
    ok("the three pages open, fly and are laid out in a browser", R !== null && PAGES.every(([p]) => R[p] && Object.keys(R[p]).length >= 10 && R[p].errors.length === 0), R ? "" : String(run.reason || run.error || "no result").slice(0, 300));
    if (R) {
        const SIZES = ["2600x1000", "1400x860", "1100x900", "1024x768", "800x900", "1100x560", "1100x760", "a row more in the bar", "taller cards"], near = (a, b) => Math.abs(a - b) <= 0.6;
        const touch = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5, whole = (q) => q.lines.filter((l) => l.top >= q.shown[0] - 0.6 && l.bottom <= q.shown[1] + 0.6).length, cut = (q) => q.lines.filter((l) => l.bottom > q.shown[0] + 0.6 && l.top < q.shown[0] - 0.6).length;
        const end = (q, noteTop) => (noteTop === null ? q.note.top : q.cards.top);   // where the log must stop
        for (const [page, , logTop, noteTop] of PAGES) {
            const P = R[page], at = (k) => P[k], every = (f) => SIZES.every((k) => f(P[k])), say = SIZES.map((k) => `${k}: bar to ${Math.round(at(k).bar.bottom)}, ${noteTop === null ? "" : `note ${Math.round(at(k).note.top)}, `}log ${Math.round(at(k).log.top)}-${Math.round(at(k).log.bottom)}, ${whole(at(k))} of ${at(k).lines.length}, cards ${Math.round(at(k).cards.top)}`).join("; ");
            ok(`!! ${page}: THE LOG IS NOT BEHIND THE BAR at any size of the window, nor when the bar alone grows by a row; it stands under it, and where the page wants it when the bar is short (${logTop} px down)`,
                every((q) => q.log.top >= q.bar.bottom + 4) && near(at("2600x1000").log.top, logTop) && at("2600x1000").bar.bottom + 6 <= logTop && SIZES.filter((k) => at(k).bar.bottom > logTop).length >= 4 && at("a row more in the bar").bar.bottom >= at("1100x760").bar.bottom + 40 && every((q) => near(q.log.top, Math.max(logTop, q.bar.bottom + 6)) || noteTop !== null), say);
            ok(`!! ${page}: and not behind the cards, nor when they alone grow: its newest line is always whole, none is cut through, and the oldest go only where one more would not fit, also when the window changes its height alone`,
                every((q) => q.log.bottom <= end(q, noteTop) - 4 && q.lines.at(-1).bottom <= q.shown[1] + 0.6 && q.lines.at(-1).top >= q.shown[0] - 0.6 && cut(q) === 0 && (whole(q) === q.lines.length || q.log.bottom + 14 > end(q, noteTop) - 6)) && at("2600x1000").lines.length === (noteTop === null ? 8 : 14) && whole(at("2600x1000")) === at("2600x1000").lines.length && near(at("taller cards").cards.top, at("1100x760").log.bottom - 40) && whole(at("taller cards")) < whole(at("1100x760")), `${SIZES.filter((k) => whole(at(k)) < at(k).lines.length).join(", ") || "none"} short of room`);
            if (noteTop !== null) ok(`!! ${page}: THE HELP NOTE IS NOT BEHIND THE BAR either, and it and the log never touch: where they would share width the log starts under the note, and on a wide page both stand where they did, side by side (the note ${noteTop} px down)`,
                every((q) => q.said > 60 && q.note.top >= q.bar.bottom + 4 && near(q.note.top, Math.max(noteTop, q.bar.bottom + 6)) && !touch(q.note, q.log) && !touch(q.note, q.cards)) && near(at("2600x1000").note.top, noteTop) && at("2600x1000").log.top < at("2600x1000").note.bottom && SIZES.filter((k) => at(k).log.top >= at(k).note.bottom).length >= 6 &&
                every((q) => near(q.log.top, Math.max(logTop, q.bar.bottom + 6)) || near(q.log.top, q.note.bottom + 4)), SIZES.map((k) => `${k}: note ${Math.round(at(k).note.top)}-${Math.round(at(k).note.bottom)} from ${Math.round(at(k).note.left)}, log ${Math.round(at(k).log.top)} to ${Math.round(at(k).log.right)}`).join("; "));
        }
        const D = R["dogfight.html"], up = (q) => q.high - q.note.bottom, dq = SIZES.map((k) => D[k]);
        ok(`!! dogfight.html: ITS HELP NOTE, AT THE FOOT OF THE PAGE, IS NOT BEHIND THE CARDS however many rows they take, nor when they alone grow, and the log never touches it; on a wide page it stands where it did (${FOOT} px up)`,
            dq.every((q) => q.said > 40 && q.note.bottom <= q.cards.top - 4 && near(up(q), Math.max(FOOT, q.high - q.cards.top + 6)) && !touch(q.note, q.log) && !touch(q.note, q.bar)) && near(up(D["2600x1000"]), FOOT) && dq.filter((q) => up(q) > FOOT + 5).length >= 4 && dq.some((q) => q.high - q.cards.top > FOOT), SIZES.map((k) => `${k}: note ${Math.round(D[k].note.top)}-${Math.round(D[k].note.bottom)}, cards ${Math.round(D[k].cards.top)}`).join("; "));
        const B = R["space-battleship.html"], [u, l, g] = ["usual lines", "a long line", "and gone"].map((k) => B[k]);
        ok("!! A LINE LONGER THAN USUAL DOES NOT RUN UNDER THE NOTE: on a page 1600 px wide the two stand side by side, the navigation layer's long first line puts the log under the note, and when it has gone the log is back beside it", near(u.log.top, u.note.top) && u.log.right < u.note.left && l.log.right > l.note.left && near(l.log.top, l.note.bottom + 4) && !touch(l.note, l.log) && near(g.log.top, u.log.top), [u, l, g].map((q) => `log ${Math.round(q.log.top)} to ${Math.round(q.log.right)}, note from ${Math.round(q.note.left)}`).join("; "));
    }
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
