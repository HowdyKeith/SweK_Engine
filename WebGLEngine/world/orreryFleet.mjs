// FILE: world/orreryFleet.mjs -- v4329
//
// *** THE THINGS THAT MOVE AROUND A VENDORED BODY, AND WHAT THEY ACTUALLY ARE. ***
//
// Backlog #68, Keith: "put the ES satellites / asteroids / planets into the github demos, driven by the git
// log, so two runs match unless the repo changed." The PLANETS half landed at v4189 -- world/orrerySeed.mjs
// turns the commit that first added a body into that body's planet seed. This file is the other two, and the
// whole difficulty is that a satellite has to BE something. The orrery's rule since v4185 is that every drawn
// quantity comes from a fact already in the tree; a ring of pretty dots around a planet would be the
// screensaver world/orrery.mjs's own header refuses to become.
//
// ---- *** THE OBVIOUS READING OF "DRIVEN BY THE GIT LOG" IS DEAD, AND IT WAS KILLED BY MEASUREMENT. *** -----
//
// The obvious asteroid belt is "one rock per commit that touched this body". Counted, at v4329, over 858
// commits of history:
//
//     three 2    htmx 2    box3d 2    and ONE each for the other twelve
//
// Twelve of the fifteen vendored bodies have been touched by exactly one commit in the repository's life:
// the one that dropped them in. A belt built that way is one or two rocks and says nothing, and drawing it
// would have implied a busyness that is not there. *** VENDORED CODE DOES NOT CHANGE; THE CODE THAT USES IT
// DOES. *** That is where the log actually moves, and it is already measured.
//
// ---- *** SO A SATELLITE IS AN IMPORTER. *** -----------------------------------------------------------------
//
// world/orreryEjecta.mjs (v4266) counts, per body, the engine files whose source contains `vendor/<name>/`
// in an import specifier -- three 70, box3d 21, krbn 8, three-webgpu 7, htmx 5, and three bodies at zero
// because they contain no code at all. That count is already gated against a frozen baseline. It is also
// exactly the population the metaphor wants: each file that reaches into a dependency is a craft in orbit
// around it, and a body nothing imports has an empty sky.
//
// So the fleet's SIZE is not a number chosen here. It is the ejecta measurement, handed in.
//
// ---- *** AND EACH SATELLITE CARRIES THE COMMIT THAT LAST TOUCHED IT, WHICH IS NOT THE BODY'S COMMIT. *** ----
//
// Two different questions want two different commits, and conflating them would have made the item's own
// promise false:
//
//     THE BODY  is seeded by the commit that FIRST added it -- when this dependency arrived. It never
//               changes again, which is why the planets are stable between rounds.
//     A SATELLITE is seeded by the commit that LAST touched its file -- what state that consumer is in now.
//
// #68 promises "re-run with no new commits -> identical universe; one new commit -> exactly one thing
// changes". With first-commit seeds that second half would be simply false: editing an importer would move
// nothing. With last-commit seeds it is true and the gate MEASURES it -- change one importer's SHA and
// exactly one satellite's orbit differs.
//
// ---- WHAT IS DERIVED AND WHAT IS REFUSED ---------------------------------------------------------------------
//
//   ALTITUDE   from the importer's own byte count, through log1p -- world/repoHeightfield.js's rule, whose
//              header calls bytes "the size that becomes both area and height". A bigger consumer sits wider.
//   PERIOD     from the altitude, through physics/orbits/kepler.js, IMPORTED and not restated. v4185 wrote
//              its own sqrt(a^3) beside kepler's and the two disagreed by a factor of 2*PI; world/orrery.mjs
//              records that at length. One law, one owner.
//   PHASE      from the seed, so a fleet does not open as a straight line -- world/orreryView.mjs's reason
//              for phaseFor, and the same fnv1a it and world/orrerySeed.mjs already share.
//   ECCENTRICITY and INCLINATION are REFUSED. Nothing about a source file IS either one, and orreryView
//              refused eccentricity for the bodies in exactly these words: "it would be a number invented to
//              be drawn". Circles, in the body's own plane, until a real quantity turns up.
//
// ---- THE BELT, WHICH IS THE PAPERWORK ------------------------------------------------------------------------
//
// Keith asked for asteroids and the commit belt is dead, but there IS a second real population per body:
// the files inside it that are paperwork rather than payload. world/orreryEjecta.mjs already separates them
// (isPaperFile, substance) in order to discount them from a body's mass, and it found that grass, keyhunt and
// slug are ENTIRELY paperwork -- "three planets made entirely of paperwork, 21% of its bodies". Those three
// draw as a debris ring around nothing, which is what that finding LOOKS like. The measurement existed; the
// picture could not show it.
//
// ---- PURITY, AND WHY IT IS THE POINT RATHER THAN A STYLE NOTE ------------------------------------------------
//
// No Math.random, no Date.now, no performance.now, no DOM, no fs. #68's own caution: "a decorative ship path
// still has to be seeded, or it is an animator that never goes quiet -- which lands on #60 (the frameDirty
// census). A path that is a pure function of (sha, t) is deterministic AND something the dirty flag can
// reason about." Every position here is a pure function of (seed, t), so a caller that has not advanced t
// knows nothing moved without asking the fleet.
"use strict";

import { period as keplerPeriod } from "../physics/orbits/kepler.js";
import { fnv1a, SEP } from "./orrerySeed.mjs";        // the SAME hash the bodies are seeded with, imported not retyped
import { isPaperFile } from "./orreryEjecta.mjs";     // the SAME paper/payload split that discounts a body's mass

/** What a thing in orbit around a body is. Frozen so a caller compares against these rather than retyping them. */
export const SATELLITE = "satellite";   // an engine file that imports this body
export const DEBRIS = "debris";         // a paperwork file inside this body

/**
 * A satellite's seed: the commit that LAST touched the importing file, folded with that file's path.
 *
 * The path is folded in for world/orrerySeed.mjs's reason, met here in a sharper form: ONE commit routinely
 * touches many importers at once (a round that renames an export edits every caller), so seeding on the SHA
 * alone would drop a dozen satellites onto one orbit and the picture would claim they were the same craft.
 * The separator is orrerySeed's own, so "ab"+"c" and "a"+"bc" cannot collide here either.
 *
 * @param sha  the full commit hash that last touched the file, or null when git cannot say
 * @param path the importer's path, relative to the engine root
 */
export function satSeed(sha, path) {
    return fnv1a(String(sha || "") + SEP + String(path || "")) >>> 0;
}

/** Whether a satellite's seed really came from the log, so a view can say so rather than implying it. */
export function satSourced(sha) {
    return !!(sha && /^[0-9a-f]{40}$/i.test(sha));
}

/**
 * Orbital altitude above the body's surface, from the importer's byte count.
 *
 * log1p, because world/repoHeightfield.js takes log1p of exactly this quantity and calling it a size in one
 * module and a length in another is how two views of one tree stop agreeing. The floor is not cosmetic: a
 * zero-byte importer would otherwise sit ON the body and be indistinguishable from its surface.
 */
export function altitudeFor(bytes, opts = {}) {
    const gain = opts.altGain ?? 0.12;
    const floor = opts.altFloor ?? 0.35;
    return floor + Math.log1p(Math.max(0, Number(bytes) || 0)) * gain;
}

/**
 * One satellite, fully determined.
 *
 * @param body      a body from buildOrrery: needs { name, radius }
 * @param importer  { path, bytes, sha } -- sha is the commit that LAST touched it
 */
export function satelliteFor(body, importer, opts = {}) {
    const path = String((importer && importer.path) || "");
    const sha = (importer && importer.sha) || null;
    const seed = satSeed(sha, path);
    const alt = altitudeFor(importer && importer.bytes, opts);
    // The orbit is measured from the body's CENTRE, so a satellite of a large planet is genuinely further out
    // than one of a small planet carrying the same file. radius is a radius; altitude is above the surface.
    const a = (Number(body && body.radius) || 0) + alt;
    return {
        kind: SATELLITE,
        path, sha, seed,
        sourced: satSourced(sha),
        bytes: Math.max(0, Number(importer && importer.bytes) || 0),
        alt, a,
        period: keplerPeriod(a),
        // [0, 2*PI) from the seed. The seed is already a well-mixed uint32, so this needs no second hash.
        phase: (seed / 4294967296) * 2 * Math.PI,
        body: (body && body.name) || null,
    };
}

/**
 * A body's whole fleet, in a fixed order so two runs and two machines produce the same list.
 *
 * *** SORTED BY PATH, NOT BY THE ORDER THE SCANNER HAPPENED TO WALK. *** A directory walk's order is a
 * property of the filesystem, and world/orrery.mjs sorts its bodies for the same reason: so a diff between
 * rounds is readable and a digest of the fleet means something.
 *
 * @param importers [{ path, bytes, sha }] -- the ejecta measurement for THIS body, with git and size attached
 */
export function fleetFor(body, importers = [], opts = {}) {
    // 2026-12-21 (Round P) -- BY CODE UNIT, NOT localeCompare. localeCompare orders by the host's collation, which is case-folding
    // (it put tools/ship/spriteStackPersp-selfcheck.mjs before spriteStackPRun-selfcheck.mjs, 'e' before 'R') and differs between
    // locales, so the fleet's order was a property of the machine -- the thing this sort exists to prevent. orreryFleetScan's bake and
    // orreryFleet-selfcheck's ordering row already used the plain code-unit order; the row went red the day two paths differed only
    // in case at the first differing letter. beltFor below sorts with localeCompare too; no path in any belt differs that way today,
    // and it is left as it is (not changed by me, said here).
    return (importers || [])
        .filter((f) => f && f.path)
        .slice()
        .sort((x, y) => { const a = String(x.path), b = String(y.path); return a < b ? -1 : a > b ? 1 : 0; })
        .map((f) => satelliteFor(body, f, opts));
}

/**
 * A body's debris ring: the paperwork inside it.
 *
 * Seeded on the body's own commit and the file's path, because a licence file has no separate history worth
 * drawing -- it arrived with the body and has not moved since, which is the same measurement that killed the
 * commit belt above. Its altitude comes from its bytes, the same rule the satellites use.
 */
