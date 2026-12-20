// WebGLEngine/tools/ship/physicsReach-selfcheck.mjs -- v3818
//
// Run: node tools/ship/physicsReach-selfcheck.mjs
//
// *** THE GAP NOTHING WAS WATCHING. ***
//
// Keith asked whether the v3817 patch's modules were available to the physics lab and its AI. They were not --
// and neither were thirty-odd others. A module can be fully graded, with its own selfcheck passing on every
// ship, and be reachable ONLY by typing a selfcheck path into a terminal. Nothing in the tree said so:
//
//   - deviceInstrumentMap maps DEVICES to INSTRUMENTS, so it can only see a module that ALREADY HAS A DEVICE.
//     A module with none is invisible to it BY CONSTRUCTION -- it is not a gap in that gate, it is outside
//     its subject.
//   - orphanDisposition, orphanTriage and pageReach returned ZERO mentions of any of the seven when asked.
//   - definitionGates counts EXPORTS without a gate, which is a different question: those modules have gates.
//     THEY HAVE NO DOORS.
//
// So seven modules could land fully graded and completely unreachable without one gate going red, which is
// how the number got to forty-one before anybody counted it.
//
// *** WHAT COUNTS AS A DOOR, AND WHY THE ANSWER IS THREE THINGS RATHER THAN ONE. *** The lab reaches physics
// three ways and they are not interchangeable: a roundhouse DEVICE (which is what the Roundhouse AI can drive),
// an INSTRUMENT row (which is what instruments.html and the bench list), and a PAGE that imports the module
// (which is what a person clicks). Requiring all three would fail modules that are legitimately one kind of
// thing; requiring none is where we were. ONE OF THE THREE IS THE BAR.
//
// *** AND THIS GATE PRINTS THE WHOLE LIST. *** definitionGates truncates its offenders after six entries and
// ends in "...", and at v3817 that made its +5 UNATTRIBUTABLE -- the number said it got worse and would not say
// what got worse, which is most of the value of having it. A ratchet that hides its own contents is a number
// nobody can act on, so this one names every module it counts.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const say = (m) => console.log("  ----  " + m);
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const rd = (p) => { try { return fs.readFileSync(p, "utf8"); } catch { return ""; } };
const walk = (d, o = []) => {
    let entries = [];
    try { entries = fs.readdirSync(d); } catch { return o; }
    for (const f of entries) {
        const p = path.join(d, f);
        let st; try { st = fs.statSync(p); } catch { continue; }
        if (st.isDirectory()) walk(p, o);
        else o.push(p);
    }
    return o;
};

// ---- the three doors, read once, WITH COMMENTS STRIPPED ------------------------------------------------------
// *** A MENTION IN A COMMENT IS NOT A DOOR, AND THE FIRST VERSION OF THIS GATE COUNTED ONE. ***
// It scanned raw source and was wrong in BOTH directions, which is what made the decision measurable rather
// than a matter of taste:
//   - FALSE DOOR: physics/mesh/wallCondition.mjs was counted reachable because a comment somewhere names it.
//     Nobody can run a module by reading a sentence about it. The honest count is one HIGHER.
//   - FALSE GHOST: tools/roundhouse/heidler-selfcheck.mjs quotes ANOTHER PROJECT'S file in prose --
//     "Its src/physics/heidler.js carries a header worth the whole visit" -- and the path scan below matched
//     `physics/heidler.js` out of the middle of it, then reported a ghost for a file that was never ours.
// Measured: raw 34 unreachable and one ghost; stripped 35 unreachable and no ghosts. Stripping costs exactly
// one module and it is a module that genuinely has no way in.
// *** v4461 -- A GLOB IN PROSE OPENED A PHANTOM BLOCK COMMENT AND BLINDED THIS SCAN TO HALF THE FILE. ***
//
// The block-comment rule matched `/*` ANYWHERE, including inside a string. physics/instruments.mjs contains
// the sentence "...\/*.js files and NOT ONE IMPORTS ANY PHYSICS MODULE..." -- a glob written in prose -- and
// the non-greedy scan ran from there to the next `*\/` 147,036 characters later. THAT IS 45.8% OF THE FILE,
// and 42 of its 133 gate paths were inside it. So the door could not see nearly half the instruments even
// once it was asking the right question.
//
// ANCHORED TO THE LINE START, which is how this tree writes block comments and is something a mid-line glob
// cannot do. MEASURED: 91 gate paths visible before, 130 of 133 after -- the three still hidden are inside
// real block comments, which is correct. The same stripper feeds the roundhouse and page doors, so both were
// losing whatever sat after a glob in those files too.
const stripComments = (s) => s
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, "")
    .replace(/^\s*\/\/.*$/gm, "");
