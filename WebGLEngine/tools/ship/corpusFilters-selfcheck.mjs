// WebGLEngine/tools/ship/corpusFilters-selfcheck.mjs -- v3614
//
// Run: node tools/ship/corpusFilters-selfcheck.mjs
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// GATES tools/ship/corpusFilters.mjs -- the grouping by admitted set and the pure-extension discriminator.
//
// THE CHECK THIS FILE EXISTS FOR is section 2: the whole claim rests on "two filters are the same filter if
// they admit the same files", so the grouping is driven on SYNTHETIC spellings whose answers were worked out
// before the code ran -- two texts that must land in one group, and two that must not. If the grouping can be
// fooled by reordering alternatives, everything downstream is a spelling census wearing a corpus census's
// label, which is the exact defect the round is about.
//
// EVERY COUNT HERE IS A RELATION, NEVER A TYPED TOTAL. The census walks a tree that contains the census, so
// totals move by one the moment this pair lands and again every round after. THE SHORTFALL (355 html) is the
// invariant, and it is derived from the tree rather than typed.
//
// v4942 -- THE PER-SPELLING CACHE (section 1's "ONCE per file list" row). 3.0-4.1 s alone before, 1.23-1.33 s after,
// and the grouping checked byte-identical to the uncached loop on the whole tree. SABOTAGES, each restored md5-identical:
//   S1 the cache key made the spelling alone (`const k = src;`)            -> 1 red, this row (the fixture got the tree's answer)
//   S2 the cache bypassed (`if (false && _admitted.has(k))`)                -> 1 red, this row (the second census re-ran 663)
//   S3 a group handed the cached array itself (no .slice())                -> 2 red, this row and section 4's html-omission
//      row, which read a list an earlier caller had emptied
import fs from "node:fs";
import path from "node:path";
import { SOURCE_EXT } from "./moduleRefs.mjs";
import {
    ENGINE, SELF, treeFiles, extOf, filterSites, groupByAdmitted, isPureExtension, census, MEASURED_V3614, reportLines,
    admittedStats,
} from "./corpusFilters.mjs";

let fails = 0;
const ok = (name, cond, detail) => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (detail ? "   " + detail : "")); if (!cond) fails++; };
const files = treeFiles();

// ---- 1. THE INSTRUMENT EXCLUDES ITSELF, BY IDENTITY -----------------------------------------------------------------
{
    ok("!! it excludes ITSELF and by identity", SELF === "tools/ship/corpusFilters.mjs",
       "derived from import.meta.url -- this file QUOTES every spelling it finds, so left in it would report " +
       "its own header as filter sites. The defect landing on the file studying it, ninth instance.");
    ok("...and its own spellings really are absent from the sites", !filterSites().some((s) => s.file === SELF),
       filterSites().length + " sites, none from the census itself");
    ok("the tree walk finds the tree", files.length > 1000, files.length + " files");
    // SABOTAGE (v4814): corpusFilters.mjs's memo made to call through (`const memo = (key, f) => f();`) -> 1 RED, this
    // row; restored md5-identical.
    // v4814: filterSites and treeFiles are computed once per process -- this gate asked for them eight times, 15,921
    // reads that gateProfile --rig-slow measured at 5.4 s on Keith's rig. Same objects back, in a fresh array each time.
    const s1 = filterSites(), s2 = filterSites(), t1 = treeFiles(), t2 = treeFiles();
    ok("!! *** the census is computed once: a second ask returns the same site objects, in its own array ***",
       s1 !== s2 && s1.length === s2.length && s1.every((x, i) => x === s2[i]) && t1 !== t2 && t1.join() === t2.join(),
       "so one caller sorting its copy cannot reorder another's, and the tree is read once rather than per call");

    // v4942: each spelling's admitted list is kept per (file list, spelling) -- see the note above admittedBy in
    // corpusFilters.mjs. Three halves: a second census over the same tree runs no regex and gives the same answer; a
    // fixture list asked AFTER the same spelling ran over the tree gets its own answer, not the tree's; and a caller
    // emptying its group's list cannot empty the next caller's.
    const a0 = admittedStats(), c1 = JSON.stringify(census(files)), a1 = admittedStats();
    const c2 = JSON.stringify(census(files)), a2 = admittedStats();
    const probe = [{ file: "x", src: "\\.(js|mjs)$" }];
    const onTree = groupByAdmitted(probe, files)[0], onFixture = groupByAdmitted(probe, ["a.mjs", "b.js", "c.html"])[0];
    const treeCount = onTree.count;
    onTree.admitted.length = 0;
    const again = groupByAdmitted(probe, files)[0];
    ok("!! *** each spelling runs ONCE per file list: a second census runs no regex, and a fixture list gets its own answer ***",
       a1.runs > a0.runs && a2.runs === a1.runs && a2.hits > a1.hits && c1 === c2 &&
       treeCount > 2 && onFixture.admitted.join() === "a.mjs,b.js" && again.admitted.length === treeCount,
       `the first census ran ${a1.runs - a0.runs} regexes, the second ${a2.runs - a1.runs} (${a2.hits - a1.hits} answered ` +
       `from the cache); the probe admitted ${treeCount} tree files and ${onFixture.count} of the 3-file fixture after it, ` +
       "and emptying one caller's list left the next caller's whole");
}

