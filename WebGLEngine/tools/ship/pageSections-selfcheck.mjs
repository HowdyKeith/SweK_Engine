// WebGLEngine/tools/ship/pageSections-selfcheck.mjs
//
// Run: node tools/ship/pageSections-selfcheck.mjs   (~0.2-3.6 s -- MEASURED; the added-date check reads git history, so a full clone is the slow one)
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// v3227 -- ARRIVING PAGES HELD 96 OF 315. NOW IT HOLDS EIGHT, AND THE OTHER 88 ARE IN DRAWERS.
//
// The section's own comment called it "a curated front for recent work, not a second directory" and said "when a
// page stops being recent it drops off here". NOTHING EVER HAD. A flat row of 96 is the pile v2513 built the
// section to prevent, arriving from the other side: not an inbox nobody fills, an inbox nobody empties.
//
// *** THE MECHANISM WAS ALREADY GENERIC AND NOBODY HAD USED IT FOR THIS. *** server.html pairs any
// `<button class="gtab" data-tab="X">` with `<div class="gpanel" data-panel="X">` and toggles them. Nine new
// chips needed no JavaScript at all -- only markup and a registry.
//
// *** AND THE RENDERER MOVES THE EXISTING ANCHOR RATHER THAN BUILDING A NEW ONE. *** Every page already had an
// <a> carrying a hand-written title somebody thought about; recreating those from the registry would put the
// text in two places and guarantee they drift. appendChild MOVES a node that already has a parent, so A PAGE IS
// IN EXACTLY ONE PLACE BECAUSE IT IS ASSIGNED -- not because anybody remembered a second edit. That is the whole
// design, and it is why brain-bench.html (which was in BOTH the brain panel and Arriving) can only be in one now.

// v4329 -- THE RENDER TSL DRAWER, AND THE ARGUMENT THAT WAITED FOR IT. The UNPLACED register carried a nine-page
// render group from v4315 with the note that naming a drawer decides what a panel is ABOUT and that the naming was
// Keith's to do. He named this one. Two of that group left for it; the third (universe-gpu.html) stayed, because it
// has no TSL in it and following the other two would be the subject filing this register exists to refuse.
//
// SABOTAGE R, MEASURED: the section's `tab` pointed at a chip that does not exist -> exit=1, 1 red, naming it. A
// section whose chip is missing renders into nothing and looks exactly like a page that vanished, which is the
// twenty-seven-round failure this file was written after.
//
// v4778 -- KEITH: "There can be duplicate links in folder buckets. So Fruit Fly Brain could have its own link bucket
// too." The row "no page is claimed by two drawers" became "no drawer names the same page twice", and a row pins
// that the mover CLONES the first drawer's anchor for a later claim. The DOM half -- that a shared page really
// shows in each of its drawers and has left Arriving -- is a browser fact and lives in pageSectionsReport-selfcheck.
// SABOTAGES, MEASURED (each on a scratch copy of the tree -- the broken file copied, everything else linked, this
// gate copied beside it so ROOT is the copy -- so the tree file itself was never edited and needs no restore):
//   S1 server.html's clone branch made to reuse the node (`const c = first;`, so a later claim MOVES it again)
//      -> exit=1, 1 red here, "...and a page a later drawer shares is CLONED ..." by name. (v4778 review, re-run
//      2026-10-04 after the id row below was added: exit=1, 2 red -- that row too, "...and the clone carries no
//      id ...", since with no cloneNode(true) left it finds no clone branch to read and says so.)
//   S2 rtx-viewer.html listed twice in the rtx section -> exit=1, 1 red, "no drawer names the same page twice",
//      naming "rtx-viewer.html (twice in rtx)".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SECTIONS, MAX_PER_PANEL, UNPLACED, claimedPages, PROFILES, sectionsFor, CHIP_GROUPS, RECENT_DAYS, RECENT_ID, ageDays, overdue, toJSON } from "./pageSections.mjs";
import { spawnSync } from "node:child_process";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const ui = fs.readFileSync(path.join(ROOT, "server.html"), "utf8");