export function beltFor(body, opts = {}) {
    const files = (body && body.files) || [];
    return files
        .filter((f) => f && isPaperFile(f.path))
        .slice()
        .sort((x, y) => String(x.path).localeCompare(String(y.path)))
        .map((f) => {
            const seed = satSeed(body.sha, String(f.path));
            const alt = altitudeFor(f.bytes, opts) * (opts.beltScale ?? 0.5);
            const a = (Number(body.radius) || 0) + alt;
            return {
                kind: DEBRIS,
                path: String(f.path), sha: body.sha || null, seed,
                sourced: satSourced(body.sha),
                bytes: Math.max(0, Number(f.bytes) || 0),
                alt, a, period: keplerPeriod(a),
                phase: (seed / 4294967296) * 2 * Math.PI,
                body: body.name || null,
            };
        });
}

/**
 * Where a satellite is at time t, RELATIVE TO ITS BODY'S CENTRE.
 *
 * Relative, so a caller composes it with world/orreryView.mjs's positionAt for the body rather than this file
 * growing a second copy of the body's own orbit. Two modules computing the same position from the same inputs
 * is the drift world/orrery.mjs's kepler note is about.
 *
 * The angular rate is 2*PI / period and nothing else, for orreryView's stated reason: a satellite further out
 * is drawn slower because it IS slower.
 */
export function satelliteAt(sat, tDays = 0) {
    const a = Number(sat && sat.a) || 0;
    const period = Number(sat && sat.period) || 0;
    const t = Number.isFinite(tDays) ? tDays : 0;
    // A zero period cannot happen for a real satellite -- kepler's period is positive for every positive axis
    // -- so this holds it still rather than inventing a rate, exactly as positionAt does.
    const angle = (Number(sat && sat.phase) || 0) + (period > 0 ? (2 * Math.PI * t) / period : 0);
    return { x: a * Math.cos(angle), y: a * Math.sin(angle), angle, a };
}

/**
 * The whole system's fleets, keyed by body name.
 *
 * @param system   from buildOrrery
 * @param ejecta   { [bodyName]: [{ path, bytes, sha }] } -- the importers, with git and size attached
 */
export function fleetsFor(system, ejecta = {}, opts = {}) {
    const out = new Map();
    for (const b of ((system && system.bodies) || [])) {
        out.set(b.name, {
            satellites: fleetFor(b, ejecta[b.name] || [], opts),
            debris: beltFor(b, opts),
        });
    }
    return out;
}

/**
 * A body's fleet as one string, for comparing two runs.
 *
 * *** THIS IS WHAT MAKES "TWO RUNS MATCH UNLESS THE REPO CHANGED" A CHECK RATHER THAN A CLAIM. *** It samples
 * POSITIONS over a time sweep rather than hashing the descriptors: a bug that got the period wrong while
 * leaving every seed intact would leave a descriptor digest identical and the picture different. Numbers are
 * fixed to 6 places so the digest cannot depend on how a platform prints a float.
 */
export function fleetDigest(fleet, opts = {}) {
    const steps = opts.steps ?? 8;
    const span = opts.span ?? 100;
    const parts = [];
    for (const sat of ((fleet && fleet.satellites) || []).concat((fleet && fleet.debris) || [])) {
        parts.push(sat.kind + " " + sat.path + " " + sat.seed);
        for (let i = 0; i < steps; i++) {
            const p = satelliteAt(sat, (i * span) / steps);
            parts.push(p.x.toFixed(6) + "," + p.y.toFixed(6));
        }
    }
    return parts.join("\n");
}

/** Every fleet in a system as one string, in body order. */
export function systemDigest(fleets, opts = {}) {
    const names = [...fleets.keys()].sort();
    return names.map((n) => n + "\n" + fleetDigest(fleets.get(n), opts)).join("\n--\n");
}

/**
 * *** THE COMMIT BELT, MEASURED AND REFUSED. *** Recorded here rather than in prose alone so the gate can
 * check that the numbers a future round reads are the numbers this round measured, and so that a body which
 * suddenly starts being edited shows up as a change to this record instead of going unnoticed.
 */
// v4333 -- AND THE MERGE PUT IT BACK TO 2, WHICH IS NOT A REGRESSION OF EITHER SIDE. This record is re-taken
// from git by the gate that reads it, and at the merged head `git log -- WebGLEngine/vendor/three` returns TWO
// commits: e08b1b6 (v4048, the rigged Krbn glb export) and 66db97c (the v3845 mirror publish). main's line had
// only ever seen one of them, so v4330's correction was right for main's head and wrong for this one -- the
// number is a property of the HISTORY YOU ARE STANDING ON, and joining two histories changes it. Re-measured
// here across all fifteen bodies: every other count is unchanged, so `three` is the only edit, and `at` stays
// v4329 because this is still the v4329 belt -- correcting a number does not rename the round that took it.
// AND IT MAKES THE SENTENCE BELOW TRUE AGAIN. `why` says "twelve of fifteen ... touched by exactly one commit",
// which was written when three was 2. v4330 moved three to 1 -- making it thirteen -- and left the prose saying
// twelve, so the record briefly disagreed with itself in the half a reader actually reads. At 2 it is twelve
// again. The gate computes that figure live for its detail line and never trusted the prose, which is why
// nothing went red for it; a number nobody asserts is exactly where a stale sentence survives.
// v4361 -- A FOURTH TIME, AND SAYING IT LOUDER IS NOT WORKING. v4330 corrected it, v4336 re-applied it, v4351
// re-applied it and wrote the paragraph below asking that the next merge conflict be READ rather than resolved by
// side; the next merge resolved it by side anyway. Notes do not survive a merge -- only the value does, and the
// value is on the losing side of every merge from the branch that rewrites this file most often.
//
// SO THIS ROUND STOPS RE-APPLYING IT BY HAND AND SAYS WHAT WOULD ACTUALLY FIX IT: either that branch takes the
// correction into its own copy (one character), or COMMIT_BELT_V4329's per-body counts stop being a hand-typed
// literal and become a bake output like orrery-fleet.json -- which costs the drift check its meaning, so it is a
// trade and not a cleanup. Until one of those, this line will keep coming back as 2 and this gate will keep going
// red on main, roughly every other round. THE MEASURED COUNT IS 1, at every head this has ever been checked on:
// `git log -- WebGLEngine/vendor/three` returns one commit, 6ba6776.
//
// v4351 -- AND A THIRD TIME, WHICH MAKES IT A MECHANISM AND NOT AN ACCIDENT. Corrected at v4330, reverted by a merge
// and re-applied at v4336, reverted by a merge and re-applied here. The value lives on two branches; the one that
// re-writes this file most often carries the stale 2, so every merge from it puts the wrong number back and the gate
// goes red on main again -- three times now, each time named by no register. This branch cannot fix the other one:
// what it can do is say the number out loud so the next merge conflict is read rather than resolved by side. THE
// COUNT IS 1: `git log -- WebGLEngine/vendor/three` returns one commit, at every head this has been checked on.
//
// v4336 -- AND THE MERGE PUT THE NUMBER BACK WITHOUT THE NOTE NOTICING. v4330's correction was two parts, a value
// and the paragraph below explaining it; a later merge took the paragraph and reverted the value, so this file shipped
// on main carrying prose that said "corrected to what git says" directly above the number it had not corrected, and
// the gate was red on main again with nothing in the red register naming it. Re-applied, and recorded here because a
// note and the datum it describes living in one file is exactly what let a merge keep one and drop the other.
//
// v4330 -- `three` WAS RECORDED AS 2 AND GIT SAYS 1, AT THE HEAD THIS RECORD SHIPPED ON. The gate that reads this
// re-takes the count from git rather than trusting the number, and it went red on origin/main itself the moment
// that round merged -- not on anything a later round did. The measurement is the authority ("a record nobody
// re-measures is a sentence" is this record's own argument), so the number is corrected here to what
// `git log -- WebGLEngine/vendor/three` returns and `at` still names the round that took it. The finding is
// untouched: htmx and box3d are still 2, so the busiest vendored body has still been touched by two commits.
// v4350 -- AND THE MERGE PUT IT BACK TO 2 AGAIN, for the third time, which is the record behaving correctly
// rather than drifting. This count is a property of the HISTORY YOU ARE STANDING ON: origin/main's line sees
// one commit touching WebGLEngine/vendor/three, this branch's merged history sees two (e08b1b6 and 66db97c).
// Every merge in either direction flips it, and the gate re-measures rather than trusting, so it flips loudly.
// `at` stays v4329 -- correcting a number does not rename the round that took it.
export const COMMIT_BELT_V4329 = Object.freeze({
    at: "v4329",        // the record's IDENTITY is the v4329 belt, not the date of its last correction --
                        // main kept this through v4330's correction on purpose and the gate pins it, so a
                        // re-measurement corrects the NUMBER and leaves the name of the round that took it.
    repoCommits: 858,   // likewise the v4329 figure. The merged head stands at 863; the gate prints this one,
                        // so read it as "the belt measured at v4329" rather than as a live count.
    perBody: Object.freeze({ three: 1, htmx: 2, box3d: 2, "three-webgpu": 1, wasm: 1, "taichi-js": 1, slug: 1,
                             krbn: 1, keyhunt: 1, jolt: 1, heerich: 1, grass: 1, gifenc: 1, fonts: 1, draco: 1 }),
    why: "twelve of fifteen vendored bodies have been touched by exactly one commit in the repository's life -- " +
         "the one that added them. A belt of one rock is not a belt, and drawing it would imply a busyness " +
         "that is not there. The importers move instead, and they are what the satellites are.",
});