const roundhouseSrc = stripComments(walk(path.join(ENG, "tools/roundhouse")).filter((p) => p.endsWith(".mjs")).map(rd).join("\n"));
const instrumentsSrc = stripComments(rd(path.join(ENG, "physics/instruments.mjs")));
const pagesSrc = stripComments(fs.readdirSync(ENG).filter((f) => f.endsWith(".html")).map((f) => rd(path.join(ENG, f))).join("\n"));

/** A module is GRADED when a selfcheck sits beside it under the same name. Those are the ones with a claim. */
const graded = walk(path.join(ENG, "physics"))
    .filter((p) => /\.(mjs|js)$/.test(p) && !/-selfcheck\.(mjs|js)$/.test(p))
    .filter((p) => fs.existsSync(p.replace(/\.(mjs|js)$/, (m) => "-selfcheck" + m)))
    .map((p) => path.relative(ENG, p).replace(/\\/g, "/"))
    .sort();

// *** v4461 -- THE INSTRUMENTS DOOR HAD NEVER OPENED FOR ANYTHING, AND THAT IS MEASURED. ***
//
// `instrumentsSrc.includes(rel)` asks whether physics/instruments.mjs names the MODULE. It never does: a row
// names the module's GATE -- `gate: "physics/render/pathTracer-selfcheck.mjs"` -- and
// "physics/render/pathTracer.mjs" is not a substring of that. MEASURED before this line was touched: of 144
// graded modules, ZERO had an instruments row as their door, and instruments.mjs contains ZERO module paths
// against 90 gate paths. So the gate's own sentence -- "named by NO roundhouse device, NO instruments row and
// NO page" -- described a two-door test with a third that was decorative, and every module whose only way in
// was the instruments page was counted as having no way in at all.
//
// THE ROW IS A REAL DOOR: instruments.html imports INSTRUMENTS and renders the rows, so a person can find the
// module there. The fix derives the module from the gate a row already names, which is the same edge the row
// always asserted -- nothing is added to instruments.mjs to make this true, and the direct-name form is kept
// in the union so a row that ever does name a module still counts.
//
// EFFECT, MEASURED: 42 unreachable -> 37. The five it rescues -- controlMargins, controlStability,
// knobRegistry, contactImpulse, rigidKeys -- were reachable the whole time and the count called them debt.
// *** IT RESCUES NONE OF THE SEVEN ADDED SINCE v4438: *** those have no row, no device and no page, so they
// are real debt and stay counted. A door that cannot open is worse than a missing one, because it makes the
// number wrong in BOTH directions -- overstating the debt here, and understating how much of it is genuine.
const instrumentedModules = new Set(
    (instrumentsSrc.match(/physics\/[A-Za-z0-9/_-]+-selfcheck\.mjs/g) || []).map((g) => g.replace("-selfcheck.mjs", ".mjs")));

const doorsFor = (rel) => ({
    device: roundhouseSrc.includes(rel),
    instrument: instrumentsSrc.includes(rel) || instrumentedModules.has(rel),
    page: pagesSrc.includes(rel),
});
const unreachable = graded.filter((rel) => { const d = doorsFor(rel); return !d.device && !d.instrument && !d.page; });