// ---- 1. EVERY SECTION NAMES A CHIP AND A SLOT THAT EXIST -----------------------------------------------------------
{
    // v3329 -- A SECTION WITH A PARENT OWNS NO CHIP AND NO PANEL, AND THAT IS THE POINT OF HAVING A PARENT.
    // "Sampling & Methods" renders as a GROUP INSIDE the physics lab panel: Keith asked for links within the
    // lab rather than a thirteenth button beside it. So chip and panel are required of TOP-LEVEL sections only.
    // *** THE SLOT IS STILL REQUIRED OF EVERY SECTION, INCLUDING CHILDREN *** -- that is the element the mover
    // actually fills, and a child without one would claim ten pages and render nothing, which is exactly the
    // failure this check caught when the section was first declared.
    const topLevel = SECTIONS.filter((s) => s.tab);
    const noChip = topLevel.filter((s) => !new RegExp('data-tab="' + s.tab + '"').test(ui));
    const noPanel = topLevel.filter((s) => !new RegExp('data-panel="' + s.tab + '"').test(ui));
    const noSlot = SECTIONS.filter((s) => !new RegExp('data-panel-pages="' + (s.tab || s.id) + '"').test(ui));

    ok("!! *** every section names a chip, a panel AND a slot that exist ***",
        noChip.length === 0 && noPanel.length === 0 && noSlot.length === 0,
        SECTIONS.length + " sections. A SECTION NAMING A CHIP THAT DOES NOT EXIST WOULD RENDER INTO NOTHING AND " +
        "LOOK EXACTLY LIKE A PAGE THAT VANISHED -- which is the failure this whole arc has been about" +
        (noChip.length ? " NO CHIP: " + noChip.map((s) => s.id).join(", ") : "") +
        (noPanel.length ? " NO PANEL: " + noPanel.map((s) => s.id).join(", ") : "") +
        (noSlot.length ? " NO SLOT: " + noSlot.map((s) => s.id).join(", ") : ""));

    // v3257 -- *** EXISTING ON DISK IS NOT THE SAME AS HAVING AN ANCHOR TO MOVE, AND THE GAP COST THREE PAGES
    // TWENTY-SEVEN ROUNDS. *** pageSections MOVES an <a> out of Arriving into a drawer; it does not build one.
    // The petfbi section, its chip, its panel and its slot all shipped at v3230 and THE THREE ANCHORS DID NOT,
    // so the drawer rendered EMPTY from the day it was added. The page said so on every single load -- "moved 83
    // page links into 17 panels, 3 unmatched: petfbi.html, petfbi-board.html, petfbi-setup.html" -- and NOTHING
    // IN THE SUITE WAS READING ITS OWN CONSOLE. Keith pasted it from the rig.
    //
    // THE CHECK IS THE SAME QUESTION THE RENDERER ASKS, ASKED EARLIER: is there an <a href="/page"> anywhere in
    // server.html for every page a section claims?
    // v3259 -- THE ANCHOR MUST BE IN THE ARRIVING ROW, NOT MERELY SOMEWHERE IN THE PAGE. The mover moves a link
    // OUT OF ARRIVING; an anchor anywhere else is not one it may take. This check said "somewhere in server.html"
    // and page-index.html satisfied it via the TOOLBAR BUTTON while its Arriving link sat unclaimed -- so the
    // gate was green while the drawer was eating a control.
    // *** MY FIRST VERSION CAPPED THIS AT 20000 CHARACTERS AND REPORTED 47 FALSE MISSES. *** The Arriving row is
    // longer than that, so the window itself was the finding -- a guessed bound, exactly the mistake this file
    // spends its checks preventing. AND NO END BOUND IS NEEDED: the property is "the anchor is NOT one the
    // toolbar owns", and the toolbar is entirely ABOVE the Arriving header. Everything from the header onward is
    // fair game for the mover.
    const arrivingSlice = (() => {
        const i = ui.indexOf("Arriving Pages");
        return i < 0 ? ui : ui.slice(i);
    })();
    const noAnchor = [...claimedPages()].filter((p) => !new RegExp('href="/' + p.replace(/\./g, "\\.") + '"').test(arrivingSlice));
    ok("!! *** every claimed page has an ANCHOR for the drawer to move ***",
        noAnchor.length === 0,
        claimedPages().size + " claimed. A SECTION ENTRY IS NOT A LINK: the renderer moves an existing <a> and " +
        "cannot invent one, so a page filed into a drawer with no anchor gives an EMPTY DRAWER THAT LOOKS " +
        "DELIBERATE" + (noAnchor.length ? ". NO ANCHOR: " + noAnchor.join(", ") : ""));

    const gone = [...claimedPages()].filter((p) => !fs.existsSync(path.join(ROOT, p)));
    ok("...and every assigned page is a file that exists",
        gone.length === 0,
        claimedPages().size + " pages assigned across " + SECTIONS.length + " drawers" +
        (gone.length ? ". MISSING ON DISK: " + gone.join(", ") : ""));
}

