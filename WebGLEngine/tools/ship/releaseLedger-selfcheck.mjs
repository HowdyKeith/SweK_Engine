// WebGLEngine/tools/ship/releaseLedger-selfcheck.mjs -- v4449
//
// Run: node tools/ship/releaseLedger-selfcheck.mjs   (~860 ms — re-measured v4804: 0.9 s-1.0 s alone, 0.7 s the sweep's serial median; it read ~40 ms, no network)
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// *** THE FLEET DOWNLOADS releases/latest, AND FOR 261 SHIPPED VERSIONS IT HAS DOWNLOADED THREE OF THEM. ***
//
// Keith: "we want you publish a release per shipped version, so the fleet runs what is actually built."
// Measured from the API against docs/CHANGELOG.md before a line of this was written:
//
//     tree ENGINE_VERSION       v4448        newest published release  v4438   -- TEN VERSIONS BEHIND
//     shipped in the changelog  261          shipped AND released        3     -- 1.1%
//
// The download chain has been complete and gated since v3907. What was missing was the ASKING: the ship
// ritual had eight steps and not one of them said "publish". 1.1% is what "somebody will remember" looks
// like over 261 rounds.
//
// ---- WHAT THIS GATE ASSERTS, AND THE ONE THING IT DELIBERATELY ONLY REPORTS -------------------------------
//
// ASSERTED: *** YOU MAY NOT SHIP A NEW VERSION WHILE THE LAST ONE IS UNRELEASED. *** Checked the naive way --
// "ENGINE_VERSION must have a release" -- it would be RED THROUGHOUT EVERY CORRECT SHIP, because verify runs
// before the commit and the release is published after the tag is pushed. A gate that is red for the whole of
// every correct ship teaches people to ignore it, which is precisely how this tree acquired a red register
// nobody read for thirty-nine rounds. The ratchet form is false only when somebody actually skipped one.
//
// REPORTED, NOT ASSERTED: the ten-version lag itself. It is real, it is the reason this file exists, and it
// predates the rule -- so it is printed as a number on every run rather than made a red that blocks work
// nobody can unblock. Back-filling is not available either: the zip is not byte-reproducible (v4068 measured
// 26,775,683 / 27,424,068 / 27,766,762 bytes for one commit on three machines), so a release built today for
// v4301 would carry bytes v4301 never had.
//
// ---- SABOTAGE LOG (required before this gate counted as real) ---------------------------------------------
//   1. baseline throughVersion 4448 -> 4300
//      -> exit=1, 2 red. Section 2 named 117 owed versions. (I had PREDICTED 144 before running it and wrote
//         that number into this log; the gate said 117. The prediction was arithmetic done in my head over a
//         changelog with gaps in it, and it was wrong by 27. Corrected here rather than quietly fixed.)
//   2. deleted the v4438 row -- the newest release
//      -> *** exit=0, ZERO RED, AND THAT IS THE FINDING. *** The reported lag went from 10 to 148 and every
//         assertion still passed, because the lag is reported rather than asserted. A release the fleet is
//         already running could vanish -- upstream delete, bad merge -- and this gate would have shrugged.
//         Closed by the ratchet added to section 3: re-run after the fix, the same sabotage is exit=1 with
//         both ratchet lines red by name. A SABOTAGE THAT GOES 0 RED IS A FINDING, NOT A PASS.
//   3. reversed the ledger order (newest last)
//      -> exit=1, section 1 red: releases[0] is what the fleet downloads, so a mis-sorted ledger answers a
//         different question than the one it is asked.
//   5. (v4450) raised baseline.throughVersion to 4449 for a real reason, with raisedAt/raisedWhy
//      -> exit=1 on the OLD check, which pinned `=== 4448`. That is the check being wrong, not the ledger:
//         a gate holding its own copy of the number it guards goes red on every legitimate move, and the
//         edit that silences it looks exactly like the drift it exists to catch. Replaced with a receipt
//         rule -- a raise must name the round and carry a reason over 200 chars, and the raise is REPORTED
//         on every run so it cannot be quiet. Re-sabotaged: raisedWhy deleted -> exit=1 red by name;
//         raisedAt set to "later" -> exit=1 red by name; baseline set to the tree's own version -> exit=1
//         on the new second line, which is the edit that would make the ratchet vacuous forever.
//   4. inserted v4999, a release NEWER than the tree
//      -> exit=1, section 3 red: a tag ahead of the source is one pushed from a tree nobody committed, and
//         the fleet would be running code this repo does not contain.
// ---- v4453: THE STRUCTURE, BECAUSE THE RULE HAD BEEN SWITCHED OFF POLITELY ---------------------------------
// Keith: "fix the structure before v4453." v4449's ratchet was a hard zero -- the previous version must be
// released -- which is right when the ship and the publish happen on ONE machine and unsatisfiable when they
// do not. Rounds are built where there are no credentials to publish; the rig publishes afterwards, by hand.
// So the previous version was unreleased AT EVERY SHIP, BY CONSTRUCTION, the gate went red at v4450, v4451 and
// v4452, and each time the answer was to raise the baseline. THREE RAISES IN THREE ROUNDS IS A GATE
// COLLECTING SIGNATURES, NOT ENFORCING ANYTHING.
//
// Two changes, and neither loosens what the rule protects. (1) The question is asked about MAIN, which is what
// v4449's own words always said -- "a version that reaches MAIN and never reaches the releases page" -- while
// it read the WORKING TREE's changelog, so an unmerged branch counted as debt the fleet was owed. (2) The hard
// zero becomes a stated LAG BUDGET: main may run at most N versions ahead of the releases page. N=3 here,
// against a failure of 3 releases across 261 versions, which is 87 times the budget. The budget lives OUTSIDE
// baseline on purpose: the baseline forgives what has gone by, the budget bounds what comes next, and if one
// edit could do both the escape hatch would swallow the rule again one level up.
//
//   SABOTAGE LOG (v4453):
//     1. removed lagBudget entirely -> exit=1, 3 red. AN UNSTATED BUDGET IS NOT AN INFINITE ONE: that is
//        v4413's floor-with-no-ceiling wearing this file's clothes, so it fails rather than passes.
//     2. dropped the six newest releases and lowered the baseline to v4290 -> exit=1, "132 of 3 allowed".
//        The budget bites, and it bites at the scale the mechanism exists for.
//     3. moved maxVersionsBehind INSIDE baseline -> exit=1, 1 red by name: one edit doing both jobs is the
//        escape hatch eating the rule.
//     4. degrade to the working tree while REPORTING "origin/main" -> *** exit=0 TWICE BEFORE IT CLOSED. ***
//        The first check asked `owedSource === "origin/main" || owedDegraded`, which a lying label satisfies
//        -- a restatement of what the thing under test says about itself. The second compared COUNTS against
//        an independent read, and that was unfalsifiable too: at the moment it ran, the branch and main were
//        IDENTICAL, so no count could tell them apart. Closed by making the reader INJECTABLE, so the gate
//        hands in a main that differs; now exit=1 red by name.
//     5. lagBudget.why cut to one word -> exit=1, 1 red: a bound with no argument behind it is the next thing
//        somebody raises without one.
//     6. owed built from the working tree instead of main -> exit=0 first (same identical-state blindness),
//        then exit=1 red by name once a fixture ledger with a low floor made `owed` NON-EMPTY -- an empty
//        owed-set proves nothing about which list produced it.
//
// *** AND A NOTE ON HOW TWO OF THOSE ZEROS LOOKED LIKE ZEROS: *** the sabotage runs counted lines matching
// "^  FAIL", and a gate that CRASHES prints none of them. One "0 red" in this session was a syntax error in
// the sabotage itself, read as a gate that failed to notice. Sabotages are graded on the EXIT CODE here.
//
// ---- v4846: A MAIN THAT COULD NOT BE READ HOLDS THE BUDGET ------------------------------------------------
// When origin/main is unreadable the module falls back to the WORKING TREE's changelog, which always holds the
// tree's own new heading -- so addsToMain came out false, the budget stopped binding, and section 2 printed
// "ALREADY ON MAIN ... a republish, not a ship" in a --depth 1 --branch clone that had never seen main. The
// fallback was stricter for `owed` and looser for the one flag that decides whether `owed` is asserted at
// all. Fixed in releaseLedger.mjs: degraded -> addsToMain true, and the printed reason (budgetWhy, built in
// the module beside the flag) says main could not be read and the budget is held.
//
//   SABOTAGE LOG (v4846): applied to tools/ship/releaseLedger.mjs one at a time, graded on EXIT CODES and on
//   "^  FAIL" rows by name, restored md5-identical (b4ee91b831b58757d58fc0b07653b23a). 4 mutations, 4 caught.
//     1. the one line reverted -- addsToMain = !!(treeN && !onMain.versions.includes(treeN)) -> exit=1, 3 red:
//        the degraded row ("5 owed of 3 is refused") reads addsToMain=false, withinBudget=TRUE -- the defect
//        as measured, reproduced in the fixture; the reason row reads "ALREADY ON MAIN" over a stand-in list;
//        the within-budget row reads binds=false.
//     2. budgetWhy's degraded branch dropped (a degraded read falls through to "NOT on main") -> exit=1, 1 red:
//        the reason row alone. The flag was right and the sentence was not, and only that row reads it.
//     3. exemption swallowed -- addsToMain = !!treeN, the budget binds on every tree -> exit=1, 1 red: the
//        republish row. A fix that held the budget everywhere would re-lock v4453's Clone -> verify deadlock.
//     4. a degraded read always refuses (withinBudget false whenever onMain.degraded) -> exit=1, 1 red: the
//        within-budget row. Held is not refused; a branch clone that kept up with publishing must still ship.
"use strict";
import { mainText } from "./mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { ledgerState, readLedger, engineVersion, shippedVersions, num, LEDGER, ENG, ROOT } from "./releaseLedger.mjs";
import { rowsFrom, ledgerUpdate } from "./refreshReleases.mjs";
import { createRequire } from "node:module";
import VM from "../../tools/ship/versionMarker.js";   // v4556 -- one definition of how to read a version marker

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const report = (m, d) => console.log("  ....  " + m + (d ? "   " + d : ""));