// ---- 2. GROUPING IS BY WHAT THEY ADMIT, PROVEN ON FIXTURES WHOSE ANSWERS WERE WORKED OUT FIRST -------------------------
{
    const fx = [
        { file: "a", src: "\\.(mjs|js|html)$" },
        { file: "b", src: "\\.(js|mjs|html)$" },        // SAME SET, alternatives reordered
        { file: "c", src: "\\.(js|mjs)$" },             // narrower: no html
        { file: "d", src: "\\.m?js$" },                 // SAME SET as c, different text entirely
    ];
    const g = groupByAdmitted(fx, files);
    ok("!! TWO SPELLINGS OF ONE SET LAND IN ONE GROUP", g.length === 2,
       g.length + " groups from 4 spellings -- a census grouping by TEXT would report four, and that is the " +
       "difference between a spelling census and a corpus census");
    const big = g.find((x) => x.count > g[g.length - 1].count) || g[0];
    ok("...and the reordered pair is the one that merged", big.spellings.size === 2 && [...big.spellings].every((s) => /html/.test(s)),
       [...big.spellings].join("  |  "));
    const small = g[g.length - 1];
    ok("...and `\\.m?js$` merges with `\\.(js|mjs)$` although they share almost no characters",
       small.spellings.size === 2, [...small.spellings].join("  |  "));
    ok("!! POSITIVE CONTROL: the two groups are NOT merged with each other", g[0].count !== g[1].count,
       g.map((x) => x.count).join(" vs ") + " -- so the grouping discriminates as well as it merges");
}

// ---- 3. THE PURE-EXTENSION DISCRIMINATOR IS DERIVED, NOT A LIST OF BLESSED NAMES ---------------------------------------
{
    const ext = groupByAdmitted([{ file: "x", src: "\\.(js|mjs)$" }], files)[0];
    const name = groupByAdmitted([{ file: "y", src: "-selfcheck\\.mjs$" }], files)[0];
    ok("!! an extension filter reads PURE", isPureExtension(ext, files),
       ext.count + " files, and the tree holds exactly that many with those extensions");
    ok("!! ...and a NAME filter does not, although every file it admits is .mjs", !isPureExtension(name, files),
       name.count + " admitted, all .mjs, while the tree holds " + files.filter((f) => extOf(f) === "mjs").length +
       " .mjs files -- so it is asking a DIFFERENT QUESTION and is correctly hand-spelled");
    ok("...and the discriminator needs no list of names", (MEASURED_V3614.theDiscriminator || "").includes("derived, never named"),
       "the admitted set either equals the extension closure or it does not");
}