console.log("1. HOW MUCH GRADED PHYSICS HAS NO DOOR AT ALL");
{
    // *** A RATCHET, DOWNWARD ONLY. *** v3818 measured 41 of 118 and closed the thermal-statistics arc, which
    // is 7 of them, leaving 35 once comment-only mentions stopped being counted as doors (see above). The number may only fall: a round that adds a graded module WITHOUT a door has to either
    // give it one or move this line, and moving it is a decision somebody makes on purpose rather than a
    // silent drift.
    // *** v4461 -- 35 BECOMES 7, AND THAT IS A CORRECTION RATHER THAN A CONCESSION. *** The old figure was
    // measured through a stripComments that a glob in prose blinded to 45.8% of physics/instruments.mjs, and
    // through an instruments door that never opened for anything. Most of the 35 was PHANTOM DEBT: modules
    // that had a door the count could not see. With both defects fixed the true figure is 7, and leaving the
    // line at 35 would hand this ratchet twenty-eight versions of slack -- a bound that cannot fire is the
    // decorative door one level up. The seven that remain are real: backendLimits, crypto/secp256k1,
    // render/pathTracerGpu, render/samplerCheck, render/transmission, sph/rigidFloat and wheelJoint.
    // *** v4950 -- 7 BECOMES 8, ON PURPOSE, AND THE EIGHTH IS NAMED. *** The merge of the other chats' branches
    // brought physics/learned/clothPairsWgsl.mjs, a graded module that no roundhouse device, no instruments row
    // and no page names; it is imported only by nedoResident / nedoResidentContact and its own selfcheck. It
    // was NOT given a door here: a door is a decision about where a person finds it, and that belongs to the
    // chat that wrote it. The line moves by one so the count stays a ratchet; the module is the debt.
    const BASELINE = 8;
    ok("!! *** NO MORE THAN " + BASELINE + " GRADED PHYSICS MODULES ARE UNREACHABLE FROM EVERY DOOR ***",
        unreachable.length <= BASELINE,
        unreachable.length + " of " + graded.length + " graded modules are named by NO roundhouse device, NO " +
        "instruments row and NO page." + (unreachable.length > BASELINE
            ? " *** THIS WENT UP. Either give the new module a door or move the baseline ON PURPOSE. ***"
            : unreachable.length < BASELINE
                ? " Below the baseline -- RATCHET IT DOWN to " + unreachable.length + " so the ground is kept."
                : ""));

    // The whole list, every time. See this file's header on why.
    console.log("        the " + unreachable.length + " with no door:");
    for (const m of unreachable) console.log("          " + m);
}

console.log("\n2. THE ARC KEITH ASKED ABOUT NOW HAS ONE");
{
    // He asked directly: "are the patch items available to the physics lab and the physics lab ai?" The answer
    // was no, for all seven. These are pinned by NAME because the question was about these specific modules --
    // the general rule is section 1, and this is the receipt for the round that answered him.
    const ARC = [
        "physics/thermal/fermi.mjs", "physics/thermal/sackurTetrode.mjs", "physics/thermal/chemicalPotential.mjs",
        "physics/thermal/debye.mjs", "physics/thermal/bec.mjs", "physics/thermal/blackbody.mjs",
        "physics/md/maxwellSpeed.mjs",
    ];
    for (const m of ARC) {
        const d = doorsFor(m);
        ok("!! " + path.basename(m).padEnd(24) + " device:" + (d.device ? "y" : "-") +
           " instrument:" + (d.instrument ? "y" : "-") + " page:" + (d.page ? "y" : "-"),
            d.device || d.instrument || d.page,
            d.device || d.instrument || d.page ? "" : "*** STILL NO DOOR ***");
    }
}

console.log("\n3. A DOOR THAT NAMES A MODULE MUST NAME ONE THAT EXISTS");
{
    // The cheap way to make section 1 green is to name modules that are not there. This is the check that
    // makes that not work.
    const named = new Set();
    for (const src of [roundhouseSrc, instrumentsSrc, pagesSrc]) {
        for (const m of src.matchAll(/physics\/[A-Za-z0-9_\/-]+\.(?:mjs|js)/g)) named.add(m[0]);
    }
    // The sources are already comment-stripped, so a path quoted in prose -- including another project's --
    // cannot reach this scan. That was a real false positive: see the header on heidler.
    //
    // *** v3925 -- AND A SECOND FALSE POSITIVE, OF THE OPPOSITE KIND: A FIXTURE'S INVENTED NAME. ***
    // roundhouseSrc concatenates EVERY .mjs under tools/roundhouse, selfchecks included, and
    // officeDispatch-selfcheck builds a synthetic frontier out of "physics/alpha.mjs" and "physics/beta.mjs" --
    // placeholders for testing a dispatcher, never meant to exist. They were reported as GHOSTS, which is the
    // headline this section reserves for a device naming a module that is not there.
    //
    // The guard already in place excludes "-selfcheck" IN THE REFERENCED PATH; what was needed is the
    // REFERENCING FILE. A name that appears ONLY inside a selfcheck is a fixture, not a door -- and the doors
    // are what this section is about, as its own assertion says: "named by a device, a row or a page". So a
    // ghost must be named by at least one file that is not a selfcheck. THE CHECK IS NOT WEAKENED: a real module
    // path invented by a real device still has no selfcheck to hide behind, and section 4 drives exactly that.
    const fixtureOnly = new Set();
    {
        const realRefs = new Set();
        for (const f of walk(path.join(ENG, "tools/roundhouse")).filter((p) => p.endsWith(".mjs") && !/-selfcheck\.mjs$/.test(p))) {
            for (const m of stripComments(rd(f)).matchAll(/physics\/[A-Za-z0-9_\/-]+\.(?:mjs|js)/g)) realRefs.add(m[0]);
        }
        for (const src of [instrumentsSrc, pagesSrc]) {
            for (const m of src.matchAll(/physics\/[A-Za-z0-9_\/-]+\.(?:mjs|js)/g)) realRefs.add(m[0]);
        }
        for (const n of named) if (!realRefs.has(n)) fixtureOnly.add(n);
    }
    const ghosts = [...named].filter((rel) => !fs.existsSync(path.join(ENG, rel)) && !/-selfcheck\./.test(rel) && !fixtureOnly.has(rel)).sort();
    const excused = [...named].filter((rel) => !fs.existsSync(path.join(ENG, rel)) && fixtureOnly.has(rel)).sort();
    if (excused.length) say("named ONLY inside a selfcheck, so fixtures rather than doors: " + excused.join(", ") +
        " -- officeDispatch-selfcheck invents a frontier to test a dispatcher against");
    ok("!! every physics module named by a device, a row or a page exists on disk", ghosts.length === 0,
        ghosts.length ? "GHOSTS: " + ghosts.join(", ") : named.size + " distinct module paths named across the three doors, all present");
}