console.log("releaseLedger-selfcheck -- does the fleet run what is actually built?\n");

const led = readLedger();
const S = ledgerState();
const LED = readLedger();

// ---- 0. *** treeN IS THE LIVE DECLARATION, NOT THE FIRST ONE A REGEX FINDS *** -------------------------------
//
// v4531: this file read main.js with /ENGINE_VERSION\s*=\s*"(v\d+)"/ -- no anchor, not even a `const` -- and
// main.js keeps its version history as COMMENTED copies of the declaration ABOVE the live one. So treeN was
// the PREVIOUS shipped version, every run, and NOTHING HERE NOTICED: the gate exits 0 reading v4487 and exits
// 0 reading v4531. That is not a cosmetic misread. treeN feeds `addsToMain`, and a treeN one version behind is
// by construction already on main -- addsToMain false, budgetBinds false, the lag budget silently not binding.
// *** THE ESCAPE HATCH v4453 TOOK CARE TO KEEP NARROW WAS BEING HELD OPEN BY A REGEX. ***
//
// So the version is read here a SECOND time, independently and anchored, and the module must agree with it.
// The row also asserts the two readings DIFFER on this tree, which is what makes it a real test rather than a
// tautology: while main.js carries commented history, an unanchored reader gets a different answer, and a
// check that passed either way would be worth nothing.
{
    // 2026-12-30 -- RE-EXAMINED, as the last row asked for the day the two agree: the old lines went to docs/version-notes-engine.md. A tree from before that day still has them, so both
    // reads are asked of main.js as it stood, with its real notes back above it; and the live line of the file as it is now must say the same.
    const mainNow = mainText(path.join(ENG, "main.js")), mainSrc = fs.readFileSync(path.join(ENG, "docs", "version-notes-engine.md"), "utf8") + mainNow;
    // *** THE TWO LITERALS BELOW ARE DELIBERATE AND THIS FILE IS THE ONE EXEMPTION FROM THE SHARED READER. ***
    // Every other reader in the tree was moved onto tools/ship/versionMarker.js at v4556; this gate's whole
    // subject is the DIFFERENCE between an anchored read and an unanchored one, so it must hold both spellings
    // itself. Pointing both at the shared pattern makes `firstMatch !== live` false and the row below passes
    // vacuously -- which is what the v4556 conversion did before this comment existed, turning a gate about
    // the defect into a gate that cannot see it. tools/ship/versionMarker-selfcheck.mjs names this file as the
    // one permitted second spelling, so the ratchet stays honest rather than silently excepting it.
    const live = (mainSrc.match(/^const ENGINE_VERSION = "v(\d+)"/m) || [])[1];
    const firstMatch = (mainSrc.match(/ENGINE_VERSION\s*=\s*"v(\d+)"/) || [])[1];
    ok("!! *** the tree version is the LIVE declaration, read independently and anchored ***",
       !!live && S.treeN === +live && mainNow.includes(`\nconst ENGINE_VERSION = "v${live}"`),
       `ledgerState says v${S.treeN}, main.js's live line says v${live}. treeN drives addsToMain, so reading ` +
       "a stale one turns the lag budget off without a word.");
    ok("!! ...and an unanchored read really does return something else here, so this is not a tautology",
       !!firstMatch && firstMatch !== live,
       `anchored v${live} against first-match v${firstMatch} -- main.js's commented history sits ABOVE the live ` +
       "declaration, which is exactly why the old pattern never reached it. If these two ever agree, this row " +
       "stops proving anything and should be re-examined rather than trusted.");
}

// 2026-11-17 SABOTAGE (the v4921 refresh race, section 4's last four rows): rowsFrom without one-row-per-tag -> 1 red; stableRead
//   ignoring order -> 2; the panel's fetch taking its first pass -> 2; accepting any second pass -> 1. Every file restored, sha-256 checked.
console.log("1. THE LEDGER IS A RECORD, NOT A BELIEF");
{
    ok("releases.json exists and parses", !!led && Array.isArray(led.releases), LEDGER);
    ok("every row is a vNNNN tag with a publish time",
        led.releases.length > 0 && led.releases.every((r) => /^v\d+$/.test(r.tag) && r.publishedAt),
        led.releases.length + " releases, newest " + led.releases[0].tag + " at " + led.releases[0].publishedAt);
    ok("the rows are newest-first, so releases[0] IS the one the fleet would download",
        led.releases.every((r, i, a) => i === 0 || num(a[i - 1].tag) > num(r.tag)),
        "releases/latest is what fetchEngineBuild pulls; a mis-sorted ledger would answer the wrong question");
    ok("!! it records WHERE it came from and WHEN, so a stale ledger is visible rather than assumed fresh",
        !!led.source && !!led.refreshedAt,
        led.source + "  refreshed " + led.refreshedAt);
}

