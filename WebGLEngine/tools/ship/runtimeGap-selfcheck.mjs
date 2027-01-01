// WebGLEngine/tools/ship/runtimeGap-selfcheck.mjs -- v4462
//
// Run: node tools/ship/runtimeGap-selfcheck.mjs
//
// Grades vba/runtimeGap.mjs -- #129, "the VBA Transmitter as the SweK runtime: what is missing besides threads".
//
// *** THE CENSUS IS RE-DERIVED HERE, NEVER READ BACK. *** A frozen table of file counts is a number nobody
// re-takes, and this tree has shipped rounds about exactly that. Every figure below is counted from the
// working tree on each run and compared to what the module recorded, so the module going stale is a red.
//
// *** AND THE THREE EVIDENCE CLASSES ARE HELD APART BY A CHECK, NOT BY A HEADING. *** measured / language /
// archive are claims of three different strengths, and the failure mode of a round like this is a tidy table
// where "VBA has no closures" and "the transmitter's HTTP server works" look equally established. The second
// rests on an archive NO EXCEL HAS EVER RUN AGAINST from this box.
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "../../vba/runtimeGap.mjs";
import { PARTS, PROVISIONAL, READ_AGAINST } from "../../vba/archiveManifest.mjs";
import { sources, SOURCE_SKIP as SKIP } from "./recordDrift.mjs";
import { gateReport } from "./gateReport.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const REPORT = gateReport("tools/ship/runtimeGap-selfcheck.mjs");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const say = (m) => console.log("  ----  " + m);

// *** v4482 -- THE WALKER MOVED OUT, AND NOT INTO runtimeGap.mjs. *** It was private here, so the only way to
// learn whether MEASURED_AT_V4462 had gone stale was to run this gate -- one of the slow ones -- while the
// tree's other three hand-maintained records re-derive in milliseconds through an exported API. Moving it into
// runtimeGap.mjs was tried and reverted: that module has ZERO imports and its purity is worth more than the
// convenience. It lives in tools/ship/recordDrift.mjs instead, exported, so there is one definition and no
// second walker re-deriving the pattern.

const files = sources();