/*
 * v4418 -- *** A NEW MOMENT GETS A NEW RECORD, AND THE v4329 FINDING IS NO LONGER TRUE OF THIS TREE. ***
 *
 * The belt above says twelve of fifteen bodies have been touched by exactly one commit -- the one that added
 * them -- and that a belt of one rock is not a belt. That was true for ninety rounds. v4416 wrote PROVENANCE
 * records into SIX of them (draco, heerich, jolt, keyhunt, three, three-webgpu), so six bodies now carry two
 * commits and the sentence "vendored once, never revisited" is false of this tree, BECAUSE OF A ROUND OF OURS.
 *
 * The v4329 record is NOT edited: it is a claim about v4329 and it is still true about v4329, which is the rule
 * RED_AT_V4408 and FIXED_SINCE_V4408 were created under one week of rounds ago. The gate compares against the
 * NEWEST belt and reports drift from it. What survives from v4329 is the reason the belt is not drawn: even at
 * two commits it is not a belt, and the importers are still what the satellites are.
 */
export const COMMIT_BELT_V4418 = Object.freeze({
    at: "v4418",
    perBody: Object.freeze({ three: 2, htmx: 2, box3d: 2, "three-webgpu": 2, wasm: 1, "taichi-js": 1, slug: 1,
                             krbn: 1, keyhunt: 2, jolt: 2, heerich: 2, grass: 1, gifenc: 1, fonts: 1, draco: 2 }),
    movedSince4329: Object.freeze(["draco", "heerich", "jolt", "keyhunt", "three", "three-webgpu"]),
    why: "v4416 recorded provenance for six bodies that had none, which is the first time in this repository's " +
         "life that a vendored body was touched by a commit that did not vendor it. Seven of fifteen are still " +
         "at exactly one, and AT TWO COMMITS IT IS STILL NOT A BELT -- the v4329 conclusion stands on its own " +
         "terms and only its NUMBERS are superseded here. The importers move; the vendored bytes do not.",
});

/**
 * *** v4472 -- RE-MEASURED, AND THE RECORD ABOVE WAS WRONG ON ONE ROW THE DAY IT WAS WRITTEN. ***
 *
 * COMMIT_BELT_V4418 says `three: 2` and explains itself with a rule -- "v4416 recorded provenance for six
 * bodies that had none... so six moved from one commit to two." FIVE of the six were at one. `three` was at
 * TWO, because v4048 had already touched vendor/three for the .glb export round, so v4416 took it to THREE.
 * THE RULE WAS APPLIED TO THE LIST INSTEAD OF EACH BODY BEING COUNTED, and the one body that did not fit the
 * sentence was given the sentence's number.
 *
 * The gate that catches this is in the same repository and has been red ever since -- "the recorded per-body
 * commit counts still match git". Nothing ran it: orreryFleet-selfcheck was in the exiled bucket, recorded as
 * OWED at v4425, and recording a debt was where the matter rested.
 *
 * *** SO THIS RECORD KEEPS THE HASHES, NOT JUST THE COUNTS, AND THAT IS AIMED AT A FAILURE THIS FILE HAS
 * ALREADY LOGGED THREE TIMES. *** Its own header records `three`'s count being corrected at v4330, reverted by
 * a merge, re-applied at v4336, reverted again, re-applied at v4351 -- "this line will keep coming back as 2
 * and this gate will keep going red on main, roughly every other round." A COUNT REVERTED TO A WRONG VALUE
 * STILL LOOKS LIKE A COUNT. A hash list reverted to a wrong value names commits, and `git log` either produces
 * those commits for that path or it does not, so the next merge conflict is a question with an answer instead
 * of a choice between two plausible integers.
 *
 * Abbreviated hashes are what git prints and what a person compares; the check re-derives them from git rather
 * than trusting this table, which is the whole point of writing them down.
 *
 * *** WHAT IS NOT CLAIMED HERE: that the counts on other branches are wrong. *** The header cites 6ba6776 as
 * vendor/three's single commit, and that hash is not in this repository's history at all -- "Publish the full
 * v3845 engine tree (code mirror)" replaced it. Two different histories can both be honestly measured and
 * disagree, and this record says only what `git log` says HERE, which is why it names the commits.
 */
export const COMMIT_BELT_V4472 = Object.freeze({
    at: "v4472",
    perBody: Object.freeze({
        box3d:          Object.freeze(["b9ea45a", "66db97c"]),
        draco:          Object.freeze(["7e680f9", "7985f88"]),
        fonts:          Object.freeze(["66db97c"]),
        gifenc:         Object.freeze(["66db97c"]),
        grass:          Object.freeze(["90cbc92"]),
        heerich:        Object.freeze(["7e680f9", "445fe95"]),
        htmx:           Object.freeze(["08647fd", "66db97c"]),
        jolt:           Object.freeze(["7e680f9", "66db97c"]),
        keyhunt:        Object.freeze(["7e680f9", "90cbc92"]),
        krbn:           Object.freeze(["66db97c"]),
        slug:           Object.freeze(["66db97c"]),
        "taichi-js":    Object.freeze(["e6d46a7"]),
        three:          Object.freeze(["7e680f9", "e08b1b6", "66db97c"]),
        "three-webgpu": Object.freeze(["7e680f9", "614dbcf"]),
        wasm:           Object.freeze(["66db97c"]),
    }),
    // The correction, stated as a correction rather than folded into the numbers above.
    correctedSince4418: Object.freeze({
        three: Object.freeze({ recorded: 2, measured: 3,
            why: "v4048 (e08b1b6) touched vendor/three before v4416 (7e680f9) did, so it did not start at one " +
                 "like the other five. COMMIT_BELT_V4418's own movedSince4329 names three among the six." }),
    }),
    // *** THE CONCLUSION, AND THE NUMBER IT ACTUALLY RESTS ON. *** v4418 defended "not a belt" with "at two
    // commits it is still not a belt" -- a per-body ceiling, which is a bound somebody has to raise every time
    // anything legitimate happens, and raising it is indistinguishable from widening a tolerance after it
    // fails. The claim was never about the ceiling: TEN COMMITS IN THIS REPOSITORY'S ENTIRE HISTORY TOUCH
    // vendor/ AT ALL, against 1095 commits. At 0.91% there is nothing to draw, and that stays true whether the
    // busiest body is at two or at three.
    vendorTouchingCommits: 10,
    repoCommits: 1095,
    why: "THE COMMIT BELT IS STILL NOT DRAWN, and the reason is no longer a per-body ceiling. Ten of 1095 " +
         "commits reach vendor/ at all -- 0.91% of this repository's life -- and six of the fifteen bodies " +
         "have never been touched by anything but the commit that vendored them. A belt needs a recurring " +
         "cost to draw; this is ten commits, and it stays ten whether the busiest body sits at two or three. " +
         "The importers move; the vendored bytes do not.",
});

/**
 * *** v4475 -- THE BELT MOVED, AND THIS ROUND IS WHY. *** Vendoring the KTX2 loader and the Basis transcoder
 * put six files under vendor/three/jsm/, so the commit that did it is the fourth ever to touch vendor/three.
 *
 * *** THIS IS THE HASH RECORD EARNING ITS KEEP ON ITS FIRST REAL EVENT. *** COMMIT_BELT_V4472 kept commits
 * rather than counts precisely because this file logs `three`'s count being corrected and reverted by merges
 * three times, and "a count reverted to a wrong value still looks like a count". The gate did not report that
 * a number went 3 to 4; it NAMED THE ARRIVING COMMIT, which is a fact somebody can check against git in one
 * command. A count would have left the reader to work out whether the move was legitimate.
 *
 * The conclusion is unchanged and so is the reason: eleven of this repository's commits reach vendor/ at all.
 */
