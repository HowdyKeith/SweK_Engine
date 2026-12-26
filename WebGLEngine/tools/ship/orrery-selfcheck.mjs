// WebGLEngine/tools/ship/orrery-selfcheck.mjs -- v4185
//
// GATES world/orrery.mjs and tools/ship/orreryScan.mjs.
//
// *** SECTION 1 IS THE ONE WITH A HISTORY. *** Three separate times in one session a scan of mine for "a
// licence file" missed a real one -- MIT-LICENSE.txt, IBMPlexSerif-OFL.txt, and a LICENSE nested under
// quickjs/. In this model that mistake is not cosmetic: it is the difference between CAPTURED and UNPAPERED,
// which is a false accusation that a properly licensed dependency has no paperwork. All three are fixtures
// here.
//
// Section 5 is the ratchet: a vendored body with no licence provenance is not a rendering problem, it is
// something this repository ships without saying it may.
//
// Run: node tools/ship/orrery-selfcheck.mjs   (exit 0 all-pass, 1 on any fail)

import { isLicenceFile, licenceFor, orbitFor, radiusFor, buildOrrery, report, opacityOf, inclinationFor, MAX_INCLINATION, OPAQUE_EXT,
         CAPTURED, UNPAPERED, REACHED, UNPAPERED_BASELINE } from "../../world/orrery.mjs";
import { scan, listFiles, dirBytes, firstSeen } from "./orreryScan.mjs";
import { period as keplerPeriod } from "../../physics/orbits/kepler.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.error("  FAIL  " + m); } };
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const REPO = path.resolve(ENG, "..");

// 1) *** THE THREE LICENCE FILENAMES MY OWN SCANS MISSED, AS FIXTURES. ***
{
    ok(isLicenceFile("LICENSE") && isLicenceFile("LICENCE") && isLicenceFile("COPYING"), "the ordinary spellings");
    ok(isLicenceFile("MIT-LICENSE.txt"),
        "*** MIT-LICENSE.txt -- jeromeetienne/fireworks.js, which a pattern anchored on 'starts with licen' reports as having NO licence ***");
    ok(isLicenceFile("IBMPlexSerif-OFL.txt"),
        "*** IBMPlexSerif-OFL.txt -- vendor/fonts, the SIL Open Font Licence under the font's own name ***");
    ok(isLicenceFile("ATTRIBUTION.txt"), "ATTRIBUTION.txt -- how vendor/keyhunt carries its provenance");
    ok(isLicenceFile("NOTICE") && isLicenceFile("APACHE-2.0.txt") && isLicenceFile("UNLICENSE"), "and the other bare forms real trees use");

    // and it must not fire on ordinary files, or every body would read as papered
    ok(!isLicenceFile("index.js") && !isLicenceFile("README.md") && !isLicenceFile("package.json"),
        "ordinary files are not licences");
    ok(!isLicenceFile("licensing-ui.js"),
        "and a filename that merely CONTAINS the word inside another word is not one either -- otherwise a UI module would paper over a missing licence");
    ok(!isLicenceFile("") && !isLicenceFile(null) && !isLicenceFile(42), "empty and non-string inputs are refused rather than throwing");
}

// 2) ROOT BEATS NESTED, and the depth is reported, because they are different qualities of evidence.
{
    const root = licenceFor(["LICENSE", "src/a.js", "vendor/x/LICENSE"]);
    ok(root.found && root.path === "LICENSE" && root.depth === 0, "a root-level licence wins and reports depth 0");
    const nested = licenceFor(["a.js", "quickjs/quickjs-emscripten-core/LICENSE"]);
    ok(nested.found && nested.depth === 2, `a nested one is still found, and its depth is reported (${nested.depth})`);
    const two = licenceFor(["deep/a/b/LICENSE", "near/LICENSE"]);
    ok(two.path === "near/LICENSE", "the SHALLOWEST nested licence is preferred, since it covers more of the body");
    ok(licenceFor(["a.js", "b.wasm"]).found === false, "a body with none is reported as having none");
    ok(licenceFor([]).found === false && licenceFor(null).found === false, "and empty or missing input does not throw");
}

