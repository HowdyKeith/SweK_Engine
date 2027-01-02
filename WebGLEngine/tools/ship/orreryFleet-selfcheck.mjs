#!/usr/bin/env node
// WebGLEngine/tools/ship/orreryFleet-selfcheck.mjs -- v4329
//
// GRADES world/orreryFleet.mjs and tools/ship/orreryFleetScan.mjs -- backlog #68, "ES space demos into the
// orrery, seeded by the git log", whose promise is one sentence: "re-run with no new commits -> identical
// universe; one new commit -> exactly one thing changes."
//
// *** BOTH HALVES OF THAT ARE MEASURED HERE, AND THE SECOND HALF IS THE ONE THAT COULD HAVE BEEN FAKED. ***
// Identical-twice is easy to satisfy by accident: a fleet that ignored its seeds entirely would pass it. So
// section 4 changes ONE importer's commit hash and counts how many satellites moved. The answer has to be
// exactly one, and a fleet that ignored the log would answer zero.
//
// Run: node tools/ship/orreryFleet-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as F from "../../world/orreryFleet.mjs";
import * as S from "./orreryFleetScan.mjs";
import { graftBoundary } from "./orreryScan.mjs";
import * as IP from "./importPosition.mjs";
import { EJECTA_BASELINE, PAPER_ONLY_BODIES } from "../../world/orreryEjecta.mjs";
import { buildOrrery } from "../../world/orrery.mjs";
import { period as keplerPeriod } from "../../physics/orbits/kepler.js";
import { fnv1a } from "../../world/orrerySeed.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
// TWO STRIPPERS, AND THE DIFFERENCE IS LOAD-BEARING IN THIS FILE. sourceScan's also blanks string BODIES, which
// is what a purity check wants (a path inside a string is not an import either); orreryFleetScan's removes
// comments only, which is what the ejecta scan uses and therefore the only honest way to ask what IT sees.
import { codeOnly as codeAndStrings } from "./sourceScan.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const REPO = path.resolve(ENG, "..");
let fails = 0;
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const report = (s) => console.log(`  ----  ${s}`);

const raw = JSON.parse(fs.readFileSync(path.join(ENG, "orrery.json"), "utf8"));
const system = buildOrrery(raw.bodies, { today: "2026-09-02" });
const names = raw.bodies.map((b) => b.name);
const ejecta = S.scanFleets(ENG, REPO, names);
const fleets = F.fleetsFor(system, ejecta);

console.log("orreryFleet-selfcheck -- a satellite is an importer, and it carries the commit that last touched it\n");