// *** v4534 -- FOURTEEN OF THE FIFTEEN "DRIFTED" BODIES HAD NOT CHANGED AT ALL: THE GATE WAS COMPARING A
// RENDERING. *** The live read used `git log --format=%h`, and %h is the ABBREVIATED hash, whose length git
// chooses at runtime and grows with the repository. It picked 7 when COMMIT_BELT_V4475 was baked and picks 8
// now, so every recorded hash stopped matching -- `b9ea45a` against `b9ea45a3`, a strict prefix, the same
// commit. The record's own header says why hashes replaced counts: "git log either lists these commits for
// this path or it does not." *** THAT IS AN IDENTITY, AND %h IS NOT IT. %H IS. ***
//
// The comparison is prefix-wise against full hashes now, so THE v4475 RECORD IS UNTOUCHED AND STILL VALIDATES
// -- fourteen bodies needed no re-bake, because nothing about them had moved. Fixing a comparison that was
// reading a rendering is not the same act as widening a threshold that failed, which is the distinction
// v4472 drew when it deleted the `max(live) <= 2` ceiling rather than raise it.
//
// AND ONE BODY REALLY DID MOVE, which is the finding the other fourteen were burying.
// v4534 SABOTAGES, RESULTS BY NAME:
//   GA. the prefix match becomes "starts with one character" -> *** 0 RED, THEN 2 RED ***
//   GB. back to %h -- reading a rendering again              -> *** 0 RED, THEN 2 RED ***
//   GC. a moved body's recorded hashes are wrong             -> 3 RED
//   GD. an arrived body is dropped from the record           -> 3 RED
//   GE. the moved/unchanged split stops adding up            -> 2 RED
//   GF. an arrived body is recorded with no reason           -> 2 RED
//   GG. bodiesNow drifts from the live fleet                 -> 2 RED
//
// GA AND GB BOTH WENT 0 RED, AND BOTH WERE PLACES THIS ROUND ARGUED INSTEAD OF MEASURING. GA cut the
// comparison to a single character and passed, because the row checking prefix uniqueness checks the
// RECORD's prefixes and says nothing about how they are compared -- two independent things, one exercised.
// The comment claiming "a 7-character prefix names one commit in a repository of 1,237" was an argument; it
// is now counted against all 1,237, and the comparator is driven on fixed strings that agree on their first
// character and diverge after it. GB reverted to %h and passed, because prefix-matching makes the comparison
// tolerant of any length -- which is the point, and is not a reason to read an abbreviation, since %h can
// also get SHORTER than the record. The read is asserted to be the 40-character identity.
export const COMMIT_BELT_DRIFT_V4534 = Object.freeze({
    at: "v4534",
    against: "v4475",
    abbreviationWas: 7, abbreviationNow: 8,
    matchedOnceLengthIgnored: 14, ofBodies: 15,
    // `fonts` gained three commits, and all three are ordinary vendoring: OFL families, packed atlases and a
    // rig that measures the Slug fragment. Recorded rather than folded into perBody, because v4475's record
    // is a claim about v4475 and stays true about v4475 -- the same rule this file applied at v4418 and v4472.
    movedSince4475: Object.freeze({
        fonts: Object.freeze({
            recorded: Object.freeze(["66db97c"]),
            now: Object.freeze(["75bf2c5f", "7f48df2b", "95190be0", "66db97c4"]),
            why: "three OFL families vendored as static glyf instances with a registry, atlases packed at " +
                 "ship time held byte for byte against the page, and slug-rig.html measuring the Slug " +
                 "fragment's cost per face -- all three ordinary vendoring, none of it a defect",
        }),
    }),
    // *** AND THREE BODIES ARRIVED THAT THE RECORD NEVER HELD, WHICH THE FIFTEEN-BODY NOISE ALSO HID. ***
    // Each is one ordinary vendoring commit, and one commit brought two of them -- so "a body" and "a commit"
    // are not one-to-one in either direction, which is the same point v4416 made from the other side when a
    // commit touched a body without vendoring it.
    arrivedSince4475: Object.freeze({
        "kenney-city": Object.freeze({ now: Object.freeze(["13afafec"]), why: "Kenney's two starter kits vendored, one commit for both" }),
        "kenney-racing": Object.freeze({ now: Object.freeze(["13afafec"]), why: "the same commit as kenney-city" }),
        morphicons: Object.freeze({ now: Object.freeze(["891cc90f"]), why: "glyph-outline morphing, Task 44" }),
        // v4560 -- and this one was written the round AFTER the commit it names, on purpose: a body's entry
        // has to carry the hash of the commit that vendored it, and that hash does not exist until the commit
        // does. The gap is one commit wide and it is visible here rather than hidden by naming the round.
        // WHAT IT ALSO EXPOSED, worth a later round rather than a fix here: between the two commits, xatlas
        // was in vendor/ with NO commits touching it, and `stillMatchesV4475` compares an absent record
        // against an empty live list -- sameList([], []) is true, so an unrecorded body read as UNCHANGED
        // SINCE v4475. The partition row below is what caught it, which is what a partition is for.
        xatlas: Object.freeze({ now: Object.freeze(["6b1a0686"]),
            why: "jpcy/xatlas's two source files and its licence, vendored as a REFERENCE ORACLE for " +
                 "physics/mesh/uvLscm.mjs -- C++ with no emscripten here, so nothing the engine ships can " +
                 "load it and nothing does; one file compiles and runs it to grade this tree's unwrapper" }),
    }),
    removedSince4475: Object.freeze([]),
    bodiesNow: 19,
    // The four classes PARTITION the live fleet: unchanged, moved, arrived, removed. A body that appears in
    // vendor/ without an entry here fails the gate rather than passing as "not in the record, so not checked".
    notClaimed: "that %h was wrong to use when it was written -- it matched then. What is claimed is that its " +
                "length is chosen by git and not by this tree, so a record compared against it goes stale " +
                "without anything in the tree changing, and the fifteen-body failure it produced named one " +
                "real change and fourteen that had not happened.",
});

export const COMMIT_BELT_V4475 = Object.freeze({
    at: "v4475",
    perBody: Object.freeze({ ...COMMIT_BELT_V4472.perBody, three: Object.freeze(["8421164", "7e680f9", "e08b1b6", "66db97c"]) }),
    movedSince4472: Object.freeze({ three: "the v4475 wiring commit, which vendored six files from three.js r160 " +
        "into vendor/three/jsm/ -- KTX2Loader, WorkerPool, ktx-parse, zstddec and the Basis transcoder's js and wasm" }),
    why: COMMIT_BELT_V4472.why,
});

/**
 * v4535 -- *** THE SAME BASELINE, THREE MORE MOVES AWAY FROM IT. *** COMMIT_BELT_DRIFT_V4534 is a claim about
 * the tree at v4534 and stays true about v4534, the same rule this file applied to V4329/V4418/V4472 --so this
 * is a NEW drift record against the SAME v4475 baseline, not an edit to the old one. It carries every entry
 * V4534 recorded (fonts, and the four arrivals) plus what moved since: box3d gained a fourth commit (Task 42's
 * wasm-opt post-link pass), three-webgpu gained a third (a WIP re-vendor to 0.185.1, its own message says
 * DO NOT MERGE), and vendor/draco-encoder arrived as a twentieth body (Task 53, google/draco's own encoder
 * build) that the v4534 record had no key for at all -- the same "unaccounted" failure mode V4534's own
 * partition row exists to catch.
 */
export const COMMIT_BELT_DRIFT_V4535 = Object.freeze({
    at: "v4535",
    against: "v4475",
    abbreviationWas: 7, abbreviationNow: 8,
    matchedOnceLengthIgnored: 12, ofBodies: 15,
    movedSince4475: Object.freeze({
        fonts: COMMIT_BELT_DRIFT_V4534.movedSince4475.fonts,
        box3d: Object.freeze({
            recorded: Object.freeze(["b9ea45a", "66db97c"]),
            now: Object.freeze(["01fe7f4e", "b9ea45a3", "66db97c4"]),
            why: "Task 42's wasm-opt post-link pass rebuilt and re-vendored box3d.wasm -- a real rebuild, not a " +
                 "relabelling, so the body picks up a third commit rather than moving to a different two",
        }),
        "three-webgpu": Object.freeze({
            recorded: Object.freeze(["7e680f9", "614dbcf"]),
            now: Object.freeze(["f100cf68", "7e680f96", "614dbcf4"]),
            why: "a WIP re-vendor to three-webgpu 0.185.1 landed on vendor/three-webgpu -- its own commit " +
                 "message says 'DO NOT MERGE, breaks the TSL transplant pipeline' -- ahead of the port that " +
                 "would make it safe to build on",
        }),
    }),
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4534.arrivedSince4475,
        "draco-encoder": Object.freeze({ now: Object.freeze(["9c1d4e76"]),
            why: "google/draco's own encoder build, vendored for Task 53 so tools/export/dracoEncode.mjs can " +
                 "compress voxel/welded GLB exports -- a distinct body from vendor/draco, the decoder" }),
    }),
    removedSince4475: Object.freeze([]),
    bodiesNow: 20,
    notClaimed: COMMIT_BELT_DRIFT_V4534.notClaimed,
});

/**
 * v4621 -- *** ANOTHER MOVE AWAY FROM THE SAME v4475 BASELINE, AND ONLY ONE BODY DID IT. *** Same rule as
 * V4534/V4535: COMMIT_BELT_DRIFT_V4535 is a claim about the tree at v4535 and stays true about v4535, so this
 * is a NEW drift record, not an edit to the old one. It carries every entry V4535 recorded (fonts, box3d,
 * three-webgpu moved; kenney-city, kenney-racing, morphicons, xatlas, draco-encoder arrived) plus the one thing
 * that moved since: "Vendor FBXLoader.js + dependency closure at r160" (b5fccadb) touched vendor/three, so it
 * picks up a fifth commit. Verified directly against this repository's history rather than taken from the
 * gate's own failure text: `git log --format=%H -- WebGLEngine/vendor/three` returns, newest first,
 * b5fccadb98a37f86a7e62cb182ec97eddb6a58e2, 842116468f889501b1b19fc021a74d9a4f2dc285,
 * 7e680f9621808731da80a473a5fc0bfe5e479052, e08b1b69f736e9335ea4bd59fd48f0dd2aef1d8d and
 * 66db97c45b5286d98d1c018506effca552f05a23 -- the same four V4475 already named, plus this one, in order.
 * No other body's commit list moved: re-checked `git log --format=%H -- WebGLEngine/vendor/<name>` for all
 * twenty bodies against V4535's record and only `three` disagreed.
 */
export const COMMIT_BELT_DRIFT_V4621 = Object.freeze({
    at: "v4621",
    against: "v4475",
    abbreviationWas: 7, abbreviationNow: 8,
    matchedOnceLengthIgnored: 11, ofBodies: 15,
    movedSince4475: Object.freeze({
        fonts: COMMIT_BELT_DRIFT_V4535.movedSince4475.fonts,
        box3d: COMMIT_BELT_DRIFT_V4535.movedSince4475.box3d,
        "three-webgpu": COMMIT_BELT_DRIFT_V4535.movedSince4475["three-webgpu"],
        three: Object.freeze({
            recorded: Object.freeze(["8421164", "7e680f9", "e08b1b6", "66db97c"]),
            now: Object.freeze(["b5fccadb", "84211646", "7e680f96", "e08b1b69", "66db97c4"]),
            why: "\"Vendor FBXLoader.js + dependency closure at r160 (round 1 of FBX ingest support)\" " +
                 "(b5fccadb) added FBXLoader.js and its dependency closure under vendor/three -- a real " +
                 "vendoring commit, so the body picks up a fifth commit rather than moving to a different four",
        }),
    }),
    arrivedSince4475: COMMIT_BELT_DRIFT_V4535.arrivedSince4475,
    removedSince4475: Object.freeze([]),
    bodiesNow: 20,
    notClaimed: COMMIT_BELT_DRIFT_V4535.notClaimed,
});