// 3) *** THE ORBIT CARRIES MEANING RATHER THAN BEING DECORATION. *** Age sets the axis; the period follows
//    Kepler's third law FROM that axis, so the two cannot disagree.
{
    const fresh = orbitFor(0), old = orbitFor(100);
    ok(old.a > fresh.a, "a body that arrived long ago sits further out");
    ok(old.period > fresh.period, "and therefore moves slower -- Keith's 'some energetic' is the recent ones");
    // *** THE PERIOD MUST BE kepler.js'S, NOT A SECOND SPELLING OF THE LAW. *** v4185 wrote sqrt(a^3) and
    // claimed it agreed with physics/orbits/kepler.js. It did not -- kepler's period is 2*PI*sqrt(a^3/mu), so
    // the two differed by exactly 2*PI (96.2 against 604.7 at a = 21), and a renderer driven by kepler's
    // integrator would have had every body lag by a factor of six. THE OLD CHECK DID NOT CATCH IT: it asserted
    // T^2 = a^3, which is true of the wrong constant as well. Checking against the FUNCTION is what catches it.
    for (const d of [0, 1, 7, 30, 365]) {
        const o = orbitFor(d);
        ok(Math.abs(o.period - keplerPeriod(o.a)) < 1e-9,
            `the period at ${d} days IS kepler.period(a) (${o.period.toFixed(3)}), not a restatement of the law`);
        ok(Math.abs(o.period * o.period - (2 * Math.PI) ** 2 * o.a ** 3) < 1e-6,
            "and still satisfies T^2 proportional to a^3, with kepler's constant rather than an invented one");
    }
    // the control: the constant this replaced would have passed the old check and been wrong
    ok(Math.abs(Math.sqrt(orbitFor(30).a ** 3) - orbitFor(30).period) > 1,
        "control: the bare sqrt(a^3) v4185 shipped differs from the real period by more than a rounding error");
    ok(orbitFor(-5).a === orbitFor(0).a, "a negative age (a clock skew, a bad date) clamps rather than producing an orbit inside the star");
    // the same function physics/orbits/kepler.js integrates, so a placed body and a simulated one agree
    ok(orbitFor(10).period === keplerPeriod(orbitFor(10).a), "and the period is derived from a alone, never a second free parameter that could drift from the axis");
}

// 4) SIZE is a cube root, so a body a thousand times larger is ten times wider rather than a thousand.
{
    // *** TWO CLAIMS, TESTED SEPARATELY, BECAUSE THE FLOOR BREAKS THE RATIO AND THE FIRST VERSION CONFLATED
    //     THEM. *** It compared radiusFor(1000) against radiusFor(1e9) and expected exactly 100x. But 1000
    //     bytes lands UNDER the minimum size and clamps to the floor, so the measured ratio was 40 and the
    //     check went red against correct code. (It also contained "Math.abs(x - 1000) > 900 === false", which
    //     parses as (comparison) === false and is not the claim it looks like.)
    const a = radiusFor(1e6), b = radiusFor(1e9);      // both comfortably above the floor
    ok(b > a, "a larger body is wider");
    ok(Math.abs(b / a - 10) < 1e-9,
        `and a body a THOUSAND times larger is exactly ${(b / a).toFixed(1)}x wider -- the cube root, not proportional`);
    ok(radiusFor(1000) === radiusFor(1), "below the floor, sizes clamp together rather than shrinking to nothing");
    ok(radiusFor(0) > 0 && radiusFor(null) > 0, "and an empty or unknown body still has a size rather than vanishing");
}

// 4b) v4474 -- *** THE THIRD ELEMENT: OPACITY, THE FRACTION OF A BODY NOBODY CAN READ. ***
{
    ok(opacityOf([{ path: "a.js", bytes: 100 }, { path: "b.wasm", bytes: 300 }]) === 0.75, "opacity is the byte fraction in opaque files: 300 of 400");
    ok(opacityOf([{ path: "x.js", bytes: 10 }]) === 0 && opacityOf([{ path: "f.ttf", bytes: 10 }]) === 1, "all text is 0, all font is 1");
    ok(opacityOf([]) === 0 && opacityOf(null) === 0 && opacityOf([{ path: "a.wasm" }]) === 0, "no files, no list, or no bytes: 0 rather than NaN -- nothing to tilt on");
    ok(OPAQUE_EXT.test("x.WASM") && OPAQUE_EXT.test("f.woff2") && !OPAQUE_EXT.test("f.wasm.js") && !OPAQUE_EXT.test("LICENSE"), "the extension test is case-blind and reads the LAST extension");
    ok(inclinationFor(0) === 0 && inclinationFor(1) === MAX_INCLINATION && Math.abs(inclinationFor(0.5) - MAX_INCLINATION / 2) < 1e-12, "inclination is linear in opacity up to the ceiling");
    ok(inclinationFor(2) === MAX_INCLINATION && inclinationFor(-1) === 0 && inclinationFor(NaN) === 0, "and clamps: over 1, under 0, or not a number");
    const sys = buildOrrery([{ name: "src", files: [{ path: "a.js", bytes: 10 }], arrived: "2026-01-01" }, { name: "bin", files: [{ path: "a.wasm", bytes: 30 }, { path: "LICENSE", bytes: 1 }], arrived: "2026-01-01" }], { today: "2026-02-01" });
    const src = sys.bodies.find((b) => b.name === "src"), bin = sys.bodies.find((b) => b.name === "bin");
    ok(src.inclination === 0 && src.opacity === 0, "a body of source lies in the plane");
    ok(bin.opacity > 0.9 && bin.inclination > 0.9 * MAX_INCLINATION && bin.inclination <= MAX_INCLINATION, "a body that is mostly binary tilts out of it, by its opacity");
    ok(src.a === bin.a && src.period === bin.period, "CONTROL: the tilt changes no other element -- same age, same axis, same period");
}