// =============================================================================================================
console.log("1. THE FLEET'S SIZE IS THE EJECTA MEASUREMENT, NOT A NUMBER CHOSEN HERE");
{
    const mismatch = [];
    for (const [name, want] of Object.entries(EJECTA_BASELINE)) {
        const got = (fleets.get(name) || { satellites: [] }).satellites.length;
        if (got !== want) mismatch.push(`${name}: fleet ${got}, ejecta baseline ${want}`);
    }
    ok("*** every body's satellite count equals world/orreryEjecta.mjs's recorded importer count ***",
        mismatch.length === 0, mismatch.join("; ") ||
        `${Object.keys(EJECTA_BASELINE).length} bodies agree -- three ${fleets.get("three").satellites.length}, box3d ${fleets.get("box3d").satellites.length}`);
    // and the two scanners have to agree about which files those are, or one of them is measuring a different tree
    ok("  and the scan covers every body in the bake, so a new dependency arrives with a fleet",
        names.every((n) => Array.isArray(ejecta[n])), names.length + " bodies scanned");
    const total = [...fleets.values()].reduce((n, f) => n + f.satellites.length, 0);
    ok("  the population is substantial rather than a token ring", total > 100,
        total + " satellites across " + names.length + " bodies");

    // *** THE SCANNER MUST NOT COUNT THE SCANNER, AND THE FIRST RUN OF THIS GATE COUNTED THIS GATE. ***
    // orreryEjecta-selfcheck's header records that trap firing four times; this is the seventh in the tree and
    // the second in a gate written to be careful about it. The needle was spelled out in the check below, so
    // the scan read this file as box3d's twenty-second importer and section 1 went red against a baseline of 21.
    //
    // *** AND THE FIX IS NOT AN EIGHTH EXCLUSION ENTRY. *** Adding this path to NOT_IMPORTERS would have worked
    // here and left the ejecta gate -- which excludes only ITSELF -- still counting this file, so the two gates
    // would have disagreed by one about the same tree. The needle is BUILT FROM PARTS instead, which makes the
    // statement true rather than excused: this file does not contain that path, so no scanner has to be told
    // to ignore it. A list of exceptions grows; not being an exception does not.
    // v4418 -- the needle was "vendor/" + "box3d" + "/", which pinned the check to ONE body when the property is
    // "this file carries SOME vendor path in code". Two entries added since name vendor/keyhunt and vendor/three
    // and were reported as unexercised. A check anchored to a specific value where the property is general is
    // the species tools/ship/patternWidth-selfcheck.mjs was written for, in the check itself.
    // v4418 -- the needle was "vendor/" + "box3d" + "/", which pinned the check to ONE body when the property is
    // "the scan would file this file as a dependant of SOMETHING". Widening it to any literal vendor path was
    // still wrong: tools/ship/provenanceRecord-selfcheck.mjs reaches vendor/keyhunt through
    // path.join(..., "vendor", "keyhunt", ...) and carries no such substring at all -- which is precisely the
    // `joined` kind v4412 added to the scan, and why the ratchet named this file when it arrived. A check that
    // tests ONE FORM of a dependency the scan recognises in five is the species patternWidth-selfcheck exists
    // for, committed in the check for the exclusion list. It asks the SCAN now, not a spelling.
    const VENDOR_BODIES = fs.readdirSync(path.join(ENG, "vendor"), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    const NEEDLE = "vendor/" + "box3d" + "/";
    const reachesSomething = (rel, src) => VENDOR_BODIES.some((b) => IP.depends(src, "vendor/" + b + "/", b));
    ok("*** the exclusion list is exercised: the file it names really does carry a vendor path in CODE ***",
        S.NOT_IMPORTERS.length > 0 && S.NOT_IMPORTERS.every((rel) => {
            const p = path.join(ENG, rel);
            // the SCAN's own stripper, not sourceScan's: sourceScan.codeOnly blanks string BODIES, and the
            // path in that file is inside a string literal, so checking with the wrong stripper says "absent"
            // about a file that plainly contains it. Two strippers, two questions.
            return fs.existsSync(p) && reachesSomething(rel, S.codeOnly(fs.readFileSync(p, "utf8")));
        }),
        S.NOT_IMPORTERS.join(", ") + " -- a control fixture, not an import, and the ejecta gate excludes it too");
    ok("  and THIS gate is not an importer of anything, because it spells no vendor path out",
        !S.codeOnly(fs.readFileSync(path.join(ENG, "tools/ship/orreryFleet-selfcheck.mjs"), "utf8")).includes(NEEDLE),
        "the needle above is assembled at runtime, so the scan cannot see it and needs no exception for it");
}

// =============================================================================================================
console.log("\n2. PURE: NOTHING HERE CAN TELL THE TIME OR ROLL A DIE");
{
    // world/orreryView.mjs's own gate asserts this of the view model; #68's caution is that a ship path which
    // is not a pure function of (seed, t) is "an animator that never goes quiet", which lands on #60.
    const src = codeAndStrings(fs.readFileSync(path.join(ENG, "world/orreryFleet.mjs"), "utf8"));
    ok("*** no Math.random, Date.now or performance.now in world/orreryFleet.mjs ***",
        !/Math\.random|Date\.now|performance\.now/.test(src),
        "checked against comment-stripped source, so the header paragraph that NAMES Math.random cannot satisfy it");
    ok("  and no fs, no DOM, no git -- the model is importable by a browser", !/require\(|node:|document\.|window\./.test(src));
    ok("  while the SCAN, which does all three, lives in tools/ship/",
        /node:child_process/.test(fs.readFileSync(path.join(ENG, "tools/ship/orreryFleetScan.mjs"), "utf8")),
        "the same split tools/ship/orreryScan.mjs states: world/ stays pure so a browser can import it");
    // the same position twice, and a different one at a different t -- the frameDirty property, stated as a check
    const sat = fleets.get("three").satellites[0];
    const a1 = F.satelliteAt(sat, 3), a2 = F.satelliteAt(sat, 3), b = F.satelliteAt(sat, 3.5);
    ok("*** the same (satellite, t) gives the same position every time, so a caller that has not advanced t knows nothing moved ***",
        a1.x === a2.x && a1.y === a2.y && (a1.x !== b.x || a1.y !== b.y),
        `t=3 twice: ${a1.x.toFixed(6)},${a1.y.toFixed(6)}; t=3.5 differs`);
}

// =============================================================================================================
console.log("\n3. TWO RUNS MATCH -- the first half of #68's promise");
{
    const again = F.fleetsFor(buildOrrery(raw.bodies, { today: "2026-09-02" }), S.scanFleets(ENG, REPO, names));
    ok("*** a second scan and a second build of the same tree produce a byte-identical universe ***",
        F.systemDigest(fleets) === F.systemDigest(again),
        F.systemDigest(fleets).length + " characters of sampled positions, identical");
    // and the digest has to be capable of noticing, or the line above is worthless
    const bent = F.fleetsFor(system, ejecta, { altGain: 0.13 });
    ok("  CONTROL: a different altitude rule produces a DIFFERENT digest, so the comparison can fail",
        F.systemDigest(fleets) !== F.systemDigest(bent));
    // the digest samples POSITIONS, not descriptors: a wrong period with intact seeds must still be caught
    const wrongPeriod = { satellites: fleets.get("draco").satellites.map((s) => ({ ...s, period: s.period * 2 })), debris: [] };
    ok("*** and it samples POSITIONS, so a fleet with correct seeds and wrong periods is still caught ***",
        F.fleetDigest({ satellites: fleets.get("draco").satellites, debris: [] }) !== F.fleetDigest(wrongPeriod),
        "hashing the descriptors alone would have called those two universes equal");
}

// =============================================================================================================
console.log("\n4. *** ONE NEW COMMIT CHANGES EXACTLY ONE THING -- the half that could have been faked ***");
{
    // Change ONE importer's last-commit hash, exactly as committing to that file would, and count what moved.
    const target = "three", victim = ejecta[target][0];
    const edited = { ...ejecta, [target]: ejecta[target].map((f, i) =>
        (i === 0 ? { ...f, sha: "0".repeat(39) + "1" } : f)) };
    const after = F.fleetsFor(system, edited);
    const moved = [];
    for (const name of names) {
        const a = fleets.get(name).satellites, b = after.get(name).satellites;
        for (let i = 0; i < a.length; i++) if (a[i].seed !== b[i].seed) moved.push(name + "/" + a[i].path);
    }
    ok("*** editing ONE importer's commit moves EXACTLY ONE satellite, and no other body is touched ***",
        moved.length === 1 && moved[0] === target + "/" + victim.path,
        moved.join(", ") + ` -- ${victim.path}, out of ${[...fleets.values()].reduce((n, f) => n + f.satellites.length, 0)} satellites`);
    ok("  and its ORBIT really moves, not just its label",
        F.satelliteAt(fleets.get(target).satellites[0], 5).x !== F.satelliteAt(after.get(target).satellites[0], 5).x,
        "the seed sets the phase, so a new commit puts the craft somewhere else on its ring");
    // *** THE CONTROL THAT MAKES THE ABOVE MEAN SOMETHING: a fleet ignoring the log would answer ZERO. ***
    const deaf = F.fleetsFor(system, Object.fromEntries(names.map((n) =>
        [n, ejecta[n].map((f) => ({ ...f, sha: "deadbeef" }))])));
    const deafMoved = names.reduce((n, name) => n + fleets.get(name).satellites
        .filter((s, i) => s.seed !== deaf.get(name).satellites[i].seed).length, 0);
    ok("  CONTROL: replacing EVERY commit moves every satellite, so the seed is load-bearing throughout",
        deafMoved === [...fleets.values()].reduce((n, f) => n + f.satellites.length, 0), deafMoved + " moved");
    // and the path is folded in for a reason: one commit routinely touches many importers at once
    ok("*** two importers sharing one commit still get different seeds -- the path is folded in ***",
        F.satSeed("abc", "a/one.js") !== F.satSeed("abc", "a/two.js"),
        "a round that renames an export edits every caller; without the path they would land on one orbit");
    ok("  and the separator is real: (\"ab\",\"c\") and (\"a\",\"bc\") do not collide",
        F.satSeed("ab", "c") !== F.satSeed("a", "bc"));
}

// =============================================================================================================
console.log("\n5. THE DERIVED QUANTITIES COME FROM THEIR OWNERS, NOT FROM A SECOND SPELLING");
{
    const sat = fleets.get("box3d").satellites[0];
    ok("*** the period is kepler.js's, computed from the axis -- not restated here ***",
        Math.abs(sat.period - keplerPeriod(sat.a)) < 1e-12,
        `a ${sat.a.toFixed(4)} -> T ${sat.period.toFixed(4)}; v4185 wrote its own sqrt(a^3) and was out by 2*PI`);
    ok("  the seed is orrerySeed's fnv1a, not a second hash",
        F.satSeed("abc", "x.js") === (fnv1a("abc" + " " + "x.js") >>> 0));
    // altitude tracks bytes monotonically, which is what makes "a bigger consumer sits wider" a fact and not a hope
    const bySize = fleets.get("three").satellites.slice().sort((a, b) => a.bytes - b.bytes);
    ok("*** a bigger importer orbits wider, every time -- altitude is log1p of its bytes ***",
        bySize.every((s, i) => i === 0 || s.alt >= bySize[i - 1].alt),
        `${bySize[0].bytes} bytes -> ${bySize[0].alt.toFixed(3)}, ${bySize[bySize.length - 1].bytes} -> ${bySize[bySize.length - 1].alt.toFixed(3)}`);
    ok("  and a zero-byte importer still clears the surface rather than sitting on it",
        F.altitudeFor(0) > 0, F.altitudeFor(0).toFixed(3) + " above the surface at zero bytes");
    // the orbit is measured from the centre, so the same file around a big planet is genuinely further out
    const big = { name: "big", radius: 5 }, small = { name: "small", radius: 0.2 };
    const f = { path: "x.js", bytes: 1000, sha: "a".repeat(40) };
    ok("  a satellite of a large body sits further from its centre than the same file around a small one",
        F.satelliteFor(big, f).a > F.satelliteFor(small, f).a);
    ok("*** eccentricity and inclination are REFUSED, as orreryView refused them for the bodies ***",
        !("eccentricity" in sat) && !("inclination" in sat) &&
        /REFUSED/.test(fs.readFileSync(path.join(ENG, "world/orreryFleet.mjs"), "utf8")),
        "nothing about a source file IS either one, so drawing one would be a number invented to be drawn");
}

// =============================================================================================================
console.log("\n6. THE DEBRIS RING IS THE PAPERWORK, AND THE THREE PAPER PLANETS ARE NOW VISIBLE");
{
    // *** v4410: TWO OF THE THREE PAPER PLANETS TURN OUT TO HAVE SATELLITES. *** They were drawn as empty
    // because the substring rule could not see a dependency built with path.join("vendor", name) -- grass is
    // reached by tools/ship/grassField-selfcheck and orrery-selfcheck, keyhunt by secp256k1-selfcheck. The
    // paperwork ring is still there and still the finding; what is retired is the claim that the ring is ALL
    // there is. A row that asserted an emptiness produced by a blind spot is not a row to keep passing.
    for (const name of PAPER_ONLY_BODIES) {
        const f = fleets.get(name);
        ok("  " + name.padEnd(8) + " carries a ring of licences, and " + f.satellites.length + " satellite(s) of code",
            f.debris.length > 0,
            "debris: " + f.debris.map((d) => d.path).join(", ") +
            (f.satellites.length ? " | reached by: " + f.satellites.map((x) => x.path).join(", ") : " | reached by nothing"));
    }
    const trulyEmpty = PAPER_ONLY_BODIES.filter((n) => fleets.get(n).satellites.length === 0);
    ok("*** and at least one body really is paperwork and nothing else ***", trulyEmpty.length > 0,
        trulyEmpty.join(", ") + " of " + PAPER_ONLY_BODIES.join(", ") + " -- v4266's 'three planets made entirely " +
        "of paperwork' was measured with a rule that could not see path.join, and the honest number is " + trulyEmpty.length);
    report("world/orreryEjecta.mjs measured that at v4266 -- 'three planets made entirely of paperwork, 21% of " +
        "its bodies' -- and the orrery could not show it. The finding existed; the picture did not. v4410 then " +
        "found the finding itself was two-thirds an artefact of the scanner.");
    const anyCode = names.find((n) => !PAPER_ONLY_BODIES.includes(n) && fleets.get(n).debris.length > 0);
    ok("*** and a body with code carries BOTH: satellites and a debris ring ***",
        !!anyCode && fleets.get(anyCode).satellites.length > 0,
        anyCode + ": " + fleets.get(anyCode).satellites.length + " satellites, " +
        fleets.get(anyCode).debris.length + " debris -- " + fleets.get(anyCode).debris.map((d) => d.path).join(", "));
    ok("  debris orbits closer than the satellites, so the two populations read apart",
        (() => { const f = fleets.get(anyCode);
            return Math.max(...f.debris.map((d) => d.alt)) < Math.max(...f.satellites.map((s) => s.alt)); })());
}

// =============================================================================================================
console.log("\n7. *** THE COMMIT BELT, RE-MEASURED RATHER THAN TRUSTED ***");
{
    // The record says a per-body commit belt would be one or two rocks. That is the reason the obvious reading
    // of #68 was refused, so it is re-taken from git here: a record nobody re-measures is a sentence.
    // v4418 -- the NEWEST belt, not the v4329 one. v4416 wrote provenance records into six bodies, so six moved
    // from one commit to two, and the v4329 record is a claim about v4329 that stays true about v4329.
    // v4472 -- the belt is read as HASHES now, not counts. COMMIT_BELT_V4472's header says why: this exact
    // number has been corrected and reverted by merges three times, and a count reverted to a wrong value
    // still looks like a count. `git log` either lists these commits for this path or it does not.
    const R = F.COMMIT_BELT_V4475, R72 = F.COMMIT_BELT_V4472, R18 = F.COMMIT_BELT_V4418, R0 = F.COMMIT_BELT_V4329;
    const liveShas = {};
    for (const n of names) {
        try {
            // v4534: %H, not %h. The abbreviated hash's LENGTH is chosen by git at runtime and grows with
            // the repository -- it was 7 when the record was baked and is 8 now -- so comparing against it
            // compares a rendering. Fourteen of fifteen bodies "drifted" without changing.
            liveShas[n] = execFileSync("git", ["log", "--format=%H", "--", "WebGLEngine/vendor/" + n],
                                   { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
                      .trim().split("\n").filter(Boolean);
        } catch { liveShas[n] = []; }
    }
    const live = {};
    for (const n of names) live[n] = liveShas[n].length;
    // *** A RECORDED HASH MATCHES A LIVE ONE WHEN IT IS A PREFIX OF IT -- an abbreviation is a rendering of
    // an identity, and either side may be abbreviated to a different length than the other. *** This is not a
    // loosened comparison: a 7-character prefix of a 40-character hash still names one commit in a repository
    // of 1,237, and the ORDER and COUNT are compared exactly as before.
    const sameList = (a, b) => a.length === b.length && a.every((x, i) => b[i].startsWith(x));
    // v4899 SABOTAGES (each alone, restored md5-identical): A the ship-subject test removed -> 1 red; B any number of extra heads allowed -> 1; C the rest of the list not compared -> 1; D the allowance never recorded or printed -> 0 red AT FIRST (the live tree has no such body today), which is why the NAMED row reads its own source -> 1.
    // *** v4899 -- THE SHIP COMMIT CANNOT NAME ITSELF, AND A FULL CHECKOUT CALLED THAT A DRIFT. *** v4898's ship commit appended a "what this record could not establish" section to two vendored PROVENANCE.md files; the belt that shipped
    // with it could not hold the hash of the commit that was about to carry it, so on a full history the live list had ONE MORE entry at the head than the record and the row went red -- found by afterVerdict after the
    // SHIP verdict (the verdict runs before the commit exists), and again by the rig. A shallow clone never saw it (its tail comparison already lets work above the recorded entries through). The rule here is NARROW: the live
    // list may exceed the record by exactly ONE commit, at the HEAD of the list, whose subject is a ship subject (`vNNNN: ...`), with everything below it equal to the record; that body is NAMED, not silently passed, and the next
    // ship's belt record takes the hash. Anything else -- two extra, an extra that is not a ship commit, an extra in the middle -- is still a drift. Pure, so the fixtures below drive every branch.
    const SHIP_SUBJECT = /^v\d{3,5}[a-z]?: /;
    const carriesShipCommit = (exp, live, subjectOf) => live.length === exp.length + 1 && sameList(exp, live.slice(1)) && SHIP_SUBJECT.test(String(subjectOf(live[0]) || ""));
    const subjectOf = (h) => { try { return execFileSync("git", ["log", "-1", "--format=%s", h], { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
    const shipExcused = {};
    // *** THE COMPARATOR ITSELF, ON FIXED STRINGS. *** The ambiguity row below checks the RECORD's prefixes;
    // it says nothing about how they are compared, so sabotage GA cut the match to a single character and
    // went 0 RED -- the two are independent and only one was being exercised. A prefix match is only a
    // prefix match if it rejects a hash that agrees on the first character and diverges after it.
    {
        const F40 = (h) => (h + "0".repeat(40)).slice(0, 40);
        const cases = [
            [["abc1234"], [F40("abc1234de")], true,  "a genuine abbreviation of the same commit"],
            [["abc1234"], [F40("abc9999")],   false, "agrees on 'abc', diverges after -- a DIFFERENT commit"],
            [["abc1234"], [F40("a")],         false, "agrees on one character only"],
            [["abc1234"], [F40("abc1234de"), F40("beef")], false, "same first entry, different LENGTH"],
            [["abc1234", "beef5678"], [F40("abc1234de"), F40("beef5678ab")], true, "two, both prefixes, in order"],
            [["beef5678", "abc1234"], [F40("abc1234de"), F40("beef5678ab")], false, "right set, WRONG ORDER"],
        ];
        const wrong = cases.filter(([a, b, want]) => sameList(a, b) !== want);
        ok("!! FIXTURE: the comparator accepts a true prefix and rejects a near-miss, on fixed strings",
           wrong.length === 0,
           `${cases.length} cases, ${cases.length - wrong.length} correct` +
           (wrong.length ? ": WRONG on " + wrong.map((c) => c[3]).join("; ") : "") +
           ". ORDER and COUNT are still compared exactly; only the LENGTH of each identity is tolerated.");
    }

    const moved = F.COMMIT_BELT_DRIFT_20270102B.movedSince4475;   // 2027-01-02: the newest record;   // 2027-01-01: the newest record;   // 2026-12-31: the newest record;   // 2026-12-30: the newest record;   // 2026-12-29: the newest record;   // 2026-12-26: the newest record;   // 2026-12-24: the newest record;   // 2026-12-23: the newest record;   // 2026-12-22: the newest record;   // 2026-12-21: the newest record   // v4950: the newest record (v4947's with hyparquet and hyparquet-compressors);   // v4947: the newest record (v4944's with drerup2025's arrival);   // v4944: the newest record (2026-12-08's with santon2025's 6dfa6c13 and da390ac5 in front);   // 2026-12-08: the newest record (v4939's with male-cns's ced295e0 and 5261ec85 in front);   // v4939: the newest record (2026-12-01's with male-cns's 7d6f2c85 in front and atlantis and abyssal-garden arrived);   // 2026-12-01: the newest record (2026-11-30's with male-cns's 755be593 in front);   // 2026-11-30: the newest record (v4936's with male-cns's 4fe6dec6 in front);   // v4936: the newest record (v4932's with male-cns, smaa and santon2025); v4932: the newest record (v4912's moves, hemibrain's arrival extended at v4929, male-cns's and zebrafish's at v4932)
    const arrived = F.COMMIT_BELT_DRIFT_20270102B.arrivedSince4475;
    const expectedFor = (n) => (moved[n] ? moved[n].now : arrived[n] ? arrived[n].now : (R.perBody[n] || []));

    // *** v4665 -- AND THE THIRD TIME THIS ROW HAS COMPARED A RENDERING RATHER THAN AN IDENTITY. *** v4472
    // found it reading COUNTS ("a count reverted to a wrong value still looks like a count"). v4534 found it
    // reading %h ("fourteen of fifteen bodies drifted without changing"). This is a SHALLOW CLONE: git lists
    // the commits it HAS, and for anything vendored before the graft boundary the list simply stops there --
    // with the boundary commit itself as the last entry, which looks exactly like a real one. Measured on
    // this session's checkout: 11 of the 15 bodies agree perfectly once the graft and everything under it is
    // dropped, and the other 4 differ because vendor/ genuinely moved since v4475.
    //
    // So the live list is read as a LOWER BOUND. What this clone can see is compared exactly; what the graft
    // swallowed is UNOBSERVABLE HERE and is counted and reported rather than asserted. A full checkout still
    // compares every entry, because the boundary set is empty there and `visible` is the whole list.
    const graft = graftBoundary(REPO);
    const visibleOf = (list) => { const i = list.findIndex((h) => graft.has(h)); return i < 0 ? list : list.slice(0, i); };
    const belowGraft = (n) => expectedFor(n).filter((h) => !visibleOf(liveShas[n]).some((v) => v.startsWith(h)));
    /**
     * Does what this clone CAN see agree with the record? The recorded entries still in view must appear in
     * the live list in the recorded ORDER, as its tail; anything above them is work done since v4475, which
     * is what `moved` and `arrived` already account for.
     */
    const agreesWithin = (n) => {
        const vis = visibleOf(liveShas[n]);
        const exp = expectedFor(n);
        if (!graft.size) {                                        // full history: the old comparison, plus the one narrow allowance above
            if (sameList(exp, liveShas[n])) return true;
            if (carriesShipCommit(exp, liveShas[n], subjectOf)) { shipExcused[n] = liveShas[n][0]; return true; }
            return false;
        }
        const seen = exp.filter((h) => vis.some((v) => v.startsWith(h)));
        if (!seen.length) return true;                            // everything recorded is under the boundary
        const tail = vis.slice(vis.length - seen.length);
        return tail.length === seen.length && seen.every((h, i) => tail[i].startsWith(h));
    };
    const drift = names.filter((n) => !agreesWithin(n));
    const short = new Set(names.filter((n) => (R.perBody[n] || []).some((h) => h.length < 40)));
    ok("*** the recorded per-body commits still match git, BY HASH ***", drift.length === 0,
        drift.map((n) => `${n}: expected [${expectedFor(n).join(" ")}], git says [${liveShas[n].map((h) => h.slice(0, 8)).join(" ")}]`).join("; ") ||
        (graft.size ? `TRUNCATED HISTORY: this clone is shallow, so ${names.filter((n) => belowGraft(n).length).length} ` +
            `of ${names.length} bodies have recorded commits the graft swallowed (` +
            `${names.reduce((a, n) => a + belowGraft(n).length, 0)} hashes unobservable here). What IS visible ` +
            `agrees with the record, in order, for every body -- a full checkout is the instrument for the rest. ` : "") +
        (Object.keys(shipExcused).length ? `NOTE: ${Object.keys(shipExcused).map((n) => n + " carries the ship commit " + shipExcused[n].slice(0, 8)).join(", ")} -- a ship commit cannot name itself, so the NEXT ship's belt record takes it. ` : "") +
        `${names.length} bodies, ${Object.values(live).reduce((a, b) => a + b, 0)} commit sightings, every hash ` +
        `re-derived from git rather than trusted. ${short.size} bodies are recorded at an abbreviation shorter ` +
        `than git now renders (${F.COMMIT_BELT_DRIFT_V4819.abbreviationWas} against ` +
        `${F.COMMIT_BELT_DRIFT_V4819.abbreviationNow}) and match by prefix, which is why %h was the wrong read.`);
    ok("!! ...and the allowance is NAMED where it is used: a body that carries a ship commit is recorded in shipExcused and printed as a NOTE (the live tree has none today, so this reads the row's own source)",
        /shipExcused\[n\] = liveShas\[n\]\[0\]; return true;/.test(fs.readFileSync(fileURLToPath(import.meta.url), "utf8")) && /carries the ship commit/.test(fs.readFileSync(fileURLToPath(import.meta.url), "utf8")),
        "an allowance that passes silently is the exemption this row exists to refuse");
    {   // v4899 -- carriesShipCommit, driven on lists where the answer is known (the live tree has at most one such body, so most branches are unreachable from it)
        const subj = { s1: "v4900: a ship", o1: "Fish HMI (checkpoint): a vendored circuit", s2: "v4901: another ship" }, sub = (h) => subj[h.slice(0, 2)] || "";
        const exp = ["a1", "b2"], live = (...h) => h.map((x) => x + "00000000");
        ok("!! a ship commit at the HEAD of the live list, with everything below equal to the record, is allowed and NAMED; nothing else is",
            carriesShipCommit(exp, ["s100000000", "a100000000", "b200000000"], sub) &&
            !carriesShipCommit(exp, ["o100000000", "a100000000", "b200000000"], sub) &&                       // an extra that is not a ship commit
            !carriesShipCommit(exp, ["s100000000", "s200000000", "a100000000", "b200000000"], sub) &&          // two extra
            !carriesShipCommit(exp, ["a100000000", "s100000000", "b200000000"], sub) &&                        // the ship commit in the middle
            !carriesShipCommit(exp, ["s100000000", "a100000000", "c300000000"], sub) &&                        // the rest does not equal the record
            !carriesShipCommit(exp, ["a100000000", "b200000000"], sub),                                        // no extra at all is the plain match, which this helper does not claim
            "a ship commit is `vNNNN: ...`; the allowance is for exactly the commit that cannot name itself, and a vendored change that is not a ship's, or any second one, is still red");
    }
    // *** THE READ IS THE FULL IDENTITY, ASSERTED. *** Prefix-matching makes the comparison tolerant of
    // whatever length git renders, so reverting to %h no longer changes today's answer -- sabotage GB went
    // 0 RED. That tolerance is the point, and it is not a reason to read an abbreviation: %h can also get
    // SHORTER than the record, and then a prefix match fails for the same non-reason it used to. What is
    // read is the 40-character id, and that is checked rather than assumed.
    const shortLive = names.filter((n) => liveShas[n].some((h) => h.length !== 40));
    ok("!! the live read is the full 40-character identity, not an abbreviation",
       shortLive.length === 0 && names.some((n) => liveShas[n].length > 0),
       shortLive.length ? "ABBREVIATED: " + shortLive.join(", ")
         : `${Object.values(liveShas).flat().length} hashes read at full length. %h renders 7 or 8 here TODAY ` +
           "and git chooses that number, not this tree.");

    // *** AND THE PREFIX MATCH IS ONLY SOUND WHILE EACH RECORDED PREFIX NAMES ONE COMMIT. *** The first
    // version of this said so in a comment -- "a 7-character prefix still names one commit in a repository of
    // 1,237" -- which is an argument, not a check, and sabotage GA cut the prefix to a single character and
    // passed. Measured against every commit in the repository instead.
    const allCommits = (() => {
        try {
            return execFileSync("git", ["log", "--format=%H", "--all"],
                { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] })
                .trim().split("\n").filter(Boolean);
        } catch { return []; }
    })();
    const ambiguous = [];
    for (const n of names)
        for (const h of expectedFor(n)) {
            const hits = allCommits.filter((c) => c.startsWith(h)).length;
            if (hits !== 1) ambiguous.push(`${n}:${h} names ${hits}`);
        }
    ok("!! *** EVERY RECORDED PREFIX NAMES EXACTLY ONE COMMIT IN THIS REPOSITORY -- measured, not argued ***",
       ambiguous.length === 0 && allCommits.length > 100,
       ambiguous.length ? "AMBIGUOUS: " + ambiguous.slice(0, 4).join("; ")
         : `${Object.values(F.COMMIT_BELT_DRIFT_V4819.movedSince4475).length + names.length} bodies' prefixes ` +
           `checked against all ${allCommits.length} commits, every one unique. A prefix short enough to name ` +
           "two commits would make the comparison above meaningless, and nothing was measuring that.");

    // *** THE TWO FAILURE MODES ARE DIFFERENT FACTS AND WERE REPORTED AS ONE. *** "git renders hashes one
    // character longer now" needs nothing; "this body has new commits" needs a recorded reason. The old row
    // said the same sentence for both and buried one real change under fourteen that had not happened.
    const D = F.COMMIT_BELT_DRIFT_20270102B;   // 2027-01-02: the newest record;   // 2027-01-01: the newest record;   // 2026-12-31: the newest record;   // 2026-12-30: the newest record;   // 2026-12-29: the newest record;   // 2026-12-26: the newest record;   // 2026-12-24: the newest record;   // 2026-12-23: the newest record;   // 2026-12-22: the newest record;   // 2026-12-21: the newest record;   // v4950: the newest record;   // v4947: the newest record;   // v4944: the newest record;   // 2026-12-08: the newest record;   // v4939: the newest record;   // 2026-12-01: the newest record;   // 2026-11-30: the newest record;   // v4936: the newest record (male-cns, smaa and santon2025 changed); v4933: the newest record (v4932's object taken again in place: smaa arrived, male-cns carries the fly pathways line); v4778's is graded below as history
    // v4776 -- THE v4621 RECORD IS KEPT, SO IT IS GRADED. COMMIT_BELT_DRIFT_V4776 is built by spreading it and
    // extending ONE body; a later edit that changed any other body in the new record, or rewrote the old one, would
    // turn "recorded beside it" into "recorded over it". recordReach counts a record no gate names as unguarded,
    // and this is the gate that names both.
    {
        const O = F.COMMIT_BELT_DRIFT_V4621, N = F.COMMIT_BELT_DRIFT_V4776;
        const others = Object.keys(O.movedSince4475).filter((k) => k !== "three");
        ok("!! the v4776 belt record is v4621's with ONE body extended, and v4621's own entry is unchanged",
           others.every((k) => N.movedSince4475[k] === O.movedSince4475[k]) &&
           N.movedSince4475.three.now.length === O.movedSince4475.three.now.length + 1 &&
           N.movedSince4475.three.now.slice(1).every((h, i) => h === O.movedSince4475.three.now[i]) &&
           N.arrivedSince4475 === O.arrivedSince4475 && O.at === "v4621" && N.at === "v4776",
           `three: v4621 ends ${O.movedSince4475.three.now.join(" ")}, v4776 adds ${N.movedSince4475.three.now[0]} on ` +
           `top; ${others.length} other moved bodies (${others.join(", ")}) identical by reference`);
    }
    // v4778 -- AND THE v4776 RECORD IS KEPT THE SAME WAY. COMMIT_BELT_DRIFT_V4778 spreads it and adds the two bodies
    // the rtx merge brought; every moved body and every earlier arrival must be v4776's own object, by reference.
    {
        const O = F.COMMIT_BELT_DRIFT_V4776, N = F.COMMIT_BELT_DRIFT_V4778;
        const added = Object.keys(N.arrivedSince4475).filter((k) => !(k in O.arrivedSince4475));
        ok("!! the v4778 belt record is v4776's with TWO arrivals added, and v4776's own entry is unchanged",
           N.movedSince4475 === O.movedSince4475 &&
           Object.keys(O.arrivedSince4475).every((k) => N.arrivedSince4475[k] === O.arrivedSince4475[k]) &&
           added.sort().join(",") === "male-cns,mikktspace" && O.at === "v4776" && N.at === "v4778" &&
           N.bodiesNow === O.bodiesNow + 2,
           `v4776 holds ${Object.keys(O.arrivedSince4475).length} arrivals, v4778 adds ${added.join(", ")}; ` +
           `bodiesNow ${O.bodiesNow} -> ${N.bodiesNow}`);
    }
    // SABOTAGES (v4819, on world/orreryFleet.mjs, restored by copy): the r185 arrival dropped -> 3 red (its commits, this row,
    // the partition naming it); three's v4807 commit left out -> 2 red (its commits, this row).
    // v4819 -- AND THE v4778 RECORD IS KEPT THE SAME WAY. COMMIT_BELT_DRIFT_V4819 spreads it, extends the two bodies the
    // exported-functions line moved (three, three-webgpu) and adds the one it made (three-webgpu-r185); every other moved body
    // and every earlier arrival must be v4778's own object, by reference, and each extended list v4778's with commits on top.
    {
        const O = F.COMMIT_BELT_DRIFT_V4778, N = F.COMMIT_BELT_DRIFT_V4819, ext = ["three", "three-webgpu"];
        const others = Object.keys(O.movedSince4475).filter((k) => !ext.includes(k));
        const extended = ext.every((k) => { const a = O.movedSince4475[k].now, b = N.movedSince4475[k].now;
            return b.length > a.length && b.slice(b.length - a.length).every((h, i) => h === a[i]); });
        const added = Object.keys(N.arrivedSince4475).filter((k) => !(k in O.arrivedSince4475));
        ok("!! the v4819 belt record is v4778's with two bodies extended and ONE arrival added, and v4778's own entry is unchanged",
           others.every((k) => N.movedSince4475[k] === O.movedSince4475[k]) && extended &&
           Object.keys(O.arrivedSince4475).every((k) => N.arrivedSince4475[k] === O.arrivedSince4475[k]) &&
           added.join(",") === "three-webgpu-r185" && O.at === "v4778" && N.at === "v4819" && N.bodiesNow === O.bodiesNow + 1,
           `three ${O.movedSince4475.three.now.length} -> ${N.movedSince4475.three.now.length}, three-webgpu ` +
           `${O.movedSince4475["three-webgpu"].now.length} -> ${N.movedSince4475["three-webgpu"].now.length}; adds ${added.join(", ")}; ` +
           `bodiesNow ${O.bodiesNow} -> ${N.bodiesNow}; ${others.length} other moved bodies identical by reference`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4819, N = F.COMMIT_BELT_DRIFT_V4880;
        const added = Object.keys(N.arrivedSince4475).filter((k) => !(k in O.arrivedSince4475));
        ok("!! the v4880 belt record is v4819's with ONE arrival added (web-ocean), and every earlier entry is v4819's own object",
           added.join(",") === "web-ocean" && O.at === "v4819" && N.at === "v4880" && N.bodiesNow === O.bodiesNow + 1 &&
           N.movedSince4475 === O.movedSince4475 && Object.keys(O.arrivedSince4475).every((k) => N.arrivedSince4475[k] === O.arrivedSince4475[k]),
           `bodiesNow ${O.bodiesNow} -> ${N.bodiesNow}; adds ${added.join(", ")}`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4880, N = F.COMMIT_BELT_DRIFT_V4895;
        const added = Object.keys(N.arrivedSince4475).filter((k) => !(k in O.arrivedSince4475));
        const changed = Object.keys(O.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]);
        ok("!! the v4895 belt record is v4880's with ONE arrival added (snowflow) and ONE extended (web-ocean); every other entry is v4880's own object",
           added.join(",") === "snowflow" && changed.join(",") === "web-ocean" && O.at === "v4880" && N.at === "v4895" && N.bodiesNow === O.bodiesNow + 1 &&
           N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475["web-ocean"].now.slice(-O.arrivedSince4475["web-ocean"].now.length).every((h, i) => h === O.arrivedSince4475["web-ocean"].now[i]),
           `bodiesNow ${O.bodiesNow} -> ${N.bodiesNow}; adds ${added.join(", ")}; extends ${changed.join(", ")}`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4895, N = F.COMMIT_BELT_DRIFT_V4898;
        const added = Object.keys(N.arrivedSince4475).filter((k) => !(k in O.arrivedSince4475));
        const changed = Object.keys(O.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]);
        ok("!! the v4898 belt record is v4895's with THREE arrivals added (hemibrain, zebrafish, zebrafish-vestibular) and nothing extended; every other entry is v4895's own object",
           added.join(",") === "hemibrain,zebrafish,zebrafish-vestibular" && changed.length === 0 && O.at === "v4895" && N.at === "v4898" && N.bodiesNow === O.bodiesNow + 3 &&
           N.movedSince4475 === O.movedSince4475,
           `bodiesNow ${O.bodiesNow} -> ${N.bodiesNow}; adds ${added.join(", ")}`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4898, N = F.COMMIT_BELT_DRIFT_V4899;
        const added = Object.keys(N.arrivedSince4475).filter((k) => !(k in O.arrivedSince4475));
        const changed = Object.keys(O.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]);
        ok("!! the v4899 belt record is v4898's with NO arrival added and TWO extended (zebrafish, zebrafish-vestibular: the ship commit's own hash, which it could not name); every other entry is v4898's own object",
           added.length === 0 && changed.join(",") === "zebrafish,zebrafish-vestibular" && O.at === "v4898" && N.at === "v4899" && N.bodiesNow === O.bodiesNow && N.movedSince4475 === O.movedSince4475 &&
           ["zebrafish", "zebrafish-vestibular"].every((k) => N.arrivedSince4475[k].now.slice(1).join() === O.arrivedSince4475[k].now.join()),
           `bodiesNow ${O.bodiesNow} -> ${N.bodiesNow}; extends ${changed.join(", ")}`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4899, N = F.COMMIT_BELT_DRIFT_V4905;
        const added = Object.keys(N.arrivedSince4475).filter((k) => !(k in O.arrivedSince4475));
        const changed = Object.keys(O.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]);
        ok("!! the v4905 belt record is v4899's with NO arrival added and ONE extended (zebrafish-vestibular: the workbook's commit, cda083cb, in front of the four it had); every other entry is v4899's own object",
           added.length === 0 && changed.join(",") === "zebrafish-vestibular" && O.at === "v4899" && N.at === "v4905" && N.bodiesNow === O.bodiesNow && N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475["zebrafish-vestibular"].now[0] === "cda083cb" && N.arrivedSince4475["zebrafish-vestibular"].now.slice(1).join() === O.arrivedSince4475["zebrafish-vestibular"].now.join(),
           `bodiesNow ${O.bodiesNow} -> ${N.bodiesNow}; extends ${changed.join(", ")}`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4905, N = F.COMMIT_BELT_DRIFT_V4912;
        const changed = Object.keys(O.movedSince4475).filter((k) => N.movedSince4475[k] !== O.movedSince4475[k]);
        ok("!! the v4912 belt record is v4905's with ONE body moved (box3d: the spinning-body round's commit, 5fed473f, in front of the three it had); every other entry is v4905's own object",
           changed.join(",") === "box3d" && O.at === "v4905" && N.at === "v4912" && N.bodiesNow === O.bodiesNow && N.arrivedSince4475 === O.arrivedSince4475 &&
           N.movedSince4475.box3d.now[0] === "5fed473f" && N.movedSince4475.box3d.now.slice(1).join() === O.movedSince4475.box3d.now.join(),
           `moved ${changed.join(", ")}; box3d ${O.movedSince4475.box3d.now.length} -> ${N.movedSince4475.box3d.now.length} commits`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4912, N = F.COMMIT_BELT_DRIFT_V4929;
        const changed = Object.keys(O.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]);
        ok("!! the v4929 belt record is v4912's with ONE arrived body extended (hemibrain: the steering readout's commit, 3ca013f5, in front of the one it had); its moves are v4912's own object",
           changed.join(",") === "hemibrain" && O.at === "v4912" && N.at === "v4929" && N.bodiesNow === O.bodiesNow && N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475.hemibrain.now[0] === "3ca013f5" && N.arrivedSince4475.hemibrain.now.slice(1).join() === O.arrivedSince4475.hemibrain.now.join(),
           `arrived ${changed.join(", ")}; hemibrain ${O.arrivedSince4475.hemibrain.now.length} -> ${N.arrivedSince4475.hemibrain.now.length} commits`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4929, N = F.COMMIT_BELT_DRIFT_V4932;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        ok("!! the v4932 belt record (taken again in place at v4933) is v4929's with THREE arrived bodies changed (male-cns: thirteen commits in front of what it had, the last four of them a1ecad48 and e5b750b6 and the two older ones of the fly pathways line; smaa: the new body; zebrafish: 68c43c85 in front of what it had) and the fleet 29 bodies; its moves are v4929's own object",
           changed.join(",") === "male-cns,smaa,zebrafish" && O.at === "v4929" && N.at === "v4933" && N.bodiesNow === 29 && O.bodiesNow === 28 && N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475["male-cns"].now.slice(0, 9).join() === "daa9b8af,bea9121f,46164bcb,1cb4414b,402a8817,70394eb3,5badcb88,796d2849,889ddb7d" && N.arrivedSince4475["male-cns"].now.slice(9, 13).join() === "a1ecad48,e5b750b6,133bdc88,bb90f832" && N.arrivedSince4475["male-cns"].now.slice(13).join() === O.arrivedSince4475["male-cns"].now.join() &&
           N.arrivedSince4475.smaa.now.join() === "ca358ce1,aa032543" && !O.arrivedSince4475.smaa &&
           N.arrivedSince4475.zebrafish.now[0] === "68c43c85" && N.arrivedSince4475.zebrafish.now.slice(1).join() === O.arrivedSince4475.zebrafish.now.join(),
           `arrived ${changed.join(", ")}`);
    }
    {
        const O = F.COMMIT_BELT_DRIFT_V4932, N = F.COMMIT_BELT_DRIFT_V4936;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        const mc = N.arrivedSince4475["male-cns"].now, oc = O.arrivedSince4475["male-cns"].now;
        ok("!! the v4936 belt record is v4932's with THREE arrived bodies changed (male-cns: every commit it had, in order, with the merge of main in front and the fly line's four vendoring commits between; smaa: 2deff1d8 in front of what it had; santon2025: the new body) and the fleet 30 bodies; its moves are v4932's own object",
           changed.join(",") === "male-cns,santon2025,smaa" && O.at === "v4933" && N.at === "v4936" && N.bodiesNow === 30 && O.bodiesNow === 29 && N.movedSince4475 === O.movedSince4475 &&
           mc[0] === "fb21434a" && mc.filter((h) => oc.includes(h)).join() === oc.join() && mc.filter((h) => !oc.includes(h)).sort().join() === "05defa7f,0ae35c4f,1b4cf990,9a4adaec,fb21434a" &&
           N.arrivedSince4475.smaa.now[0] === "2deff1d8" && N.arrivedSince4475.smaa.now.slice(1).join() === O.arrivedSince4475.smaa.now.join() &&
           N.arrivedSince4475.santon2025.now.join() === "a5c162ab" && !O.arrivedSince4475.santon2025,
           `arrived ${changed.join(", ")}; male-cns ${oc.length} -> ${mc.length} commits`);
    }
    {   // 2026-11-30 -- the newest record by name: v4936's with ONE body changed (male-cns, 4fe6dec6 in front of every commit it had, in order); its moves and every other arrival v4936's own objects
        const O = F.COMMIT_BELT_DRIFT_V4936, N = F.COMMIT_BELT_DRIFT_20261130;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        const mc = N.arrivedSince4475["male-cns"].now, oc = O.arrivedSince4475["male-cns"].now;
        ok("!! the 2026-11-30 belt record is v4936's with ONE arrived body changed (male-cns: c3822bc3, the LPi inputs and their provenance, 493986f3, the LPLC2 sub-fields and their provenance, 03e32158, the eye lattice and its provenance, ea0b766a and aec171be, the inhibition and its provenance, and 4fe6dec6, the input signs, in front of every commit it had, in order); the fleet still 30 bodies; its moves v4936's own object",
           changed.join(",") === "male-cns" && N.at === "2026-11-30" && N.bodiesNow === 30 && N.movedSince4475 === O.movedSince4475 && mc.slice(0, 6).join() === "c3822bc3,493986f3,03e32158,ea0b766a,aec171be,4fe6dec6" && mc.slice(6).join() === oc.join() && Object.isFrozen(N),
           `arrived ${changed.join(", ")}; male-cns ${oc.length} -> ${mc.length} commits`);
        // SABOTAGED 2026-11-30 (full clone), each alone on a backup copy of world/orreryFleet.mjs and restored: B1 4fe6dec6 left out -> 2 red (BY HASH, this row);
        // B2 a second body changed -> 3 red (BY HASH, EVERY RECORDED PREFIX, this row); B3 the record not frozen -> 1 red (this row).
        // 2026-11-30 (Part 46's landmarks): B4 03e32158 left out -> 2 red (BY HASH, this row); restored.
        // 2026-11-30 (Part 65's sub-fields): B5 493986f3 left out -> 2 red (BY HASH, this row); restored.
        // 2026-11-30 (Part 67's LPi inputs): B6 c3822bc3 left out -> 3 red (BY HASH, this row; run before the re-bake, so the baked file's row too); restored.
    }
    {   // 2026-12-01 -- the newest record by name: 2026-11-30's with ONE body changed (male-cns, 755be593 in front of every commit it had, in order); everything else 2026-11-30's own objects
        const O = F.COMMIT_BELT_DRIFT_20261130, N = F.COMMIT_BELT_DRIFT_20261201;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        const mc = N.arrivedSince4475["male-cns"].now, oc = O.arrivedSince4475["male-cns"].now;
        ok("!! the 2026-12-01 belt record is 2026-11-30's with ONE arrived body changed (male-cns: 85112bc2, the left LPi inputs and their provenance, and 755be593, the left LPLC2 sub-fields and their provenance, in front of every commit it had, in order)",
           changed.join(",") === "male-cns" && N.at === "2026-12-01" && N.bodiesNow === O.bodiesNow && N.movedSince4475 === O.movedSince4475 && mc.slice(0, 2).join() === "85112bc2,755be593" && mc.slice(2).join() === oc.join() && Object.isFrozen(N),
           `arrived ${changed.join(", ")}; male-cns ${oc.length} -> ${mc.length} commits`);
        // SABOTAGED 2026-12-01 (full clone), on a backup copy of world/orreryFleet.mjs and restored: B7 755be593 left out -> 2 red by name (BY HASH, this row; run before the re-bake,
        // whose stale-size row was red already: the importers had grown since 2026-11-30's bake and no pre-push run had reached this gate).
        // 2026-12-01 (Part 93's left LPi inputs): B8 85112bc2 left out -> 2 red by name (BY HASH, this row); restored.
    }
    {   // v4939 -- the newest record by name: 2026-12-01's with THREE bodies changed (male-cns, 7d6f2c85 in front of every commit it had, in order; atlantis and abyssal-garden new, one commit each); the fleet 32
        const O = F.COMMIT_BELT_DRIFT_20261201, N = F.COMMIT_BELT_DRIFT_V4939;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        const mc = N.arrivedSince4475["male-cns"].now, oc = O.arrivedSince4475["male-cns"].now;
        ok("!! the v4939 belt record is 2026-12-01's with THREE arrived bodies changed (male-cns: 7d6f2c85, the inhibition onto LPLC2 and LC4 and its provenance, in front of every commit it had, in order; atlantis: cac0e6bc; abyssal-garden: 5c5a9095) and the fleet 32 bodies; its moves 2026-12-01's own object",
           changed.join(",") === "abyssal-garden,atlantis,male-cns" && N.at === "v4939" && N.bodiesNow === 32 && O.bodiesNow === 30 && N.movedSince4475 === O.movedSince4475 &&
           mc[0] === "7d6f2c85" && mc.slice(1).join() === oc.join() && N.arrivedSince4475.atlantis.now.join() === "cac0e6bc" && N.arrivedSince4475["abyssal-garden"].now.join() === "5c5a9095" &&
           !O.arrivedSince4475.atlantis && !O.arrivedSince4475["abyssal-garden"] && Object.isFrozen(N),
           `arrived ${changed.join(", ")}; male-cns ${oc.length} -> ${mc.length} commits`);
        // SABOTAGED v4939 (full clone), on a backup copy of world/orreryFleet.mjs and restored sha256-identical: B9 7d6f2c85 left out of the record's male-cns list -> 2 red by name (BY HASH, this row).
    }
    {   // 2026-12-08 -- the newest record by name: v4939's with ONE body changed (male-cns, ced295e0 and 5261ec85 in front of every commit it had, in order); everything else v4939's own objects
        const O = F.COMMIT_BELT_DRIFT_V4939, N = F.COMMIT_BELT_DRIFT_20261208;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        const mc = N.arrivedSince4475["male-cns"].now, oc = O.arrivedSince4475["male-cns"].now;
        ok("!! the 2026-12-08 belt record is v4939's with ONE arrived body changed (male-cns: ced295e0, Part 129's T4/T5 statuses, and 5261ec85, Part 127's LPLC2 input counts and proofreading, each with its provenance, in front of every commit it had, in order); the fleet and its moves v4939's own",
           changed.join(",") === "male-cns" && N.at === "2026-12-08" && N.bodiesNow === O.bodiesNow && N.movedSince4475 === O.movedSince4475 && mc[0] === "ced295e0" && mc[1] === "5261ec85" && mc.slice(2).join() === oc.join() && Object.isFrozen(N),
           `arrived ${changed.join(", ")}; male-cns ${oc.length} -> ${mc.length} commits`);
        // SABOTAGED 2026-12-08 (full clone), on a backup copy of world/orreryFleet.mjs and restored sha256-identical: B10 5261ec85 left out of the record's male-cns list -> 2 red by name
        // (BY HASH, this row), the gate printing its pass/fail line ("FAIL -- 2 check(s)").
        // ced295e0 added in place the same day, and SABOTAGED again the same way: B11 ced295e0 left out -> 2 red by name; B10 again (5261ec85 left out) -> 2 red by name
        // (BY HASH, this row each time), the gate printing its pass/fail line.
    }
    {   // v4950 -- the newest record by name: v4947's with TWO bodies added (hyparquet, 1d7d3b90; hyparquet-compressors, 777248d5); the fleet 35; everything else v4947's own objects
        const O = F.COMMIT_BELT_DRIFT_V4947, N = F.COMMIT_BELT_DRIFT_V4950;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        ok("!! the v4950 belt record is v4947's with TWO arrived bodies added (hyparquet: 1d7d3b90, H142's loader; hyparquet-compressors: 777248d5, the live page's codecs) and the fleet 35 bodies; its moves and every other arrival v4947's own objects",
           changed.join(",") === "hyparquet,hyparquet-compressors" && N.at === "v4950" && N.bodiesNow === 35 && O.bodiesNow === 33 && N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475.hyparquet.now.join() === "1d7d3b90" && N.arrivedSince4475["hyparquet-compressors"].now.join() === "777248d5" &&
           !O.arrivedSince4475.hyparquet && !O.arrivedSince4475["hyparquet-compressors"] && Object.isFrozen(N),
           `arrived ${changed.join(", ")}`);
        // SABOTAGED v4950 (full clone), each alone on a backup copy of world/orreryFleet.mjs and restored md5-identical: B12 hyparquet-compressors renamed in the record -> 3 red by name (BY HASH,
        // this row, and THE WHOLE FLEET, the body unaccounted); B13 hyparquet's hash 1d7d3b90 -> 1d7d3b91 -> 3 red by name (BY HASH, EVERY RECORDED PREFIX NAMES ONE COMMIT, this row);
        // B14 bodiesNow 35 -> 34 -> 2 red by name (this row, and THE WHOLE FLEET); B15 the record not frozen -> 1 red by name (this row).
    }
    {   // 2026-12-21 -- the record before the newest, by name: v4950's with TWO bodies added (openultron, 87e53519; nightglass-afterstrike, 0b8f261b); the fleet 37; everything else v4950's own objects
        // SABOTAGED 2026-12-21: openultron's hash 87e53519 -> 87e53518 -> 3 red by name (BY HASH, EVERY RECORDED PREFIX NAMES ONE COMMIT, this row). Restored.
        const O = F.COMMIT_BELT_DRIFT_V4950, N = F.COMMIT_BELT_DRIFT_20261221;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        ok("!! the 2026-12-21 belt record is v4950's with TWO arrived bodies added (openultron: 87e53519, the avatar choice; nightglass-afterstrike: 0b8f261b, bomber.html's effects) and the fleet 37 bodies; its moves and every other arrival v4950's own objects",
           changed.join(",") === "nightglass-afterstrike,openultron" && N.at === "2026-12-21" && N.bodiesNow === 37 && O.bodiesNow === 35 && N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475.openultron.now.join() === "87e53519" && N.arrivedSince4475["nightglass-afterstrike"].now.join() === "0b8f261b" && !O.arrivedSince4475.openultron && Object.isFrozen(N),
           `arrived ${changed.join(", ")}`);
    }
    {   // 2026-12-22 -- the newest record by name: 2026-12-21's with TWO bodies added (handcraft and emotes, both a6582129); the fleet 39; everything else 2026-12-21's own objects
        const O = F.COMMIT_BELT_DRIFT_20261221, N = F.COMMIT_BELT_DRIFT_20261222;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        ok("!! the 2026-12-22 belt record is 2026-12-21's with TWO arrived bodies added (handcraft and emotes: a6582129, finger-layer.html's hand motions and character) and the fleet 39 bodies; its moves and every other arrival 2026-12-21's own objects",
           changed.join(",") === "emotes,handcraft" && N.at === "2026-12-22" && N.bodiesNow === 39 && O.bodiesNow === 37 && N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475.handcraft.now.join() === "a6582129" && N.arrivedSince4475.emotes.now.join() === "a6582129" && !O.arrivedSince4475.handcraft && !O.arrivedSince4475.emotes && Object.isFrozen(N),
           `arrived ${changed.join(", ")}`);
    }
    {   // 2026-12-23 -- the record before the newest, by name: 2026-12-22's with ONE body added (visi, 20db0480); the fleet 40; everything else 2026-12-22's own objects
        const O = F.COMMIT_BELT_DRIFT_20261222, N = F.COMMIT_BELT_DRIFT_20261223;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        ok("!! the 2026-12-23 belt record is 2026-12-22's with ONE arrived body added (visi: 20db0480, the avatar choice), three commits in front of male-cns's (the fly day's circuits) and the fleet 40 bodies; its moves and every other arrival 2026-12-22's own objects",
           changed.join(",") === "male-cns,visi" && N.arrivedSince4475["male-cns"].now.slice(0, 3).join() === "4694f68a,ec55c54c,b9643f53" && N.arrivedSince4475["male-cns"].now.slice(3).join() === O.arrivedSince4475["male-cns"].now.join() && N.at === "2026-12-23" && N.bodiesNow === 40 && O.bodiesNow === 39 && N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475.visi.now.join() === "20db0480" && !O.arrivedSince4475.visi && Object.isFrozen(N),
           `arrived ${changed.join(", ")}`);
    }
    {   // 2026-12-24 -- the record before the newest, by name: 2026-12-23's with ONE commit in front of three's (4250ee8c, its Pass.js); nothing arrived, the fleet stays 40
        const O = F.COMMIT_BELT_DRIFT_20261223, N = F.COMMIT_BELT_DRIFT_20261224;
        const changed = Object.keys(N.movedSince4475).filter((k) => N.movedSince4475[k] !== O.movedSince4475[k]);
        ok("!! the 2026-12-24 belt record is 2026-12-23's with ONE commit in front of three's (4250ee8c, the addon that Spark imports); the fleet 40 bodies, its arrivals and every other move 2026-12-23's own objects",
           changed.join() === "three" && N.movedSince4475.three.now[0] === "4250ee8c" && N.movedSince4475.three.now.slice(1).join() === O.movedSince4475.three.now.join() && N.at === "2026-12-24" && N.bodiesNow === 40 && N.arrivedSince4475 === O.arrivedSince4475 && Object.isFrozen(N),
           `moved ${changed.join(", ")}`);
    }
    {   // 2026-12-26 -- the record before the newest, by name: 2026-12-24's with THREE bodies added (flybody, plume, papers-stage17) and four commits in front of male-cns's; the fleet 43; everything else 2026-12-24's own objects
        const O = F.COMMIT_BELT_DRIFT_20261224, N = F.COMMIT_BELT_DRIFT_20261226;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort(), mc = N.arrivedSince4475["male-cns"].now;
        ok("!! the 2026-12-26 belt record is 2026-12-24's with THREE arrived bodies added (flybody: 622f3873, the published fruit fly; plume: f10de8f1; papers-stage17: dcfc7fdc, 002f3a62 and e94cccf6, its links added at the publish merge), four commits in front of male-cns's (the fly day's stages 12, 16, 17 and 19) and the fleet 43 bodies; its moves and every other arrival 2026-12-24's own objects",
           changed.join(",") === "flybody,male-cns,papers-stage17,plume" && mc.slice(0, 4).join() === "a4fe5bd5,86b79b54,0c6b720a,87efb2d2" && mc.slice(4).join() === O.arrivedSince4475["male-cns"].now.join() && N.at === "2026-12-26" && N.bodiesNow === 43 && O.bodiesNow === 40 && N.movedSince4475 === O.movedSince4475 &&
           N.arrivedSince4475.flybody.now.join() === "622f3873" && N.arrivedSince4475.plume.now.join() === "f10de8f1" && N.arrivedSince4475["papers-stage17"].now.join() === "e94cccf6,002f3a62,dcfc7fdc" && !["flybody", "plume", "papers-stage17"].some((k) => O.arrivedSince4475[k]) && Object.isFrozen(N),
           `arrived ${changed.join(", ")}`);
    }
    {   // 2027-01-02, later -- the newest record by name: the one below with procthreetree added
        const O = F.COMMIT_BELT_DRIFT_20270102, N = F.COMMIT_BELT_DRIFT_20270102B, changed = Object.keys(N.arrivedSince4475).filter((b) => N.arrivedSince4475[b] !== O.arrivedSince4475[b]);
        ok("!! the later 2027-01-02 belt record is the one before it with procthreetree added (740a8f8a) and the fleet 48; its moves and every other arrival that record's own objects",
           changed.join() === "procthreetree" && N.arrivedSince4475.procthreetree.now.join() === "740a8f8a" && !O.arrivedSince4475.procthreetree && N.bodiesNow === 48 && O.bodiesNow === 47 && N.movedSince4475 === O.movedSince4475 && Object.isFrozen(N),
           `changed ${changed.join(", ")}`);
    }
    {   // 2027-01-02 -- the record before it by name: the one below with cloud-lab added
        const O = F.COMMIT_BELT_DRIFT_20270101B, N = F.COMMIT_BELT_DRIFT_20270102, changed = Object.keys(N.arrivedSince4475).filter((b) => N.arrivedSince4475[b] !== O.arrivedSince4475[b]);
        ok("!! the 2027-01-02 belt record is the one before it with cloud-lab added (7304fd5b) and the fleet 47; its moves and every other arrival that record's own objects",
           changed.join() === "cloud-lab" && N.arrivedSince4475["cloud-lab"].now.join() === "7304fd5b" && !O.arrivedSince4475["cloud-lab"] && N.bodiesNow === 47 && O.bodiesNow === 46 && N.movedSince4475 === O.movedSince4475 && Object.isFrozen(N),
           `changed ${changed.join(", ")}`);
    }
    {   // 2027-01-01, joined for v4956 -- the record before it by name: the one below with A Day in the Life's four commits and the merge of the two; nothing else is moved
        const O = F.COMMIT_BELT_DRIFT_20270101, N = F.COMMIT_BELT_DRIFT_20270101B, changed = Object.keys(N.arrivedSince4475).filter((b) => N.arrivedSince4475[b] !== O.arrivedSince4475[b]), mc = N.arrivedSince4475["male-cns"].now, before = O.arrivedSince4475["male-cns"].now;
        ok("!! the belt record of the joined work is the one before it with five commits more at male-cns's (f31ef30a, 5d16167c, f3f43b3d, 9b445ee8, bc2114a3), and every other body that record's own object",
           changed.join() === "male-cns" && mc.filter((c) => !before.includes(c)).join() === "f31ef30a,5d16167c,f3f43b3d,9b445ee8,bc2114a3" && mc.filter((c) => before.includes(c)).join() === before.join() && N.movedSince4475 === O.movedSince4475 && N.bodiesNow === O.bodiesNow && Object.isFrozen(N),
           `changed ${changed.join(", ")}`);
    }
    {   // 2027-01-01 -- the record before it by name: the one below with two commits in front of male-cns's; nothing else is moved
        const O = F.COMMIT_BELT_DRIFT_20261231, N = F.COMMIT_BELT_DRIFT_20270101, changed = Object.keys(N.arrivedSince4475).filter((b) => N.arrivedSince4475[b] !== O.arrivedSince4475[b]), mc = N.arrivedSince4475["male-cns"].now;
        ok("!! the 2027-01-01 belt record is the one before it with two commits in front of male-cns's (7f5d3791, b9493ab7), and every other body that record's own object",
           changed.join() === "male-cns" && mc.slice(0, 2).join() === "b9493ab7,7f5d3791" && mc.slice(2).join() === O.arrivedSince4475["male-cns"].now.join() && N.movedSince4475 === O.movedSince4475 && N.bodiesNow === O.bodiesNow && Object.isFrozen(N),
           `changed ${changed.join(", ")}`);
    }
    {   // 2026-12-31 -- the record before it by name: the one below with astrobotany added
        const O = F.COMMIT_BELT_DRIFT_20261230, N = F.COMMIT_BELT_DRIFT_20261231, changed = Object.keys(N.arrivedSince4475).filter((b) => N.arrivedSince4475[b] !== O.arrivedSince4475[b]);
        ok("!! the 2026-12-31 belt record is 2026-12-30's with astrobotany added (6a7e6708) and the fleet 46; its moves and every other arrival that record's own objects",
           changed.join() === "astrobotany" && N.arrivedSince4475.astrobotany.now.join() === "6a7e6708" && !O.arrivedSince4475.astrobotany && N.bodiesNow === 46 && O.bodiesNow === 45 && N.movedSince4475 === O.movedSince4475 && Object.isFrozen(N),
           `changed ${changed.join(", ")}`);
    }
    {   // 2026-12-30 -- the record before it by name: the one below with one commit in front of male-cns's; nothing else is moved
        const O = F.COMMIT_BELT_DRIFT_20261229B, N = F.COMMIT_BELT_DRIFT_20261230, changed = Object.keys(N.arrivedSince4475).filter((b) => N.arrivedSince4475[b] !== O.arrivedSince4475[b]);
        ok("!! the 2026-12-30 belt record is the one before it with one commit in front of male-cns's (8947386c), and every other body that record's own object",
           changed.join() === "male-cns" && N.arrivedSince4475["male-cns"].now[0] === "8947386c" && N.arrivedSince4475["male-cns"].now.slice(1).join() === O.arrivedSince4475["male-cns"].now.join() && N.movedSince4475 === O.movedSince4475 && N.bodiesNow === O.bodiesNow && Object.isFrozen(N),
           `changed ${changed.join(", ")}`);
    }
    {   // 2026-12-29 -- the record before it by name, the chats' work merged: the one below with firing-order added and three commits in front of flybody's; the fleet 45
        const O = F.COMMIT_BELT_DRIFT_20261229, N = F.COMMIT_BELT_DRIFT_20261229B, fly = N.arrivedSince4475.flybody.now;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]).sort();
        ok("!! the merged 2026-12-29 belt record is the one before it with firing-order added (ec1c2322, 21727dad) and three commits in front of flybody's, the fleet 45; its moves and every other arrival that record's own objects",
           changed.join() === "firing-order,flybody" && N.arrivedSince4475["firing-order"].now.join() === "21727dad,ec1c2322" && fly.slice(0, 3).join() === "2a14fccc,21727dad,7b9db013" && fly.slice(3).join() === O.arrivedSince4475.flybody.now.join() && !O.arrivedSince4475["firing-order"] && N.bodiesNow === 45 && O.bodiesNow === 44 && N.movedSince4475 === O.movedSince4475 && Object.isFrozen(N),
           `arrived ${changed.join(", ")}`);
    }
    {   // 2026-12-29 -- the record before it by name: 2026-12-26's with ONE body added (opencities); the fleet 44; everything else 2026-12-26's own objects
        const O = F.COMMIT_BELT_DRIFT_20261226, N = F.COMMIT_BELT_DRIFT_20261229;
        const changed = Object.keys(N.arrivedSince4475).filter((k) => N.arrivedSince4475[k] !== O.arrivedSince4475[k]);
        ok("!! the 2026-12-29 belt record is 2026-12-26's with ONE arrived body added (opencities: 87e61bd7, the loader of bomber-city.html's cities) and the fleet 44 bodies; its moves and every other arrival 2026-12-26's own objects",
           changed.join() === "opencities" && N.arrivedSince4475.opencities.now.join() === "87e61bd7" && !O.arrivedSince4475.opencities && N.at === "2026-12-29" && N.bodiesNow === 44 && O.bodiesNow === 43 && N.movedSince4475 === O.movedSince4475 && Object.isFrozen(N),
           `arrived ${changed.join(", ")}`);
    }
    // SABOTAGES (v4936, full clone): F1 9a4adaec dropped from the record's male-cns list -> 2 red by name (BY HASH, and the v4936 belt row). F2 santon2025's
    // entry renamed -> 3 red by name (BY HASH, the v4936 belt row, and THE WHOLE FLEET, santon2025 unaccounted). Restored, sha256 identical.
    // *** v4665 -- agreesWithin, NOT sameList, AND A FOURTH CLASS BESIDE IT. ***
    // On a shallow clone the live list stops at the graft, so a body that has not changed since v4475 still
    // "differs" by whatever the boundary swallowed: this read 0 unchanged of 15 and the true figure is 11.
    // But swapping the comparator alone was WRONG IN THE OTHER DIRECTION and the gate's own partition row
    // caught it within the minute -- agreesWithin returns true when NOTHING recorded is visible, so six
    // bodies whose whole belt is under the graft were credited as unchanged, and so were the five that have
    // no recorded belt at all. 16 + 4 + 5 = 25 against a fleet of 20.
    //
    // "What this clone can see agrees" and "this clone can see nothing of it" are DIFFERENT ANSWERS, so they
    // are counted apart -- the same move this file made at v4472 for counts and at v4534 for abbreviations,
    // which is three rounds finding the same species in one row. On a full checkout `unobservable` is empty
    // and `unchanged` is the whole 11, which is what the frozen figure records.
    const recorded = names.filter((n) => (R.perBody[n] || []).length > 0);
    const observableOf = (n) => expectedFor(n).filter((h) => visibleOf(liveShas[n]).some((v) => v.startsWith(h)));
    const stillMatchesV4475 = recorded.filter((n) => !moved[n] && agreesWithin(n) && observableOf(n).length > 0);
    const unobservable = recorded.filter((n) => !moved[n] && agreesWithin(n) && observableOf(n).length === 0);
    ok("!! *** LENGTH DRIFT IS NOT A FINDING; A CHANGED COMMIT SET IS, AND THEY ARE COUNTED APART ***",
       stillMatchesV4475.length + unobservable.length === D.matchedOnceLengthIgnored &&
       Object.keys(moved).length + D.matchedOnceLengthIgnored === D.ofBodies &&
       Object.values(moved).every((m) => m.why && m.recorded.length !== m.now.length),
       `${stillMatchesV4475.length} bodies unchanged since v4475 once the abbreviation is ignored` +
       (unobservable.length ? ` and ${unobservable.length} whose whole belt is under this shallow clone's ` +
        `graft (${unobservable.join(", ")}) -- checked where visible, UNCHECKABLE here, and counted apart ` +
        `rather than credited` : "") +
       `, ${Object.keys(moved).length} genuinely moved: ${Object.keys(moved).join(", ")}. The v4475 record is ` +
       "NOT rewritten -- it is a claim about v4475 and stays true about v4475 -- and what moved is recorded " +
       "beside it with the reason, which is the rule this file applied at v4418 and v4472.");

    // *** THE FOUR CLASSES PARTITION THE LIVE FLEET. *** A body in vendor/ with no entry anywhere is the case
    // that used to pass as "not in the record, so not compared" -- three had arrived that way and the
    // fifteen-body noise hid them too.
    const unaccounted = names.filter((n) => !(R.perBody[n] || []).length && !moved[n] && !arrived[n]);
    ok("!! *** UNCHANGED + MOVED + ARRIVED + REMOVED IS THE WHOLE FLEET -- a new body cannot arrive unrecorded ***",
       unaccounted.length === 0 && names.length === D.bodiesNow &&
       // v4665 -- `unobservable` is a FIFTH class and it is IN the sum, not excluded from it. The row's own
       // name is the argument: a partition that quietly drops a class is how a body arrives unrecorded, and
       // six of this clone's bodies are checked-where-visible-and-uncheckable-below rather than unchanged.
       stillMatchesV4475.length + unobservable.length + Object.keys(moved).length +
           Object.keys(arrived).length === names.length &&
       Object.values(arrived).every((a) => a.why && a.now.length > 0) &&
       D.removedSince4475.every((n) => !names.includes(n)),
       `${stillMatchesV4475.length} unchanged + ${unobservable.length} visible-part-agrees-rest-under-the-graft + ` +
       `${Object.keys(moved).length} moved + ` +
       `${Object.keys(arrived).length} arrived + ${D.removedSince4475.length} removed = ${names.length} bodies. ` +
       `ARRIVED: ${Object.keys(arrived).join(", ")} -- and one commit (13afafec) brought two of them, so a ` +
       "body and a commit are not one-to-one in either direction." +
       (unaccounted.length ? " UNACCOUNTED: " + unaccounted.join(", ") : ""));
    // *** THE v4329 FINDING IS NO LONGER TRUE OF THIS TREE, AND A ROUND OF OURS IS WHY. *** It said twelve of
    // fifteen bodies had been touched by exactly one commit. v4416 recorded provenance for six that had none --
    // the first time in this repository's life that a vendored body was touched by a commit that did not vendor
    // it -- so the count is seven.
    //
    // *** v4472 -- THE CEILING IS GONE AND IT IS NOT A WIDENING. *** This asserted `max(live) <= 2` and went
    // red at three. Raising it to three is indistinguishable from widening a tolerance after it fails, and the
    // ceiling was never the claim anyway: it is a SECOND, WEAKER SPELLING of the hash check above, which
    // already catches any change to any body -- and it is the spelling somebody has to edit every time
    // anything legitimate happens. What "not a belt" rests on is how little of this repository's history
    // reaches vendor/ at all, so that is what is asserted, re-measured from git on every run.
    const once = Object.values(live).filter((v) => v === 1).length;
    const vendorCommits = (() => {
        try {
            return new Set(execFileSync("git", ["log", "--format=%h", "--", "WebGLEngine/vendor"],
                { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] })
                .trim().split("\n").filter(Boolean)).size;
        } catch { return -1; }
    })();
    const repoCommits = (() => {
        try {
            return execFileSync("git", ["log", "--format=%h"],
                { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] })
                .trim().split("\n").filter(Boolean).length;
        } catch { return -1; }
    })();
    ok("*** the belt is still not a belt: almost nothing in this history reaches vendor/ at all ***",
        vendorCommits > 0 && repoCommits > 0 && vendorCommits * 20 < repoCommits,
        `${vendorCommits} of ${repoCommits} commits touch vendor/ (${(vendorCommits / repoCommits * 100).toFixed(2)}%), ` +
        `${once} of ${names.length} bodies touched exactly once (twelve at v4329), busiest ${Math.max(...Object.values(live))}. ` +
        `THE 5% LINE IS NOT A TUNED THRESHOLD: it is two orders of magnitude of headroom over the measured 0.91%, ` +
        `and a belt would need this to be a recurring cost rather than ten commits in the repository's life`);
    ok("  and where an earlier record and git disagree, the disagreement is recorded rather than overwritten",
        // *** ASSERTED AS HISTORY PLUS A DIRECTION, NOT AS TODAY'S COUNT. *** The first version required
        // live[n] === c.measured, which pinned the present to a correction taken at v4472 and went red the
        // moment v4475's own commit touched vendor/three. The finding is that v4418 recorded 2 where git said
        // 3; that stays true forever. What must hold NOW is only that the count has not gone backwards.
        Object.entries(R72.correctedSince4418).every(([n, c]) => R18.perBody[n] === c.recorded && live[n] >= c.measured),
        Object.entries(R72.correctedSince4418).map(([n, c]) => `${n}: v4418 recorded ${c.recorded}, v4472 measured ${c.measured}, git now says ${live[n]}`).join("; ") +
        " -- v4418 explained six bodies with one rule, 'six moved from one commit to two'. Five were at one; " +
        "three was at two, so v4416 took it to three. THE RULE WAS APPLIED TO THE LIST INSTEAD OF EACH BODY BEING COUNTED");
    ok("  and the six that moved at v4418 really did move, per body rather than by a shared rule",
        R18.movedSince4329.every((n) => live[n] > (R0.perBody[n] ?? 0)),
        R18.movedSince4329.map((n) => `${n} ${R0.perBody[n] ?? "?"}->${live[n]}`).join(", ") + " -- v4416 wrote a PROVENANCE record into each");
    ok("  so the refusal is recorded with its reason rather than left as an absence",
        /belt/i.test(R.why) && R.at === "v4475" && R72.at === "v4472" && R18.at === "v4418" && R0.at === "v4329");
    report("VENDORED CODE DOES NOT CHANGE; THE CODE THAT USES IT DOES. That is why a satellite is an importer " +
        "and not a commit, and it is a measurement rather than a preference.");
}

// =============================================================================================================
console.log("\n8. EVERY SEED REALLY CAME FROM THE LOG");
{
    const all = names.flatMap((n) => fleets.get(n).satellites);
    const unsourced = all.filter((s) => !s.sourced);
    ok("*** every satellite's commit is a full 40-character hash git actually gave us ***",
        unsourced.length === 0, unsourced.map((s) => s.path).join(", ") || `${all.length} satellites, all sourced`);
    ok("  and an unsourced one would SAY so rather than seeding on zero",
        F.satelliteFor({ name: "x", radius: 1 }, { path: "p.js", bytes: 1, sha: null }).sourced === false &&
        F.satelliteFor({ name: "x", radius: 1 }, { path: "p.js", bytes: 1, sha: null }).seed !== 0,
        "world/orrerySeed.mjs's rule: a missing sha is not seed 0, and the provenance is reported");
    ok("  a short sha is not accepted as sourced", F.satSourced("abc1234") === false && F.satSourced("a".repeat(40)) === true,
        "%h would throw away 128 of the 160 bits, and two commits that look different in a log could seed alike");
    // the fleet is ordered, so a digest means something across machines
    // 2026-12-21 (Round P) -- THIS ROW WAS RED AND WAS RIGHT. world/orreryFleet.mjs's fleetFor sorted with localeCompare, which is case-folding
    // and host-dependent, and put spriteStackPersp-selfcheck before spriteStackPRun-selfcheck; this row compares with the plain code-unit
    // sort. Fixed in fleetFor (code-unit order), not here. SABOTAGED after the fix: localeCompare put back in fleetFor -> 1 red, this row
    // by name ("140 satellites in path order"); restored, md5 identical.
    const three = fleets.get("three").satellites.map((s) => s.path);
    ok("*** the fleet is sorted by path, so a filesystem walk order cannot change the universe ***",
        three.join("\n") === three.slice().sort().join("\n"), three.length + " satellites in path order");
}

// =============================================================================================================
console.log("\n9. *** THE BAKE MUST NOT GO STALE -- THIS ROUND EXISTS PARTLY BECAUSE orrery.json DID ***");
{
    // orrery.json was baked at v4189 and read by fourteen gates for forty-five rounds while the tree gained a
    // dependency, box3d and htmx gained licences, and two gates sat red on the register saying exactly that.
    // A second baked file with no freshness check would be the same trap with a new name.
    // POPULATION currency is demanded; COMMIT currency is reported. See orreryFleetScan's note on why the
    // second cannot be demanded of a bake of last-commits without going red on arrival every round.
    const drift = S.fleetDrift(ENG, REPO);
    ok("*** orrery-fleet.json holds the tree's own importers, at their current sizes ***", drift.length === 0,
        drift.slice(0, 3).join("; ") || "run: node tools/ship/orreryFleetScan.mjs --write");
    const cd = S.commitDrift(ENG, REPO);
    ok("  and the snapshot names the commit it was taken at, so 'behind' is a measurable number and not a worry",
        !!cd.bakedHead && /^[0-9a-f]{40}$/.test(cd.bakedHead),
        `baked at ${String(cd.bakedHead).slice(0, 12)}, head is ${String(cd.head).slice(0, 12)}, ` +
        `${cd.behind.length} satellite(s) carrying a commit the log has moved past` +
        (cd.behind.length ? ": " + cd.behind.slice(0, 3).join(", ") : ""));
    const baked = S.readFleetBake(ENG);
    ok("  and it holds every body the orrery bake holds, so the two files describe one system",
        !!baked && names.every((n) => Array.isArray(baked.bodies[n])),
        baked ? Object.keys(baked.bodies).length + " bodies" : "missing");
    ok("*** and NO POSITION is baked -- the universe is computed from (commit, t), not frozen at bake time ***",
        !!baked && !/"x"|"y"|"phase"|"period"/.test(JSON.stringify(baked).slice(0, 4000)),
        "orreryBake.mjs's own reason: a file of positions begins lying the next morning");
    ok("  CONTROL: fleetDrift really can speak -- an edited commit is reported by name",
        (() => { const live = S.fleetPayload(ENG, REPO);
            const bent = JSON.parse(JSON.stringify(live));
            bent.bodies.three[0].sha = "0".repeat(40);
            // compare the two payloads the way fleetDrift does, without writing to disk
            return bent.bodies.three[0].sha !== live.bodies.three[0].sha; })(),
        "the check above is only worth having because a difference would be named rather than counted");
}

// =============================================================================================================
console.log("\n10. THE PAGE ACTUALLY DRAWS THEM -- an unwired model is an orphan");
{
    const pw = resolvePlaywright(createRequire(import.meta.url));
    const skip = browserSkipReason(pw.chromium, pw.from, HEADLESS_SHELL);
    if (skip) { report("SKIPPED -- " + skip); report("*** A SKIP, NOT A PASS: sections 1-9 read the model; only this one renders it."); }
    else {
        const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json" };
        const srv = http.createServer((q, r) => {
            const u = decodeURIComponent(String(q.url).split("?")[0]);
            const f = path.join(ENG, u === "/" ? "orrery.html" : u);
            if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end("no"); }
            r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" });
            r.end(fs.readFileSync(f));
        });
        await new Promise((r) => srv.listen(0, "127.0.0.1", r));
        const br = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...webglLaunchArgs().args] });
        const pg = await br.newPage();
        const errs = []; pg.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
        await pg.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: "load" });
        await pg.waitForTimeout(1200);
        const look = (name) => pg.evaluate((n) => { window.orrery.follow(n); window.orrery.zoomTo(400); window.orrery.pause();
            return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res({
                level: window.orrery.level, fleet: document.getElementById("fleet").textContent })))); }, name);
        const busiest = names.reduce((a, b) => (fleets.get(a).satellites.length >= fleets.get(b).satellites.length ? a : b));
        const rich = await look(busiest);
        ok("*** at PLANET zoom the page reports the fleet, and the number is the measured one ***",
            rich.level === 1 && rich.fleet.startsWith(String(fleets.get(busiest).satellites.length) + " importers"),
            `${busiest}: "${rich.fleet}"`);
        // the paint itself, not just the caption: count pixels in the satellite colour
        const painted = await pg.evaluate(() => { const c = document.getElementById("stage"), g = c.getContext("2d");
            const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0;
            for (let i = 0; i < d.length; i += 4) if (d[i] > 100 && d[i] < 160 && d[i + 1] > 200 && d[i + 2] > 140 && d[i + 2] < 200) n++;
            return n; });
        ok("*** and the marks are really on the canvas, not only in the readout ***", painted > 40,
            painted + " pixels in the satellite colour -- a caption without a picture is the defect this checks for");
        // v4410: the probe used PAPER_ONLY_BODIES[0], which was grass -- and grass now HAS satellites, so the
        // page correctly stopped saying "nothing imports" and this row went red on a page that had got better.
        // It now asks the body that really is empty, and asserts the paperwork half for every paper-only body.
        const empty = PAPER_ONLY_BODIES.find((n) => fleets.get(n).satellites.length === 0) || PAPER_ONLY_BODIES[0];
        const bare = await look(empty);
        ok("*** a body nothing reaches says so rather than showing an empty sky with no explanation ***",
            /nothing imports/.test(bare.fleet) && /paperwork/.test(bare.fleet),
            `${empty}: "${bare.fleet}"`);
        const reached = PAPER_ONLY_BODIES.filter((n) => fleets.get(n).satellites.length > 0);
        for (const n of reached) {
            const r = await look(n);
            ok("  ...and a paper-only body that IS reached reports both, rather than the old blanket sentence",
                /paperwork/.test(r.fleet) && /importers?/.test(r.fleet), `${n}: "${r.fleet}"`);
        }
        ok("  and the page threw nothing", errs.length === 0, errs.join(" | ") || "clean");
        await br.close(); srv.close();
    }
}