// ---- 2. KEITH'S LIMIT, AND WHY IT IS A LIMIT ------------------------------------------------------------------------
{
    const over = SECTIONS.filter((s) => s.pages.length > MAX_PER_PANEL);
    ok("!! no drawer holds more than " + MAX_PER_PANEL + " pages",
        over.length === 0,
        "biggest: " + Math.max(...SECTIONS.map((s) => s.pages.length)) + ". A DRAWER OF 25 IS THE FLAT ROW AGAIN " +
        "WITH A LID ON IT -- which is why the 25 instruments were split three ways rather than filed under one " +
        "Physics Lab chip" + (over.length ? ". OVER: " + over.map((s) => s.id + "=" + s.pages.length).join(", ") : ""));

    // v4778 -- KEITH'S RULE CHANGED, SO THIS ROW CHANGED WITH IT. Keith: "There can be duplicate links in folder
    // buckets. So Fruit Fly Brain could have its own link bucket too." It said "no page is claimed by two drawers"
    // from v3227 to v4778, and that was a fact about the MOVER (one anchor, one appendChild) dressed as a rule
    // about the registry. The mover now moves for the first claim and clones for the rest, so two drawers is
    // allowed. What is still a mistake is ONE drawer naming a page twice -- that is a typo, not a decision, and it
    // would render the same link twice side by side.
    const seen = new Map();
    const twiceInOne = [];
    for (const s of SECTIONS) {
        const own = new Set();
        for (const p of s.pages) {
            if (own.has(p)) twiceInOne.push(p + " (twice in " + s.id + ")");
            own.add(p);
            if (!seen.has(p)) seen.set(p, []);
            if (!seen.get(p).includes(s.id)) seen.get(p).push(s.id);
        }
    }
    const multi = [...seen].filter(([, ids]) => ids.length > 1);
    ok("!! *** no drawer names the same page twice (several drawers may share one -- Keith, v4778) ***",
        twiceInOne.length === 0,
        SECTIONS.reduce((a, s) => a + s.pages.length, 0) + " assignments, " + seen.size + " distinct pages, " +
        multi.length + " in more than one drawer" +
        (multi.length ? " (" + multi.map(([p, ids]) => p + ": " + ids.join("+")).join(", ") + ")" : "") +
        (twiceInOne.length ? ". REPEATED INSIDE ONE DRAWER: " + twiceInOne.join(", ") : "") +
        ". brain-bench.html USED TO BE IN BOTH the GPU Brain panel and Arriving, kept in step by nobody -- the " +
        "first claim MOVES the node out of Arriving, so that state is still unreachable");

    // v4778 -- A SHARED PAGE IS CLONED BY THE MOVER, AND THAT IS THE ONLY WAY IT REACHES A SECOND DRAWER. If the
    // mover lost its clone branch, every page in `multi` would be moved twice and the first drawer would end up
    // EMPTY of it -- the bug this static half cannot see at runtime, which pageSectionsReport-selfcheck drives in a
    // real page. This half pins the shape: the later claim copies the node the first claim moved, with cloneNode.
    const moverSrc = (() => {
        const i = ui.indexOf("for (const page of sec.pages)");
        const j = ui.indexOf('console.log("[pageSections] moved', i);
        return i >= 0 && j > i ? noComments(ui.slice(i, j)) : "";
    })();
    ok("!! ...and a page a later drawer shares is CLONED from the first drawer's anchor, not moved again",
        /firstHome\.get\(page\)/.test(moverSrc) && /\.cloneNode\(true\)/.test(moverSrc) && /firstHome\.set\(page,\s*a\)/.test(moverSrc),
        multi.length + " shared page(s) today. A second appendChild of the SAME node would take it out of the first " +
        "drawer -- Keith would see the page in Fruit Fly Brain and lose it from RTX");

    // v4778 review -- THE CLONE DROPS EVERY id IT CARRIES, AND NOTHING ELSE PINNED THAT. No shared anchor carries an
    // id today, so the runtime half cannot see this either way; the day one does (an anchor a script finds by id),
    // a clone that kept it would put a duplicate id in the document and getElementById would answer with whichever
    // copy comes first. Pinned on the shape, in the clone branch: the copy and its descendants lose `id`.
    // SABOTAGE, MEASURED 2026-10-04 on a scratch copy (server.html and this gate copied, everything else linked):
    // the removeAttribute("id") line deleted from the clone branch -> exit=1, 1 red, this row, by name.
    const cloneBranch = (() => {
        const i = moverSrc.indexOf(".cloneNode(true)");
        const j = moverSrc.indexOf("appendChild(c)", i);
        return i >= 0 && j > i ? moverSrc.slice(i, j) : "";
    })();
    ok("!! ...and the clone carries no id, so a shared page never puts a duplicate id in the document",
        /querySelectorAll\(\s*"\[id\]"\s*\)/.test(cloneBranch) && /removeAttribute\(\s*"id"\s*\)/.test(cloneBranch),
        "the original keeps its ids; every copy and its descendants drop theirs before appendChild" +
        (cloneBranch ? "" : ". CLONE BRANCH NOT FOUND (no cloneNode(true) ... appendChild(c) in the mover)"));
}