// *** v4776 -- three MOVED AGAIN, AND THE COMMIT THAT MOVED IT COULD NOT HAVE RECORDED ITSELF. ***
// ce276dff re-vendored vendor/three from r160 to 0.185.1 and re-baked orrery.json in the same commit, so its belt
// in orrery.json already carried the new hash while this record, written at v4621, still ended at b5fccadb. It is
// the case COMMIT_BELT_DRIFT_V4621's own entry for b5fccadb names -- a real vendoring commit, a sixth commit on the
// body -- and orreryFleet-selfcheck was red on it from 2026-09-14 on every full clone, unseen because the gate is
// over the ship-time budget. The v4621 record is not rewritten: it is a claim about v4621 and stays true about it.
export const COMMIT_BELT_DRIFT_V4776 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4621,
    at: "v4776",
    movedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4621.movedSince4475,
        three: Object.freeze({
            recorded: COMMIT_BELT_DRIFT_V4621.movedSince4475.three.recorded,
            now: Object.freeze(["ce276dff", ...COMMIT_BELT_DRIFT_V4621.movedSince4475.three.now]),
            why: "\"Re-vendor vendor/three from r160 to 0.185.1\" (ce276dff) replaced the build and every vendored " +
                 "jsm file from npm's three@0.185.1 tarball and added three.core.js and SkeletonUtils.js -- the " +
                 "same kind of move as b5fccadb, so the body picks up a sixth commit",
        }),
    }),
});

// *** v4778 -- TWO BODIES ARRIVED THROUGH A MERGE, AND THE LINE THAT VENDORED THEM NEVER RE-BAKED. ***
// The rtx line (claude/shader-porting-swek-ozgvb0) vendored vendor/male-cns and vendor/mikktspace and left
// orrery.json and orrery-fleet.json as they were, so the merge at 888f776d carried two directories no record
// held. Hashes read with `git log --format=%H -- WebGLEngine/vendor/<name>`, newest first, not off the gate's
// failure text. Same rule as every record above: v4776's is a claim about v4776 and is not rewritten.
export const COMMIT_BELT_DRIFT_V4778 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4776,
    at: "v4778",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4776.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["bb162233", "46cc1d5c"]),
            why: "Janelia FlyEM's male-cns connectome, baked to two circuits for the fly-connectome demo: the " +
                 "Giant Fiber Circuit at 46cc1d5c and the EPG compass at bb162233 -- data, not code, CC-BY-4.0 " +
                 "as its PROVENANCE.md records the server declaring it" }),
        mikktspace: Object.freeze({ now: Object.freeze(["9d6c904e"]),
            why: "mmikk/MikkTSpace's two C files, vendored as a REFERENCE ORACLE for physics/mesh/mikktSpace.mjs " +
                 "the way xatlas is for uvLscm -- compiled natively by tools/mesh/mikktRef.mjs, loaded by nothing " +
                 "the engine ships" }),
    }),
    bodiesNow: 22,
});

// *** v4819 -- THE EXPORTED-FUNCTIONS LINE MOVED TWO BODIES AND ADDED ONE, AND NEVER RAN THIS GATE OVER IT. ***
// orreryFleet-selfcheck is over the quick sweep's budget, so v4805 (vendor/three-webgpu to r186, its r185 files kept
// in a new body, vendor/three-webgpu-r185) and v4807 (vendor/three to r186, and the three-webgpu README's line about
// it) shipped with no record of either. Found at the merge with main, once the clone was unshallowed and the prefix
// rows could be read at all. Hashes from `git log --format=%h --abbrev=8 -- WebGLEngine/vendor/<name>`, newest first.
// v4778's record is a claim about v4778 and is not rewritten: this one spreads it.
export const COMMIT_BELT_DRIFT_V4819 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4778,
    at: "v4819",
    movedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4778.movedSince4475,
        three: Object.freeze({
            recorded: COMMIT_BELT_DRIFT_V4778.movedSince4475.three.recorded,
            now: Object.freeze(["31ab299b", ...COMMIT_BELT_DRIFT_V4778.movedSince4475.three.now]),
            why: "\"v4807: the classic build follows -- vendor/three moves to r186\" (31ab299b) replaced build/three.module.js, " +
                 "three.core.js and the jsm addons from npm's three@0.186.1, the same kind of move as ce276dff",
        }),
        "three-webgpu": Object.freeze({
            recorded: COMMIT_BELT_DRIFT_V4778.movedSince4475["three-webgpu"].recorded,
            now: Object.freeze(["31ab299b", "7462bbb6", ...COMMIT_BELT_DRIFT_V4778.movedSince4475["three-webgpu"].now]),
            why: "\"v4805: the engine's three-webgpu moves to r186, measured first\" (7462bbb6) replaced the three WebGPU " +
                 "build files from npm's three@0.186.1; v4807 (31ab299b) edited its README's line about the classic build",
        }),
    }),
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4778.arrivedSince4475,
        "three-webgpu-r185": Object.freeze({ now: Object.freeze(["7462bbb6"]),
            why: "the r185 files vendor/three-webgpu held until v4805, moved here unchanged so the r185 drafts and their " +
                 "patches in docs/upstream-three/ keep a build to run on -- nothing in the engine imports it" }),
    }),
    bodiesNow: 23,
});

// v4880 -- ONE ARRIVAL, vendor/web-ocean (noniv/web-ocean, MIT), brought by the ocean spike (085367af). v4819's record is a claim about v4819 and is
// not rewritten: this one spreads it and adds the body. Its hash is read from `git log --format=%h --abbrev=8 -- WebGLEngine/vendor/web-ocean`.
export const COMMIT_BELT_DRIFT_V4880 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4819,
    at: "v4880",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4819.arrivedSince4475,
        "web-ocean": Object.freeze({ now: Object.freeze(["085367af"]),
            why: "the level-1 ocean spike vendored noniv/web-ocean's published bundle byte for byte (ocean.html, LICENSE, PROVENANCE.txt); ocean-spike.html frames it" }),
    }),
    bodiesNow: 24,
});

// v4895 -- ONE ARRIVAL AND ONE EXTENSION. vendor/snowflow (Noniv/snowflow_demo, MIT) arrived with the snow GPU lift (four commits, newest first); vendor/web-ocean gained the modular sources and
// the patch layer's commits (two more, on top of the spike's 085367af). v4880's record is a claim about v4880 and is not rewritten: this one spreads it. Hashes are read from
// `git log --format=%h --abbrev=8 -- WebGLEngine/vendor/<body>`.
export const COMMIT_BELT_DRIFT_V4895 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4880,
    at: "v4895",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4880.arrivedSince4475,
        "web-ocean": Object.freeze({ now: Object.freeze(["f0b0135c", "d36177b2", "085367af"]),
            why: "the level-1 ocean spike vendored noniv/web-ocean's published bundle byte for byte (ocean.html, LICENSE, PROVENANCE.txt); v4895 then vendored its modular sources (byte-identical, the bundle rebuilt from them) and added the patch layer beside, not inside, them" }),
        "snowflow": Object.freeze({ now: Object.freeze(["a7ddc280", "0c905954", "91e1c11b", "171f3111"]),
            why: "Noniv/snowflow_demo (MIT), pinned byte for byte: the toroidal deformation files first, then the shadow, TAA and sky pieces the adaptations in render/ read; nothing in the engine loads these, the gates read them for their rules" }),
    }),
    bodiesNow: 25,
});

/** v4898 -- THREE BODIES ARRIVED AT THE MERGE OF THE FISH AND SUBMARINE BRANCHES (the fly heading loop's hemibrain export, the Fish1 zebrafish circuit, the zebrafish vestibular article's supplementary files). Commits read off git here, not typed. */
export const COMMIT_BELT_DRIFT_V4898 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4895,
    at: "v4898",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4895.arrivedSince4475,
        "hemibrain": Object.freeze({ now: Object.freeze(["24187748"]),
            why: "the fly central complex's heading loop (Janelia FlyEM and Google hemibrain v1.2 adjacency export, CC-BY 4.0 as the release states it): one baked circuit of 148 neurons and 7,080 edges, vendored with its PROVENANCE.md at the rung 4a checkpoint" }),
        "zebrafish": Object.freeze({ now: Object.freeze(["391c66c8", "e998ee21"]),
            why: "the Fish1 larval-zebrafish connectome's baked circuits (the 34-neuron TEN core, then the 99-neuron hindbrain-integrator route), from an open bucket under the Fish1 data policy; data, not code" }),
        "zebrafish-vestibular": Object.freeze({ now: Object.freeze(["eec0a3e6", "ffd17c49", "894bd651"]),
            why: "the supplementary files of the zebrafish vestibular article (CC-BY 4.0 as the article states it), paper-only: no source file reads them" }),
    }),
    bodiesNow: 28,
});

/** v4899 -- THE SHIP COMMIT OF v4898 TOUCHED TWO VENDOR BODIES (a "What this record could not establish" section appended to the zebrafish and zebrafish-vestibular PROVENANCE.md files), and a commit cannot know its own hash, so the belt that shipped with it could not name it. Read off git here, not typed. */
export const COMMIT_BELT_DRIFT_V4899 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4898,
    at: "v4899",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4898.arrivedSince4475,
        "zebrafish": Object.freeze({ now: Object.freeze(["d4cc23c4", "391c66c8", "e998ee21"]), why: COMMIT_BELT_DRIFT_V4898.arrivedSince4475["zebrafish"].why + "; v4898's ship commit then appended the record's own statement of what it could not establish" }),
        "zebrafish-vestibular": Object.freeze({ now: Object.freeze(["d4cc23c4", "eec0a3e6", "ffd17c49", "894bd651"]), why: COMMIT_BELT_DRIFT_V4898.arrivedSince4475["zebrafish-vestibular"].why + "; v4898's ship commit then appended the record's own statement of what it could not establish" }),
    }),
    bodiesNow: 28,
});

/** v4905 -- vendor/zebrafish-vestibular GAINED ONE COMMIT this round: cda083cb, the rung 4a version 4 registration, which vendored the Source Data workbook (an 86 KB .xlsx) and added its PROVENANCE row. A commit that is not the ship commit can be named, so it is. The piece 4 trainer also became the sixth importer of vendor/hemibrain (world/orreryEjecta.mjs, DEPENDANTS), which moves a satellite count and no hash. Read off git here, not typed. */
export const COMMIT_BELT_DRIFT_V4905 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4899,
    at: "v4905",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4899.arrivedSince4475,
        "zebrafish-vestibular": Object.freeze({ now: Object.freeze(["cda083cb", ...COMMIT_BELT_DRIFT_V4899.arrivedSince4475["zebrafish-vestibular"].now]), why: COMMIT_BELT_DRIFT_V4899.arrivedSince4475["zebrafish-vestibular"].why + "; v4905 then vendored the article's Source Data workbook (86 KB .xlsx) beside the supplementary files" }),
    }),
    bodiesNow: 28,
});