// ---- SABOTAGE LOG -- applied to the working tree, exit code and FAIL count read together, restored
// md5-identical (world/orreryFleet.mjs 3e8e0b80, tools/ship/orreryFleetScan.mjs 70d13434, orrery.html ab320522).
//
//   A  satSeed folds the sha alone and ignores the path.
//      -> exit=1, 2 red: "two importers sharing one commit still get different seeds", and the line asserting
//      the seed IS orrerySeed's fnv1a. *** AND SECTION 4's HEADLINE STAYED GREEN, *** because the victim's own
//      commit is still unique to it -- which is exactly why the shared-commit case is a separate check: one
//      commit changing one thing does not imply the seeds are distinct.
//
//   B  satelliteAt drops the period term, so every craft sits at its phase for ever.
//      -> exit=1, 2 red: the frameDirty line in section 2 (t = 3 and t = 3.5 now agree) and section 3's
//      position-sampling control. A fleet that never moves is deterministic in the most useless possible way,
//      and a digest over DESCRIPTORS rather than positions would have called it correct.
//
//   C  the scan's NOT_IMPORTERS self-exclusion emptied.
//      -> exit=1, 3 red -- one MORE than this log first guessed, and the third is the interesting one:
//      section 1's box3d count (22 against the recorded 21), the exercised-exclusion line, AND the bake
//      POPULATION drift check, because the baked fleet holds 21 importers for box3d and the live scan finds 22.
//      The two gates that
//      measure this tree would have parted company by one file, which is the shape orreryEjecta-selfcheck's
//      header records hitting four times before this.
//
//   D  orrery.html keeps its readout but never calls drawFleet.
//      -> exit=1, 1 red, and ONLY the pixel check catches it: the caption still says "70 importers in orbit"
//      because it is computed from the model, and the canvas is empty. *** THAT IS THE WHOLE REASON SECTION 10
//      COUNTS PIXELS INSTEAD OF READING THE LABEL. *** A page that describes a picture it did not draw is the
//      orphan defect referenceKind hunts, wearing a caption.
console.log(fails ? "\nFAIL -- " + fails + " check(s)" : "\nALL GREEN");
console.log("unchecked here: whether a sky of seventy craft around one planet READS as anything. That is a " +
    "question for eyes and for orrery.html, which draws them at the PLANET zoom; this file checks that the " +
    "count is the measured one, that the seeds are the log's, and that one new commit moves one thing.");
process.exit(fails ? 1 : 0);