// 5) *** THE REAL TREE, AND THE RATCHET. ***
{
    const sys = scan(ENG, REPO, { today: "2026-08-30" });
    ok(sys.bodies.length >= 12, `${sys.bodies.length} bodies scanned out of vendor/`);
    ok(sys.centre === "SweK", "SweK at the centre");
    ok(sys.captured >= 10, `${sys.captured} carry licence provenance`);
    // v4474 -- measured over the scanned tree: the opaque bodies tilt, the readable ones do not, and there are both
    const tilted = sys.bodies.filter((b) => b.inclination > 0).map((b) => b.name);
    ok(tilted.length >= 1 && tilted.length < sys.bodies.length && tilted.includes("fonts") && tilted.includes("wasm"),
        `the tilted bodies are the opaque ones (${tilted.join(", ")}) and the rest lie in the plane`);

    // the two the wider matcher rescued
    const fonts = sys.bodies.find((b) => b.name === "fonts");
    ok(fonts && fonts.state === CAPTURED && /OFL/.test(fonts.licence || ""),
        "vendor/fonts reads as CAPTURED via its OFL file -- a narrower matcher called it unpapered");
    const wasm = sys.bodies.find((b) => b.name === "wasm");
    ok(wasm && wasm.state === CAPTURED && wasm.licenceDepth > 0,
        `vendor/wasm reads as CAPTURED via a NESTED licence (depth ${wasm?.licenceDepth})`);

    // *** AND THE TWO THAT GENUINELY HAVE NONE. ***
    ok(sys.unpapered.length === UNPAPERED_BASELINE,
        `UNPAPERED is ${sys.unpapered.length}, at or below the baseline of ${UNPAPERED_BASELINE} -- vendoring something new without licence provenance pushes this over and the check goes red`);
    // *** THESE TWO USED TO ASSERT THAT box3d AND htmx HAVE NO LICENCE, AND THE DEBT IS PAID. *** Backlog #61
    // named them; both now carry a LICENSE in the tree. The claim could not be seen here until v4329 re-baked
    // orrery.json, which had been frozen at v4189 -- so this gate has been reading a fourteen-body snapshot
    // that predates the fix, and asserting the defect was still there. The check is INVERTED rather than
    // deleted: a regression that re-introduced an unpapered body would go red on the line above, and this one
    // records which two the debt was, so the history is not tidied away.
    ok(!sys.unpapered.includes("box3d") && !sys.unpapered.includes("htmx"),
        `#61's two are PAPERED: ${sys.bodies.filter((b) => /^(box3d|htmx)$/.test(b.name)).map((b) => b.name + " -> " + b.licence).join(", ")}`);
    ok(UNPAPERED_BASELINE === 0 && sys.unpapered.length === 0,
        "the baseline is zero because the tree is clean, and it is EQUALITY rather than a bound -- v4258's " +
        "lesson, that a `<=` guard can be edited upward in silence. The next unlicensed body turns this red.");

    // ordering and determinism
    const again = scan(ENG, REPO, { today: "2026-08-30" });
    ok(JSON.stringify(sys.bodies.map((b) => b.name)) === JSON.stringify(again.bodies.map((b) => b.name)), "two scans agree");
    ok(sys.bodies.every((b, i) => i === 0 || b.a >= sys.bodies[i - 1].a), "and are sorted outward, so a renderer draws them in order and a diff between rounds is readable");

    // *** THE NEWEST ARRIVALS ORBIT CLOSEST, which is the whole "over time" reading ***
    const inner = sys.bodies[0], outer = sys.bodies[sys.bodies.length - 1];
    ok(inner.ageDays <= outer.ageDays, `the innermost body is the youngest (${inner.name}, ${inner.ageDays}d) and the outermost the oldest (${outer.name}, ${outer.ageDays}d)`);
    // v4414 -- *** THIS ROW FROZE A DERIVED ORDERING BY HAND AND WENT STALE, WHICH IS v4399's LESSON AGAIN. ***
    // It named ["draco", "grass", "keyhunt"] as "the three captured today" against a fixed `today`, so the row
    // said nothing about the ordering and everything about who happened to be newest on the day it was typed.
    // It has been red since box3d's arrival date moved. The claim worth keeping is that the innermost body is
    // one of the NEWEST -- derived from the same scan the ordering comes from, so it cannot drift from it.
    const newest = sys.bodies.reduce((m, b) => Math.min(m, b.ageDays), Infinity);
    const youngest = sys.bodies.filter((b) => b.ageDays === newest).map((b) => b.name);
    ok(youngest.includes(inner.name),
        `and the innermost is one of the newest arrivals (${inner.name}; newest at ${newest}d: ${youngest.join(", ")})`);
}