console.log("\n2. *** THE LAG BUDGET: MAIN MAY RUN AHEAD OF THE RELEASES PAGE, BUT ONLY SO FAR ***");
{
    // *** v4453 -- THE HARD ZERO BECAME A BUDGET, AND THE REASON IS THAT THE ZERO WAS UNSATISFIABLE HERE. ***
    // v4449 wrote "you may not ship a new version while the last one is unreleased", which is exactly right
    // when the ship and the publish happen on ONE machine. They do not: rounds are built where there are no
    // credentials to publish and the rig publishes afterwards, by hand -- so the previous version is
    // unreleased AT EVERY SHIP, BY CONSTRUCTION. The gate went red at v4450, v4451 and v4452, and each time
    // the answer was to raise the baseline. THREE RAISES IN THREE ROUNDS IS A RULE THAT HAS BEEN SWITCHED OFF
    // POLITELY: a gate whose only reachable state is "write off the debt" is collecting signatures, not
    // enforcing anything. Keith, on the third: "fix the structure before v4453."
    //
    // What the rule protects is not zero lag; it is that THE FLEET DOES NOT FALL BEHIND. 3 releases across
    // 261 versions is the failure it was built for -- 87 times this budget.
    // *** THE BUDGET DOES NOT BIND ON A REPUBLISH, AND SAYING SO IS THE WHOLE OF WHY THIS IS NOT A SKIP. ***
    // v4453 put this assertion where verify runs it, and THE PUBLISH ROUTE RUNS VERIFY: `Clone -> verify`
    // grades a clone of main, `Publish the verified clone` refuses on a red verdict. So the moment the lag
    // exceeded the budget, the gate that exists to force a publish LOCKED THE PUBLISH THAT WOULD CLEAR IT --
    // found at 7 of 3 with the fleet fourteen versions back. The budget now binds only on a tree that would
    // ADD a version to main; a clone republishing what main already holds is the catch-up it wants.
    // v4846 -- the sentence comes from the module (S.budgetWhy), built beside the flag it explains. This line
    // used to say "ALREADY ON MAIN" in its own words whenever the budget did not bind, and it said so over a
    // main nobody had read: a degraded read handed back the working tree's list, which always holds the tree.
    if (!S.budgetBinds) report("the budget is NOT asserted on this tree, and here is why",
        S.budgetWhy + ". The count is still printed below and is still " + S.owed.length +
        " of " + S.budget + ". A CHECK THAT QUIETLY STOPS CHECKING IS THE DEFECT THIS FILE HAS CAUGHT THREE " +
        "TIMES, so it says which question it declined and what the answer would have been.");
    else if (S.owedDegraded) report("the budget IS asserted on this tree although main could not be read, and here is why",
        S.budgetWhy + ".");
    ok("!! *** main runs no more than the budget ahead of the releases page ***",
        S.withinBudget,
        !S.budgetStated
            ? "NO lagBudget IN releases.json. AN UNSTATED BUDGET IS NOT AN INFINITE ONE -- that is v4413's " +
              "floor-with-no-ceiling wearing this file's clothes, and it fails rather than passes"
            : S.owed.length
                ? S.owed.length + " of " + S.budget + " allowed: " + S.owed.slice(0, 12).map((v) => "v" + v).join(", ") +
                  (S.owed.length > 12 ? " (+" + (S.owed.length - 12) + " more)" : "") +
                  (!S.budgetBinds ? " -- NOT ASSERTED on this tree (a republish adds nothing to main); the " +
                        "number is printed so nobody reads silence as zero"
                     : S.withinBudget ? " -- within budget"
                     : ". PUBLISH BEFORE SHIPPING AGAIN -- the ship skill's step 7 is the how")
                : "nothing owed at all. Baseline v" + S.floor + ", tree " + S.tree + ", budget " + S.budget +
                  "; the rule binds from v" + (S.floor + 1) + " forward");
    ok("!! ...and it binds on the party that can make the gap WORSE, which is checked and not assumed",
        typeof S.addsToMain === "boolean" && S.budgetBinds === S.addsToMain,
        "addsToMain=" + S.addsToMain + " (" + S.budgetWhy + "). DERIVED FROM MAIN'S OWN VERSION LIST, not a flag: a flag for " +
        "'this is a republish' is a flag somebody sets to get past the gate");

    // *** THE QUESTION IS ABOUT MAIN, WHICH IS WHAT THE RULE ALWAYS SAID AND NOT WHAT IT MEASURED. ***
    // v4449's own words: "a version that reaches MAIN and never reaches the releases page is a version nobody
    // outside this repo will ever run." It then read the WORKING TREE's changelog, which gains a round's entry
    // in the same commit as the version bump -- so a round sitting on an unmerged branch counted as debt the
    // fleet was owed, when nobody could download it and nobody was missing anything.
    // *** VERIFIED INDEPENDENTLY, BECAUSE THE FIRST DRAFT TRUSTED THE LABEL AND A SABOTAGE WALKED PAST IT. ***
    // It asked `S.owedSource === "origin/main" || S.owedDegraded` -- which is satisfied by a module that
    // silently reads the WORKING TREE and calls it origin/main. That is not a check, it is a restatement of
    // what the thing under test says about itself, and it went ZERO RED on exactly that sabotage. The gate
    // reads main for itself and compares counts; a lying label now disagrees with an independent read.
    let ownMain = null, ownWhy = "";
    try {
        const out = execFileSync("git", ["show", "origin/main:docs/CHANGELOG.md"],
            { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
        ownMain = [...out.matchAll(/^## v(\d+)/gm)].length;
    } catch (e) { ownWhy = String((e && e.message) || e).split("\n")[0].slice(0, 70); }
    ok("!! ...and the versions it counts really are main's, checked against an independent read",
        ownMain === null ? S.owedDegraded === true : (S.owedDegraded === false && S.mainCount === ownMain),
        ownMain === null
            ? "this gate cannot read origin/main either (" + ownWhy + "), so the module MUST report degraded " +
              "-- and it reports " + S.owedDegraded + ". A missing tool makes the check stricter, never quieter"
            : "module says " + S.mainCount + " from " + S.owedSource + "; this gate read " + ownMain +
              " straight from origin/main. THE COUNT IS COMPARED RATHER THAN THE LABEL BELIEVED: a module that " +
              "read the working tree and called it main would pass a check written the obvious way, and did");

    // *** AND THE PREFERENCE IS DRIVEN, NOT INFERRED. *** The check above compares counts, which can only
    // tell main from the working tree WHEN THEY DIFFER -- and on the state this round shipped in, they were
    // identical, so swapping the arithmetic to the working tree went ZERO RED twice. Here main is handed in
    // deliberately SHORTER than the tree, and the answer says which list the owed-set was built from.
    {
        // A FIXTURE LEDGER, so the floor is low enough for `owed` to be NON-EMPTY: at the real floor nothing
        // sits between it and the tree, and an empty owed-set proves nothing about which list built it.
        const tmpL = path.join(os.tmpdir(), "swek-ledger-" + process.pid + ".json");
        fs.writeFileSync(tmpL, JSON.stringify({
            baseline: { throughVersion: 4000, raisedAt: "vTEST", raisedWhy: "x".repeat(220), note: "y".repeat(140) },
            lagBudget: { maxVersionsBehind: 99, why: "z".repeat(220) },
            releases: [{ tag: "v4001" }],
        }));
        // A main holding TWO versions the tree also has, and NOT the hundreds of others the tree carries.
        const fakeMain = "## v4111 -- one\n\n## v4222 -- two\n";
        const viaMain = ledgerState({ file: tmpL, readMain: () => fakeMain });
        const viaTree = ledgerState({ readMain: () => { throw new Error("no main here"); } });
        const owedIsMains = viaMain.owed.length === 2 && viaMain.owed.includes(4111) && viaMain.owed.includes(4222);
        ok("!! *** the owed set is built from MAIN's versions, proven with a main that differs from the tree ***",
            owedIsMains && viaMain.mainCount === 2 && viaMain.owedSource === "origin/main" && !viaMain.owedDegraded,
            "handed a main holding only v4111 and v4222 against a floor of v4000, the module owed [" +
            viaMain.owed.join(",") + "] -- EXACTLY MAIN'S TWO, not the " + shippedVersions(ROOT).length +
            " this working tree carries. A COUNT COMPARISON ALONE COULD NOT SHOW THIS: main and the tree were " +
            "identical when this round shipped, so swapping the arithmetic to the tree went ZERO RED TWICE");
        // *** AND IT STILL BITES, WHICH AN EXEMPTION MAKES WORTH PROVING RATHER THAN ASSUMING. *** The
        // republish exemption is the fix for a deadlock; an exemption that quietly swallowed the whole rule
        // would look identical from the green side. Here the tree is NOT on main and the lag exceeds the
        // budget -- the exact case a ship must be refused in.
        const tmpB = path.join(os.tmpdir(), "swek-ledger-b-" + process.pid + ".json");
        fs.writeFileSync(tmpB, JSON.stringify({
            baseline: { throughVersion: 4000, raisedAt: "vTEST", raisedWhy: "x".repeat(220), note: "y".repeat(140) },
            lagBudget: { maxVersionsBehind: 2, why: "z".repeat(220) },   // small ON PURPOSE: 4 owed must exceed it
            releases: [{ tag: "v4001" }],
        }));
        const shipping = ledgerState({ file: tmpB, readMain: () => "## v4111 -- one\n\n## v4222 -- two\n\n## v4333 -- three\n\n## v4444 -- four\n" });
        ok("!! *** and a tree that WOULD add to main is still refused when the lag exceeds the budget ***",
            shipping.addsToMain === true && shipping.budgetBinds === true && shipping.withinBudget === false &&
            shipping.owed.length > shipping.budget,
            "tree " + shipping.tree + " is not among main's four, so addsToMain=true and the budget binds: " +
            shipping.owed.length + " owed against " + shipping.budget + " allowed -> REFUSED. AN EXEMPTION " +
            "THAT SWALLOWED THE RULE WOULD LOOK IDENTICAL FROM THE GREEN SIDE, so both directions are driven");
        // *** v4461 -- THE SUPERSEDED FLOOR, DRIVEN IN BOTH DIRECTIONS IN ONE FIXTURE. ***
        // `owed` now skips versions beneath the newest PUBLISHED release, because a box downloading
        // releases/latest already holds their code. That forgives, so it has to be shown NOT forgiving the
        // case the rule is for -- and the same main, with the same floor, answers both questions at once.
        const mainFour = () => "## v4111 -- one\n\n## v4222 -- two\n\n## v4333 -- three\n\n## v4444 -- four\n";
        const withFixture = (releases) => {
            const f = path.join(os.tmpdir(), "swek-ledger-s" + releases.length + "-" + process.pid + ".json");
            fs.writeFileSync(f, JSON.stringify({
                baseline: { throughVersion: 4000, raisedAt: "vTEST", raisedWhy: "x".repeat(220), note: "y".repeat(140) },
                lagBudget: { maxVersionsBehind: 2, why: "z".repeat(220) },
                releases: releases.map((t) => ({ tag: t })),
            }));
            const st = ledgerState({ file: f, readMain: mainFour });
            try { fs.unlinkSync(f); } catch {}
            return st;
        };
        // Nothing published above the floor: every one of main's four below the tree is still owed.
        const noneOut = withFixture(["v4001"]);
        // v4333 published: v4111 and v4222 are BENEATH it, so their code shipped inside it; v4444 is not.
        const someOut = withFixture(["v4001", "v4333"]);
        ok("!! *** a version BENEATH the newest published release is superseded, not owed ***",
            noneOut.owed.join(",") === "4444,4333,4222,4111" && someOut.owed.join(",") === "4444" &&
            someOut.supersededByPublish === 4333,
            "same main (v4111..v4444), same floor v4000. Publish nothing above the floor -> owed [" +
            noneOut.owed.join(",") + "]. Publish v4333 -> owed [" + someOut.owed.join(",") + "]: v4111 and " +
            "v4222 are inside the v4333 build a box can actually download, v4444 is not. *** THE FLOOR THAT " +
            "MOVED IS AN OBSERVED PUBLISH, NOT A NUMBER SOMEBODY TYPED. ***");
        ok("!! ...and it still REFUSES the ship, so the forgiveness did not swallow the rule",
            someOut.addsToMain === true && someOut.budgetBinds === true &&
            noneOut.withinBudget === false && someOut.owed.length <= someOut.budget,
            "with v4333 published the list is 1 of " + someOut.budget + " and the tree may ship; with nothing " +
            "published it is " + noneOut.owed.length + " of " + noneOut.budget + " and it may not. A FLOOR " +
            "THAT CAN ONLY BE RAISED BY PUBLISHING SOMETHING makes the do-nothing path no easier than before, " +
            "which is exactly what the three baseline raises could not say for themselves");
        ok("!! ...and the two floors are reported apart, because only one of them can be typed",
            S.floor === (LED && +LED.baseline.throughVersion) && S.supersededBy === Math.max(S.floor, S.latest),
            "declared write-off v" + S.floor + " against observed publish v" + (S.supersededByPublish || 0) +
            "; the effective floor is v" + S.supersededBy + ". Folding them into one number would let a " +
            "write-off be read as a publish, which is the difference between owing a debt and paying it");
        try { fs.unlinkSync(tmpL); fs.unlinkSync(tmpB); } catch {}
        ok("!! ...and when main cannot be read it DEGRADES LOUDLY to the stricter list",
            viaTree.owedDegraded === true && viaTree.owedSource === "working tree" &&
            viaTree.mainCount === shippedVersions(ROOT).length,
            "reader threw: degraded=" + viaTree.owedDegraded + ", source=" + viaTree.owedSource + ", counted " +
            viaTree.mainCount + ". The working tree's list is a SUPERSET of main's, so a missing tool makes " +
            "this OVER-report debt -- stricter, never quieter, and it says which it did");
    }

    // *** v4846 -- A MAIN THAT COULD NOT BE READ HOLDS THE BUDGET, AND THE ROW ABOVE COULD NOT SEE THAT IT DID NOT. ***
    // "Stricter, never quieter" was true of `owed` and false of `addsToMain`. The degraded list is the WORKING
    // TREE's changelog, and the working tree's changelog always holds the tree's own new heading -- so "is the
    // tree on main?" was answered yes by construction, the budget stopped binding, and the gate printed
    // "ALREADY ON MAIN ... a republish, not a ship" in a --depth 1 --branch clone that had never seen main. The
    // row above only asked WHICH LIST was used, which was right all along; the defect was in the next question.
    //
    // So the fixture is a whole tiny tree under os.tmpdir(): a main.js at v5005 (with a commented line above it,
    // like the real one) and a changelog carrying v5005's own heading over five shipped, unreleased versions --
    // exactly what a branch clone of a round holds. Same tree, same ledger floor, four readers of main.
    {
        const tmpD = fs.mkdtempSync(path.join(os.tmpdir(), "swek-ledger-deg-"));
        try {
            const eng = path.join(tmpD, "WebGLEngine");
            fs.mkdirSync(path.join(tmpD, "docs"), { recursive: true });
            fs.mkdirSync(eng, { recursive: true });
            fs.writeFileSync(path.join(eng, "main.js"),
                '// const ENGINE_VERSION = "v5004";   // history\nconst ENGINE_VERSION = "v5005";\n');
            const treeLog = [5005, 5004, 5003, 5002, 5001, 5000].map((v) => "## v" + v + " -- r\n").join("\n");
            fs.writeFileSync(path.join(tmpD, "docs", "CHANGELOG.md"), treeLog);
            const at = (published, readMain) => {
                const f = path.join(tmpD, "led-" + published.length + ".json");
                fs.writeFileSync(f, JSON.stringify({
                    baseline: { throughVersion: 4999, raisedAt: "vTEST", raisedWhy: "x".repeat(220), note: "y".repeat(140) },
                    lagBudget: { maxVersionsBehind: 3, why: "z".repeat(220) },   // 3 ON PURPOSE: 5 owed must exceed it
                    releases: published.map((t) => ({ tag: t })),
                }));
                return ledgerState({ root: tmpD, eng, file: f, readMain });
            };
            const noMain = () => { throw new Error("fatal: invalid object name 'origin/main'"); };
            const degOver = at(["v4999"], noMain);              // the clone that was measured: 5 owed of 3
            const degEmpty = at(["v4999"], () => "");            // the OTHER degraded route: main parsed to zero
            const degWithin = at(["v4999", "v5002"], noMain);   // v5002 published: v5003, v5004 owed, 2 of 3
            const repub = at(["v4999"], () => treeLog);          // main READ, and it holds v5005: a republish
            ok("!! *** v4846 -- a main that could NOT be read HOLDS the budget: 5 owed of 3 is refused, not waved through ***",
                degOver.treeN === 5005 && degOver.owedDegraded === true && degOver.owed.join(",") === "5004,5003,5002,5001,5000" &&
                degOver.addsToMain === true && degOver.budgetBinds === true && degOver.withinBudget === false &&
                degEmpty.owedDegraded === true && degEmpty.addsToMain === true && degEmpty.withinBudget === false,
                "reader threw: degraded=" + degOver.owedDegraded + ", owed [" + degOver.owed.join(",") + "] against " +
                degOver.budget + ", addsToMain=" + degOver.addsToMain + ", withinBudget=" + degOver.withinBudget +
                "; reader returned nothing: addsToMain=" + degEmpty.addsToMain + ", withinBudget=" + degEmpty.withinBudget +
                ". The stand-in list is the tree's own changelog and always holds v5005, so `includes(treeN)` cannot " +
                "tell a republish from a ship -- UNKNOWN IS NOT YES, and before v4846 this fixture read withinBudget TRUE");
            ok("!! ...and the reason it prints says main could NOT be read and the budget is held -- never 'ALREADY ON MAIN'",
                [degOver, degEmpty, degWithin].every((s) => !/ALREADY ON MAIN/.test(s.budgetWhy) &&
                    /origin\/main could NOT be read/.test(s.budgetWhy) && /budget is HELD/.test(s.budgetWhy)),
                "degraded reason: \"" + degOver.budgetWhy.slice(0, 150) + "...\". The republish sentence is reserved " +
                "for a main that was READ and holds the tree; printed over a stand-in list it is a false statement " +
                "about the one thing the gate was asked");
            ok("!! ...and a degraded read WITHIN the budget still passes: held is not the same as refused",
                degWithin.owedDegraded === true && degWithin.budgetBinds === true &&
                degWithin.owed.join(",") === "5004,5003" && degWithin.withinBudget === true,
                "v5002 published, so v5000-v5002 are superseded and [" + degWithin.owed.join(",") + "] are owed, " +
                degWithin.owed.length + " of " + degWithin.budget + ": binds=" + degWithin.budgetBinds + ", within=" +
                degWithin.withinBudget + ". A branch clone that has kept up with its publishing ships as before");
            ok("!! ...and the republish exemption still holds where main WAS read and holds the version (Clone -> verify)",
                repub.owedDegraded === false && repub.owedSource === "origin/main" && repub.addsToMain === false &&
                repub.budgetBinds === false && repub.withinBudget === true && repub.owed.length === 5 &&
                /ALREADY ON MAIN/.test(repub.budgetWhy),
                "main read, holding v5005: degraded=" + repub.owedDegraded + ", addsToMain=" + repub.addsToMain +
                ", withinBudget=" + repub.withinBudget + " with " + repub.owed.length + " of " + repub.budget + " owed. " +
                "`Clone -> verify` clones main, so its read is NOT degraded and the v4453 deadlock stays closed -- the " +
                "fix holds the budget only where the question could not be asked");
        } finally { fs.rmSync(tmpD, { recursive: true, force: true }); }
    }

    ok("!! ...and the budget is NOT part of the baseline, so a write-off cannot widen it",
        !!(LED && LED.lagBudget && LED.baseline && LED.baseline.maxVersionsBehind === undefined),
        "the baseline forgives versions already gone by; the budget bounds the next ones. If ONE edit could " +
        "do both, the escape hatch that swallowed this rule three times would swallow it again one level up");

    ok("...and the budget carries the reason it is that number",
        !!(LED && LED.lagBudget && typeof LED.lagBudget.why === "string" && LED.lagBudget.why.length > 200),
        "a bound with no argument behind it is the next thing somebody raises without one");
    // *** v4450 -- THIS CHECK USED TO PIN THE LITERAL 4448, AND THAT WAS A SECOND COPY OF THE NUMBER. ***
    // The intent was right -- moving the baseline must be an ACT, not a drift -- but `=== 4448` means the
    // gate holds its own copy of a value that lives in releases.json, so a legitimate raise goes red until
    // somebody edits the gate too, and EDITING THE GATE'S LITERAL IS EXACTLY HOW SOMEBODY WOULD DRIFT IT
    // QUIETLY. It went red the first time the baseline moved for a real reason, which is the pinned-constant
    // family this tree has now found about a dozen times. The property is kept and the copy is dropped: a
    // raise must CARRY ITS OWN RECEIPT, and the receipt is printed on every run so it can never be quiet.
    const bl = led.baseline || {};
    const raised = !!bl.raisedAt;
    ok("!! *** the baseline cannot be raised silently: a raise carries the round that did it and why ***",
        typeof bl.throughVersion === "number" && bl.throughVersion > 0 &&
        (!raised || (/^v\d+$/.test(bl.raisedAt) && typeof bl.raisedWhy === "string" && bl.raisedWhy.length > 200)),
        "throughVersion " + bl.throughVersion + (raised ? ", raised at " + bl.raisedAt : ", never raised") +
        ". 258 of the 261 versions in the changelog shipped unreleased before the ritual asked for one. " +
        "RAISING THIS WRITES OFF MORE DEBT, and a written reason in the diff is what makes it an act. " +
        "THE NUMBER IS NOT PINNED HERE ANY MORE: a gate holding its own copy of the value it guards goes red " +
        "on every legitimate move, and the edit that silences it is indistinguishable from the drift.");
    if (raised) report("*** DEBT WAS WRITTEN OFF AT " + bl.raisedAt + ", THROUGH v" + bl.throughVersion + " ***",
        bl.raisedWhy.slice(0, 240) + (bl.raisedWhy.length > 240 ? "..." : ""));
    ok("...and the baseline never covers the version being shipped",
        bl.throughVersion < S.treeN,
        "baseline v" + bl.throughVersion + " against tree " + S.tree + ". A baseline at or above ENGINE_VERSION " +
        "writes off the round in progress, which would make the ratchet vacuous for every future ship in one edit");
    ok("...and it carries the reason it is frozen rather than a bare number",
        !!(led.baseline && typeof led.baseline.note === "string" && led.baseline.note.length > 120),
        "a baseline without a rule written on it becomes a dumping ground -- pageReach-baseline.json's lesson, " +
        "applied to releases");
}

console.log("\n3. WHAT THE FLEET WOULD ACTUALLY RUN RIGHT NOW");
{
    ok("the tree states a version at all", /^v\d+$/.test(S.tree), "ENGINE_VERSION = " + S.tree);
    ok("the ledger's newest release is not AHEAD of the tree",
        S.latest <= S.treeN,
        "latest " + S.latestTag + " vs tree " + S.tree + " -- a release newer than the source is a tag pushed " +
        "from a tree nobody committed, and the fleet would be running code this repo does not contain");
    report(S.fleetRunsWhatIsBuilt
            ? "*** THE FLEET RUNS WHAT IS BUILT: releases/latest == " + S.tree + " ***"
            : "*** THE FLEET IS " + S.behind + " VERSIONS BEHIND: it downloads " + S.latestTag +
              " while the tree builds " + S.tree + " ***",
        "REPORTED, NOT ASSERTED -- see the header. This number is the whole point of the file and it should " +
        "read 0 on the round after any correct ship.");
    // *** ADDED AFTER SABOTAGE 2, WHICH FOUND NOTHING AND WAS THEREFORE THE MOST USEFUL OF THE FOUR. ***
    // Deleting the newest row from the ledger moved the reported lag from 10 to 148 and turned NOTHING red:
    // every assertion above still held, because the lag is REPORTED. A release the fleet is already running
    // must not be able to disappear silently -- from an upstream delete, or from a ledger truncated by a bad
    // merge -- so the two numbers that would move are ratcheted. refreshReleases raises them when it writes.
    const R = led.ratchet || {};
    ok("!! *** a release the fleet was already running cannot vanish: the count may only RISE ***",
        S.releaseCount >= (R.minReleases || 0),
        S.releaseCount + " in the ledger against a floor of " + (R.minReleases || 0) +
        (S.releaseCount < (R.minReleases || 0) ? " -- A PUBLISHED RELEASE IS MISSING" : ""));
    ok("...and so may the newest tag, so the fleet is never told to run something older than it already has",
        S.latest >= (R.minLatest || 0),
        "newest " + S.latestTag + " against a floor of v" + (R.minLatest || 0));
    ok("...and the ratchet says what it is for rather than being two bare numbers",
        typeof R.note === "string" && R.note.length > 120);
    report("coverage so far", S.releaseCount + " releases published; " + S.shippedCount +
        " versions in the changelog; the ledger's oldest is v" + num(led.releases[led.releases.length - 1].tag));
}

console.log("\n4. THE REFRESH DECIDES WHAT COUNTS AS PUBLISHED, AND IT IS DRIVEN WITH A REAL PAYLOAD");
{
    // Shapes taken from the live API response for this repo, plus the three cases that must be refused.
    const fixture = [
        { draft: false, prerelease: false, tag_name: "v4438", published_at: "2026-09-04T00:51:23Z" },
        { draft: true, prerelease: false, tag_name: "v9999", published_at: "2026-09-04T01:00:00Z" },
        { draft: false, prerelease: true, tag_name: "v4400", published_at: "2026-08-30T00:00:00Z" },
        { draft: false, prerelease: false, tag_name: "nightly", published_at: "2026-08-30T00:00:00Z" },
        { draft: false, prerelease: false, tag_name: "v4296", published_at: "2026-09-01T20:42:55Z" },
    ];
    const rows = rowsFrom(fixture);
    ok("a DRAFT is not a release -- the fleet cannot download one",
        !rows.some((r) => r.tag === "v9999"), "v9999 was a draft and is absent");
    ok("a tag that is not vNNNN is not a version", !rows.some((r) => r.tag === "nightly"));
    ok("!! a PRERELEASE is kept but MARKED, because releases/latest skips it",
        rows.some((r) => r.tag === "v4400" && r.prerelease === true),
        "an unmarked prerelease at the top of the ledger would read as 'the fleet is up to date' about a " +
        "build releases/latest will never hand out");
    ok("...and the result is sorted newest-first like the ledger it writes",
        rows.map((r) => r.tag).join(",") === "v4438,v4400,v4296");
    // 2026-11-17 -- the v4921 refresh ran while v4921 was being published: page 2 began one release early, the ledger
    // wrote v3961 twice and no v4921, and the newest-first row went red on the rig. Two defences, each driven here.
    const dup = rowsFrom([...fixture, { draft: false, prerelease: false, tag_name: "v4296", published_at: "2026-09-01T20:42:55Z" }]);
    ok("!! one row per tag: a release the API pages hand back twice is recorded once",
        dup.filter((r) => r.tag === "v4296").length === 1 && dup.map((r) => r.tag).join(",") === "v4438,v4400,v4296");
    const { stableRead } = await import("./refreshReleases.mjs");
    const ids = (a) => a.map((id) => ({ id })), A = ids([3, 2, 1]);
    ok("!! stableRead: two reads agree only on the same ids in the same order with none repeated",
        stableRead(A, ids([3, 2, 1])) && !stableRead(A, ids([4, 3, 2])) && !stableRead(ids([3, 2, 2]), ids([3, 2, 2])) && !stableRead(A, null) && !stableRead(A, ids([3, 2])));
}
{
    // 2027-01-02 -- the v4957 event: the release answers by its tag, and the list shows it only at the third read.
    const { readListed } = await import("./refreshReleases.mjs"), L = (...t) => t.map((n) => ({ tag_name: "v" + n })), run = async (lists, pub, more = {}) => {
        let n = 0, waits = []; const got = await readListed({ read: async () => ({ ok: true, raw: lists[Math.min(n++, lists.length - 1)] }), published: async (t) => pub.includes(t), tag: "v4957", sleep: async (ms) => { waits.push(ms); }, ...more }); return { got, n, waits }; };
    const late = await run([L(4956), L(4956), L(4957, 4956)], ["v4957"]), none = await run([L(4956)], []), there = await run([L(4957)], ["v4957"]), never = await run([L(4956)], ["v4957"], { tries: 3 });
    ok("!! *** A RELEASE PUBLISHED SECONDS AGO IS WAITED FOR ***: the list is read until it shows the version that answers by its tag", late.got.ok && late.got.raw[0].tag_name === "v4957" && late.n === 3 && late.waits.join() === "10000,10000", `${late.n} reads, waits ${late.waits}`);
    ok("...a version that is not published, and one already in the list, are read once and waited for not at all", none.got.ok && none.n === 1 && there.got.ok && there.n === 1 && !none.waits.length && !there.waits.length);
    ok("!! ...and a list that never shows it is refused, so no ledger is written one release behind", never.got.ok === false && never.n === 3 && /v4957 is published/.test(never.got.error));
    const failed = await readListed({ read: async () => ({ ok: false, error: "HTTP 500" }), published: async () => true, tag: "v4957" }); ok("...and a read that failed is handed on as it is", failed.ok === false && failed.error === "HTTP 500");
    // SABOTAGES (2027-01-02), each red by name: the published question dropped, the list not looked in, a list still short handed on, no wait, a failed read looked into (the gate dies there).
}
{
    // the panel's fetch (ai-bridge/githubBridge.js _allReleasesRaw), driven with a fake API in which a release is published
    // between page 1 and page 2 of the first pass -- the v4921 event, at a page size the fake makes 2 instead of 100.
    const G = createRequire(import.meta.url)("../../ai-bridge/githubBridge.js");
    const make = (n) => Array.from({ length: n }, (_, i) => ({ id: 1000 - i, draft: false, prerelease: false, tag_name: "v" + (4900 - i), published_at: "2026-11-01T00:00:00Z" }));
    let list = make(150), calls = 0;
    const readPage = async (url) => {
        calls++; const page = +url.match(/[?&]page=(\d+)/)[1];
        if (calls === 2) list = [{ id: 2000, draft: false, prerelease: false, tag_name: "v4921", published_at: "2026-11-17T04:17:04Z" }, ...list];
        return { ok: true, data: list.slice((page - 1) * 100, page * 100) };
    };
    const got = await G._allReleasesRaw("o/r", readPage), tags = got.ok ? rowsFrom(got.raw).map((r) => r.tag) : [];
    ok("!! a release published between two pages is not lost and no release is doubled: the panel reads until two passes agree",
        got.ok && tags.length === 151 && tags[0] === "v4921" && new Set(tags).size === 151, `${tags.length} rows, newest ${tags[0]}, ${calls} page reads`);
    let flips = 0;
    const never = await G._allReleasesRaw("o/r", async (url) => { flips++; return { ok: true, data: make(3).map((r) => ({ ...r, id: r.id + flips })) }; });
    ok("!! a list that never holds still is refused, and the ledger is then not written", never.ok === false && /changed between three reads/.test(never.error));
}

// SABOTAGE v4641 (section 4b): 5 mutations, 5 caught, no 0-RED.
//   H  ledgerUpdate stops raising the floors (the exact pre-v4641 behaviour) -> 2 red, the raise row and the
//      monotonic row. Both, because a floor that never rises is also a floor nothing can be shown to hold.
//   I  the raise made non-monotonic (rows.length instead of Math.max) -> 1 red, the monotonic row alone: the
//      raise still happens, so only the row about SHRINKING catches it. That split is the reason for two rows.
//   J  `via` dropped from `source` -> 1 red, the provenance row.
//   K  --from stops requiring --via -> 1 red, the driven refusal row, which then sees the file's own parse
//      error instead of the refusal and says so.
//   L  releaseLedger.mjs's supersededBy = max(floor, latest) cut to `floor` -> 5 red across sections 3 and 4b,
//      including the two v4461 wrote. The stale-ledger row rides on the same mechanism, which is the point:
//      a stale `latest` and a broken supersede are the same failure arriving by different routes.
console.log("\n4c. *** v4926 -- A RELEASE IS SOMETHING THE FLEET CAN RUN ONLY IF IT CARRIES ITS ZIP ***");
{
    // 2026-11-19: v4926 was published with an EMPTY asset list. publishVersion returned ok:true because the release was
    // created, the verified-clone chain printed "publish OK", refreshReleases recorded the tag, and this gate went green --
    // while releases/latest was a release fetchEngineBuild refuses ("has no .zip asset"). release.yml did go red on the
    // tag (it waits for the asset), and nobody was looking at it. Three changes, each driven here without the network.
    const { zipOf, FLEET_ZIP } = await import("./refreshReleases.mjs");
    const G2 = createRequire(import.meta.url)("../../ai-bridge/githubBridge.js");
    const rel = (tag, assets) => Object.assign({ draft: false, prerelease: false, tag_name: tag, published_at: "2026-11-19T14:29:21Z" }, assets === undefined ? {} : { assets });
    const live = { name: "SweK_Engine_v4926.zip", size: 102857613, state: "uploaded" };   // the asset as attached at 14:40:44Z
    const rows = rowsFrom([rel("v4926", [live]), rel("v4925", []), rel("v4924", [{ name: "notes.txt", size: 9, state: "uploaded" }, { name: "other.zip", size: 5, state: "starter" }]), rel("v4923")]);
    const by = Object.fromEntries(rows.map((r) => [r.tag, r]));
    ok("!! rowsFrom records each release's zip: the fleet's named zip with its size and state; null for an empty asset list; a payload with no asset list leaves the field off",
        JSON.stringify(by.v4926.zip) === JSON.stringify(live) && by.v4925.zip === null && !("zip" in by.v4923) &&
        JSON.stringify(by.v4924.zip) === JSON.stringify({ name: "other.zip", size: 5, state: "starter" }),
        JSON.stringify(rows.map((r) => [r.tag, r.zip === undefined ? "absent" : r.zip && r.zip.name])));
    ok("  ...the named zip wins over any other .zip, by fetchEngineBuild's own rule (githubBridge.js spells the same pattern)",
        zipOf(rel("v1", [{ name: "x.zip", state: "uploaded" }, { name: "EngineProject_v1.zip", state: "uploaded" }])).name === "EngineProject_v1.zip" &&
        fs.readFileSync(path.join(ENG, "ai-bridge", "githubBridge.js"), "utf8").includes(FLEET_ZIP.source));
    const cr = { ok: true, id: 451460738, tag: "v4926", url: "u", uploadUrl: "x" };
    const failed = G2._publishOutcome(cr, { ok: false, error: "upload HTTP 422" }, "C:/SweK_release/SweK_Engine_v4926.zip");
    const none = G2._publishOutcome(cr, null, "C:/z.zip"), good = G2._publishOutcome(cr, { ok: true, name: "z.zip" }, "C:/z.zip"), noZip = G2._publishOutcome(cr, null, "");
    ok("!! publishVersion's outcome: a release CREATED whose zip did not upload is NOT ok, and the error names the release id and says not to publish again",
        failed.ok === false && failed.releaseCreated === true && /451460738/.test(failed.error) && /upload HTTP 422/.test(failed.error) && /do not publish the tag again/.test(failed.error) &&
        none.ok === false && good.ok === true && noZip.ok === true,
        String(failed.error || "NO ERROR: the outcome said ok=" + failed.ok).slice(0, 120));
    // the live ledger: once a refresh has recorded assets, the newest release must carry an uploaded zip
    const zipReady = (z) => !!z && z.state === "uploaded" && /\.zip$/i.test(z.name || "") && z.size > 0;
    ok("!! the rule for 'carries its zip': uploaded, a .zip, non-empty -- an upload still in progress, an empty list or a zero-byte zip is refused",
        zipReady(live) && !zipReady({ ...live, state: "starter" }) && !zipReady({ ...live, state: "new" }) && !zipReady(null) && !zipReady({ ...live, size: 0 }) && !zipReady({ ...live, name: "SweK_Engine_v4926.txt" }));
    const newest = (led.releases || []).filter((r) => !r.prerelease)[0];
    if (newest && "zip" in newest) {
        ok("!! *** the newest release in the ledger carries an UPLOADED zip -- what fetchEngineBuild will download ***",
            zipReady(newest.zip),
            newest.tag + ": " + JSON.stringify(newest.zip));
    } else report("the ledger's newest row (" + (newest && newest.tag) + ") was written before refreshes recorded assets -- the next `refreshReleases --write` records it, and this row then grades it", "");
}
// SABOTAGE (v4926), each restored by copy, sha-256 checked:
//   S1 _publishOutcome back to ok:true when the release was created (v4925's rule) -> 1 red ("publishVersion's outcome"). Its first
//      run CRASHED the gate instead (the detail read failed.error, which that sabotage leaves undefined); the detail now guards it.
//   S2 zipOf ignoring the asset list (always undefined) -> 1 red ("rowsFrom records each release's zip").
//   S3 zipReady accepting any state (an upload still in progress counts) -> 1 red ("the rule for 'carries its zip'").
//   S4 githubBridge's fetch pattern edited (SweK_Engine -> SweKEngine) -> 1 red ("the named zip wins").

console.log("\n4b. *** THE REFRESH THAT COULD NOT RUN, AND WHAT A STALE LEDGER DOES TO THE RATCHET ***");
{
    // *** v4641 -- THE LEDGER WAS ELEVEN DAYS AND THREE RELEASES STALE AND THE GATE READ THAT AS DEBT. ***
    // refreshReleases' fetch gets HTTP 401 through this sandbox's proxy, so releases.json stayed at v4485,
    // read 2026-09-06, while v4486, v4487 and v4622 were published. That is not merely "the ledger is behind":
    // releaseLedger.mjs computes supersededBy = max(floor, latest), so a STALE LATEST INFLATES THE OWED LIST.
    // The gate reported "9 of 3 allowed -- PUBLISH BEFORE SHIPPING AGAIN" and the true answer was ZERO owed,
    // with releases/latest ALREADY equal to the tree. A ratchet built to force a publish was refusing to ship
    // because it could not see the publish. The rows below drive that mechanism rather than describing it.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "swek-ledger-"));
    const real = readLedger() || {};
    const writeLed = (name, doc) => { const f = path.join(tmp, name); fs.writeFileSync(f, JSON.stringify(doc, null, 2)); return f; };
    const withLatest = (through) => Object.assign({}, real, {
        releases: (real.releases || []).filter((r) => num(r.tag) <= through) });

    const fresh = ledgerState({ file: writeLed("fresh.json", real) });
    const stale = ledgerState({ file: writeLed("stale.json", withLatest(4485)) });

    // *** v4667 -- THIS ROW STOPPED BEING ABLE TO FAIL, AND THE EDIT THAT DID IT WAS ONE FILE AWAY. ***
    // supersededBy is max(baseline, latest). The rows below truncate the RELEASES and expect the owed list to
    // grow -- which works only while the baseline sits BELOW the releases being removed. v4667 raised the
    // baseline to v4660, above every published release, so max() stopped consulting the ledger at all: both
    // fixtures came back owing 0 with supersededBy v4660 either way, the comparison read 0 > 0, and a control
    // written against the real mechanism went vacuous because a NUMBER IN ANOTHER FILE MOVED. It went red
    // rather than quiet only because it asserts a STRICT inequality; had it asserted ">=" it would have
    // passed, and the tree would have kept a stale-ledger control that could not see a stale ledger.
    //
    // The mechanism is the subject, so the fixture now carries its own floor instead of borrowing the live
    // one. v4451 is the pre-raise baseline -- a real historical value, below the v4485 truncation -- so the
    // removed releases are once again the thing deciding supersededBy.
    const onFloor = (doc) => Object.assign({}, doc, {
        baseline: Object.assign({}, real.baseline, { throughVersion: 4451 }) });
    const freshLow = ledgerState({ file: writeLed("fresh-lowfloor.json", onFloor(real)) });
    const staleLow = ledgerState({ file: writeLed("stale-lowfloor.json", onFloor(withLatest(4485))) });

    // *** v4679 -- THE PREDICTION IN THE NOTE ABOVE CAME TRUE, AND A PUBLISH IS WHAT DID IT. ***
    // The v4667 row asserted `floor > latest` -- the baseline above every release -- and said in so many
    // words: "If this row ever goes red the baseline has dropped back under the releases and the live
    // comparison is meaningful again." v4667 was then PUBLISHED from the rig, so latest moved 4645 -> 4667,
    // above the v4660 baseline, and max() consults the ledger once more. The row went red for the right
    // reason: its premise had inverted.
    //
    // *** AND A ROW WITH TWO REGIMES MUST NOT BE A ROW THAT PASSES IN EITHER. *** Rewriting it to assert
    // `latest > floor` would just queue up the same red for the next baseline raise, and asserting the
    // disjunction would pass on anything. So the regime is DERIVED and the property asserted is the one that
    // regime implies -- each with a failure that means something:
    //
    //   PUBLISH-FLOOR (latest > floor): a truncated ledger MUST move supersededBy and MUST grow the owed
    //       list. If it does not, max() has stopped reading the ledger while the ledger is the binding term,
    //       which is the live mechanism being broken.
    //   BASELINE-FLOOR (floor >= latest): a truncated ledger must move NOTHING, because max() is not
    //       consulting it -- and the low-floor fixture below is then the only live test of the mechanism.
    //
    // Both are checked against the SAME two states, so whichever regime holds, one real comparison is made.
    const publishFloor = fresh.latest > fresh.floor;
    ok("!! *** the ledger's sensitivity to a stale `latest` follows from WHICH TERM IS THE FLOOR, derived ***",
        publishFloor
            ? (stale.supersededBy < fresh.supersededBy && stale.owed.length > fresh.owed.length)
            : (stale.supersededBy === fresh.supersededBy && fresh.supersededBy === fresh.floor),
        publishFloor
            ? `PUBLISH-FLOOR: newest release v${fresh.latest} is above the baseline v${fresh.floor}, so ` +
              `supersededBy is the RELEASE and the ledger binds. Truncated to v4485 it drops to ` +
              `v${stale.supersededBy} and the owed list grows ${fresh.owed.length} -> ${stale.owed.length}. ` +
              "THE LIVE COMPARISON IS MEANINGFUL AGAIN, which is what publishing v4667 bought -- and it is the " +
              "regime the v4667 note predicted this row would enter"
            : `BASELINE-FLOOR: baseline v${fresh.floor} is at or above the newest release v${fresh.latest}, so ` +
              `supersededBy is v${fresh.supersededBy} whatever the ledger says. Truncating it moves nothing, ` +
              "which is SAFE but makes this row vacuous as a test of the mechanism -- the low-floor fixture " +
              "below is then carrying it alone, which is why that fixture exists");

    ok("!! *** a STALE `latest` does not under-report the debt, it INVENTS it ***",
        staleLow.owed.length > freshLow.owed.length && staleLow.supersededBy < freshLow.supersededBy,
        `the same tree and the same main on a floor of v4451, read against a ledger truncated at v4485, owes ` +
        `${staleLow.owed.length} (${staleLow.owed.slice(0, 9).map((v) => "v" + v).join(", ")}) and against the full ` +
        `ledger owes ${freshLow.owed.length}. supersededBy v${staleLow.supersededBy} vs v${freshLow.supersededBy}. ` +
        "EVERY ONE of the invented names is a version BELOW a release that exists -- superseded, not owed -- " +
        "which is the distinction v4461 built supersededBy for and a stale ledger silently undoes.");
    ok("  ...and the floor it moves can only be raised BY PUBLISHING, which is why this is not an escape hatch",
        fresh.supersededBy >= fresh.latest && fresh.latest > 0,
        `supersededBy v${fresh.supersededBy} = max(baseline v${fresh.floor}, latest v${fresh.latest}). The ` +
        "baseline is a number a person types and the latest is an observed publish; only one of the two can " +
        "be moved by editing a file, and it is not this one.");
    fs.rmSync(tmp, { recursive: true, force: true });

    // ---- THE RATCHET RAISE THE RECORD HAS CLAIMED SINCE v4461 -------------------------------------------
    // releases.json's own ratchet.note reads: "These two numbers may only RISE, and refreshReleases raises
    // them when it writes." It did not. ledgerUpdate assigned `releases` and passed `ratchet` through from
    // prev untouched, so every refresh that added a release left the floor slack by exactly that much -- in
    // the record that polices shipping, a claim about what a tool does that the tool did not do.
    const prev = { releases: [{ tag: "v100" }], ratchet: { minReleases: 1, minLatest: 100, note: "kept" } };
    const grew = ledgerUpdate({ rows: [{ tag: "v300" }, { tag: "v200" }, { tag: "v100" }], prev, repo: "o/r", now: new Date(0) });
    ok("!! *** a refresh RAISES the ratchet floors, which releases.json has always said it does ***",
        grew.out.ratchet.minReleases === 3 && grew.out.ratchet.minLatest === 300 &&
        grew.raised.minReleases === true && grew.raised.minLatest === true,
        `minReleases 1 -> ${grew.out.ratchet.minReleases}, minLatest 100 -> ${grew.out.ratchet.minLatest}. ` +
        "Until v4641 both stayed at 1 and 100 forever, so 'a release the fleet was already running must not " +
        "vanish' was guarded at whatever the count happened to be the first time anybody typed it.");
    const shrank = ledgerUpdate({ rows: [{ tag: "v100" }], prev: grew.out, repo: "o/r", now: new Date(0) });
    ok("!! ...and it is MONOTONIC: a ledger that came back SHORT cannot lower the floor it fails",
        shrank.out.ratchet.minReleases === 3 && shrank.out.ratchet.minLatest === 300 &&
        shrank.raised.minReleases === false && shrank.out.releases.length === 1,
        `one row in, floors still ${shrank.out.ratchet.minReleases}/${shrank.out.ratchet.minLatest} with ` +
        `${shrank.out.releases.length} release recorded -- so the ledger FAILS the floor rather than moving ` +
        "it. A ratchet that its own writer can relax is the escape hatch this file has caught three times.");
    ok("  ...and the note beside those numbers survives the raise",
        shrank.out.ratchet.note === "kept", "a raise that dropped the argument would leave a bound with no reason");

    // ---- PROVENANCE: --via IS RECORDED, AND REQUIRED --------------------------------------------------
    const withVia = ledgerUpdate({ rows: [{ tag: "v100" }], prev: {}, repo: "o/r", now: new Date(0), via: "some other route" });
    const noVia = ledgerUpdate({ rows: [{ tag: "v100" }], prev: {}, repo: "o/r", now: new Date(0) });
    ok("!! *** an INGESTED ledger says so in `source`, rather than claiming a GET this process never made ***",
        /ingested via some other route/.test(withVia.out.source) && !/ingested via/.test(noVia.out.source),
        `with via: ${JSON.stringify(withVia.out.source)}; without: ${JSON.stringify(noVia.out.source)}. The ` +
        "ledger's provenance is the only thing a later reader has to judge it by -- see v4400 one directory " +
        "over, where a tool typed its own version into an audit and the audit lied about its age for twenty rounds.");
    let refusal = "";
    try {
        execFileSync("node", [path.join(ENG, "tools", "ship", "refreshReleases.mjs"), "--from", "/dev/null"],
                     { cwd: ENG, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) { refusal = String((e.stderr || "") + (e.stdout || "")); }
    ok("!! ...and the refusal is DRIVEN: --from without --via exits non-zero and writes nothing",
        /--from requires --via/.test(refusal),
        refusal ? refusal.split("\n")[0].slice(0, 170) : "IT DID NOT REFUSE -- an ingest with no provenance would have been written");
}

console.log("\n5. WHAT THIS DOES NOT CHECK, STATED RATHER THAN IMPLIED");
{
    ok("the ledger records whether the newest release CARRIES a zip (section 4c, since v4926), and never whether that zip is any good", true,
        "until v4926 a release with no zip attached passed every line above, and v4926 itself was published that way. " +
        "Whether the zip's CONTENTS are sound is still not asked here: .github/workflows/release.yml is what " +
        "catches that: on the tag push it waits for the asset, refuses after five minutes, unzip -t's it, " +
        "runs verify_zip.py and sweeps it for credentials -- ON THE PUBLISHED ARCHIVE since v4070. THIS FILE " +
        "ASKS WHETHER A RELEASE EXISTS; THAT WORKFLOW ASKS WHETHER IT IS ANY GOOD.");
    ok("...and the fetch half of refreshReleases is UNVERIFIED in the sandbox this was written in", true,
        "the agent proxy answers the releases API with HTTP 401, so only rowsFrom() -- the half that decides " +
        "what goes in the ledger -- could be exercised here, with the payload in section 4. The fetch is " +
        "ordinary and unclever, and it is still untested code until it runs on a box with the network.");
    ok("...and nothing here proves the ASSET matches the tag", true,
        "the zip is not byte-reproducible across machines (v4068: 26,775,683 / 27,424,068 / 27,766,762 for " +
        "one commit), which is exactly why the rig publishes and CI only verifies. A ledger cannot close that " +
        "gap and does not pretend to.");
}

console.log();
if (fails) { console.log("releaseLedger-selfcheck: " + fails + " FAILURES"); process.exit(1); }
console.log("releaseLedger-selfcheck: all checks pass");

// =============================================================================================================
// SABOTAGE LOG -- v4461, the superseded floor. Applied to tools/ship/releaseLedger.mjs, graded on EXIT CODES,
// restored md5-identical (4c911fc9d4fcc74654fe6ed31654c8bf).
//
//   A  supersededBy reverted to `floor` -- the arithmetic as it stood, ignoring what was published.
//      -> exit 1. The forgiving direction is real: with v4333 in the fixture's ledger, v4111 and v4222 come
//      back onto the owed list and the assertion naming them as superseded fails.
//
//   B  supersededBy set to `treeN`, so every version below the tree is called superseded and owed is always
//      empty -- the over-forgiving version, which is what an escape hatch would look like.
//      -> exit 1. This is the sabotage that matters. A relaxation nobody can break is not a rule, and the
//      three baseline raises before this one had no check at all standing behind them.
//
//   *** BOTH DIRECTIONS GO RED FROM ONE FIXTURE, WHICH IS THE POINT OF BUILDING IT THAT WAY. *** The same
//   main (v4111..v4444) and the same floor (v4000) are asked twice, differing only in what the ledger says
//   was published. A fixture that could only demonstrate the forgiveness would be arguing for the change
//   using the change.

// =============================================================================================================
// SABOTAGE LOG -- v4531, section 0's live-declaration check. Applied to tools/ship/releaseLedger.mjs, graded on
// EXIT CODES, restored md5 640f5b5988da1a05d702af6790ed07e8.
//
//   A  the ORIGINAL unanchored pattern restored -- /ENGINE_VERSION\s*=\s*"(v\d+)"/, the one that shipped.
//      -> exit 1, naming both numbers: "ledgerState says v4487, main.js's live line says v4531". This is the
//      sabotage that matters, because it is not hypothetical: it is the code that was in the tree an hour
//      before this row existed, and the row is here precisely because NOTHING caught it -- the gate exited 0
//      reading v4487 and exited 0 reading v4531.
//
//   B  anchored, but on the wrong constant (^const BRAIN_BUILD instead of ^const ENGINE_VERSION).
//      -> exit 1. Anchoring alone is not the property; reading THIS declaration is.
//
// *** WHAT THE SECOND ROW IS FOR, AND WHY IT WILL EVENTUALLY NEED REVISITING. *** The tautology guard asserts
// that an unanchored read returns something DIFFERENT on this tree. That holds only while main.js carries
// commented version history above its live line. If that convention is ever dropped the two readings converge,
// the guard's premise disappears, and its failure message says so rather than leaving a green row that has
// quietly stopped testing anything.