/**
 * v4912 -- box3d MOVED ONCE MORE: the spinning-body round (5fed473f) rebuilt vendor/box3d/box3d.wasm and wrote its PROVENANCE, so the body
 * has a fourth commit in front of the three v4535 recorded. Everything else is v4905's own object.
 */
export const COMMIT_BELT_DRIFT_V4912 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4905,
    at: "v4912",
    movedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4905.movedSince4475,
        box3d: Object.freeze({
            recorded: COMMIT_BELT_DRIFT_V4905.movedSince4475.box3d.recorded,
            now: Object.freeze(["5fed473f", ...COMMIT_BELT_DRIFT_V4905.movedSince4475.box3d.now]),
            why: COMMIT_BELT_DRIFT_V4905.movedSince4475.box3d.why + "; v4912 then merged the spinning-body round, which rebuilt box3d.wasm with the angular-impulse exports and wrote vendor/box3d/PROVENANCE.md",
        }),
    }),
});

/**
 * v4929 -- hemibrain GAINED A COMMIT: the steering readout (3ca013f5) vendored vendor/hemibrain/hemibrain-cx-steering.json beside the heading loop and rewrote PROVENANCE.md (the licence re-read from the project page), so the
 * body has a second commit in front of the one v4898 recorded. Everything else is v4912's own object.
 */
export const COMMIT_BELT_DRIFT_V4929 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4912,
    at: "v4929",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4912.arrivedSince4475,
        hemibrain: Object.freeze({ now: Object.freeze(["3ca013f5", ...COMMIT_BELT_DRIFT_V4912.arrivedSince4475.hemibrain.now]),
            why: COMMIT_BELT_DRIFT_V4912.arrivedSince4475.hemibrain.why + "; v4929 then vendored the steering readout (the heading loop and PFL1-3, 198 neurons) beside it and re-read the licence from the hemibrain project page" }),
    }),
});

/**
 * v4932 -- male-cns and zebrafish GAINED COMMITS with the merge of claude/inspiring-mayer-9mdcut: the fly's Giant Fiber visual inputs (e5b750b6, vendor/male-cns/giant-fiber-visual-circuit.json)
 * and their retinotopy (a1ecad48, giant-fiber-visual-retinotopy.json), and the Fish1 Mauthner candidates' signed top-30 circuit (68c43c85, vendor/zebrafish/fish1-escape-top30.json), each in front of what
 * the body had. Everything else is v4929's own object.
 */
export const COMMIT_BELT_DRIFT_V4932 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4929,
    at: "v4933",   // v4933 -- this object was taken again IN PLACE (a new frozen record would have moved every ratchet that counts them): male-cns's nine new commits and smaa's arrival are in it, so the fleet is 29 bodies
    bodiesNow: 29,
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4929.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["daa9b8af", "bea9121f", "46164bcb", "1cb4414b", "402a8817", "70394eb3", "5badcb88", "796d2849", "889ddb7d", "a1ecad48", "e5b750b6", "133bdc88", "bb90f832", ...COMMIT_BELT_DRIFT_V4929.arrivedSince4475["male-cns"].now]),
            why: COMMIT_BELT_DRIFT_V4929.arrivedSince4475["male-cns"].why + "; v4932 then merged the stealth line's reads of the Giant Fiber's visual inputs (LC4 and LPLC2 as wired cells) and their retinotopy; v4933 (the same record, taken again in place, not a new object) then carried the fly pathways line's nine commits in front -- the tracking cells' dendrites, LC11, LC6 and LC16, LC4 and LPLC2 flown, and the two loom bench reads -- and the two older commits of that line (133bdc88, the steering circuit's inputs and the target-tracking circuit; bb90f832) that main's history does not have" }),
        // v4933 -- vendor/smaa (the SMAA 1x lookup textures) arrived with the SMAA pass; it is an ARRIVED body, recorded here in place with its two commits (the vendoring, aa032543, and the verdict's reds fixed, ca358ce1).
        smaa: Object.freeze({ now: Object.freeze(["ca358ce1", "aa032543"]),
            why: "the SMAA 1x anti-aliasing pass vendored its two lookup textures (area and search) as vendor/smaa/smaaLookup.mjs, MIT, read by render/smaaPass.js and render/smaaPassGPU.mjs" }),
        "zebrafish": Object.freeze({ now: Object.freeze(["68c43c85", ...COMMIT_BELT_DRIFT_V4929.arrivedSince4475["zebrafish"].now]),
            why: COMMIT_BELT_DRIFT_V4929.arrivedSince4475["zebrafish"].why + "; v4932 then merged the Fish1 read of the two Mauthner candidates' inputs and its signed top-30 circuit file" }),
    }),
});

/**
 * v4936 -- THREE BODIES CHANGED WITH THE PUBLISH MERGE OF THE SEVEN OPEN BRANCHES, read off git on a FULL clone (the earlier records were read through a shallow one,
 * where the graft hid the fly line's vendoring). male-cns gained the fly line's four vendoring commits (1b4cf990, the Giant Fiber registration; 0ae35c4f, the mushroom
 * body; 05defa7f, the ring neurons onto the compass neurons; 9a4adaec, the projection neurons onto the Kenyon cells) between what it had, and the merge of main into
 * this branch (fb21434a, which joined both sides' vendor/male-cns/PROVENANCE.md) in front. smaa gained 2deff1d8 (its LICENSE made PlayCanvas's file again). santon2025
 * arrived (a5c162ab, Santon et al. 2025's treadmill data), so the fleet is 30 bodies. Everything else is v4932's own object.
 */
export const COMMIT_BELT_DRIFT_V4936 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4932,
    at: "v4936",
    bodiesNow: 30,
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4932.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["fb21434a", "daa9b8af", "bea9121f", "46164bcb", "1cb4414b", "402a8817", "70394eb3", "5badcb88", "796d2849", "9a4adaec", "05defa7f", "0ae35c4f", "889ddb7d", "1b4cf990", "a1ecad48", "e5b750b6", "133bdc88", "bb90f832", "bb162233", "46cc1d5c"]),
            why: COMMIT_BELT_DRIFT_V4932.arrivedSince4475["male-cns"].why + "; v4936 then carried the fly line's four vendoring commits (the Giant Fiber registration, the mushroom body, the compass ring, the projection neurons onto the Kenyon cells) and the merge of main that joined both sides' PROVENANCE.md" }),
        smaa: Object.freeze({ now: Object.freeze(["2deff1d8", ...COMMIT_BELT_DRIFT_V4932.arrivedSince4475.smaa.now]),
            why: COMMIT_BELT_DRIFT_V4932.arrivedSince4475.smaa.why + "; v4936 made vendor/smaa/LICENSE PlayCanvas's file again and moved SMAA's notice into PROVENANCE.md" }),
        santon2025: Object.freeze({ now: Object.freeze(["a5c162ab"]),
            why: "Santon et al. 2025's crab treadmill data (Science Advances 11(13): eadr3686), Keith's download from the authors' Dryad deposit, read by the stealth line's three crab aggregation scripts" }),
    }),
});

/**
 * 2026-11-30 -- ONE BODY GAINED SIX COMMITS: male-cns, c3822bc3 (Part 67: lplc2-lpi-inputs.json and its PROVENANCE entry), 493986f3 (Part 65: lplc2-lop-subfields.json and its PROVENANCE entry) and 03e32158 (Part 46 of brain/FLY_RETINOTOPY_RF_WIP.md: eye-lattice-landmarks.json and its PROVENANCE entry) in front of ea0b766a (FOLLOW-UP 2's PROVENANCE entry) and aec171be (FOLLOW-UP 2: giant-fiber-inhibition.json) in front of 4fe6dec6 (FOLLOW-UP 1 of brain/FLY_VISUAL_INPUTS_WIP.md: vendor/male-cns/giant-fiber-input-signs.json, the Giant Fiber's
 * inputs signed and typed from the release's public tables, and its PROVENANCE.md entry), in front of what it had. Read off git on a FULL clone (unshallowed for this reading).
 * A new record rather than v4936's taken again in place: v4936's own row pins that record to exactly what v4936 measured, and it should keep doing so. Everything else is v4936's object.
 */
export const COMMIT_BELT_DRIFT_20261130 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4936,
    at: "2026-11-30",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4936.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["c3822bc3", "493986f3", "03e32158", "ea0b766a", "aec171be", "4fe6dec6", ...COMMIT_BELT_DRIFT_V4936.arrivedSince4475["male-cns"].now]),
            why: COMMIT_BELT_DRIFT_V4936.arrivedSince4475["male-cns"].why + "; 2026-11-30 then added giant-fiber-input-signs.json and its PROVENANCE entry (the Giant Fiber's input signs, from the public release tables; 4fe6dec6) and giant-fiber-inhibition.json (what drives its inhibitory inputs; aec171be, with its PROVENANCE entry in ea0b766a), and eye-lattice-landmarks.json with its PROVENANCE entry (the medulla column lattice and DRA landmark for the lattice calibration; 03e32158), and lplc2-lop-subfields.json with its PROVENANCE entry (the right LPLC2 cells' lobula-plate sub-field sites; 493986f3), and lplc2-lpi-inputs.json with its PROVENANCE entry (the LPi cells presynaptic to them and their input sites; c3822bc3)" }),
    }),
});

/**
 * 2026-12-01 -- ONE BODY GAINED TWO COMMITS: male-cns, 85112bc2 (Part 93: lplc2-lpi-inputs-left.json, its PROVENANCE entry, and tools/maleCnsLplc2LpiInputs.py's --side L) and
 * 755be593 (Part 89 of brain/FLY_RETINOTOPY_RF_WIP.md: lplc2-lop-subfields-left.json, its PROVENANCE entry, and tools/maleCnsLplc2Subfields.py's --side L), in front of what it had. Read off git on a FULL clone. A new record rather than 2026-11-30's taken again in place: that record's
 * own row pins it to what was measured that day, and it should keep doing so. Everything else is 2026-11-30's object.
 */