// ---- 3. THE PAGES LEFT BEHIND ARE A DECISION, NOT A REMAINDER --------------------------------------------------------
{
    ok("!! every page left in Arriving carries the REASON it was left",
        UNPLACED.size > 0 && [...UNPLACED.values()].every((v) => typeof v === "string" && v.length > 30),
        UNPLACED.size + " unplaced, each with a sentence. AN UNPLACED PAGE AND A PAGE NOBODY GOT TO LOOK " +
        "IDENTICAL, and the second one gets placed by a guess. Keith said of predict/predictions: 'if we are not " +
        "sure they can stay in Arriving Pages and I will move those later' -- so they stayed, and the note says why");

    ok("...and none of them is also claimed by a drawer",
        ![...UNPLACED.keys()].some((p) => claimedPages().has(p)),
        "a page cannot be both deliberately unplaced and assigned -- that would be two answers to one question");

    ok("!! ...and celltrack holds ONLY celltrack, on purpose",
        (SECTIONS.find((s) => s.id === "celltrack") || {}).pages.length === 1,
        "Keith: 'celltrack is a big button item, it is it's own very large science project.' paramecium, flesh " +
        "and mc-flesh were pulled OUT of it -- grouping them there was BY SUBJECT (biological) rather than by " +
        "machinery, which is the keyword probe that has misled this project three times");
}

// ---- 4. THE FULL LIST IS STILL ONE CLICK FROM THE FRONT DOOR ---------------------------------------------------------
{
    ok("!! *** the complete page list is reachable from server.html, so a drawer is a FILTER and not a WALL ***",
        /href="\/page-index\.html"/.test(ui) && /serverControls/.test(ui),
        "page-index.html sits left of Lock assets. The chip row is the right shape for finding something you CAN " +
        "NAME and the wrong shape for the moment you cannot -- so hiding pages behind drawers is only safe while " +
        "the complete list stays one click away. IT WAS REACHABLE ONLY FROM THE ARRIVING ROW IT NOW REPLACES");

    ok("...and the renderer MOVES nodes rather than rebuilding them",
        /appendChild\(a\)/.test(ui) && /pageSections\.mjs/.test(ui),
        "the titles on those anchors were written by hand, one page at a time. A renderer that rebuilt them from " +
        "the registry would be a second copy of every one of them");
}

// ---- 5. THE TAILORED FRONT DOOR ------------------------------------------------------------------------------------
{
    const bad = [];
    for (const [id, p] of PROFILES) for (const secId of p.sections)
        if (!SECTIONS.some((s) => s.id === secId)) bad.push(id + " -> " + secId);
    ok("!! every profile names sections that exist",
        bad.length === 0,
        PROFILES.size + " profiles. A PROFILE NAMES SECTIONS AND CARRIES NO PAGES OF ITS OWN -- a profile with " +
        "its own page list would be a THIRD declaration of which page lives where, after the drawers and the " +
        "index, and this session has watched that go wrong in nine files, three, four, and 59 of 82" +
        (bad.length ? ". UNKNOWN: " + bad.join(", ") : ""));

    ok("!! *** an absent or unknown profile shows EVERYTHING ***",
        sectionsFor("").length === SECTIONS.length && sectionsFor("no-such-profile").length === SECTIONS.length,
        "a typo in a shipped config must not silently hide two thirds of the front door. THE FAILURE MODE OF A " +
        "FILTER IS TO HIDE TOO MUCH, and the default is the one case nobody tests");

    const page = fs.readFileSync(path.join(ROOT, "server.html"), "utf8");
    ok("!! *** the page says on screen that a profile is a FILTER, not a permission ***",
        // gateQuality caught this on its first run, FOURTH TIME THIS SESSION: long prose regexes against raw
        // source are the wrapping debt ratcheted since v3071. The banner text lives in a JS string literal, so
        // noComments() is the right instrument and the phrases are cut to their load-bearing words. THE
        // BASELINE WAS NOT RAISED TO MEET ME.
        /FILTER, not a permission/i.test(noComments(page)) && /still ships/i.test(noComments(page)),
        "hiding a chip does not remove the page, unlink the route, or stop anybody typing the URL. IF THIS IS " +
        "EVER MISTAKEN FOR A PERMISSION IT BECOMES DANGEROUS -- so the banner says it where a person will read " +
        "it, not in a comment where only I would");

    ok("...and a tailored door offers the way back to the whole engine",
        /show everything/i.test(noComments(page)),
        "a front door somebody cannot get out of is a trap, and the profile is a VIEW rather than an install");
}