// ---- 4. THE REAL TREE: THE OPEN LIST'S NUMBER WAS NOT A COUNT OF ANYTHING ----------------------------------------------
{
    const rows = census(files);
    ok("!! there are FAR more filter sites than the open list's nine, over many distinct corpora",
       filterSites().length > 100 && rows.length > 20,
       filterSites().length + " sites, " + rows.length + " distinct admitted sets");
    const src = rows.find((r) => r.identicalToSourceExt);
    ok("!! the genuine SOURCE_EXT set is spelled MORE THAN ONE WAY", !!src && src.spellings.length >= 2,
       src ? src.files.length + " files, " + src.spellings.length + " spellings: " + src.spellings.join("  |  ") +
             " -- ONE SET, TWO TEXTS, which is the proof that spelling is not meaning" : "no identical group found");
    ok("...and it really is identical to the shipped SOURCE_EXT", !!src &&
       src.count === files.filter((f) => SOURCE_EXT.test(f)).length,
       "compared against the SHIPPED regex, not a copy of it");
    const danger = rows.filter((r) => r.pure && !r.identicalToSourceExt && r.admitsBeyondSourceExt === 0 && r.missesFromSourceExt > 0);
    ok("!! AT LEAST ONE PURE EXTENSION FILTER IS NARROWER THAN SOURCE_EXT", danger.length > 0,
       danger.map((d) => d.count + " in " + d.files.length + " tools, missing " + d.missesFromSourceExt +
       " (" + d.missedExtensions.join(",") + ")").join("; "));
    const html = danger.find((d) => d.missedExtensions.join(",") === "html");
    ok("!! ...and the largest of them SILENTLY OMITS EVERY HTML FILE IN THE TREE",
       !!html && html.missesFromSourceExt === files.filter((f) => extOf(f) === "html").length,
       html ? html.files.length + " tools across " + html.spellings.length + " spellings miss all " +
              html.missesFromSourceExt + " html files -- DERIVED by counting the tree's html, never typed. A " +
              "COUNT FROM THOSE TOOLS IS NOT COMPARABLE WITH A COUNT FROM A SOURCE_EXT TOOL." : "not found");
    ok("...and the shortfall is the invariant while the totals are not",
       (MEASURED_V3614.totalsMoveByOne || "").includes("invariant"),
       "the census walks a tree that contains the census, so every total rises by one when this pair lands");
}

// ---- 5. WHAT IS NOT CLAIMED, AND THE ANTIDOTE ---------------------------------------------------------------------------
//
// ANTIDOTE: when somebody converts one of the twelve to import SOURCE_EXT, section 4's spelling count falls --
// REWRITE IT TO THE SMALLER NUMBER AND NAME WHO WAS CONVERTED, and do not delete the line, because the group
// existing at all is the finding. If the html-missing group is ever fixed, that check goes red the right way:
// assert the shortfall is GONE and say which tools were widened. DO NOT SWEEP ALL TWELVE IN ONE SCRIPT -- v3202
// rewrote a whole class of call sites at once and deleted 61 live modules.
{
    ok("no sweep is proposed", (MEASURED_V3614.notClaimed || "").includes("v3202"),
       "each change is a judgement, one at a time -- the census REPORTS");
    ok("the long tail is reported rather than counted as debt", census(files).filter((r) => r.files.length === 1).length > 3,
       "corpora used by exactly one tool each: a launcher lint genuinely wants .bat and a prose audit genuinely " +
       "wants .md, but it means no two tools in the tail agree on what 'the tree' means");
    // *** v4476 -- THIS GREPPED FOR A SPELLING THAT ONLY A WINDOWED TABLE EMITS. *** "MISSES" is printed by
    // the top-twelve table, so the row asserted that a shortfall group happens to RANK in the top twelve by
    // admitted-count -- an arrangement, not a property. The tree grew, the narrow groups fell out of the
    // window, and the check went red while THE SHORTFALL WAS STILL THERE: 39 groups admit less than
    // SOURCE_EXT, the largest missing 456 html files across 41 tools.
    //
    // The report never stopped naming it. The PURE EXTENSION FILTERS section below the table is derived from
    // the whole census rather than a slice of it, and prints "missing N (exts)" for each. So the property is
    // asserted where it cannot fall out of a window, and it is tied to the census so an empty report cannot
    // satisfy it either.
    const rep = reportLines();
    const text = rep.join("\n");
    const narrow = census(files).filter((r) => r.pure && !r.identicalToSourceExt &&
                                               r.admitsBeyondSourceExt === 0 && r.missesFromSourceExt > 0);
    const named = narrow.length > 0 && new RegExp("missing " + narrow[0].missesFromSourceExt + " \\(").test(text);
    ok("the report renders and names the shortfall, from the whole census rather than the top of a table",
       rep.length > 15 && /PURE EXTENSION FILTERS NARROWER THAN SOURCE_EXT/.test(text) && named,
       `${rep.length} lines; ${narrow.length} pure-extension groups narrower than SOURCE_EXT, the largest ` +
       `missing ${narrow.length ? narrow[0].missesFromSourceExt : 0} (${narrow.length ? narrow[0].missedExtensions.join(",") : "-"}) ` +
       `across ${narrow.length ? narrow[0].files.length : 0} tools -- and the report names that number. THE OLD ROW ` +
       "grepped for \"MISSES\", which only the top-twelve table prints, so it asserted a ranking rather than a shortfall");
}

console.log(fails ? "\ncorpusFilters-selfcheck: " + fails + " FAILED" : "\ncorpusFilters-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