export const COMMIT_BELT_DRIFT_20261201 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261130,
    at: "2026-12-01",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261130.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["85112bc2", "755be593", ...COMMIT_BELT_DRIFT_20261130.arrivedSince4475["male-cns"].now]),
            why: COMMIT_BELT_DRIFT_20261130.arrivedSince4475["male-cns"].why + "; 2026-12-01 then added lplc2-lop-subfields-left.json and its PROVENANCE entry (Part 89's data: the left LPLC2 cells' lobula-plate sites; 755be593), and lplc2-lpi-inputs-left.json and its PROVENANCE entry (Part 93's data: the left LPLC2 cells' LPi inputs; 85112bc2)" }),
    }),
});

/**
 * v4939 -- THREE BODIES: male-cns gained 7d6f2c85 (Fly FOLLOW-UP 3: lc-inhibition.json, the inhibition onto LPLC2 and LC4, and its PROVENANCE entry) in front of what it had, and
 * atlantis (cac0e6bc, noniv/atlantis, MIT) and abyssal-garden (5c5a9095, noniv/abyssal-garden, MIT) arrived as new bodies through the garden lift, each in one commit. Read off git on
 * a FULL clone (unshallowed for this reading: the first afterVerdict on the shallow clone said NOT GRADED, as it should). vendor/vonreyn2017 came and went inside the round and is in
 * no bake. A new record rather than 2026-12-01's taken again in place, for that record's own reason. The fleet is 32 bodies. Everything else is 2026-12-01's object.
 */
export const COMMIT_BELT_DRIFT_V4939 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261201,
    at: "v4939",
    bodiesNow: 32,
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261201.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["7d6f2c85", ...COMMIT_BELT_DRIFT_20261201.arrivedSince4475["male-cns"].now]),
            why: COMMIT_BELT_DRIFT_20261201.arrivedSince4475["male-cns"].why + "; v4939 then added lc-inhibition.json and its PROVENANCE entry (Fly FOLLOW-UP 3: the inhibition onto LPLC2 and LC4; 7d6f2c85)" }),
        atlantis: Object.freeze({ now: Object.freeze(["cac0e6bc"]),
            why: "noniv/atlantis (MIT, LICENSE beside it), the city the hosted atlantis page draws and the bomber's scenery; tools/ship/atlantisPatch.mjs patches it" }),
        "abyssal-garden": Object.freeze({ now: Object.freeze(["5c5a9095"]),
            why: "noniv/abyssal-garden (MIT, LICENSE beside it), the sub aquarium's underwater backdrop; tools/ship/gardenPatch.mjs patches it" }),
    }),
});

/**
 * 2026-12-08 -- ONE BODY GAINED TWO COMMITS: male-cns, 5261ec85 (Part 127 of brain/FLY_RETINOTOPY_RF_WIP.md: lplc2-reconstruction.json, the two sides' LPLC2 input counts and
 * proofreading and a T4/T5 control, and its PROVENANCE entry) and ced295e0 (Part 129: t4t5-status.json, the T4/T5 cells' proofreading status, and its PROVENANCE entry), in front
 * of what it had. ced295e0 came later the same day and was added to this record in place (as 2026-12-01's held that day's two), before any ship. Read off git on a FULL clone. A new record rather than v4939's taken again in place, for that
 * record's own reason: its own row pins it to what was measured at v4939, and it should keep doing so. Everything else is v4939's object.
 */
export const COMMIT_BELT_DRIFT_20261208 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4939,
    at: "2026-12-08",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4939.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["ced295e0", "5261ec85", ...COMMIT_BELT_DRIFT_V4939.arrivedSince4475["male-cns"].now]),
            why: COMMIT_BELT_DRIFT_V4939.arrivedSince4475["male-cns"].why + "; 2026-12-08 then added lplc2-reconstruction.json and its PROVENANCE entry (Part 127's data: the two sides' LPLC2 input counts and proofreading, and a T4/T5 control; 5261ec85), and t4t5-status.json and its PROVENANCE entry (Part 129's data: the T4/T5 cells' proofreading status; ced295e0)" }),
    }),
});

/**
 * v4944 -- ONE BODY GAINED TWO COMMITS: santon2025, 6dfa6c13 (the crab line's rounds 62 and 63 registration, whose correction edits vendor/santon2025/PROVENANCE.md)
 * in front of da390ac5 (v4936's publish merge, which added three lines to the same file and was excused until now as the ship commit at the head). Read off git
 * on a FULL clone at v4944's afterVerdict. A new record rather than 2026-12-08's taken again in place, for that record's reason. Everything else is 2026-12-08's object.
 */
export const COMMIT_BELT_DRIFT_V4944 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261208,
    at: "v4944",
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261208.arrivedSince4475,
        santon2025: Object.freeze({ now: Object.freeze(["6dfa6c13", "da390ac5", ...COMMIT_BELT_DRIFT_20261208.arrivedSince4475.santon2025.now]),
            why: COMMIT_BELT_DRIFT_20261208.arrivedSince4475.santon2025.why + "; v4936's publish merge and the crab line's rounds 62-63 registration then edited its PROVENANCE.md" }),
    }),
});

/**
 * v4947 -- ONE BODY ARRIVED: drerup2025 (Drerup, Herbert-Read and How 2025's crab after-effect data, Dryad doi:10.5061/dryad.280gb5n17), vendored by 1dbcef42 (the stealth
 * line's round 103 registration) and merged at v4947. Read off git on a FULL clone at v4947's afterVerdict, which a shallow clone reports NOT GRADED. A new record rather than
 * v4944's taken again in place, for that record's reason. Everything else is v4944's object.
 */
export const COMMIT_BELT_DRIFT_V4947 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4944,
    at: "v4947",
    bodiesNow: 33,   // v4947: 32 -> 33, drerup2025
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4944.arrivedSince4475,
        drerup2025: Object.freeze({ now: Object.freeze(["1dbcef42"]),
            why: "arrived with the stealth line's round 103 (1dbcef42: two CSVs, the deposit's README and a PROVENANCE.md, all unchanged since), merged at v4947" }),
    }),
});

/**
 * v4950 -- TWO BODIES ARRIVED: hyparquet and hyparquet-compressors (the pure-JS Parquet reader and its codec set, vendored by the fly-brain line for the FlyWire loader and the
 * browser Brotli route), 1d7d3b90 (H142 built: Shiu's sugar to MN9 on the real FlyWire graph, and the loader it needs) and 777248d5 (the live fly-brain page and the browser
 * Brotli route), merged at v4950. Read off git on a FULL clone at the ship. The branch that vendored them did not record the arrival, and the gate went red on the merged tree
 * ("a new body cannot arrive unrecorded"); recorded here, as v4947 recorded drerup2025. A new record rather than v4947's taken again in place, for that record's reason.
 * Everything else is v4947's object.
 */
export const COMMIT_BELT_DRIFT_V4950 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4947,
    at: "v4950",
    bodiesNow: 35,   // v4950: 33 -> 35, hyparquet and hyparquet-compressors
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4947.arrivedSince4475,
        hyparquet: Object.freeze({ now: Object.freeze(["1d7d3b90"]),
            why: "arrived with the fly-brain line's H142 (1d7d3b90: the Parquet reader the FlyWire loader reads its tables with), merged at v4950" }),
        "hyparquet-compressors": Object.freeze({ now: Object.freeze(["777248d5"]),
            why: "arrived with the fly-brain line's live page (777248d5: the codecs, and the browser Brotli route), merged at v4950" }),
    }),
});

// 2026-12-21 -- two arrivals on top of v4950's record, dated rather than numbered (this line does not choose version numbers):
// vendor/openultron, codewithnitish01/openultron's neural orb (Apache-2.0), the server.html avatar choice "ultron"; and
// vendor/nightglass-afterstrike, kevintngo/nightglass-afterstrike's effects (MIT), bomber.html's Afterstrike. Extended the same day, before any ship carried it.
export const COMMIT_BELT_DRIFT_20261221 = Object.freeze({
    ...COMMIT_BELT_DRIFT_V4950,
    at: "2026-12-21",
    bodiesNow: 37,   // 35 -> 37, openultron and nightglass-afterstrike
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_V4950.arrivedSince4475,
        openultron: Object.freeze({ now: Object.freeze(["87e53519"]),
            why: "arrived as server.html's \"ultron\" avatar choice (87e53519: the neural orb's two files, types erased, with LICENSE, NOTICE and PROVENANCE)" }),
        "nightglass-afterstrike": Object.freeze({ now: Object.freeze(["0b8f261b"]),
            why: "arrived as bomber.html's Afterstrike effects (0b8f261b: kevintngo/nightglass-afterstrike's two effect libraries, MIT)" }),
    }),
});