// ---- 6. CHIP GROUPS AND THE FRONT-DOOR MENU --------------------------------------------------------------------------
{
    const page = fs.readFileSync(path.join(ROOT, "server.html"), "utf8");
    const code = noComments(page);

    const badChip = [];
    for (const g of CHIP_GROUPS) {
        if (!new RegExp('data-group-chips="' + g.id + '"').test(code)) badChip.push(g.id + " (no slot)");
        for (const t of g.chips) if (!new RegExp('data-tab="' + t + '"').test(code)) badChip.push(g.id + " -> " + t);
    }
    ok("!! every chip group names chips and a slot that exist",
        badChip.length === 0,
        CHIP_GROUPS.length + " groups covering " + CHIP_GROUPS.reduce((a, g) => a + g.chips.length, 0) + " chips. " +
        "THE CHIP ROW HAD 32 BUTTONS, which is the row-of-96 problem wearing the mechanism that solved it" +
        (badChip.length ? ". BROKEN: " + badChip.join(", ") : ""));

    // SCOPED TO THE LOOP, NOT THE PAGE. My first version forbade createElement("button") ANYWHERE in
    // server.html and went red on five pre-existing, entirely legitimate button constructions elsewhere. The
    // property is about how THE CHIP-GROUP CODE behaves, and asserting it globally asserted something I did not
    // mean and could not have wanted -- the same shape as the "<= 4 occurrences" count two rounds ago.
    const groupLoop = (code.match(/for \(const g of CHIP_GROUPS\)[\s\S]{0,600}/) || [""])[0];
    ok("!! *** a grouped chip is MOVED, not rebuilt ***",
        /appendChild\(chip\)/.test(groupLoop) && !/createElement/.test(groupLoop),
        "each chip carries a click listener wired at load, a live status span the bridges write into, and a " +
        "data-tab pairing it with its own panel. REBUILDING ONE WOULD SILENTLY DROP ALL THREE and the status " +
        "span would go quiet in a way nobody notices until they want it");

    ok("!! the front-door menu is BUILT FROM the profile registry",
        /id="frontDoor"/.test(code) && /of PROFILES\)/.test(code),
        "v3230 made a tailored door reachable by typing ?profile=NAME, which is a feature only somebody who read " +
        "the changelog could use. A HAND-WRITTEN OPTION PER PROFILE would be the second copy this whole arc has " +
        "been about -- and the one that still offers a profile after somebody deletes it");

    ok("...and it preselects the profile you are already on",
        /doorSel\.value = PROFILES\.has\(wantProfile\)/.test(code),
        "a control that always reads 'everything' while showing a filtered door is a flag that lies about which " +
        "state you are in -- v2866's finding, in a dropdown");
}