// 6) STATES are exclusive, and a REACHED body is never called unpapered.
{
    const sys = buildOrrery([
        { name: "vendored", paths: ["LICENSE", "a.js"], bytes: 100, arrived: "2026-08-01" },
        { name: "bare", paths: ["a.js"], bytes: 100, arrived: "2026-08-01" },
        { name: "streamed", paths: [], bytes: 0, arrived: "2026-08-01", reached: true },
    ], { today: "2026-08-30" });
    ok(sys.bodies.find((b) => b.name === "vendored").state === CAPTURED, "a licensed vendored body is CAPTURED");
    ok(sys.bodies.find((b) => b.name === "bare").state === UNPAPERED, "an unlicensed vendored body is UNPAPERED");
    ok(sys.bodies.find((b) => b.name === "streamed").state === REACHED,
        "*** and a body that is only REACHED is never UNPAPERED -- nothing was taken, so there is no paperwork owed. Streaming a Khronos model is not vendoring it (see gpu/khronosSamples.mjs) ***");
    ok(!sys.unpapered.includes("streamed"), "so it stays off the outstanding list");
    ok(sys.captured === 1 && sys.reached === 1 && sys.unpapered.length === 1, "the three counts are exclusive");
    ok(/UNPAPERED/.test(report(sys)) && /streamed|reached/.test(report(sys).toLowerCase()), "and the report names them");
}

// 6b) v4778 -- *** A GRANT NO FILENAME SHOWS IS READ FROM THE REGISTER, AND ONLY WHEN ITS FILE IS THERE. ***
// vendor/mikktspace (zlib, in mikktspace.h's header) and vendor/male-cns (CC-BY-4.0, the licence line of
// PROVENANCE.md) arrived with the rtx line and read UNPAPERED to the filename search while
// world/vendoredLicences.mjs declared both. The controls are the two ways this could paper too much.
{
    ok(licenceFor(["PROVENANCE.txt", "mikktspace.c", "mikktspace.h"], "mikktspace").path === "mikktspace.h",
        "a body declared IN_HEADER is papered by the header the register names");
    ok(licenceFor(["PROVENANCE.md", "giant-fiber-circuit.json"], "male-cns").path === "PROVENANCE.md",
        "a body declared NAMED_OTHER is papered by the file the register names");
    // 2026-12-26, sabotaged on world/orrery.mjs: the NOT_VENDORED half of the condition taken out -> 3 red by name (this row, and the two that hold UNPAPERED at zero). Restored.
    ok(licenceFor(["PROVENANCE.md"], "papers-stage17").path === "PROVENANCE.md" && !licenceFor(["README.md"], "papers-stage17").found,
        "a body declared NOT_VENDORED (a note about bytes that never came) is papered by that note, and only while the note is there");
    ok(!licenceFor(["PROVENANCE.txt", "mikktspace.c"], "mikktspace").found,
        "CONTROL: a declaration whose named file is NOT in the body is not provenance");
    ok(!licenceFor(["PROVENANCE.md", "a.js"], "not-in-the-register").found && !licenceFor(["PROVENANCE.txt", "mikktspace.h"]).found,
        "CONTROL: an undeclared body with a PROVENANCE note stays UNPAPERED, and so does a declared one asked without its name");
}

// 7) THE SCANNER's own primitives.
{
    ok(listFiles(path.join(ENG, "vendor", "grass")).length > 0, "listFiles finds files");
    ok(listFiles(path.join(ENG, "vendor", "nope-not-here")).length === 0, "and returns nothing for a missing directory rather than throwing");
    ok(dirBytes(path.join(ENG, "vendor", "grass")) > 0, "dirBytes measures");
    ok(dirBytes(path.join(ENG, "vendor", "nope")) === 0, "and is zero for a missing one");
    const d = firstSeen(REPO, "WebGLEngine/vendor/three");
    ok(/^\d{4}-\d{2}-\d{2}$/.test(d || ""), `firstSeen returns a date from git (${d})`);
    ok(firstSeen(REPO, "WebGLEngine/vendor/definitely-not-a-real-path") === null,
        "and NULL for a path git has never seen -- which is a real answer and is not the same as 'arrived today'");
}

console.log(`orrery-selfcheck: ${pass} passed, ${fail} failed`);
console.log("unchecked here: the VIEW. This round is the data model, deliberately: an orrery whose bodies are\n" +
            "invented is a screensaver, so every field comes from vendor/, the licence files inside it, and the\n" +
            "date git says each arrived. A renderer can now be written against facts rather than deciding them.");
process.exit(fail ? 1 : 0);