// 2026-12-22 -- two arrivals: vendor/handcraft (kevintngo's 64 hand motions and the code that fits them to another hand) and vendor/emotes (kevintngo's
// rigged character and its body clips), both MIT, both for finger-layer.html.
export const COMMIT_BELT_DRIFT_20261222 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261221,
    at: "2026-12-22",
    bodiesNow: 39,   // 37 -> 39, handcraft and emotes
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261221.arrivedSince4475,
        handcraft: Object.freeze({ now: Object.freeze(["a6582129"]),
            why: "arrived as finger-layer.html's hand motions (a6582129: the library, its catalog and retarget/, MIT)" }),
        emotes: Object.freeze({ now: Object.freeze(["a6582129"]),
            why: "arrived as finger-layer.html's character (a6582129: the character file and its catalog, MIT)" }),
    }),
});
// 2026-12-23 -- one arrival on top of 2026-12-22's record (at the merge of the two branches; on its own branch it stood on 2026-12-21's and made 38): vendor/visi, joshkim456/visi's face (MIT), the server.html avatar choice "visi".
export const COMMIT_BELT_DRIFT_20261223 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261222,
    at: "2026-12-23",
    bodiesNow: 40,   // 39 -> 40, visi
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261222.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["4694f68a", "ec55c54c", "b9643f53", ...COMMIT_BELT_DRIFT_20261222.arrivedSince4475["male-cns"].now]),
            why: COMMIT_BELT_DRIFT_20261222.arrivedSince4475["male-cns"].why + "; 2026-12-22 and 23 then added the fly day's three circuits, each with its PROVENANCE entry: lc4-direction-circuit.json (b9643f53), ear-circuit.json (ec55c54c) and jo-outputs.json (4694f68a)" }),
        visi: Object.freeze({ now: Object.freeze(["20db0480"]),
            why: "arrived as server.html's \"visi\" avatar choice (20db0480: the face's twenty-two core modules, types erased, with LICENSE and PROVENANCE)" }),
    }),
});
// 2026-12-24 -- one move on top of 2026-12-23's record: vendor/three gained the one addon that Spark imports, without which splat_viewer.html did not start. No body arrived.
export const COMMIT_BELT_DRIFT_20261224 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261223,
    at: "2026-12-24",
    movedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261223.movedSince4475,
        three: Object.freeze({
            recorded: COMMIT_BELT_DRIFT_20261223.movedSince4475.three.recorded,
            now: Object.freeze(["4250ee8c", ...COMMIT_BELT_DRIFT_20261223.movedSince4475.three.now]),
            why: COMMIT_BELT_DRIFT_20261223.movedSince4475.three.why + "; 2026-12-24 then added jsm/postprocessing/Pass.js from the same tarball and its PROVENANCE entry (4250ee8c), the one addon that Spark 2.1.0 imports and splat_viewer.html could not start without",
        }),
    }),
});
// 2026-12-26 -- every open branch merged for one publish: three arrivals and one body with four commits in front, on top of 2026-12-24's record. vendor/flybody, the published fruit fly model of TuragaLab/flybody (Apache-2.0), packed for the
// browser (on its own branch it was recorded on 2026-12-24, on 2026-12-23's record, and made 41); vendor/plume, a cut of the measured smell plume the fly day walks up; vendor/papers-stage17, the list of four papers read for stage 17 (no paper
// is in it, only where each came from). Read off git on a FULL clone.
export const COMMIT_BELT_DRIFT_20261226 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261224,
    at: "2026-12-26",
    bodiesNow: 43,   // 40 -> 43, flybody, plume and papers-stage17
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261224.arrivedSince4475,
        "male-cns": Object.freeze({ now: Object.freeze(["a4fe5bd5", "86b79b54", "0c6b720a", "87efb2d2", ...COMMIT_BELT_DRIFT_20261224.arrivedSince4475["male-cns"].now]),
            why: COMMIT_BELT_DRIFT_20261224.arrivedSince4475["male-cns"].why + "; 2026-12-24 to 26 then added four more for the fly day, each with its PROVENANCE entry: gf-two-step.json (87efb2d2), gf-outputs.json (0c6b720a), wind-outputs.json (86b79b54) and taste-circuit.json (a4fe5bd5)" }),
        flybody: Object.freeze({ now: Object.freeze(["622f3873"]),
            why: "arrived as the body of server.html's \"flyreal\" avatar choice (622f3873: the published model's skeleton and skin, packed into fly.json and fly.bin, with LICENSE and PROVENANCE)" }),
        plume: Object.freeze({ now: Object.freeze(["f10de8f1"]),
            why: "arrived with the fly day's stage 11b (f10de8f1: a small cut of a measured smell plume, one binary file and its PROVENANCE)" }),
        "papers-stage17": Object.freeze({ now: Object.freeze(["e94cccf6", "002f3a62", "dcfc7fdc"]),
            why: "arrived with the fly day's stage 17 (dcfc7fdc, then 002f3a62 once the papers had been read: a PROVENANCE.md that names four papers and holds none of them; e94cccf6 added their links)" }),
    }),
});
// 2026-12-29 -- one arrival on top of 2026-12-26's record: vendor/opencities, the three.js loader of william-wei-zhu/opencities (MIT), for bomber-city.html. Read off git on a FULL clone.
export const COMMIT_BELT_DRIFT_20261229 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261226,
    at: "2026-12-29",
    bodiesNow: 44,   // 43 -> 44, opencities
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261226.arrivedSince4475,
        opencities: Object.freeze({ now: Object.freeze(["87e61bd7"]),
            why: "arrived with the bomber's test page over a real city (87e61bd7: the npm package's three.js loader, its LICENSE and notices, and PROVENANCE; no city data is in it)" }),
    }),
});
// 2026-12-29 (the chats' work merged for a test version) -- on top of the record above: vendor/firing-order arrived (Meenic/firing-order, MIT) and vendor/flybody has three commits in front, the fly's head and gun for Quake and Doom.
export const COMMIT_BELT_DRIFT_20261229B = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261229,
    bodiesNow: 45,   // 44 -> 45, firing-order
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261229.arrivedSince4475,
        "firing-order": Object.freeze({ now: Object.freeze(["21727dad", "ec1c2322"]),
            why: "arrived with the sound of the town's car (ec1c2322) and gained the aircraft's (21727dad)" }),
        flybody: Object.freeze({ now: Object.freeze(["2a14fccc", "21727dad", "7b9db013", "622f3873"]),
            why: "arrived as the published fruit fly (622f3873); then pictures made from it: its head for Quake's status bar (7b9db013), for Doom's with its gun (21727dad), and the rivals in Doom's matches (2a14fccc)" }),
    }),
});
// 2026-12-30 (every chat's work joined for the release) -- on top of the record above: vendor/male-cns has one commit in front, the sugar circuit cut from the male's brain (8947386c, fly stage 19d).
export const COMMIT_BELT_DRIFT_20261230 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261229B,
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261229B.arrivedSince4475,
        "male-cns": Object.freeze({ ...COMMIT_BELT_DRIFT_20261229B.arrivedSince4475["male-cns"], now: Object.freeze(["8947386c", ...COMMIT_BELT_DRIFT_20261229B.arrivedSince4475["male-cns"].now]) }),
    }),
});
// 2026-12-31 -- one arrival on top of 2026-12-30's record: vendor/astrobotany, the plants grown from a seed of AdamJSturrock/AstrobotanyJS (MIT), for the alien garden in Avatar Town and alien-plants.html.
export const COMMIT_BELT_DRIFT_20261231 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261230,
    at: "2026-12-31",
    bodiesNow: 46,   // 45 -> 46, astrobotany
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261230.arrivedSince4475,
        astrobotany: Object.freeze({ now: Object.freeze(["6a7e6708"]),
            why: "arrived with the alien garden (6a7e6708: the modules that grow, draw and move a plant, thirteen files of families, its LICENSE, its own list of notices, and PROVENANCE)" }),
    }),
});
// 2027-01-01 (fly Part 207) -- on top of the record above (it was written on 2026-12-30's, and moved onto this one when the chats' work was joined): vendor/male-cns has two commits in front, what feeds LPLC2's inputs (7f5d3791) and its PROVENANCE entry (b9493ab7).
export const COMMIT_BELT_DRIFT_20270101 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20261231,
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20261231.arrivedSince4475,
        "male-cns": Object.freeze({ ...COMMIT_BELT_DRIFT_20261231.arrivedSince4475["male-cns"], now: Object.freeze(["b9493ab7", "7f5d3791", ...COMMIT_BELT_DRIFT_20261231.arrivedSince4475["male-cns"].now]) }),
    }),
});
// 2027-01-01, the chats' work joined for v4956 -- on top of the record above: vendor/male-cns with what A Day in the Life brought, his song's cells (bc2114a3) and their cut (9b445ee8), his clock's cells (f3f43b3d), the cells that read it out (5d16167c), and the merge
// that joined the two chats' entries in its PROVENANCE (f31ef30a). git lists them by date, so three of them stand behind the two above.
export const COMMIT_BELT_DRIFT_20270101B = Object.freeze({
    ...COMMIT_BELT_DRIFT_20270101,
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20270101.arrivedSince4475,
        "male-cns": Object.freeze({ ...COMMIT_BELT_DRIFT_20270101.arrivedSince4475["male-cns"], now: Object.freeze(["f31ef30a", "5d16167c", "b9493ab7", "7f5d3791", "f3f43b3d", "9b445ee8", "bc2114a3", ...COMMIT_BELT_DRIFT_20261231.arrivedSince4475["male-cns"].now]) }),
    }),
});
// 2027-01-02 -- one arrival on top of the record above: vendor/cloud-lab, the engine of lovisdotio/cloud-lab (MIT), the real clouds over Avatar Town and my-town.html.
export const COMMIT_BELT_DRIFT_20270102 = Object.freeze({
    ...COMMIT_BELT_DRIFT_20270101B,
    at: "2027-01-02",
    bodiesNow: 47,   // 46 -> 47, cloud-lab
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20270101B.arrivedSince4475,
        "cloud-lab": Object.freeze({ now: Object.freeze(["7304fd5b"]),
            why: "arrived with the towns' real clouds (7304fd5b: its folder engine/, its LICENSE, and PROVENANCE)" }),
    }),
});
// 2027-01-02, later -- one arrival on top of the record above: vendor/procthreetree, eight trees grown with SamG-Coder/ProcThreeTree (MIT), for My Town and Avatar Town.
export const COMMIT_BELT_DRIFT_20270102B = Object.freeze({
    ...COMMIT_BELT_DRIFT_20270102,
    bodiesNow: 48,   // 47 -> 48, procthreetree
    arrivedSince4475: Object.freeze({
        ...COMMIT_BELT_DRIFT_20270102.arrivedSince4475,
        "procthreetree": Object.freeze({ now: Object.freeze(["740a8f8a"]),
            why: "arrived with the towns' real trees (740a8f8a: eight baked trees, trees.json, its LICENSE, and PROVENANCE)" }),
    }),
});