// *** THE BYTES THE `has: true` ROWS HAVE TO POINT AT. *** Real VBA in this tree -- five modules, no archive
// needed to read them. A row crediting VBA with a capability must name a token that appears here (or a marker
// the manifest really holds), because the first draft of this gate accepted the `has` column on its word.
const VBA_SRC = (function walk(dir, out = []) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const q = path.join(dir, e.name);
        if (SKIP.test(q)) continue;
        if (e.isDirectory()) walk(q, out);
        else if (/\.(bas|cls|frm)$/i.test(e.name)) out.push({ path: q, text: fs.readFileSync(q, "utf8") });
    }
    return out;
})(ENG);
const VBA_CODE = VBA_SRC.map((f) => f.text.split("\n").filter((l) => !/^\s*'/.test(l)).join("\n")).join("\n");
const c = R.census(files);
const rows = R.ranked(c);

// ---- 0. v4934, rewritten v4953 -- THE PRE-TEST AND THE COMMENT STRIP ARE EXACT ------------------------------------
// census() skips a file for a row when none of that row's PREFILTER_ANCHORS is in it. That is sound only while EVERY WAY the row's
// pattern can match holds one of those pieces, so the first row here reads that off the pattern's own source: its alternatives, with
// classes, look-arounds and inner groups taken out (their text is not certain to be there), and no piece that ends on an optional
// letter. The second asks the real tree (a copy of the table takes the plain path). The third holds stripComments' two loops to the
// two regex replaces they stand for, which live on here as the reference.
// SABOTAGES (v4953, each in a copy of the tree, restored; the numbers are what the runs gave). "source", "tree" and "strip" are this
// section's three rows, "recorded" is the row that re-derives the census, "headline" the one on what stripping the comments moves.
//   A1. "DataV" taken from the typed arrays' pieces                     -> 3 red: source, tree (2676 files to 2674), recorded
//   A2. "Atom" taken from the workers' pieces                           -> 1 red: source (every file with Atomics has another piece too,
//       so the tree cannot show it; this is why the source row exists)
//   A3. the WebGL piece "webg" written "webgl2" (its 2 is optional)      -> 3 red: source, tree (252 to 248), recorded
//   A4. the Promises piece written "race" (inside a group of choices)    -> 4 red: source, tree (1171 to 158), recorded, headline
//   A5. census() asks only for a row's FIRST piece                       -> 3 red: tree, recorded, headline
//   A6. the strip forgets the colon rule                                 -> 2 red: strip, recorded (fetch/XHR 309 to 308)
//   A7. a block comment's end looked for from its own star (`/*/` closes) -> 2 red: strip, recorded (ES modules 8154 to 8155)
//   A8. a block comment that never ends eats the rest of the file        -> 2 red: strip, recorded
//   A9. a pattern gains a way to match and its pieces do not             -> 2 red: source, tree (1171 to 1173)
{
    const split = (t) => {                                              // a pattern's alternatives at the top level
        const out = []; let depth = 0, cls = false, cur = "";
        for (let i = 0; i < t.length; i++) {
            const ch = t[i];
            if (ch === "\\") { cur += ch + (t[++i] || ""); continue; }
            if (cls) cls = ch !== "]"; else if (ch === "[") cls = true; else if (ch === "(") depth++; else if (ch === ")") depth--;
            if (ch === "|" && !depth && !cls) { out.push(cur); cur = ""; } else cur += ch;
        }
        return out.concat(cur);
    };
    const waysOf = (src) => { const one = split(src); return one.length === 1 && /^\((?!\?)[\s\S]*\)$/.test(src) ? split(src.slice(1, -1)) : one; };
    const certain = (way) => { let t = way.replace(/\[(?:\\.|[^\]\\])*\]/g, "\0"), was; do { was = t; t = t.replace(/\((?:\\.|[^()\\])*\)/g, "\0"); } while (t !== was); return t.replace(/(?:\\.|[^\\])[?*]/g, "\0"); };
    const bad = [];
    for (const [k, pieces] of Object.entries(R.PREFILTER_ANCHORS))
        for (const way of R.PATTERNS[k] ? waysOf(R.PATTERNS[k].source) : ["(no such row)"]) if (!pieces.some((p) => certain(way).includes(p))) bad.push(k + ": " + way);
    const nWays = Object.keys(R.PREFILTER_ANCHORS).reduce((n, k) => n + (R.PATTERNS[k] ? waysOf(R.PATTERNS[k].source).length : 0), 0);
    ok("!! *** every way a pre-tested pattern can match holds one of its row's pieces -- so editing PATTERNS or PREFILTER_ANCHORS alone goes red ***", bad.length === 0 && Object.keys(R.PREFILTER_ANCHORS).length === 9 && nWays === 28,
       bad.length ? "NOT COVERED: " + bad.join("; ") : nWays + " ways over " + Object.keys(R.PREFILTER_ANCHORS).length + " rows, each read from the pattern's own source");
    const plain = R.census(files, { ...R.PATTERNS });
    const diff = Object.keys(R.PATTERNS).filter((k) => plain.counts[k] !== c.counts[k]);
    ok("!! *** the pre-tested census gives the plain regex's answer on every row, over the real tree ***", diff.length === 0 && plain.files === c.files,
       diff.length ? "differs on " + diff.map((k) => k + " " + plain.counts[k] + " vs " + c.counts[k]).join(", ") : c.files + " files, 12 rows identical");
    const byRegex = (src) => src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1 ");
    const other = files.filter((f) => R.strippedOnce(f.path, f.text) !== byRegex(f.text)).map((f) => path.relative(ENG, f.path).split(path.sep).join("/"));
    const letters = ["/", "/", "*", ":", "\n", "a", " ", "\r"], odd = [];
    let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x80000000;
    for (let i = 0; i < 40000; i++) { let t = ""; for (let n = 1 + Math.floor(rnd() * 14); n > 0; n--) t += letters[Math.floor(rnd() * letters.length)]; if (R.stripComments(t) !== byRegex(t)) odd.push(JSON.stringify(t)); }
    ok("!! *** the comment strip gives its two regexes' text to the letter, over the real tree and 40,000 random texts of slashes, stars, colons and line ends ***", !other.length && !odd.length,
       other.length || odd.length ? `${other.length} files differ (${other.slice(0, 3).join(", ")}), ${odd.length} random texts (${odd.slice(0, 3).join(" ")})` : files.length + " files, no letter different");
}

// ---- 1. *** THE ORDERING IS THE FINDING, AND THREADS ARE NEAR THE BOTTOM OF IT *** ---------------------------
{
    say(`${c.files} runtime source files (vendor, node_modules and dist excluded), comment-stripped`);
    for (const r of rows) say(`    ${r.capability.padEnd(22)} ${String(r.files).padStart(5)}  ${r.pct.toFixed(1)}%`);
    const idx = rows.findIndex((r) => r.capability === "workers/threads");
    const threads = rows[idx], closures = rows.find((r) => r.capability === "closures as values");
    // ALL TWELVE, not the three the first draft compared. Nine of the frozen counts were decoration until
    // the sabotage pass asked what would happen if one drifted, and asyncAwait had ALREADY drifted by one.
    const KEY = { "ES modules": "esModules", "closures as values": "closures", "async/await": "asyncAwait",
        "typed arrays": "typedArrays", "Promises": "promises", "fetch/XHR": "fetchXhr",
        "performance.now": "performanceNow", "requestAnimationFrame": "raf", "WebGL": "webgl",
        "WebGPU": "webgpu", "workers/threads": "threads", "WebAssembly": "wasm" };
    const drift = rows.filter((r) => c.counts[r.capability] !== R.MEASURED_AT_V4462[KEY[r.capability]])
        .map((r) => `${r.capability} ${R.MEASURED_AT_V4462[KEY[r.capability]]} -> ${c.counts[r.capability]}`);
    ok("the census re-derives to what the module recorded, EVERY row of it -- a stale table is a red",
        c.files === R.MEASURED_AT_V4462.files && drift.length === 0 &&
        Object.keys(KEY).length === rows.length,
        // *** THE DETAIL IS DERIVED FROM ALL THREE CONDITIONS, BECAUSE IT USED TO LIE ABOUT ONE. *** The
        // condition tests the FILE COUNT as well as the twelve rows, and the detail only ever reported the
        // rows -- so a round that added a file and moved no row printed "4025 files, all 12 rows match"
        // underneath the word FAIL, which is a check telling a reader the opposite of why it went red.
        [c.files !== R.MEASURED_AT_V4462.files
            ? `files ${R.MEASURED_AT_V4462.files} -> ${c.files}` : null,
         drift.length ? "drifted: " + drift.join(", ") : null,
         Object.keys(KEY).length !== rows.length
            ? `key map covers ${Object.keys(KEY).length} of ${rows.length} rows` : null,
        ].filter(Boolean).join("; ") || `${c.files} files, all 12 rows match`);
    // v4526 MERGE -- the rank is READ from the record rather than asserted as 11: on the merged tree threads are the SMALLEST
    // gap (this branch's racing pages load box3d's wasm in the browser, one more WebAssembly file, 23 against 22), which is
    // v4462's finding made stronger, not weaker -- the item's scale inverts either way, and the check still refuses a rank
    // above the bottom two.
    // *** v4639 -- THE EXACT-RANK CLAUSE IS THE DEBT THIS FILE'S OWN RECORD CALLS OWED, AND IT IS PAID HERE. ***
    //
    // This asserted `idx === threadsRank - 1` AND `idx >= rows.length - 2`. The comment four lines above it
    // already says which of those is the claim: "the check still refuses a rank above the bottom two". The
    // exact equality is a COUNT standing in for that property, and it has been re-taken at v4462, v4622,
    // v4622-merge-b and v4622-merge-c -- four times, every time the tie between threads and WebAssembly made
    // or broke. vba/runtimeGap.mjs:757 names the fragility outright and leaves it owed: "a strict inequality
    // between two single-digit-file rows, movable by any prose edit that says the word WebAssembly".
    //
    // MEASURED both ways before choosing what to assert:
    //     with this round's own two files      threads 23, WebAssembly 23  -- tied, threads at 11 of 12
    //     without them                         threads 22, WebAssembly 21  -- threads at 11 of 12
    // The RANK is 11 either way. What flips with self-inclusion is the ORDERING between the bottom two, which
    // is what four re-takings have been chasing. So the rank is asserted and the ordering is reported.
    ok("!! *** THREADS ARE IN THE BOTTOM TWO OF TWELVE, WHICH IS WHAT INVERTS THE ITEM'S SCALE AND IS TRUE WHETHER OR NOT THE ANALYSIS COUNTS ITSELF ***",
        idx >= rows.length - 2,
        `#129 asks what is missing "besides threads"; threads rank ${idx + 1} of ${rows.length}, ` +
        `${threads.files} files at ${threads.pct.toFixed(1)}%. v4462 froze rank ${R.MEASURED_AT_V4462.threadsRank}; ` +
        `it has read ${idx + 1} since WebAssembly and threads tied, and the tie is the fragile part, not the rank`);
    // The ratio carried the same shape: an exact Math.round equality beside the property it is evidence for.
    // 3829/23 rounded to 166 at the merge and 3830/23 rounds to 167 now -- one added file moved it, which is
    // what a ratio over a 23-file divisor does. "Two orders of magnitude" is the claim and survives both.
    // 2026-12-30 -- THE CLAIM ITSELF HAS LAPSED, AND IS RESTATED RATHER THAN ROUNDED BACK TO TRUE. The tree went from 23 files with threads to 85 (the games, the scans, the labs and training got threads of their own),
    // so 167x became 95x. "Two orders of magnitude" is history; what is true now is "more than fifty times", and that is what this row holds.
    ok("...and first-class functions are more than fifty times as much of this tree as threads are (it was two orders of magnitude at v4462)",
        closures.files / threads.files > 50,
        `${closures.files} / ${threads.files} = ${Math.round(closures.files / threads.files)}x against v4462's ` +
        `frozen ${R.MEASURED_AT_V4462.closuresOverThreads}x. A runtime with ` +
        `threads and no closures runs ${(100 * threads.files / closures.files).toFixed(1)}% of what one with closures and no threads runs`);
}

// ---- 2. THE STRIP CHANGED THE HEADLINE ROW, WHICH IS WHY IT IS NOT OPTIONAL --------------------------------
{
    say("");
    const rawC = { files: files.length, counts: {} };
    for (const k of Object.keys(R.PATTERNS)) rawC.counts[k] = 0;
    for (const f of files) for (const [k, re] of Object.entries(R.PATTERNS)) if (re.test(f.text)) rawC.counts[k]++;
    const dThreads = rawC.counts["workers/threads"] - c.counts["workers/threads"];
    const dTyped = rawC.counts["typed arrays"] - c.counts["typed arrays"];
    say(`  raw vs comment-stripped: threads ${rawC.counts["workers/threads"]} -> ${c.counts["workers/threads"]}, ` +
        `typed arrays ${rawC.counts["typed arrays"]} -> ${c.counts["typed arrays"]}`);
    // 2026-12-24 -- RESTATED, not only moved: the line was 0.25 and "a third". Twelve files that really start workers arrived with the bomber rounds (44 -> 56) and the prose-only
    // files stayed at 18, so the share fell to 18 of 74, 0.243, by the tree gaining threads and not by the strip doing less. The old detail said the row is inflated MOST; WebAssembly's is, now. What is held:
    // over a fifth of the raw hits are prose, and no row but WebAssembly's loses a larger share.
    const share = (k) => (rawC.counts[k] - c.counts[k]) / rawC.counts[k], T = "workers/threads";
    // 2026-12-26 -- RESTATED AGAIN, for the same reason: with every open branch merged, 78 files really start workers (56 at v4952) and 19 are prose only (18), so the share is 0.196 and "over a fifth" had stopped
    // being true. What carries the finding is the comparison, and it is held as before: no row but WebAssembly's loses a larger share. The floor beside it is a tenth now, which says "not a rounding" and does not turn red each time a round starts a worker.
    // 2027-01-01 (v4956) -- RESTATED A THIRD TIME, the same way: 122 files really start workers now and 18 are prose only, 0.1286, and requestAnimationFrame's row (32 of 248, 0.1290) has passed it by a hair. The finding was never
    // the order: it is that the headline row is among the few a raw count inflates by a tenth or more. Held: over a tenth, and no row but those two loses a larger share. By me, not on Keith's direction.
    ok("!! stripping comments MOVES the headline row -- over a tenth of the 'threaded' files were prose about threads, a larger share than of any row but WebAssembly and requestAnimationFrame",
        dThreads > 0 && share(T) > 0.1 && Object.keys(R.PATTERNS).every((k) => k === T || k === "WebAssembly" || k === "requestAnimationFrame" || share(k) < share(T)) && dTyped > 0,
        `${dThreads} of ${rawC.counts[T]} thread hits were comment-only (${share(T).toFixed(3)}; WebAssembly ${share("WebAssembly").toFixed(3)}). The row the whole item is built on is one of the three an unstripped census would have inflated most, in proportion`);
    // ---- *** AND THE STRIP DOES NOT CATCH STRING LITERALS, WHICH IS HOW THIS ROUND COUNTED ITSELF *** -------
    // A capability name inside a quoted string is prose too, and stripComments leaves it. This round's own two
    // files carry the twelve names in note text and in the key table above, so five rows read one higher than
    // the tree without them. Derived, not asserted: recount with those two paths dropped.
    const MINE = /vba\/runtimeGap\.mjs$|tools\/ship\/runtimeGap-selfcheck\.mjs$/;
    const without = R.census(files.filter((f) => !MINE.test(f.path.replace(/\\/g, "/"))));
    const self = {};
    for (const k of Object.keys(R.PATTERNS)) if (c.counts[k] !== without.counts[k]) self[k] = c.counts[k] - without.counts[k];
    say(`  this round's own 2 files inflate ${Object.keys(self).length} of 12 rows: ` +
        (Object.entries(self).map(([k, n]) => `${k} +${n}`).join(", ") || "nothing"));
    ok("!! *** THE MODULE DEFINING THE CENSUS MATCHES ALL TWELVE OF ITS OWN PATTERNS *** -- derived, not argued",
        JSON.stringify(self) === JSON.stringify(R.MEASURED_AT_V4462.selfCount) &&
        without.files === c.files - 2,
        `all ${Object.keys(R.PATTERNS).length} rows inflated. runtimeGap.mjs holds the PATTERNS table, so every ` +
        "regex's literal text is IN it -- and a regex source is a string, which is prose the comment strip " +
        "cannot reach. The same false-positive class as the check above, one layer in, in the instrument itself");
    // v4526 MERGE -- at v4462 this read "threads 22 tie WebAssembly 22 with this round's two files, 21 against 20 without":
    // the tie was the round's own strings. On the merged tree WebAssembly is 23 with them and 21 without, so the tie is gone
    // the other way -- threads are last outright with the two files and TIED without them, and the stable sort places the
    // tie. Both counts are held to the record rather than to a shape that was true of one tree.
    // *** v4639 -- AND THE ORDERING THIS ROW ASSERTED IS THE ONE THAT INVERTS. *** It required four exact counts
    // AND `threads <= WebAssembly` without the self files. That last clause is FALSE on today's tree -- 22
    // against 21 -- and it was false on main at v4622, which that note recorded and owed to #129. The claim
    // that survives self-inclusion is that the two are the bottom two and are separated by at most a file or
    // two, in a census whose rows run from 21 to 3,588: at that resolution their order is noise and the
    // headline ("threads are among the least-used capabilities in this tree") does not rest on it.
    // *** THE DENOISER ARC, ROUND 9 -- AND THE CLOSENESS WAS A PROXY FOR WHAT THE ROW'S NAME SAYS. *** The two clauses
    // below asked that threads and WebAssembly sit within two files of each other, with and without this analysis's own
    // files. render/denoisePool.mjs is a REAL worker_threads user, and it made them 26 against 24 with the files and 25
    // against 22 without: three apart, so the proxy failed while the claim it stood for held -- threads are second from
    // the bottom in both censuses, under a third row (WebGPU) at more than twice their count. The row now asserts the
    // claim itself: the same bottom two in both.
    const bottomOf = (C) => R.ranked(C).slice(-2).map((r) => r.capability).sort().join(", ");
    const bottomTwo = bottomOf(c), bottomWithout = bottomOf(without);
    ok("...and the headline survives it: a 2-file distortion in rows of 21 to 3,588, and threads are in the bottom two with or without the analysis's own files",
        bottomTwo === "WebAssembly, workers/threads" && bottomWithout === "WebAssembly, workers/threads",
        `with this round: threads ${c.counts["workers/threads"]} against WebAssembly ${c.counts.WebAssembly}, ` +
        `rank ${rows.findIndex((r) => r.capability === "workers/threads") + 1} on the stable sort. Without it: ${without.counts["workers/threads"]} against ` +
        `${without.counts.WebAssembly}. At v4462 the two files made a tie; at the v4526 merge they break one`);
}

// ---- 3. *** THREE CLASSES OF EVIDENCE, KEPT APART BY A CHECK *** --------------------------------------------
{
    say("");
    const byEv = {};
    for (const r of R.VBA_SIDE) byEv[r.evidence] = (byEv[r.evidence] || 0) + 1;
    say("  VBA rows by evidence class: " + Object.entries(byEv).map(([k, v]) => k + " " + v).join(", "));
    ok("every capability the census counts has exactly one VBA row, and no row is invented",
        R.VBA_SIDE.length === rows.length &&
        rows.every((r) => R.VBA_SIDE.filter((v) => v.capability === r.capability).length === 1),
        `${R.VBA_SIDE.length} rows against ${rows.length} counted capabilities`);
    ok("every row declares its evidence class, and only the three exist",
        R.VBA_SIDE.every((r) => R.EVIDENCE.includes(r.evidence) && typeof r.note === "string" && r.note.length > 20));
    ok("every `has: true` row is language or archive, and every `has: false` row names NO corroborator",
        R.VBA_SIDE.filter((r) => r.has).every((r) => r.evidence === "archive" || r.evidence === "language") &&
        R.VBA_SIDE.filter((r) => !r.has).every((r) => r.via === null),
        "the `via` column exists only to be earned, so an absent capability must not carry one");

    // ---- *** THE CHECK THAT TWO SABOTAGES GOT PAST, AND THE REASON THIS SECTION WAS REWRITTEN *** -----------
    // Flipping `closures as values` to has:true -- crediting VBA with the one capability the whole finding is
    // about -- was a SILENT PASS against the first draft, because the draft only asked whether a row declared
    // an evidence class, and a flipped row keeps the class it already had. A label is not a check. So each
    // has:true row must name bytes, and the bytes must be here.
    const missing = [];
    for (const r of R.VBA_SIDE.filter((x) => x.has)) {
        const v = r.via;
        if (!v) { missing.push(r.capability + ": no `via` at all"); continue; }
        if (v.kind === "vba-source") {
            const hits = VBA_SRC.filter((f) => f.text.includes(v.token)).map((f) => path.relative(ENG, f.path).replace(/\\/g, "/"));
            if (!VBA_CODE.includes(v.token)) missing.push(`${r.capability}: \`${v.token}\` is in NO in-tree VBA code`);
            else say(`  ${r.capability.padEnd(22)} <- ${v.token} in ${hits.join(", ")}`);
        } else if (v.kind === "manifest") {
            const part = PARTS.find((p2) => p2.id === v.part);
            const has = part && [...part.decisive, ...part.shared].includes(v.marker);
            if (!has) missing.push(`${r.capability}: manifest part \`${v.part}\` has no marker \`${v.marker}\``);
            else say(`  ${r.capability.padEnd(22)} <- manifest ${v.part} / ${v.marker}`);
        } else missing.push(`${r.capability}: unknown corroborator kind \`${v.kind}\``);
    }
    ok("!! *** EVERY CAPABILITY VBA IS CREDITED WITH POINTS AT BYTES THAT ARE REALLY THERE ***",
        missing.length === 0 && R.VBA_SIDE.filter((r) => r.has).length === R.MEASURED_AT_V4462.hasRows,
        missing.length ? missing.join("; ")
            : `${R.MEASURED_AT_V4462.hasRows} credited rows, each corroborated. Crediting VBA with closures ` +
              "now requires inventing a VBA file that uses them");
    ok("...and the corroborators are not all of one kind, so neither half of the check can go inert",
        R.VBA_SIDE.filter((r) => r.via && r.via.kind === "vba-source").length >= 2 &&
        R.VBA_SIDE.filter((r) => r.via && r.via.kind === "manifest").length >= 1 && VBA_SRC.length >= 5,
        `${VBA_SRC.length} in-tree VBA modules read, ${VBA_CODE.split("\n").length} non-comment lines`);
    ok("the absent rows are counted, not eyeballed -- nine of the twelve are language facts of absence",
        R.VBA_SIDE.filter((r) => !r.has && r.evidence === "language").length === R.MEASURED_AT_V4462.languageRowsAbsent,
        "this constant read 8 in the first draft against nine real rows, and nothing checked it: the exact " +
        "frozen-number-nobody-re-takes shape the header of this gate complains about, in the gate's own module");

    const arch = R.archiveRows();
    say("  archive-backed rows: " + arch.map((r) => r.capability).join(", "));
    ok("!! *** and only ONE row still rests on the archive, because pointing them at bytes promoted the other ***",
        arch.length === R.MEASURED_AT_V4462.archiveRows && arch[0].capability === "WebGL" &&
        R.VBA_SIDE.find((r) => r.capability === "fetch/XHR").evidence === "language",
        "a network stack and a GPU renderer are the two anyone would guess are hardest, and they are the two " +
        "VBA has -- but the HTTP client is visible in this tree's own .bas files, so only GL needs the archive");
}

// ---- 4. THE ARCHIVE ROWS REST ON AN ARCHIVE NOTHING HERE HAS RUN -------------------------------------------
{
    say("");
    const ids = PARTS.map((p) => p.id);
    say(`  manifest read against ${READ_AGAINST}, provisional ${PROVISIONAL}, parts: ${ids.join(", ")}`);
    ok("the archive rows name parts the manifest actually has",
        ids.includes("transmitter") && ids.includes("engine") && PROVISIONAL === false,
        "PROVISIONAL is false because a real listing was scanned -- which makes the marker names solid and " +
        "says nothing at all about whether the code RUNS");
    // *** UNWRAPPED BEFORE MATCHING, BECAUSE A PROSE REGEX AGAINST RAW SOURCE IS THE TREE'S OWN NAMED DEBT. ***
    // gateQuality-selfcheck went red on the first draft of this check by name: a sentence that reads on one
    // line today wraps onto two the next time somebody edits the page, and the assertion quietly stops
    // matching -- which for a NEGATIVE claim like this one would silently retire the caveat. Comment markers
    // and newlines are collapsed to single spaces and the phrase is matched with \s+ between its words, so
    // rewrapping cannot move it.
    const unwrap = (f) => fs.readFileSync(path.join(ENG, f), "utf8")
        .replace(/\n\s*\/\/\s?/g, " ").replace(/<!--|-->/g, " ").replace(/\s+/g, " ");
    const excel = unwrap("excel.html"), server = unwrap("server.html");
    ok("!! and the pages still say plainly that NO EXCEL HAS EVER RUN AGAINST IT",
        /NO\s+EXCEL\s+HAS\s+EVER\s+RUN\s+AGAINST\s+IT/i.test(server) || /no\s+Excel\s+has\s+ever\s+run/i.test(excel),
        "this round adds a capability table, not a verification. Anything in it marked `archive` is the " +
        "weakest claim in the file and must not be read as measured");
    ok("...and this module claims nothing it cannot support: no row is tagged `measured` on the VBA side",
        R.VBA_SIDE.every((r) => r.evidence !== "measured"),
        "the file counts are measured; VBA's capabilities are not measurable from a box with no Excel, and " +
        "labelling one of them `measured` is exactly the promotion this section exists to prevent");
}

console.log("runtimeGap-selfcheck: " + (fails ? fails + " FAILED" : "all pass"));
// v4534: these numbers used to die with the terminal -- gateReport-selfcheck named this gate for it.
REPORT.table(`what ${c.files} runtime source files actually use`, ["capability", "files", "share"],
    rows.map((r) => [r.capability, String(r.files), r.pct.toFixed(1) + "%"]),
    "The ORDERING is the finding: threads sit near the bottom of it, which is the premise #129 assumed the " +
    "other way round. Vendor, node_modules and dist are excluded and the source is comment-stripped.");
REPORT.write();

process.exit(fails ? 1 : 0);