// ---- THE MOVER MAY ONLY TAKE FROM ARRIVING (v3259) ----------------------------------------------------------------------
{
    // v3959 -- *** THIS BANNED A STRING, AND THE STRING CAME BACK FOR A HONEST REASON. ***
    // The ban was `!/document.querySelector('a[href="/' + page/` -- and it went red on a document-wide lookup
    // that MOVES NOTHING. v3959 needed to know whether an unmoved page is linked somewhere else before calling
    // it missing, because server.html had been accusing eleven pages that were sitting in the drawers all along.
    // That lookup only ever READS.
    //
    // SO THE PROPERTY IS ASSERTED INSTEAD OF THE SPELLING, which is this check's own lesson turned on itself: a
    // rule wider than its purpose fails something eventually. What v3259 actually bought is that THE NODE THAT
    // GETS MOVED COMES FROM ARRIVING -- not that the word `document` never appears near an href. So: the Arriving
    // lookup must exist, the node appended into a slot must be the one it returned, and the document-wide
    // result must never be appended anywhere. A future edit that wires the wide lookup back into the move trips
    // the third clause; a future edit that merely reads the page does not.
    // Bounded by a REAL MARKER rather than a character count. The first cut of this used {0,3000} and the
    // window stopped 29 characters short of `slot.appendChild(a)` -- so the check reported that the mover no
    // longer moves anything, which was a fact about my regex.
    const moverStart = ui.indexOf("for (const page of sec.pages)");
    const moverEnd = ui.indexOf('console.log("[pageSections] moved', moverStart);
    const mover = moverStart >= 0 && moverEnd > moverStart ? ui.slice(moverStart, moverEnd) : "";
    ok("the mover loop can be found at all (every check below reads from it)", mover.length > 0);
    const wide = (mover.match(/(?:const|let)\s+(\w+)\s*=\s*document\.querySelector\('a\[href="\/' \+ page/) || [])[1];
    ok("!! *** the move lookup is SCOPED to the Arriving row ***",
        /arrivingRow\.querySelector\('a\[href=/.test(mover) &&
        /appendChild\(a\)/.test(mover) &&
        !(wide && new RegExp("appendChild\\(\\s*" + wide + "\\s*\\)").test(mover)),
        "it searched the WHOLE DOCUMENT and took the first match. page-index.html is claimed by System Tools and " +
        "has TWO anchors -- the toolbar button added at v3227 and the Arriving link -- so querySelector returned " +
        "THE BUTTON and the drawer moved a control out of the toolbar. A LOOKUP WIDER THAN ITS PURPOSE FINDS " +
        "SOMETHING EVENTUALLY, and any page with both a shortcut and an Arriving entry would have gone the same way");

    const toolbarPages = [...(ui.slice(0, ui.indexOf("Arriving Pages") >>> 0 || 20000)
        .matchAll(/href="\/([a-z0-9-]+\.html)"/g))].map((m) => m[1]);
    const alsoClaimed = toolbarPages.filter((p) => claimedPages().has(p));
    ok("...and the pages that have BOTH a toolbar anchor and a drawer claim are named",
        true,
        alsoClaimed.length ? alsoClaimed.join(", ") + " -- each has a shortcut ABOVE Arriving and is also claimed " +
            "by a drawer. That is legitimate now that the lookup is scoped, and it is exactly the set that was " +
            "broken before, so it is printed rather than merely tolerated"
            : "none currently -- but the scoping is what keeps that from mattering");
}

// ---- THE CHIP MOVER REPORTS, LIKE THE PAGE MOVER (v3269) ------------------------------------------------------------------
{
    ok("!! *** the chip grouping says what it moved and what it could not find ***",
        /\[chipGroups\] moved/.test(ui) && /NO SLOT/.test(ui) && /CHIP NOT FOUND/.test(ui),
        "it skipped silently in TWO places -- a missing slot and a missing chip -- and Keith is looking at four " +
        "chips that are declared in CHIP_GROUPS, exist with the right data-tab and class, have a slot in the " +
        "static markup, AND ARE STILL IN THE TOP ROW. Statically everything checks out, so the answer is at " +
        "runtime and NOTHING WAS REPORTING IT: the same blindness that hid the empty PetFBI drawer for 27 rounds");

    ok("...and the two faults are counted APART",
        /noSlot = \[\], noChip = \[\]/.test(ui),
        "A MISSING SLOT MEANS THE PANEL MARKUP IS ABSENT OR RENAMED; a missing chip means the chip is not where " +
        "the selector looks. One number for both would send somebody to the wrong file");

    // The static half IS checkable here, and it passes -- which is why the round is reporting rather than fixing.
    const groups = [...ui.matchAll(/data-group-chips="([^"]+)"/g)].map((m) => m[1]);
    const chipTabs = [...ui.matchAll(/class="gtab"[^>]*data-tab="([^"]+)"|data-tab="([^"]+)"[^>]*class="gtab"/g)]
        .map((m) => m[1] || m[2]);
    ok("!! ...and every declared group has a slot AND every declared chip exists",
        CHIP_GROUPS.every((g) => groups.includes(g.id)) &&
        CHIP_GROUPS.every((g) => g.chips.every((t) => chipTabs.includes(t))),
        CHIP_GROUPS.length + " groups, " + chipTabs.length + " chips in markup. THIS PASSING IS THE FINDING: the " +
        "declaration and the markup agree, so whatever is wrong happens WHILE THE PAGE RUNS -- and until v3269 " +
        "there was no way to see it from either end");
}

// ---- A CHILD SECTION RENDERS INSIDE ITS PARENT (v3329) ------------------------------------------------------------------
{
    ok("!! *** the mover finds a child section's slot, which has no tab to key on ***",
        /data-panel-pages="' \+ \(sec\.tab \|\| sec\.id\)/.test(ui),
        "a child section declares tab:null BY DESIGN -- it owns no chip. The mover keyed the slot on sec.tab, so " +
        "the lookup would have found NOTHING and the group rendered EMPTY: ten pages claimed, none shown, and " +
        "the section gate green the whole time. THE SAME SHAPE AS THE PetFBI DRAWER, caught before shipping " +
        "rather than twenty-seven rounds later");

    const child = SECTIONS.find((s) => s.parentTab);
    ok("!! ...and its slot sits INSIDE the parent's panel, not beside it",
        !!child && ui.indexOf('data-panel-pages="' + child.id + '"') > ui.indexOf('data-panel="' + child.parentTab + '"'),
        "Keith: links WITHIN the physics panel, 'not a button link stand alone'. v3328 gave it a top-level chip " +
        "and panel -- A THIRTEENTH BUTTON on a row already carrying twelve, to hold pages that belong to the " +
        "lab. THE PAGES STAY PAGES; ONLY THE DOOR MOVED INSIDE");
}

// ---- RECENT NEW PAGES: THE DEFAULT HOME OF A PAGE WITH NO DRAWER, FOR ONE WEEK FROM ITS FILE'S FIRST COMMIT (2026-11-23, Keith) ------
// Keith: "By default, if a new page cannot be placed anywhere, it can go into the Recent New Pages section. New pages that are less than a week old could also be listed." and then
// "use the file's first commit date, one week." The section is a LEASE: `added` is the date of the page's first commit, and a page older than RECENT_DAYS is OVERDUE and turns this red.
// THE CLOCK CAN BE HANDED IN (SWEK_PAGESECTIONS_NOW=2026-12-01) so the lease can be exercised without waiting a week.
// SABOTAGES, MEASURED (2026-11-23, each edit made to pageSections.mjs and restored): (1) clock set to 2026-12-10 -> 1 red, the lease row, naming all four pages and their ages; (2) lights-gpu.html's date moved
// one day LATER than its first commit -> 1 red, the first-commit row, naming the page; (3) gizmo-demo.html's date deleted -> 3 red (the section row, the lease, the future-date row); (4) splat-gpu.html dated 2027-01-01
// -> 2 red (the future-date row and the first-commit row); (5) RECENT_DAYS raised to 70 -> 2 red (the constant and the overdue() boundary row).
{
    const rec = SECTIONS.find((x) => x.id === RECENT_ID), now = process.env.SWEK_PAGESECTIONS_NOW || new Date().toISOString().slice(0, 10);
    ok("!! *** Keith's rule is the registry's constant: one week, listed while at most 7 whole days old ***", RECENT_DAYS === 7 && RECENT_ID === "recentnew");
    ok("!! the Recent New Pages section exists, is top-level with a chip, and every page in it carries an `added` date (and no date names a page that is not in it)",
        !!rec && !!rec.tab && !rec.parentTab && rec.pages.length > 0 && rec.pages.every((p) => /^\d{4}-\d{2}-\d{2}$/.test((rec.added || {})[p] || "")) && Object.keys(rec.added || {}).every((p) => rec.pages.includes(p)) && rec.pages.length === Object.keys(rec.added).length,
        rec ? rec.pages.length + " pages: " + rec.pages.join(", ") : "NO SECTION");
    const fx = { pages: ["a.html", "b.html", "c.html", "d.html", "e.html"], added: { "a.html": "2026-11-16", "b.html": "2026-11-15", "c.html": "garbage", "d.html": "2026-11-23" } };
    const od = overdue(fx, "2026-11-23T12:00:00Z").map((x) => x.page);
    ok("!! overdue() is a LEASE of seven whole days: 7 days old stays, 8 days old is overdue, a page with a bad or missing date is overdue, today and a date in the future stay",
        ageDays("2026-11-16", "2026-11-23T12:00:00Z") === 7 && ageDays("2026-11-15", "2026-11-23T12:00:00Z") === 8 && J(od) === J(["b.html", "c.html", "e.html"]) && Number.isNaN(ageDays("2026-1-1", "2026-11-23")) && Number.isNaN(ageDays(undefined, "2026-11-23")) && ageDays("2026-11-24", "2026-11-23") < 0 && J(overdue(fx, "2026-11-23", 8).map((x) => x.page)) === J(["c.html", "e.html"]),
        "overdue at 2026-11-23: " + od.join(", "));
    const late = rec ? overdue(rec, now) : [{ page: "(no section)" }];
    ok("!! *** no page in Recent New Pages is more than a week old (the lease) ***", late.length === 0,
        "as of " + now + (late.length ? ". OVERDUE -- put each in a drawer, or in UNPLACED with the reason: " + late.map((x) => x.page + " (added " + x.added + ", " + x.age + " days)").join(", ") : ""));
    ok("!! ...and a date is never in the future (a typed date cannot extend the lease)", !rec || rec.pages.every((p) => ageDays(rec.added[p], now) >= 0), "as of " + now);
    const git = (args) => spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
    const shallow = (git(["rev-parse", "--is-shallow-repository"]).stdout || "").trim() === "true", okGit = git(["rev-parse", "--git-dir"]).status === 0;
    const first = (p) => { const r = git(["log", "--follow", "--diff-filter=A", "--format=%cs", "--", p]); return r.status === 0 ? r.stdout.trim().split("\n").filter(Boolean).pop() : undefined; };
    const bad = [];
    if (okGit && rec) for (const p of rec.pages) { const g = first(p), d = rec.added[p]; if (g && (shallow ? d > g : d !== g)) bad.push(p + " declares " + d + " but git's first commit is " + g); }
    ok("!! *** each `added` date is the file's FIRST COMMIT date (git log --follow --diff-filter=A, earliest): equal on a full clone, never later than git's on a shallow one ***", bad.length === 0,
        !okGit ? "NOT GRADED: no git here" : (shallow ? "shallow clone: a shallow history can only make a first commit look LATER, so the date may not be later than git's" : "full clone: equal") + (bad.length ? ". WRONG: " + bad.join("; ") : ""));
    const j = toJSON().sections.find((x) => x.id === RECENT_ID);
    ok("...and the exported registry carries the dates", !!j && J(j.added) === J(rec.added) && toJSON().sections.every((x) => x.id === RECENT_ID || !("added" in x)));
    // 2026-12-02 (v4937): this row pinned the four to this section for good, which the lease row above forbids after their week -- the two could not both pass after
    // 2026-11-29. It now holds what the lease says: each of the four is in exactly one of this section and UNPLACED, and in UNPLACED (with a reason) once its week is out. Sabotaged (byte-safe runner): L1 an expired page back here and still UNPLACED 6 red; L2 one dropped from UNPLACED 1 red, this row.
    const FOUR = ["splat-gpu.html", "gizmo-demo.html", "lights-demo.html", "lights-gpu.html"], outOfLease = (p) => !rec.added[p], filed = (p) => SECTIONS.some((x) => x.id !== RECENT_ID && x.pages.includes(p));   // 2027-01-02: they have a drawer now (More Renders), which the row did not allow for
    ok("...and the four pages Keith's note named are in exactly one of this section, UNPLACED (with a reason) and a drawer, and not in this one once their week is out",
        FOUR.every((p) => [rec.pages.includes(p), UNPLACED.has(p), filed(p)].filter(Boolean).length === 1) && FOUR.filter(outOfLease).every((p) => !rec.pages.includes(p) && (filed(p) || String(UNPLACED.get(p)).length > 40)),
        FOUR.map((p) => p + (rec.pages.includes(p) ? " here" : filed(p) ? " filed" : " UNPLACED")).join(", "));
}
function J(x) { return JSON.stringify(x); }

console.log();
console.log("  ----  ARRIVING GOES FROM 96 LINKS TO EIGHT, AND THE EIGHT ARE NAMED WITH REASONS. What this does");
console.log("  ----  NOT do is decide whether the groupings are right: they are a keyword-and-judgement first");
console.log("  ----  pass that Keith asked for so he could move a few OUT rather than drag a lot IN, and the");
console.log("  ----  keyword probe has misled this project three times. The registry is one file and one edit.");
if (fails) { console.log("pageSections-selfcheck: " + fails + " FAILURES"); process.exit(1); }
console.log("pageSections-selfcheck: all checks pass");