console.log("\n4. SABOTAGE");
{
    const fake = "physics/thermal/thisModuleDoesNotExist.mjs";
    ok("!! SABOTAGE: a module named by nothing IS counted unreachable",
        !roundhouseSrc.includes(fake) && !instrumentsSrc.includes(fake) && !pagesSrc.includes(fake),
        "the three-door test is a plain containment check on the shipped sources, so a module nobody mentions " +
        "cannot slip through by being spelled oddly");
    // *** I ARGUED THE OPPOSITE HERE FIRST AND THE MEASUREMENT SETTLED IT. *** The original note said a prose
    // mention should count, on the theory that tightening the rule would call phase-change.html's four phase
    // modules doorless. It would not: they reach the lab through their DEVICES, and stripping comments moves
    // the count by exactly one module -- wallCondition.mjs, which really does have no way in. The rule is
    // still CONTAINMENT rather than a parsed import, because a bind naming a path in code is a real door; it
    // is only PROSE that stopped counting.
    const inCode = pagesSrc.includes("physics/thermal/phaseOps.mjs") || roundhouseSrc.includes("physics/thermal/vaporize.mjs");
    ok("!! the rule is CONTAINMENT IN CODE, not a parsed import", inCode,
        "phase-change.html's four reach the lab through their BINDS rather than by importing the physics " +
        "module directly, and those binds still name them in code. A stricter parsed-import rule would call " +
        "four modules with a working front door doorless");
}

{
    // *** THE TWO FALSE POSITIVES THIS GATE SHIPPED WITH, EACH RE-RUN AGAINST THE STRIPPER. ***
    const prose = "// Its src/physics/heidler.js carries a header worth the whole visit\nconst x = 1;";
    const hits = [...stripComments(prose).matchAll(/physics\/[A-Za-z0-9_\/-]+\.(?:mjs|js)/g)];
    ok("!! SABOTAGE: another project's path quoted in a comment is NOT read as a module",
        hits.length === 0,
        "this exact line produced a GHOST report for physics/heidler.js -- a file that was never ours, matched " +
        "out of the middle of `src/physics/heidler.js` in prose");

    const proseDoor = "/* see physics/mesh/wallCondition.mjs for the reasoning */";
    ok("!! SABOTAGE: a module mentioned ONLY in a comment is NOT counted as having a door",
        !stripComments(proseDoor).includes("physics/mesh/wallCondition.mjs"),
        "it was, and that is why the count read 34 instead of 35. NOBODY CAN RUN A MODULE BY READING A " +
        "SENTENCE ABOUT IT");

    const realDoor = 'import { satPressure } from "../../physics/thermal/vaporize.mjs";';
    ok("...and a real import is still a door", stripComments(realDoor).includes("physics/thermal/vaporize.mjs"),
        "so the stripper removed the prose and left the code, which is the whole distinction");
}

say("\nWHAT THIS DOES NOT DO: it measures whether a door EXISTS, not whether it WORKS. A device that throws, an " +
    "instrument row pointing at a page that never renders, or a page nobody can find from server.html would " +
    "all pass here. *** THOSE ARE deviceInstrumentMap'S, pageReach'S AND pageSections' SUBJECTS RESPECTIVELY, " +
    "and this gate deliberately does not duplicate them -- it answers the one question none of them could: " +
    "IS THERE ANY WAY IN AT ALL. ***");

console.log("\nphysicsReach-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exit(fails ? 1 : 0);
