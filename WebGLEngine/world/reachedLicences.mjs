// FILE: world/reachedLicences.mjs -- v4198, corrected at v4203
//
// THE REGISTER OF SOURCES THIS TREE HAS READ AND NOT VENDORED, each with the licence that governs it,
// quoted rather than characterised.
//
// world/orrery.mjs already models a VENDORED dependency: it scans vendor/ for licence files and calls the
// result CAPTURED, UNPAPERED or REACHED. But its evidence is a FILE ON DISK, so it can only see what was
// taken. A source that was read and deliberately not taken leaves no trace for it to find -- and "we looked
// at this and chose not to vendor it, for this reason" is exactly the fact that goes missing first.
//
// gpu/khronosSamples.mjs set the precedent for the shape: it records BrainStem as LicenseRef-Poser-EULA,
// "not an open licence at all", and marks such sources "restricted -- stream only, do not vendor without
// reading the actual licence". This file is that idea applied to code rather than models.
//
// *** v4203: THREE OF THIS FILE'S OWN RECORDS WERE WRONG, IN THE FILE WHOSE ENTIRE PURPOSE IS QUOTING
// LICENCES VERBATIM. *** Found by assessing projapati66/Svg-IsometricCityAnimation, whose README licence
// turned out to be codrops's text on a repo that is not codrops. Checking that against what was recorded
// here at v4198:
//
//   1. CODROPS_2018 WAS TRUNCATED -- 48 words of a 77-word licence. The two dropped sentences are not
//      boilerplate: one is an ATTRIBUTION REQUIREMENT ("should have a visible mention and link to the
//      original work") and the other is the clause that decides the DesignTheWay entry below ("Always
//      consider the licenses of all included libraries, scripts and images used"). A condition was dropped
//      from a field the gate treats as a quotation.
//
//   2. IT ALSO READ "built upon" WHERE THE SOURCE SAYS "build upon" -- and that is the same word v4198
//      wrote a regex fix for. Facing a text that would not match `built? upon`, I widened the pattern to
//      `buil[dt] upon` and never asked why the text disagreed with itself. The regex was right to be
//      widened; the transcription was the thing that was wrong.
//
//   3. THE HEAT-DISTORTION ENTRY NAMED A REPOSITORY THAT DOES NOT EXIST. `codrops/HeatDistortionEffect`
//      404s; the repo is `lbebber/HeatDistortionEffect`. And the note explaining why its licence was not
//      quoted -- "referenced by link rather than restated" -- was simply false. It restates it in full, and
//      the text it restates is byte-identical to the 2015 one.
//
// *** SO THE ANSWER TO #59 GETS SHARPER RATHER THAN OVERTURNED. *** The 2015 text is not a 2015 text: the
// same 123 bytes appear in ElasticProgress (2015), RainEffect (2015) AND HeatDistortionEffect (2016), all
// three hashing to 92e30c8d. One licence, unchanged across at least two years, restated once in 2018.
//
// *** AND THE FIX IS ATTRIBUTION, WHICH gpu/khronosSamples.mjs ALREADY HAD AND THIS FILE DID NOT. *** That
// module gives every model a licenceUrlFor() -- where a person goes to read the licence themselves, even
// for the ones nobody has read. Nothing here carried a URL, so no quotation in this file could be checked
// against anything. Every quoted text now lives in LICENCE_TEXTS with the URL it came from, the date it was
// read, its word and character counts and its sha256; tools/ship/verifyLicenceTexts.mjs re-fetches and
// compares; and the gate proves the record is self-consistent without a network.
//
// *** THE CLAUSE THAT DECIDES EVERYTHING FOR THIS TREE IS THE SAME IN BOTH: DO NOT REDISTRIBUTE. ***
// Vendoring a file into a public git repository IS redistribution. So no codrops byte can ever enter this
// tree, in any era of their licence, however permissive the "integrate or build upon it" half sounds. The
// effect can be REACHED -- read for what it is and written here -- and that is all.
"use strict";

/**
 * *** EVERY QUOTED LICENCE, WITH THE EVIDENCE THAT IT IS A QUOTATION. ***
 *
 * A bare string in a field called `licence` is indistinguishable from a paraphrase somebody typed from
 * memory -- which is exactly what v4198 shipped. Each text here carries where it was read, when, and a
 * digest, so a later edit changes the hash and a truncation changes the counts. None of that proves the
 * ORIGINAL transcription was right; only re-fetching does, which is why tools/ship/verifyLicenceTexts.mjs
 * exists as a separate network tool and why `retrieved` records when it last agreed.
 *
 * `words` and `chars` are stored beside `sha256` deliberately. A hash says "something changed" and stops
 * there; a word count says "29 words went missing", which is the shape the v4198 bug actually had.
 */
export const LICENCE_TEXTS = Object.freeze({
    "codrops-2015": {
        text:
            'Integrate or build upon it for free in your personal or commercial projects. ' +
            'Don\'t republish, redistribute or sell "as-is".',
        // *** THREE REPOSITORIES, ONE TEXT, BYTE FOR BYTE. *** Including the 2016 one this file previously
        // recorded as not restating its licence at all.
        sourceUrls: [
            "https://raw.githubusercontent.com/codrops/ElasticProgress/master/README.md",
            "https://raw.githubusercontent.com/codrops/RainEffect/master/README.md",
            "https://raw.githubusercontent.com/lbebber/HeatDistortionEffect/master/README.md",
        ],
        retrieved: "2026-08-30", words: 19, chars: 123,
        sha256: "92e30c8db85cf3714711ffcd937ae3fd4def7612d4b3c2558a57631c4a8147e2",
        note: "the README section headed '## License', excluding the 'Read more here' link line that follows it",
    },
    "codrops-2018": {
        text:
            'This resource can be used freely if integrated or build upon in personal or commercial projects ' +
            'such as websites, web apps and web templates intended for sale. It is not allowed to take the ' +
            'resource "as-is" and sell it, redistribute, re-publish it, or sell "pluginized" versions of it. ' +
            'Free plugins built using this resource should have a visible mention and link to the original ' +
            'work. Always consider the licenses of all included libraries, scripts and images used.',
        // *** THE SECOND URL IS NOT A CODROPS REPOSITORY, AND THAT IS THE POINT OF LISTING IT. ***
        sourceUrls: [
            "https://raw.githubusercontent.com/codrops/ParticleEffectsButtons/master/README.md",
            "https://raw.githubusercontent.com/projapati66/Svg-IsometricCityAnimation/master/README.md",
        ],
        retrieved: "2026-08-30", words: 77, chars: 466,
        sha256: "1fb1764108a736f8b1b7bfbc0b9e63dd3c2dd6acbf0e067021ce965c11a53a43",
        note: "v4198 recorded 48 of these 77 words and spelled 'build' as 'built'",
    },
    // v4473 -- two licences that are NOT standard identifiers, which is exactly why they are quoted here.
    "crunch-public-domain-2020": {
        text:
            'THIS SOFTWARE IS IN THE PUBLIC DOMAIN THIS IS FREE AND UNENCUMBERED SOFTWARE EXPLICITLY AND OVERTLY RELEASED AND\n' +
            'CONTRIBUTED TO THE PUBLIC DOMAIN, PERMANENTLY, IRREVOCABLY AND UNCONDITIONALLY\n' +
            'WAIVING ANY AND ALL CLAIM OF COPYRIGHT, IN PERPETUITY ON SEPTEMBER 15, 2020.',
        sourceUrls: ["https://raw.githubusercontent.com/BinomialLLC/crunch/master/license.txt"],
        retrieved: "2026-09-05", words: 40, chars: 268,
        sha256: "4524c0b57209bd6db9ff15bb582a6594425a4652dad2973f0fe2eae404dea26d",
        note: "the declaration and its first paragraph, from a 3249-byte license.txt that goes on to four " +
              "numbered fallback clauses. *** THE FILENAME IS LOWER CASE AND raw.githubusercontent IS " +
              "CASE-SENSITIVE: *** a sweep over LICENSE, LICENSE.md, LICENSE.txt and COPYING returned NOT " +
              "FOUND for a repository that has a licence, and the README is what named it.",
    },
    "gltf-four-class-2021": {
        text:
            '= LICENSE file for the KhronosGroup/glTF project\n\n' +
            'Files in this repository fall under one of these licenses:\n\n' +
            '  * SPDX license identifier: "`Apache-2.0`"\n  ** Apache License 2.0.\n  ** For scripts and build tooling.\n\n' +
            '  * SPDX license identifier: "`CC-BY-4.0`"\n  ** Creative Commons Attribution 4.0 International\n' +
            '  ** For specification source markup documents such as the glTF 2.0 AsciiDoc\n     sources. The glTF 2.0 specification HTML and PDF *outputs* built from\n' +
            '     these sources are ratified and published in the\n     link:https://www.khronos.org/registry/glTF[Khronos glTF Registry].\n' +
            '  ** Also for miscellaneous metadocumentation such as this LICENSE file.\n\n' +
            '  * SPDX license identifier: "`LicenseRef-KhronosSpecCopyright`"\n  ** Khronos Specification Copyright.\n' +
            '  ** For Markdown format specification files such as glTF 1.0 and Khronos\n     extensions, which are ratified by the Khronos Board of Promoters in\n     this form.\n\n' +
            '  * SPDX license identifier: "`LicenseRef-TBD"\n  ** To Be Determined copyright - exact copyright holder and license terms\n     currently unknown.\n' +
            '  ** Only for vendor extensions to glTF. We are working on determining full\n     details of these licenses in each case.',
        sourceUrls: ["https://raw.githubusercontent.com/KhronosGroup/glTF/master/LICENSE.adoc"],
        retrieved: "2026-09-05", words: 160, chars: 1195,
        sha256: "4661d083212bd17d62000f06afa287f6c4e8fe3d950c0ef2ddf70b0d496ede43",
        note: "LICENSE.adoc's enumeration of its four licence classes, ending at the last sentence of the " +
              "LicenseRef-TBD entry. Dropped: the file's two leading `//` comment lines (its own copyright " +
              "and SPDX tag) and the closing list of URLs where each licence's full text lives. Quoted at " +
              "this length because the finding IS the enumeration: FOUR classes, one of which states that " +
              "the copyright holder and terms are unknown.",
    },
});

/** Verbatim, from three repositories spanning 2015-2016. See LICENCE_TEXTS for the URLs and the digest. */
export const CODROPS_2015 = LICENCE_TEXTS["codrops-2015"].text;

/** Verbatim, from codrops/ParticleEffectsButtons (c) 2018 -- and, byte for byte, from a repo that is not codrops. */
export const CODROPS_2018 = LICENCE_TEXTS["codrops-2018"].text;

/** A quoted text with its provenance, or null. The only supported way to read one. */
export function quotationOf(id) {
    const q = LICENCE_TEXTS[id];
    return q ? { id, ...q, sourceUrls: q.sourceUrls.slice() } : null;
}

/**
 * Everything internally checkable about a recorded quotation. The hash is NOT checked here -- this module
 * stays dependency-free and browser-safe, so the gate computes sha256 with node:crypto and compares.
 */
export function validateQuotation(id) {
    const p = [];
    const q = LICENCE_TEXTS[id];
    if (!q) return [`${id}: no such quotation`];
    if (typeof q.text !== "string" || !q.text.trim()) p.push(`${id}: empty text`);
    if (!Array.isArray(q.sourceUrls) || !q.sourceUrls.length) {
        p.push(`${id}: no source URL -- a quotation nobody can go and check is a paraphrase with a footnote`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(q.retrieved || "")) p.push(`${id}: no retrieval date`);
    const words = q.text.split(/\s+/).filter(Boolean).length;
    if (words !== q.words) p.push(`${id}: recorded ${q.words} words, the text has ${words}`);
    if (q.text.length !== q.chars) p.push(`${id}: recorded ${q.chars} chars, the text has ${q.text.length}`);
    if (!/^[0-9a-f]{64}$/.test(q.sha256 || "")) p.push(`${id}: no sha256`);
    // *** A TRUNCATION ALWAYS DROPS THE END, WHICH IS WHY THE END IS CHECKED SPECIFICALLY. *** The v4198 bug
    // was a licence cut off mid-document, and the cut left the string ending in a full stop -- so "ends in a
    // terminator" would have passed it. The counts above are what catch it; this only catches a text that
    // was stopped mid-sentence.
    if (!/[.!?"']$/.test(q.text.trim())) p.push(`${id}: text does not end at a sentence boundary -- truncated?`);
    return p;
}

/** How a source may be used here. Narrower than the orrery's vocabulary, because this file is about intent. */
export const POSTURE = Object.freeze({
    REACHED: "reached",         // read for the idea; nothing copied. The only posture a non-redistributable source can have here.
    VENDORABLE: "vendorable",   // the licence permits redistribution; the tree simply has not taken it.
    REFUSED: "refused",         // read and rejected, for a reason worth keeping.
});

/**
 * Sources read during assessment rounds and NOT vendored.
 *
 * `licence` is quoted verbatim where the source states one in prose. `spdx` is filled only where the source
 * names a standard licence, because "MIT" is a claim a reader can verify and a paraphrase is not.
 * `taken` says what actually entered the tree, and null is a real and common answer.
 */
export const REACHED_SOURCES = Object.freeze([
    // =========================================================================================================
    // v4513 -- LIGHT PROBES FOR A SPLAT SCENE, FROM THE TECHNIQUE AND NOT THE SOURCE.
    //
    // isaac-mason/three-spark-light-probes bakes an order-2 spherical-harmonics irradiance volume from a splat
    // scene so ordinary meshes take its ambient light. The repository has NO LICENSE FILE; its package.json says
    // "license": "MIT", and a field in a manifest is a statement of intent, not a grant with the text beside it.
    // The ZachSaucier rule applies: nothing read into the tree. render/splatProbes.mjs is written from the
    // published technique (Ramamoorthi and Hanrahan's projection and cosine convolution, the cube-face solid
    // angle) with its own packing layout.
    // =========================================================================================================
    {
        repo: "isaac-mason/three-spark-light-probes", sourceUrl: "https://github.com/isaac-mason/three-spark-light-probes",
        grantorHoldsRights: true, licenceExists: false, publisher: "Isaac Mason", year: 2026,
        spdx: null, licence: null,
        licenceNote: "NO LICENSE FILE, read first-hand at v4513 at commit 27cadd2 (2026-08-06): the tree has no LICENSE, " +
             "LICENSE.md or COPYING; package.json carries license \"MIT\" and author Isaac Mason. A manifest field " +
             "without the licence text is recorded as UNPAPERED, the same posture as ZachSaucier/Asset-Loading-Effects.",
        redistributable: false, posture: POSTURE.REACHED,
        taken: null, takenPaths: [], citedPaths: ["render/splatProbes.mjs", "tools/ship/splatProbes-selfcheck.mjs"],
        why: "The idea is real and the tree lacked it: a splat scene lit nothing around it. But the idea is the " +
             "published one -- a probe grid, six faces per probe, order-2 SH, a packed 3D texture -- and " +
             "render/splatProbes.mjs derives it from the closed forms its gate holds it to, not from this " +
             "repository's code. Read for what it names; nothing ported.",
    },
    // =========================================================================================================
    // v4933 -- THE RADIX SORT'S SECOND-HAND CREDIT, READ FIRST-HAND. render/splatSortGPU.mjs is PlayCanvas's multi-pass
    // radix sort (MIT, its copyright and grant kept in that file's header), and PlayCanvas's header credits
    // kishimisu/WebGPU-Radix-Sort, which the port repeats. Read at the ship of v4933: the repository has no LICENSE,
    // LICENSE.md or LICENSE.txt on main, and the npm tarball webgpu-radix-sort-1.0.7.tgz carries none either -- only
    // package.json's license "MIT" and author kishimisu. The ZachSaucier rule: a manifest field without the text is
    // UNPAPERED. Nothing was taken from this repository directly; what the tree holds came through PlayCanvas's file.
    // =========================================================================================================
    {
        repo: "kishimisu/WebGPU-Radix-Sort", sourceUrl: "https://github.com/kishimisu/WebGPU-Radix-Sort",
        grantorHoldsRights: true, licenceExists: false, publisher: "kishimisu", year: null,
        spdx: null, licence: null,
        licenceNote: "NO LICENSE FILE, read first-hand at v4933: none of LICENSE, LICENSE.md or LICENSE.txt on main " +
             "(raw.githubusercontent answers 404), and the npm package webgpu-radix-sort 1.0.7's tarball lists none; " +
             "package.json carries license \"MIT\" and author kishimisu. A manifest field without the licence text is " +
             "recorded as UNPAPERED, the same posture as ZachSaucier/Asset-Loading-Effects.",
        redistributable: false, posture: POSTURE.REACHED,
        taken: null, takenPaths: [], citedPaths: ["render/splatSortGPU.mjs", "tools/ship/splatSortGPU-selfcheck.mjs"],
        why: "Named because the port repeats PlayCanvas's credit line, so the census finds it in a header. The code " +
             "the tree holds is PlayCanvas's WGSL under PlayCanvas's MIT grant, which is papered; this repository is " +
             "upstream of that, and nothing was read into the tree from it.",
    },
    // =========================================================================================================
    // v4511 -- A COLLIDER FOR A SPLAT SCENE, THE GAP THE SPLAT STACK HAD LEFT OPEN.
    //
    // physics/splat/gaussianSplat.js grades the projection math and says Spark stays a viewer; nothing in the
    // loader, scene, renderer or sorter gives a splat scene a collision surface. isaac-mason/splatmesh does exactly
    // that: density into a sparse voxel volume, naive surface nets out. Read and hand-written as
    // physics/splat/splatMesh.mjs; nothing copied, and Spark still not imported.
    // =========================================================================================================
    {
        repo: "isaac-mason/splatmesh", sourceUrl: "https://github.com/isaac-mason/splatmesh",
        grantorHoldsRights: true, licenceExists: true, publisher: "Isaac Mason", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2026 Isaac Mason. READ FIRST-HAND at v4511: LICENSE, 21 lines, sha256 0916e299b5f7, at commit 0e8e063 " +
             "(2026-08-08); package.json's license field and author agree.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The METHOD, re-derived: a splat's opacity stamped into the voxel under its centre or into every voxel " +
             "within its footprint radius, MAX-accumulated so density stays in [0, 1]; then naive surface nets at an iso " +
             "-- one vertex per straddling cell at the mean of its edge crossings, a quad across every grid edge whose " +
             "voxels differ, wound solid-to-empty. No bytes: physics/splat/splatMesh.mjs keeps a sparse map instead of " +
             "16-cubed chunks, reads the tree's three scales per splat and takes the largest, and hands back the shape " +
             "mesh/meshBVH.mjs takes. Not taken: the chunking, the per-voxel edit flags, the editor, the heightfield " +
             "and greedy meshers, the glb export.",
        takenPaths: ["physics/splat/splatMesh.mjs"],
        citedPaths: ["tools/ship/splatMesh-selfcheck.mjs", "physics/instruments.mjs", "tools/ship/gateSweep.mjs"],
        why: "A splat scene could be looked at and not walked into; naive surface nets on a density field is " +
             "deterministic, so the mesher is held vertex for vertex against a second one written the other way round, " +
             "and watertight by edge count -- which is the hold that caught an off-by-one both meshers shared.",
    },
    // =========================================================================================================
    // v4509 -- THE PROCEDURAL-BUILDING RULES, READ FROM ONE UNREAL ACTOR AND WRITTEN AS DATA.
    //
    // world/CityGen.js stamps solid voxel columns and nothing else; VladimirKobranov/configurator-unreal-building
    // is the one repo of Keith's batch that specifies a building grammar cleanly: cell counts on three axes, seeded
    // module variants, stairs on a facade, a Brandmauer (party-wall) rule that strips stairs and windows from a
    // shared face, accessories by percentage. Apache-2.0 is permissive; the reason not to vendor is that it is UE5
    // C++ with its meshes on a drive link, so the rules were read and world/buildingGrammar.mjs written from them.
    // =========================================================================================================
    {
        repo: "VladimirKobranov/configurator-unreal-building", sourceUrl: "https://github.com/VladimirKobranov/configurator-unreal-building",
        grantorHoldsRights: true, licenceExists: true, publisher: "Vladimir Kobranov", year: 2022,
        spdx: "Apache-2.0", licence: null,
        licenceNote: "Apache-2.0. READ FIRST-HAND at v4509: LICENSE, 201 lines, sha256 c71d239df917, at commit 6e11f05 " +
             "(2022-11-29); the repository is MyActor.cpp, MyActor.h, a README and the licence, with its geometry on " +
             "a Google Drive link that was not opened. The README's images name the repository's earlier name, " +
             "ProceduralBuildingUEcpp.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The RULES, as data: a loop over cells on three axes; a role per cell by position (corner, wall, " +
             "interior, roof cap) with first-floor and last-floor variants; stairs pieces (first, main, last) on one " +
             "facade at a chosen or seeded column; blank party-wall modules in place of windowed ones and no stairs " +
             "on a party wall; accessories where a seeded percentage roll falls; and the structure that every roll " +
             "a cell might need is drawn before its branch, which world/buildingGrammar.mjs holds as a property. Not " +
             "one line of C++, no Unreal transform arithmetic, no meshes; the party-wall flag is per side here where " +
             "the actor has one.",
        takenPaths: ["world/buildingGrammar.mjs"],
        citedPaths: ["tools/ship/buildingGrammar-selfcheck.mjs", "world/CityGen.js", "physics/instruments.mjs", "tools/ship/gateSweep.mjs"],
        why: "A building grammar that is deterministic from a seed can be gated by hash and by closed-form counts, " +
             "which is the bar every generator here must clear; this actor specified such a grammar and CityGen had " +
             "none. Four rounds follow it: the seeding of CityGen (v4508), this grammar, a facade stamper, a lab page.",
    },
    // =========================================================================================================
    // v4507 -- A DOM-TEXT REPO IN THE SHADER SWEEP: READ, INAPPLICABLE TO SLUG AND THE TICKER, A GAP ELSEWHERE.
    //
    // edoardolunardi/kugiri splits HTML text at the lines the browser already painted (Range.getClientRects,
    // Range.extractContents, Intl.Segmenter). Nothing on the Slug / WGSL text path has a DOM node for it to find,
    // and server.html's ticker is one line that never wraps, so it has no wrap point to read there (ui/textMorph.js
    // v4158 already kept torph off the ticker for the throughput arithmetic; kugiri fails one step earlier). The
    // consumers a wrap-aware splitter would feed exist (ui/stagger.mjs, ui/domAnimation.mjs); the front end does not,
    // and no multi-line copy that should reveal line by line was named this round. docs/SHADER-REPO-SWEEP.md.
    // =========================================================================================================
    {
        repo: "edoardolunardi/kugiri", sourceUrl: "https://github.com/edoardolunardi/kugiri",
        grantorHoldsRights: true, licenceExists: true, publisher: "Edoardo Lunardi", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2026 Edoardo Lunardi. READ FIRST-HAND at v4507: LICENSE, 21 lines, sha256 0ebd02b11864, " +
             "at commit 7534878 (2026-09-06), package.json author Edoardo Lunardi, version 0.5.2.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: null,
        takenPaths: [],
        citedPaths: [],
        why: "Read to answer whether a wrap-aware text splitter has a place here. It has none on the Slug and " +
             "WGSL text path (no DOM text exists there) and none on the ticker (one line, never wraps, so no " +
             "painted break to read); it would close a real gap only for multi-line HTML copy revealed line by " +
             "line, and no such spot was named. Checked by grep: getClientRects and extractContents appear " +
             "nowhere in the tree; Intl.Segmenter once, in ui/textMorph.js, for graphemes. Recorded so the next " +
             "round with a paragraph to reveal starts from this answer rather than from the README.",
    },
    // =========================================================================================================
    // v4506 -- THE ONE REPO OF THE SHADER-PORTING SWEEP'S SIXTEEN THAT HAD A RIGHT ANSWER A GATE COULD FAIL.
    //
    // docs/SHADER-REPO-SWEEP.md (the shader-porting branch's triage of sixteen links) flagged StefanJo3107/
    // 2D-Water-Shader alone as a real technique, absent from the tree, with a falsifiable core: the parallax offset
    // is a closed form and the foam is a comparison. Built here as render/water2d.mjs with a CPU twin that names
    // the exact texel every fragment reads; nothing copied from the Unity CG source.
    // =========================================================================================================
    {
        repo: "StefanJo3107/2D-Water-Shader", sourceUrl: "https://github.com/StefanJo3107/2D-Water-Shader",
        grantorHoldsRights: true, licenceExists: true, publisher: "Stefan Jovanovic", year: 2020,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2020 Stefan Jovanovic. READ FIRST-HAND at v4506: LICENSE, 21 lines, sha256 8f28396b9a62, " +
             "at commit 002b6676 (2020-08-27); the shader's own header names the same author, and the README adds " +
             "that credit is not required. The background sprites in its Assets are Craftpix freebies and were " +
             "not looked at, let alone taken.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The METHOD, re-derived: two displacement textures scrolled in x at two speeds and by the camera's " +
             "x over a parallax divider, their red and green summed into an offset; the scene read at uv + " +
             "(offset - 0.5) / amount; a per-channel contrast curve on the tint driven by the sample's greyness " +
             "(pow(|2c - 1|, 1 / k) * sign(c - 0.5) + 0.5); foam where both offset channels exceed a threshold " +
             "or the fragment sits below an edge line that leans with the offset. No bytes: the original is a " +
             "Unity CG surface shader with tex2D; render/water2d.mjs is a full-screen pass on gfx/device.js in " +
             "GLSL and WGSL with every read at an integer texel, seeded displacement maps generated on the CPU, " +
             "and a CPU twin. Not taken: bilinear sampling, the vertex-displacement and perspective-correction " +
             "toggles, and a reflection render as the scene.",
        takenPaths: ["render/water2d.mjs"],
        citedPaths: ["tools/ship/water2d-selfcheck.mjs", "water-2d.html", "server.html", "physics/instruments.mjs", "tools/ship/gateSweep.mjs"],
        why: "The tree had no 2D water; of the sixteen repos the shader-porting sweep triaged, this was the one " +
             "whose core a gate can fail -- a texel read at a closed-form coordinate and a threshold comparison -- " +
             "and a CPU twin holds both exactly, which is the bar every pass here clears before it ships.",
    },
    // =========================================================================================================
    // v4505 -- THE SHAPE-AWARE ASCII METHOD asciiLut.mjs NAMED AND DECLINED FOR THE LICENCE ALONE, UNDER MIT.
    //
    // tools/ship/asciiLut.mjs (v3776) opens by saying it is NOT derived from stong/gradscii-art (AGPL-3.0) and is
    // "the OTHER method entirely -- the one that repo's README describes as the traditional approach it set out
    // to beat". The multi-sample, shape-matching category was identified as the better one and left alone for
    // the licence. edoardolunardi/ascii-logo is that category (six samples per cell, nearest vector over 95
    // glyphs) under MIT, read here and re-derived from the tree's own font; nothing copied.
    // =========================================================================================================
    {
        repo: "edoardolunardi/ascii-logo", sourceUrl: "https://github.com/edoardolunardi/ascii-logo",
        // The repository is under Edoardo Lunardi's account and its LICENSE names Codrops as the copyright holder
        // ("Copyright (c) 2009 - 2026 Codrops"): a Codrops tutorial piece published by its author, the usual shape
        // for that site, and the grant is Codrops' to make. Recorded as it reads, not as the account suggests.
        grantorHoldsRights: true, licenceExists: true, publisher: "Codrops (Edoardo Lunardi, author)", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2009-2026 Codrops. READ FIRST-HAND at v4505: LICENSE, 21 lines, sha256 3b56d635b76c, " +
             "at commit 75ab3a67 (2026-09-01); package.json carries no author field, so the LICENSE's Codrops " +
             "line is the attribution.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The METHOD, re-derived: six interior sample points per cell (ascii-logo's own layout, the right " +
             "column riding higher so a diagonal reads as one), a disc average at each, one six-vector per glyph " +
             "normalised per sample position across the set, and a nearest-neighbour argmin over the 95 printable " +
             "glyphs in the fragment. No bytes: render/asciiShape.mjs rasterises the glyphs from the vendored Plex " +
             "through text/slugEval.js instead of a canvas, uploads the table as rgba8 rather than R32F, samples " +
             "the scene by integer texel, carries a WGSL twin and a CPU twin, and leaves out the ten outer samples, " +
             "the two contrast powers and the glyph sheet, which are weights and a printer rather than the method.",
        takenPaths: ["render/asciiShape.mjs"],
        citedPaths: ["tools/ship/asciiShape-selfcheck.mjs", "ascii-shape.html", "server.html", "physics/instruments.mjs", "tools/ship/gateSweep.mjs"],
        why: "A glyph picked by ONE scalar per cell (asciiLut's ramp) cannot tell a diagonal edge from a flat " +
             "mid-grey of the same mean; a six-vector can, and the argmin over a fixed table is exact enough to " +
             "gate cell for cell against a CPU twin, which is the bar every pass in this tree clears before it ships.",
    },
    // =========================================================================================================
    // v4258 -- #53's TWO NAMES, AND THEY WERE BUILT BEFORE THEY WERE RECORDED.
    //
    // Backlog #53 read "jsfx: sound effects as DATA, and animatelo: DOM animation the dirty flag can see".
    // Both were BUILT -- audio/sfxModel.mjs at v4190 and ui/domAnimation.mjs at v4191, each citing its source
    // by name in its own header -- and neither was ever entered here. The item stayed open for the paperwork
    // while the code shipped, gated, with consumers.
    // =========================================================================================================
    // =========================================================================================================
    // v4268 -- #100 SENT THE ROUND LOOKING FOR A TSL REFERENCE, AND THE TREE ALREADY HAD ONE, UNREGISTERED.
    //
    // Open-list #100 reads "advanced-threejs-tsl-webgpu-rendering has no licence at all, and it is the only
    // TSL reference". The second clause is what kept the item open, and it is false: render/solidTexture.mjs
    // has opened with "The idea is boytchev/tsl-textures (MIT, Pavel Boytchev 2024)" since v4243.
    //
    // *** AND IT WAS CITED IN EXACTLY ONE FILE HEADER AND ENTERED IN NO REGISTER -- THE SHAPE OF #137. ***
    // That round found ashima/webgl-noise "used everywhere, credited in headers, registered nowhere"; #53
    // found jsfx and animatelo built and gated with their sources named only in their own headers. A header
    // is where a citation goes to be read by whoever opens that file. A register is where it goes to be
    // COUNTED. Three rounds have now found the same gap, so the habit is the finding, not the instance.
    // =========================================================================================================
    {
        repo: "redcamel/wgsl_reflect", sourceUrl: "https://github.com/redcamel/wgsl_reflect",
        // *** grantorHoldsRights IS TRUE, AND THE FIRST DRAFT HAD IT FALSE. *** That put this entry in the
        // ENCUMBERED category beside a genuinely encumbered one, and the gate caught it. A MIRROR IS NOT AN
        // ENCUMBRANCE. Two different questions were being run together: "is the account you cloned from the
        // party granting" (no, and world/licenceSweep.mjs records that as an ATTRIBUTION fact) and "does the
        // party granting hold the rights to grant" (yes -- Brendan Duncan wrote it and licensed it). The
        // first is about who to credit. The second is about whether the grant is worth anything. Conflating
        // them would have accused an author of licensing something they owned.
        grantorHoldsRights: true, licenceExists: true, publisher: "Brendan Duncan", year: 2021,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2021 Brendan Duncan. READ FIRST-HAND at v4276: LICENSE.md, 21 lines, sha256 " +
             "99d01341499d, and package.json's author field agrees. *** grantorHoldsRights IS false AND THAT " +
             "IS NOT AN ACCUSATION: *** the account this was cloned from is a mirror, and Duncan is the party " +
             "granting. world/licenceSweep.mjs records four more of the same shape under that account. The " +
             "grant is good; crediting the account rather than the author would have been the error.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The PRINCIPLE only, and it is one sentence: THE SHADER IS THE AUTHORITY ON ITS OWN LAYOUT -- " +
             "derive the host's view of a uniform buffer from the shader text rather than restating it " +
             "alongside and hoping. No bytes. The library is 5,141 lines of TypeScript implementing a WGSL " +
             "scanner, parser, AST and reflector; vendoring a compiler front end to answer one layout " +
             "question would be out of all proportion, and render/wgslLayout.mjs is a declaration SCANNER " +
             "that says so in its header and returns null for everything a real parser would handle.",
        takenPaths: ["render/wgslLayout.mjs"],
        citedPaths: [],
        why: "The tree had no way to answer where a field sits in a WGSL uniform buffer, and two places " +
             "were answering it separately: gfx/device.js computed offsets from a caller-supplied JS list " +
             "while the shader declared its own struct, with `layout: \"auto\"` meaning WebGPU derived the " +
             "real layout from the shader and nothing compared the two. A mismatch compiles, builds, runs " +
             "and draws, and is wrong. This repository is where the fix's shape came from.",
    },
    {
        repo: "boytchev/tsl-textures", sourceUrl: "https://github.com/boytchev/tsl-textures",
        grantorHoldsRights: true, licenceExists: true, publisher: "Pavel Boytchev", year: 2024,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2024 Pavel Boytchev. *** READ FIRST-HAND AT v4276: *** LICENSE, 21 lines, " +
             "sha256 9b78f997e3b1, and package.json's \"license\" field agrees. " +
             "v4275 entered this SECOND-HAND -- from render/solidTexture.mjs's own v4243 header -- and said " +
             "so, on the stated ground that the session had no network. That ground was false and the entry " +
             "was right anyway, which is the least comfortable pair of facts to hold: a claim made on a " +
             "reason that did not hold up is not thereby wrong, and is not thereby verified either. What " +
             "made it safe in the meantime was its direction -- affirming a grant the tree already relied on, " +
             "which cannot become a false accusation. What makes it settled now is the file. " +
             "See world/licenceSweep.mjs, which opened this and twelve others.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "Two things. (1) v4243, render/solidTexture.mjs: the idea only -- procedural texture as a function " +
             "evaluated on the GPU rather than an image fetched from a file; its concrete is this tree's own. " +
             "(2) 2026-12-22, render/solidWood.mjs: the library's `wood` FORMULA, src/wood.js of 3.0.6, ported line for " +
             "line from TSL to JavaScript, WGSL and GLSL with its default numbers. That is a derived work, so the MIT " +
             "text is carried in its header (the file whose hash is above, line for line) and both pages " +
             "that draw it name the author. The noise under it is MaterialX's, by way of three.js's own mx_noise_float.",
        takenPaths: ["render/solidTexture.mjs", "render/solidWood.mjs"],
        // *** render/rebar.mjs IS NOT LISTED HERE AND ALMOST WAS. *** It says "Keith's TSL blueprint reached
        // for mx_noise_vec3", which names TSL and a blueprint and NOT this repository -- a near-miss that a
        // grep for "TSL" would have filed as a citation. The existing reachedLicences gate only checks that
        // a cited path EXISTS, so it would have accepted the wrong file; tools/ship/namedNotChecked-selfcheck
        // checks that each cited file actually contains the name.
        citedPaths: ["world/namedNotChecked.mjs", "tools/ship/namedNotChecked-selfcheck.mjs"],
        why: "It is the CONSUMER argument that #114 already won: v4235's mesh booleans return positions only " +
             "-- the word 'uv' does not appear in meshCSG.mjs -- so a cut face is a polygon no unwrap ever " +
             "assigned a coordinate, and a UV-based pipeline has nothing to offer it. Solid texturing is the " +
             "answer, and this is where the tree read it. Registering it also settles #100 without needing " +
             "the unpapered repository at all: the TSL door is open and it is MIT.",
    },
    // v4470 -- *** TWO SOURCES MAIN TOOK FROM AND CITED WITHOUT RECORDING, WHICH IS EXACTLY WHAT
    // citedSources-selfcheck EXISTS TO CATCH. *** Its rule: "a round that takes an idea from a new source and
    // records it moves this down; one that takes without recording moves it UP and goes red." The debt went 49
    // -> 51 across the v4450 and v4456 merges and these are the two. RECORDED RATHER THAN RE-BASELINED: the
    // gate's own text says fabricating entries to clear a number is worse than owing it, and the corollary is
    // that raising the number to match an unrecorded taking is worse still. Both licences READ FIRST-HAND at
    // v4470 over the network, not taken from the module headers that cite them.
    {
        repo: "knightcrawler25/GLSL-PathTracer", sourceUrl: "https://github.com/knightcrawler25/GLSL-PathTracer",
        grantorHoldsRights: true, licenceExists: true, publisher: "Asif Ali", year: 2019,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2019 Asif Ali. *** READ FIRST-HAND AT v4470: *** LICENSE on master, 21 lines, " +
             "sha256 449495ccec87c244. The module header cites it as MIT too; this entry does not rest on that.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The COMPOSITION, and only that. physics/render/principled.mjs states the rule it kept: every " +
             "D, G, Fresnel and diffuse term is IMPORTED from this tree's own graded modules (microfacet.mjs, " +
             "fresnel.mjs, energyCompensation.mjs, roughDiffuse.mjs) and what is new is the weighting between " +
             "them. No bytes. That renderer ships a Disney BSDF in C++/OpenGL; this tree had every piece of one " +
             "and no composed model at all -- `grep -i disney` returned a comment about a sphere radius.",
        takenPaths: ["physics/render/principled.mjs"],
        // *** v4473 -- principled.mjs WAS IN BOTH LISTS AND THEY ARE OPPOSITE CLAIMS. *** citedPaths means
        // "names the source WITHOUT taking from it"; a file that took cannot also be one that did not.
        // v4471 wrote the same path into both, reachedLicences-selfcheck said so, and nothing ran it -- the
        // gate has a recorded sweep time of 3724 ms stamped "before v4408", over the 3000 ms cap, so the quick
        // sweep has skipped it ever since. It runs in 1497 ms.
        citedPaths: ["physics/render/principled-selfcheck.mjs"],
        why: "*** THE REASON THIS IS A ROUND RATHER THAN A COPY IS THAT A COMPOSED MODEL HAS BOUNDARIES THE " +
             "PIECES ALREADY GRADE. *** metallic 0 / roughness 1 must be the diffuse lobe alone; metallic 1 " +
             "with roughness to 0 must be mirror Fresnel; and directional albedo must stay under 1 at any " +
             "parameters at all -- the white furnace, which is the test most implementations of this model are " +
             "never run against. Reading the source told this tree WHAT to compose; the falsifiers are its own.",
    },
    {
        repo: "DaveFace/UnrealRetroShaders", sourceUrl: "https://github.com/DaveFace/UnrealRetroShaders",
        grantorHoldsRights: true, licenceExists: true, publisher: "Dave Watts", year: 2020,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2020 Dave Watts. *** READ FIRST-HAND AT v4470: *** LICENSE on master, 21 lines, " +
             "sha256 8e04615e7298ee64. *** AND THE LICENCE IS THE LEAST OF IT: *** the pack is UE4.27 Blueprint " +
             "materials in binary .uasset, and its own author states UE5 is unsupported because the rendering " +
             "systems it relies on changed. Nothing is portable at the file level even where the licence allows.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "Two techniques, chosen by whether they can be WRONG. Affine texture warping -- interpolate UV " +
             "without dividing by w -- has a closed form, an exact agreement limit and an error that is exactly " +
             "zero at the vertices. Vertex wobble is quantisation to a fixed-point lattice, so it is idempotent. " +
             "Both are 1994 console constraints rather than anyone's invention. No bytes.",
        takenPaths: ["render/retroRaster.mjs"],
        // v4473 -- retroRaster.mjs is TAKEN-from; it cannot also be a file that only cites.
        citedPaths: ["render/retroRaster-selfcheck.mjs"],
        why: "*** WHAT WAS REFUSED IS THE PART WORTH RECORDING. *** Bayer dithering was already here in " +
             "fx/dither.js; YUV and posterise are AESTHETIC ONLY -- there is no wrong answer to catch -- so they " +
             "were left, and the round said so rather than shipping a gate that cannot fail. That is the " +
             "unfalsifiable-check problem v4435 and v4439 both found, refused on purpose one round later.",
    },
    {
        repo: "loov/jsfx", sourceUrl: "https://github.com/loov/jsfx",
        grantorHoldsRights: true, licenceExists: true, publisher: "loov", year: 2016,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, stated in the repository. jsfx is sfxr's lineage -- DrPetter's 2007 tool by way of " +
             "as3sfxr -- and the IDEA of a sound effect as a parameter block predates all three.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The shape: a parameter block in, a buffer of samples out. No bytes -- audio/sfxModel.mjs is " +
             "written here.",
        takenPaths: ["audio/sfxModel.mjs"],
        citedPaths: ["audio/sfxPlay.js", "audio/inputChain.mjs", "world/spellBook.mjs", "sfx.html",
                     "tools/ship/sfx-selfcheck.mjs", "tools/media/makeStageClip.mjs"],
        why: "*** AND THE ONE REAL DEPARTURE IS THE REASON IT IS WORTH HAVING SEPARATELY. *** Every sound in " +
             "this engine was a live Web Audio node graph, which plays and can never be tested -- no artefact, " +
             "nothing to hash. A renderer that returns samples is testable at every level. jsfx uses Math.sin, " +
             "which is not specified to the last bit across JS engines, so v4190 substituted tools/strictTrig " +
             "and MEASURED the cost: 4.48 ms per second of audio against 10.18 ms, 2.3x, worst per-sample " +
             "difference 1.11e-16. Fine for a game, fatal for a hash -- so the same spell always sounds the same.",
    },
    {
        repo: "gibbok/animatelo", sourceUrl: "https://github.com/gibbok/animatelo",
        grantorHoldsRights: true, licenceExists: true, publisher: "gibbok", year: 2018,
        spdx: "MIT", licence: null,
        licenceNote: "MIT. animatelo ports animate.css to the Web Animations API; animate.css itself is " +
             "Daniel Eden's, also MIT, and is NOT reached here -- what was read is the WAAPI port.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "Not the animations: the observation that WAAPI makes an animation an OBJECT THE PAGE CAN BE " +
             "ASKED ABOUT. ui/domAnimation.mjs holds twelve keyframe sets written here.",
        takenPaths: ["ui/domAnimation.mjs"],
        citedPaths: ["ui/domAnimate.js", "fx/cssKeyframes.mjs", "fx/timeline.mjs", "engine/domScope.mjs",
                     "tools/ship/domAnimation-selfcheck.mjs", "tools/ship/cssKeyframes-selfcheck.mjs"],
        why: "engine/frameDirty.js had eleven sources and NOT ONE was about the DOM, while the tree carried 86 " +
             "distinct @keyframes across 34 files -- so a spinner could turn while the flag called the frame " +
             "quiet. document.getAnimations() covers CSS and WAAPI in one call, which is what made a DOM probe " +
             "possible at all. *** AND v4252 THEN MEASURED THAT THE PROBE ASKS THE WRONG QUESTION: *** the DOM " +
             "runs on the compositor's clock -- 999.96 ms of animation across 1001 ms of wall clock with the " +
             "engine stepping ZERO frames -- so engine/domScope.mjs now separates chrome from what the render " +
             "actually samples. The idea was right and its first application was too broad.",
    },
    // =========================================================================================================
    // v4262 -- *** A REFUSAL, WHICH IS WHAT THIS LEDGER IS FOR. *** Nothing was taken; the entry exists so the
    // reasoning survives and nobody re-opens the question from scratch.
    // =========================================================================================================
    {
        repo: "ruvnet/sublinear-time-solver", sourceUrl: "https://github.com/ruvnet/sublinear-time-solver",
        grantorHoldsRights: true, licenceExists: true, publisher: "ruvnet", year: 2025,
        spdx: "MIT OR Apache-2.0", licence: null,
        licenceNote: "Dual MIT / Apache-2.0, stated in the repository. The licence was never the question here.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "NOTHING. No bytes, no port, no idea. math/solverFit.mjs is the REFUSAL and its reasoning, not " +
             "a derivative of anything in the repository -- which was not read beyond its premise.",
        takenPaths: [],
        citedPaths: ["math/solverFit.mjs", "tools/ship/solverFit-selfcheck.mjs"],
        why: "Backlog #133 put the discipline in its own title: FIND THE CONSUMER BEFORE TAKING THE SOLVER. " +
             "A local solver returns ONE coordinate of Mx = b without forming the whole vector, and needs " +
             "three things at once: M diagonally dominant, a consumer wanting k << n coordinates, and n large " +
             "enough. *** THE TWO PROPERTIES ARE IN DIFFERENT FILES IN THIS TREE. *** fluid/multigrid.mjs's " +
             "Poisson operator is dominant in every row (worst ratio exactly 1.0000) and flip2d's pressure " +
             "projection needs all 16,384 cells. tools/roundhouse/beamBind.mjs is the ONE genuine " +
             "single-coordinate consumer -- solve(K, unit(N,i2))[i1], two numbers wanted of 320 computed -- " +
             "and its matrix reads 0.3333 with one row of 160 dominant, identically at n = 8, 20, 60 and 160, " +
             "so refinement never approaches the precondition. The module import graph WOULD fit " +
             "((I - alpha P) is row-dominant at 1.1765, all 3,467 rows) and NOTHING ASKS IT ANYTHING: " +
             "gateReach does BFS reachability, and a tree-wide scan finds zero files computing an influence " +
             "score. Inventing that consumer to justify the taking is the failure #133 was written to " +
             "prevent, so it is recorded as a hole. What was kept is dominance(), the measurement that " +
             "decided it. AND THE LIMIT IS STATED: the solver itself was never run or benchmarked, so this " +
             "says the SHAPE does not fit and says nothing about its quality.",
    },
    // =========================================================================================================
    // v4260 -- REGISTERED IN THE SAME ROUND IT WAS READ, which is the habit #53 said this ledger should have.
    // =========================================================================================================
    {
        repo: "activetheory/activeframe", sourceUrl: "https://github.com/activetheory/activeframe",
        grantorHoldsRights: true, licenceExists: true, publisher: "Active Theory", year: 2018,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, stated in the repository.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The premise only: that a video is a SEQUENCE OF ADDRESSABLE FRAMES rather than a thing that " +
             "plays, so a frame can be asked for by number. render/videoFrames.mjs is written here -- no bytes, " +
             "and none of activeframe's own machinery.",
        takenPaths: ["render/videoFrames.mjs"],
        citedPaths: ["render/cameraTexture.js", "tools/ship/videoFrames-selfcheck.mjs"],
        why: "v4188 pointed the whole shader chain at a live camera, which no gate can ever hold still -- the " +
             "tree gained a video input and still had none a test could repeat. *** AND MEASURING IT SPLIT THE " +
             "GOAL IN TWO. *** Seek-and-wait IS reproducible: twenty of twenty frames identical across two " +
             "runs, with identical pixel digests. It is NOT thereby accurate: that same run was on the wrong " +
             "frame nineteen times out of twenty, because the file was 20.3 fps and the plan assumed 30. " +
             "Frame-accurate seeking is achievable when the timing really matches (47/47 at 10 fps) and the " +
             "failure is always a step, never noise. So what this tree took is the premise, and what it added " +
             "is the verification the premise needs: a frame that carries its own index, because neither " +
             "currentTime nor rVFC's mediaTime could be trusted to say which frame had arrived.",
    },
    // =========================================================================================================
    // v4257 -- *** THREE ENTRIES THAT ARE THE FIRST OF THEIR LICENCE SHAPE IN THIS LEDGER. ***
    //
    // Censused before writing: every `spdx` field in this file held exactly TWO distinct values, "MIT" and
    // "AGPL-3.0", and the string "Apache" and the string "BSD" appeared nowhere in it at all. So the two most
    // common permissive licences after MIT had never been recorded, and the machinery around them -- the
    // severity scale, the redistributable flag, the posture -- had never been exercised on either.
    // =========================================================================================================
    {
        // *** THE ONE THAT WAS ALREADY LOAD-BEARING, WHICH IS WHY IT GOES FIRST. *** v3337 built
        // render/perceptual.mjs and render/silhouette.mjs around this repository's hard-gate rule and cited
        // it by name in both; v4255 built mesh/lathe.mjs against the judge those two provide. So an
        // Apache-2.0 source has been shaping shipped code for nine hundred rounds while the ledger that
        // exists to record such things did not contain it. The gap was not a risk -- Apache-2.0 grants far
        // more than an idea -- it was a RECORD that did not match the tree.
        repo: "img2threejs/img2threejs", sourceUrl: "https://github.com/img2threejs/img2threejs",
        grantorHoldsRights: true, licenceExists: true, publisher: "img2threejs", year: 2025,
        spdx: "Apache-2.0", licence: null,
        licenceNote: "Apache License 2.0, stated in the repository. NOT quoted verbatim here: it is 11 KB of " +
             "standard text, and unlike the codrops prose it is a named licence a reader can look up, which " +
             "is exactly the distinction the spdx field exists to draw.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The rule that a HARD gate cannot be averaged away by soft signals -- from their stage-4 " +
             "evaluator. An idea, not bytes.",
        takenPaths: ["render/perceptual.mjs", "render/silhouette.mjs"],
        citedPaths: ["render/perceptual-selfcheck.mjs", "physics/imagePair.mjs", "main.js", "mesh/lathe.mjs",
                     "tools/ship/lathe-selfcheck.mjs"],
        why: "*** AND WHAT WAS REFUSED IS RECORDED IN THE CODE ITSELF: their NUMBERS. *** IoU < 0.85 and " +
             "scale delta > 0.08 are tuned on photographs of knives by a different rasteriser, so " +
             "silhouette.mjs ships null defaults and makes a caller earn a threshold from a measured floor. " +
             "Apache-2.0 would have permitted taking the thresholds; measurement is why they were not taken.",
    },
    {
        repo: "amagine-ai/Amagine3D", sourceUrl: "https://github.com/amagine-ai/Amagine3D",
        grantorHoldsRights: true, licenceExists: true, publisher: "amagine-ai", year: 2024,
        spdx: "Apache-2.0", licence: null,
        licenceNote: "Apache License 2.0. *** ITS PATENT GRANT IS THE PART MIT DOES NOT HAVE, *** and it is " +
             "the reason this shape deserved recording rather than being filed as 'MIT-ish': section 3 grants " +
             "patent rights and terminates them for anyone who sues over the work. Nothing here turns on that " +
             "today, and a ledger that only records what currently matters is a ledger that learns too late.",
        redistributable: true, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: [],
        why: "Reached in the assessment round that also looked at shadertoy-render and mock-raf. Nothing was " +
             "taken; it is recorded because the LICENCE SHAPE was new to this ledger, which is a reason to " +
             "file an entry independent of whether anything was used.",
    },
    {
        repo: "Makio64/shadertoy-render", sourceUrl: "https://github.com/Makio64/shadertoy-render",
        grantorHoldsRights: true, licenceExists: true, publisher: "Makio64", year: 2016,
        spdx: "BSD-3-Clause", licence: null,
        licenceNote: "BSD 3-Clause. The third clause is the one MIT lacks: the contributors' names may not be " +
             "used to endorse derived work without permission. A NON-ENDORSEMENT clause is a constraint on " +
             "what may be SAID rather than on what may be copied, which is a category this ledger had no " +
             "entry for -- every previous non-redistributable entry constrains the bytes.",
        redistributable: true, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: [],
        why: "Renders a Shadertoy shader to video off-screen. The tree already records frames " +
             "(webgl-recorder, v4102) and already runs headless GL, so the mechanism is duplicate. Recorded " +
             "for the licence shape and for the refusal.",
    },
    {
        repo: "codrops/ElasticProgress", sourceUrl: "https://github.com/codrops/ElasticProgress", grantorHoldsRights: true, licenceExists: true, publisher: "Codrops", year: 2015,
        spdx: null, licence: CODROPS_2015, licenceId: "codrops-2015", redistributable: false, posture: POSTURE.REACHED,
        taken: null, takenPaths: [],
        // *** CITED, WHICH IS THE OPPOSITE OF TAKEN, AND THE SCAN CANNOT TELL THEM APART BY ITSELF. ***
        // tools/ship/easingCurves-selfcheck.mjs names this repo in order to assert that elastic easing comes
        // from PENNER and not from here -- a refusal being written down. Found by the byte-scan flagging it,
        // the same way that scan found render/chuckCloseModel.mjs crediting kamend one round earlier. Two
        // legitimate reasons to name a source, and neither is a leak: one took an idea and says so, the other
        // took nothing and says that.
        citedPaths: ["tools/ship/easingCurves-selfcheck.mjs"],
        why: "Needs GSAP, which this tree does not carry, and its SVG-morph half is already ui/svgPath.mjs. " +
             "The one transferable piece is an elastic easing curve, which simulation/easing.js lacks -- " +
             "a damped sinusoid, where easeOutBack overshoots exactly once.",
    },
    {
        repo: "codrops/RainEffect", sourceUrl: "https://github.com/codrops/RainEffect", grantorHoldsRights: true, licenceExists: true, publisher: "Codrops", year: 2015,
        spdx: null, licence: CODROPS_2015, licenceId: "codrops-2015", redistributable: false, posture: POSTURE.REACHED,
        taken: null, takenPaths: [], citedPaths: [],
        why: "Rain on glass -- droplets as refractive lenses over a background, with trails that merge. " +
             "Genuinely absent here: the tree's `raindrop` hits are hydraulic erosion and `droplet` is a " +
             "kaiju attack. Reachable as an idea; the bytes cannot be taken.",
    },
    {
        // *** v4198 RECORDED THIS AS "codrops/HeatDistortionEffect", WHICH 404s. *** The repository is
        // lbebber's -- Lucas Bebber wrote the RainEffect and ElasticProgress ones too, and codrops hosts the
        // article, not the code. An entry naming a repository nobody can open is worse than no entry: it
        // reads as evidence and resolves to nothing, which is why every entry now carries sourceUrl.
        repo: "lbebber/HeatDistortionEffect", grantorHoldsRights: true, licenceExists: true, publisher: "Codrops", year: 2016,
        sourceUrl: "https://github.com/lbebber/HeatDistortionEffect",
        // *** AND "NOT QUOTED, BECAUSE IT WAS NOT READ VERBATIM" WAS FALSE. *** The old note here said the
        // README "points at the Codrops licence page rather than restating it". It restates it in full, and
        // the text is byte-identical to the 2015 one -- same sha256, 92e30c8d. Being careful about not
        // recording a paraphrase is right; recording a claim about the source without reading the source is
        // the same failure one level up.
        spdx: null, licence: CODROPS_2015, licenceId: "codrops-2015",
        redistributable: false, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: [],
        why: "Already present by another route: bcs_heatShimmer shipped at v4164 from krispuckett/SwiftUIShaders " +
             "(MIT), CPU-modelled and verified bit-exact against the GPU at v4196.",
    },
    {
        repo: "codrops/ParticleEffectsButtons", sourceUrl: "https://github.com/codrops/ParticleEffectsButtons", grantorHoldsRights: true, licenceExists: true, publisher: "Codrops", year: 2018,
        spdx: null, licence: CODROPS_2018, licenceId: "codrops-2018", redistributable: false, posture: POSTURE.REFUSED,
        taken: null, takenPaths: [], citedPaths: [],
        why: "Refusable twice over. It depends on anime.js, which v4197 refused by name because its own rAF " +
             "loop is invisible to document.getAnimations() and therefore to engine/frameDirty.js. And its " +
             "effect is the element-to-particles idea of ZachSaucier/Disintegrate, which is MIT and needs no " +
             "dependency at all.",
    },
    {
        repo: "ZachSaucier/Asset-Loading-Effects", sourceUrl: "https://github.com/ZachSaucier/Asset-Loading-Effects", grantorHoldsRights: true, licenceExists: false, publisher: "Zach Saucier", year: null,
        spdx: null, licence: null, licenceNote: "no LICENSE file and no licence section -- UNPAPERED",
        redistributable: false, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: [],
        why: "No licence means no permission, so nothing can be taken regardless of merit -- the same posture " +
             "as Gixxern/JS---Webcam-effects. It does name a real gap: splat.load, realTerrain.load and " +
             "schematic.load fetch large assets and report no progress at all.",
    },
    {
        repo: "gre/beez", sourceUrl: "https://github.com/gre/beez", grantorHoldsRights: true, licenceExists: true, publisher: "Zengularity", year: 2014,
        spdx: "AGPL-3.0", licence: null, redistributable: false, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: [],
        why: "AGPL-3.0's network clause makes it the strictest copyleft here; archived in 2022. And the idea " +
             "-- a phone as an XY-pad controller -- is already phone.html's joysticks sending movevec/lookvec.",
    },
    {
        repo: "kamend/ChuckClose-SparkAR", sourceUrl: "https://github.com/kamend/ChuckClose-SparkAR", grantorHoldsRights: true, licenceExists: false, publisher: "kamend", year: null,
        spdx: null, licence: null, licenceNote: "a Spark AR project file with no licence shown",
        redistributable: false, posture: POSTURE.REACHED,
        taken: "render/chuckCloseModel.mjs -- the effect written from its description, with nothing copied",
        // *** THE FILES ALLOWED TO NAME THIS SOURCE, WHICH IS NOT THE SAME AS FILES CONTAINING ITS BYTES. ***
        // A module that took an IDEA must credit where it came from -- that is the provenance discipline
        // working, not a leak. The gate's byte-scan reads this list rather than a hardcoded allowance, so
        // crediting a source and smuggling one stay distinguishable.
        takenPaths: ["render/chuckCloseModel.mjs"], citedPaths: [
            // v4257 -- ADDED, AND THE GATE FOUND IT RATHER THAN A READER. v4247's ui/gazeDwell.mjs names this
            // repository to say that vr-menu-demo's refusal is recorded ALONGSIDE it -- a citation of a
            // refusal, which is the shape this register's ElasticProgress entry already documents as "the
            // opposite of taken". The byte-scan cannot tell the two apart and is right not to try: it flags
            // the mention and a person decides. This one is a mention.
            "ui/gazeDwell.mjs",
            // ...and this gate's own prose names it while explaining the citation above, which is the scan
            // being consistent rather than fussy: a mention is a mention wherever it is written.
            "tools/ship/vendoredLicences-selfcheck.mjs",
        ],
        why: "The technique is decades older than any repository. Recorded because REACHED-with-something-taken " +
             "is the posture most likely to be mistaken for CAPTURED later.",
    },
    {
        // *** AN MIT LICENCE FILE AND A NON-MIT README, IN THE SAME REPOSITORY. *** LICENSE is MIT,
        // (c) 2018 Ananda -- and the README's own "## License" section is the CODROPS 2018 text, byte for
        // byte, sha256 1fb17641, on a repository that has nothing to do with codrops. Whatever the intent,
        // the two documents do not say the same thing, and the MIT file is not automatically the answer just
        // because a licence detector prefers files to prose.
        //
        // *** WHAT MAKES IT ENCUMBERED IS NEITHER OF THEM. *** The README credits the city artwork to
        // FREEPIK and the tweening to GSAP. Ananda's MIT covers Ananda's code; it cannot reach Freepik's
        // vector or GreenSock's library, because Ananda never held those rights -- the TIE fighter shape
        // exactly, and the reason severityOf() checks grantorHoldsRights before it reads the licence.
        //
        // And the clause that says so is one of the two sentences v4198 dropped from CODROPS_2018: "Always
        // consider the licenses of all included libraries, scripts and images used." The truncation removed
        // the sentence that decides this entry.
        repo: "projapati66/Svg-IsometricCityAnimation",
        sourceUrl: "https://github.com/projapati66/Svg-IsometricCityAnimation",
        grantorHoldsRights: false, licenceExists: true, publisher: "DesignTheWay (Ananda)", year: 2018,
        spdx: "MIT", licence: CODROPS_2018, licenceId: "codrops-2018",
        licenceNote: "LICENSE says MIT (c) 2018 Ananda; README's License section is the codrops 2018 text verbatim; " +
                     "the SVG is Freepik's and the tweening is GSAP, neither of which the grantor holds",
        redistributable: false, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: [],
        why: "An isometric city animated with GSAP. The tree has no isometric projection helper and no " +
             "SVG scene animation, so the idea is genuinely absent -- but nothing here can be taken: the " +
             "artwork is a third party's and the library is not open source. Recorded as the second worked " +
             "ENCUMBERED case, and the first found by reading rather than by asking.",
    },
    {
        repo: "ruvnet/batvu", sourceUrl: "https://github.com/ruvnet/batvu",
        grantorHoldsRights: true, licenceExists: true, publisher: "rUv", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, LICENSE in the repository, copyright rUv. TypeScript with a Rust/WASM backend.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The question and its shape: a 17.5-20.5 kHz chirp, a matched filter, pulse compression, an " +
             "ordered-statistic CFAR detector, ranges from the direct-path clock. No bytes -- audio/rangefinder.mjs " +
             "is written here over physics/fft.js and tools/strictTrig.mjs.",
        takenPaths: ["audio/rangefinder.mjs"],
        citedPaths: ["tools/ship/rangefinder-selfcheck.mjs"],
        why: "The tree had a speaker (three files call createOscillator) and a processed microphone (#73) and " +
             "had never asked how long a sound took to come back. batvu's numbers are checked as arithmetic rather " +
             "than repeated: 10 log10(3000 x 0.005) = 11.76 dB against its 11.8; c/2B = 5.7 cm against its 9.6 cm " +
             "achieved. NOT taken: the occupancy grid, which needs the phone to move; the 0.6 m floor, which needs " +
             "direct-path subtraction this tree does not do (its blind zone is the chirp's own 0.94 m).",
    },
    {
        repo: "ruvnet/rvQR", sourceUrl: "https://github.com/ruvnet/rvQR",
        grantorHoldsRights: true, licenceExists: true, publisher: "rUv", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, LICENSE in the repository, copyright (c) 2026 rUv. JavaScript.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The protocol shape: a manifest at sequence 0 with length and SHA-256, numbered data frames, " +
             "out-of-order and duplicate arrival free, reassembly only when complete and verified. No bytes -- " +
             "ui/qrChannel.mjs is written here over the vendored encoder and a decoder of this tree's own.",
        takenPaths: ["ui/qrChannel.mjs"],
        citedPaths: ["ui/qrDecode.mjs", "tools/ship/qrChannel-selfcheck.mjs"],
        why: "ui/phoneConnectQR.js had used the encoder since v525 for ONE symbol carrying a URL -- a QR as a " +
             "link -- and nothing here could decode a symbol at all. rvQR's 2.5 KB/s is 256 bytes x 10 fps, " +
             "asserted as that product. NOT taken: the camera half. Nothing in this tree locates a symbol in a " +
             "video frame; the channel is proven matrix-to-bytes in Node and says so.",
    },
    {
        // v4301: cited by world/gitEconomy.mjs since v4299 and registered by nobody, which put the cited-source
        // debt at 51 against a baseline of 50 and left citedSources-selfcheck red on main for two rounds.
        // Registered here in the round that noticed, which is the habit #53 asked for.
        repo: "Kalcode/spaceprojectsim", sourceUrl: "https://github.com/Kalcode/spaceprojectsim",
        grantorHoldsRights: true, licenceExists: true, publisher: "Kalcode (David Clausen)", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, LICENSE in the repository, copyright (c) 2026 Kalcode (David Clausen). Rust and Bevy; " +
             "its dependencies are ordinary open-source crates under their own licences.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The shape only: markets that price off coverage with shortage urgency, ships that chase the " +
             "best margin, facilities that run recipes and go broke. Rust and an ECS; none of it vendored. " +
             "The trading code in world/gitEconomy.mjs is ev/esEconomy.js's, unchanged.",
        takenPaths: [],
        citedPaths: ["world/gitEconomy.mjs"],
        why: "Keith: 'could the simulator start their own trade routes among github planets?' The orrery had " +
             "bodies and no life; spaceprojectsim is the worked example of a self-running economy with no " +
             "script, and the SHAPE of its loops (treasury, recipes, upkeep, bankruptcy) is what v4300 closed.",
    },
    // =========================================================================================================
    // v4304 -- THE BACKLOG'S LICENCE VERDICTS, MOVED INTO THE TREE. #106 said in as many words that this file
    // "holds EIGHT entries and has not been added to since v4203, while every batch since has been assessed
    // in the changelog only", and world/namedNotChecked.mjs was built at v4268 because six of those verdicts
    // named repositories that appeared nowhere in the tree. Every entry below was read from a shallow clone in
    // this session; the licence EVIDENCE (file, hash, line count) is in world/licenceSweep.mjs beside the
    // thirty-five it already held, and this register carries the JUDGEMENT -- what was taken, what was refused,
    // and why. Two of #132's five names could not be resolved to an owner by any search and stay UNCHECKED where
    // they were; the four that could are here and have left that register.
    // =========================================================================================================
    {
        repo: "shajidhasan/spoilerjs", sourceUrl: "https://github.com/shajidhasan/spoilerjs",
        grantorHoldsRights: true, licenceExists: true, publisher: "Shajid Hasan", year: 2025,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, LICENSE (c) 2025 Shajid Hasan; README and the component package agree. Dependency-free.",
        redistributable: true, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "A <spoiler-span> web component: text hidden under a particle cloud until clicked, after Telegram's " +
             "spoilers. Refused on fit, not on paperwork: nothing in this tree hides text, and a DOM particle " +
             "overlay is page chrome rather than an engine capability -- the tree's particle systems are GPU " +
             "and scene-space. The one thing worth noting is how little it needs (no dependencies, one custom " +
             "element), a standard this tree's ui/ modules already hold themselves to.",
    },
    {
        repo: "evanw/node-source-map-support", sourceUrl: "https://github.com/evanw/node-source-map-support",
        grantorHoldsRights: true, licenceExists: true, publisher: "Evan Wallace", year: 2014,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, LICENSE.md (c) 2014 Evan Wallace; package.json agrees. v0.5.21, last commit 2022.",
        redistributable: true, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "Source-map-aware stack traces for Node through the V8 stack-trace API. Refused for two reasons, " +
             "one of which its own README gives: Node 12.12 added --enable-source-maps and the package says it " +
             "is no longer required; and this tree has no source maps to support -- it ships the .js and .mjs " +
             "it is written in, with no bundler or transpiler, and a grep for sourceMappingURL outside vendor/ " +
             "finds nothing. Not a judgement on the library, which is the one that taught Node the trick.",
    },
    {
        repo: "evanw/webgl-vr-editor", sourceUrl: "https://github.com/evanw/webgl-vr-editor",
        grantorHoldsRights: true, licenceExists: false, publisher: "Evan Wallace", year: 2017,
        spdx: null, licence: null,
        licenceNote: "No licence file at the root or in v1/, v2/ or v3/; no README licence line; no package.json " +
                     "license field. Read this time, not only listed, and the answer is the same.",
        redistributable: false, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "#106 refused it on provenance from the file listing alone -- the right call on the wrong-shaped " +
             "evidence, because a listing says nothing about nested licences and this tree has been caught by " +
             "nested licences in both directions (world/licenceSweep.mjs: SDFGen, and the CTM loader). Opened " +
             "and searched at every depth: three generations of a WebGL VR editor and not one grant. Refused, " +
             "with the evidence this time.",
    },
    {
        repo: "evanw/node-flatbuffers", sourceUrl: "https://github.com/evanw/node-flatbuffers",
        grantorHoldsRights: true, licenceExists: true, publisher: "Evan Wallace", year: 2016,
        spdx: "Apache-2.0", licence: null,
        licenceNote: "Apache-2.0 by its 13-line short notice (LICENSE.txt: 'Copyright 2016 Evan Wallace / Licensed " +
                     "under the Apache License, Version 2.0'); package.json agrees. #106 could not confirm the " +
                     "type from the listing; the notice form is why.",
        redistributable: true, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "Pure-JS FlatBuffers that JIT-compiles a reader from a binary schema, two commits in 2016. The one " +
             "idea in it -- a format should be readable from data rather than from generated code -- arrived " +
             "here independently at v4228 as engine/binaryHeader.mjs. Nothing to take; the paperwork question " +
             "that kept it open closes the other way (it is papered, and Apache).",
    },
    {
        repo: "brunosimon/three.js-tsl-sandbox", sourceUrl: "https://github.com/brunosimon/three.js-tsl-sandbox",
        grantorHoldsRights: true, licenceExists: false, publisher: "Bruno Simon", year: 2026,
        spdx: null, licence: null,
        licenceNote: "No licence file at the root or in any of the 40 project folders, no root package.json, and " +
                     "the readme's 'code is provided as it is ... use at your own risk' is a disclaimer, not a grant.",
        redistributable: false, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "A personal TSL practice collection, and it says so. Unpapered, so no bytes; and the tree has no " +
             "TSL to teach, having rewritten the one TSL idea it wanted (boytchev/tsl-textures) in GLSL. Its " +
             "readme points at tsl-textures and at three.js's own wiki, both of which this tree has already read.",
    },
    {
        repo: "Ramotion/vr-menu-demo", sourceUrl: "https://github.com/Ramotion/vr-menu-demo",
        grantorHoldsRights: true, licenceExists: false, publisher: "Ramotion", year: 2019,
        spdx: null, licence: null,
        licenceNote: "No licence file, no package.json, and a README with no licence word ending in an App Store " +
                     "advert. Read first-hand at v4304; #117 (v4247) took its reading from the listing and was right.",
        redistributable: false, posture: POSTURE.REACHED,
        taken: "The interaction only: look at a thing, hold the look, and it selects -- a dwell timer with a " +
             "visible fill. No code, no asset, no number; ui/gazeDwell.mjs is written here.",
        takenPaths: ["ui/gazeDwell.mjs"],
        citedPaths: ["tools/ship/gazeDwell-selfcheck.mjs", "tools/ship/citedSources-selfcheck.mjs"],
        why: "The idea was worth having because VR parts 1-3 all assumed controllers, and an unlicensed " +
             "repository cannot licence an interaction anybody can describe in a sentence. Recorded per-repo: " +
             "Ramotion/aquarelle (#50) is a different repository with a different answer.",
    },
    {
        repo: "cmhhelgeson/Threejs_TSL_Tutorials", sourceUrl: "https://github.com/cmhhelgeson/Threejs_TSL_Tutorials",
        grantorHoldsRights: true, licenceExists: false, publisher: "Christian Helgeson", year: 2025,
        spdx: null, licence: null,
        licenceNote: "No licence file, package.json has no license field, README has no licence word.",
        redistributable: false, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "The tutorials are Medium posts the README links to; the repository is the sketchbook behind them " +
             "and says of one folder 'not intended to be used for educational purposes'. Unpapered, and the " +
             "third unpapered TSL reference of four -- the class #106 named, now with the evidence per repo.",
    },
    {
        repo: "Makio64/advanced-threejs-tsl-webgpu-rendering", sourceUrl: "https://github.com/Makio64/advanced-threejs-tsl-webgpu-rendering",
        grantorHoldsRights: true, licenceExists: false, publisher: "Makio64", year: 2025,
        spdx: null, licence: null,
        licenceNote: "Three Markdown files, no package.json, no licence file, and no licence or copyright word in " +
                     "any of the three. There is no code in it to licence; it is a 1,838-line guide.",
        redistributable: false, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "#100 called it 'the only TSL reference' and v4268 showed that false (render/solidTexture.mjs " +
             "credits boytchev/tsl-textures). Opened at v4304: it is a document about TSL caching, loops, " +
             "compute and texture access patterns, not a library -- so 'no licence at all' is exactly right " +
             "and matters less than it sounded, since a technique read from a guide is not a taking. Refused " +
             "as a source of bytes; there are none.",
    },
    {
        repo: "novalain/gi-voxels", sourceUrl: "https://github.com/novalain/gi-voxels",
        grantorHoldsRights: true, licenceExists: false, publisher: "Michael Novén", year: 2018,
        spdx: "MIT", licence: null,
        licenceNote: "DECLARED, NOT GRANTED: package.json says \"license\": \"MIT\" and there is no licence file at " +
                     "any depth and no licence word in the readme. The third such entry in world/licenceSweep.mjs: " +
                     "spdx records the declaration, licenceExists records the absence, and redistributable follows " +
                     "the absence, because a field in a manifest is not the notice MIT requires be carried in copies.",
        redistributable: false, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: [],
        why: "WebGL2 voxel cone tracing after Crassin et al. 2011 -- indirect diffuse, specular, ambient " +
             "occlusion -- and the one repository in either batch whose idea this tree has in no form (#132: " +
             "the only GI hit in the whole tree is inside vendor/three). REACHED and worth reaching: the " +
             "honest route to GI here is Crassin's paper over the tree's own voxel/ and volume-texture " +
             "substrate, which is a round of its own and is not this one.",
    },
    {
        repo: "stuinfla/Repo-Explainer", sourceUrl: "https://github.com/stuinfla/Repo-Explainer",
        grantorHoldsRights: true, licenceExists: false, publisher: "ISOvision", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "DECLARED, NOT GRANTED: package.json \"license\": \"MIT\", author ISOvision; no licence file at " +
                     "any depth, no licence word in a 230-line README.",
        redistributable: false, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "It is explainmyrepo: an agent pipeline (a CLAUDE.md, capabilities.json, a kb/ of prompts) that " +
             "writes an explainer site for a repository and refuses to ship one until it grades well. The " +
             "direction -- a repository as a subject -- this tree took from the other end " +
             "(ai-bridge/repoTerrainBridge.js, world/orrery.mjs); the mechanism is prompts to a model, which " +
             "is not an engine idea. Refused on fit, and unpapered besides.",
    },
    {
        repo: "dimartarmizi/threejs-procedural-terrain", sourceUrl: "https://github.com/dimartarmizi/threejs-procedural-terrain",
        grantorHoldsRights: true, licenceExists: false, publisher: "dimartarmizi", year: 2026,
        spdx: null, licence: null,
        licenceNote: "No licence file, README has no licence word, package.json is \"private\": true with no license field.",
        redistributable: false, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "A Vite starter: seeded fractal noise (simplex-noise over alea) into chunked tiles with a " +
             "lil-gui panel. Duplicate of world/ChunkStreamer, world/biomeTerrain and the erosion stack, as " +
             "#132 said, and unpapered besides -- and its own README calls it 'intentionally small' and lists " +
             "chunk streaming and biomes as next steps this tree already has.",
    },
    {
        repo: "HenryLoM/CliWaifuTamagotchi", sourceUrl: "https://github.com/HenryLoM/CliWaifuTamagotchi",
        grantorHoldsRights: true, licenceExists: true, publisher: "HenryLoM", year: 2025,
        spdx: "GPL-3.0-only", licence: null,
        licenceNote: "GPL-3.0: the FSF's 674-line text verbatim as LICENSE, with no copyright line naming a grantor " +
                     "of this work; README carries the GitHub licence badge. The grant is real, the name is not in it.",
        redistributable: true, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: ["fx/procBrush.mjs"],
        why: "#63's whole question, now on the register with its severity: RECIPROCAL, the first copyleft entry " +
             "here. Every vendored body in this tree is MIT or OFL; vendoring this would make it the first GPL " +
             "byte and the combined work would carry it. So REACHED and never CAPTURED: a Go TUI (tview/tcell, " +
             "module 'cliwt') run at arm's length behind a PTY and piped into terminal.html is a separate " +
             "program, and that is the only shape it may take here. It writes per-user state to " +
             "~/.config/cliwaifutamagotchi/ (utils/encouragements-handler.go:26), so a hosted instance shares " +
             "one pet across viewers unless each gets its own HOME.",
    },
    {
        repo: "upf-gti/wgpuEngine", sourceUrl: "https://github.com/upf-gti/wgpuEngine",
        grantorHoldsRights: true, licenceExists: true, publisher: "UPF-GTI (Universitat Pompeu Fabra)", year: 2023,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, LICENSE (c) 2023 UPF-GTI. C++ on Dawn with OpenXR (src/xr/openxr/) and an emscripten web export.",
        redistributable: true, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: ["world/nodeGlPlatforms.mjs"],
        why: "A native engine, not a library: taking anything means reading C++ to reimplement an idea, and " +
             "#122 named no idea. The one that would earn a round is its OpenXR path against #88, since this " +
             "tree's VR is WebXR-only and cannot be run headless here; until somebody names that round it is " +
             "refused for want of a consumer, which is #133's rule. Papered cleanly, which #122 was right about.",
    },
    {
        repo: "node-3d/webgl", sourceUrl: "https://github.com/node-3d/webgl",
        grantorHoldsRights: true, licenceExists: true, publisher: "Luis Blanco (Node3D)", year: 2025,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, LICENSE (c) 2025 Luis Blanco, the organisation's maintainer and every package.json's " +
                     "author; byte-identical to node-3d/bullet's and node-3d/opencl's.",
        redistributable: true, posture: POSTURE.REACHED, taken: null,
        takenPaths: [], citedPaths: ["world/nodeGlPlatforms.mjs", "ai-bridge/install_catalog.json"],
        why: "The one of the six with a real argument, and v4291 ran it to ground: installed in 3 s from " +
             "prebuilt binaries with no compiler, gl.getParameter answered -- and the reason for wanting it did " +
             "not hold, because GLFW opens a WINDOW and the gates need a headless context. Recorded in " +
             "world/nodeGlPlatforms.mjs with the platform pairs it ships for; this entry is so that 'all six " +
             "MIT' is evidence in the tree rather than a sentence in a backlog.",
    },
    {
        repo: "node-3d/bullet", sourceUrl: "https://github.com/node-3d/bullet",
        grantorHoldsRights: true, licenceExists: true, publisher: "Luis Blanco (Node3D)", year: 2025,
        spdx: "MIT", licence: null, licenceNote: "MIT, LICENSE (c) 2025 Luis Blanco; package.json agrees. v5.0.0.",
        redistributable: true, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "Bullet from Node. The tree can already step a physics world from Node (physics/box3d/box3dNode.mjs, " +
             "used by gates), so this is a second engine behind the same backendConformance interface, and " +
             "#93 chose Jolt for the constraints and soft bodies box3d lacks. Refused as a duplicate of a decision.",
    },
    {
        repo: "node-3d/uv-loop", sourceUrl: "https://github.com/node-3d/uv-loop",
        grantorHoldsRights: true, licenceExists: true, publisher: "Node3D", year: 2026,
        spdx: "MIT", licence: null, licenceNote: "MIT, LICENSE (c) 2026 Node3D; package.json agrees, author Luis Blanco. v0.1.0.",
        redistributable: true, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "libuv loop scheduling from Node. Looked at against #120 (a deterministic rAF) and it is the wrong " +
             "layer: #120 needs a controllable frame clock INSIDE a page, and this schedules work on Node's own " +
             "loop. The tree built its deterministic rAF without it.",
    },
    {
        repo: "node-3d/opencl", sourceUrl: "https://github.com/node-3d/opencl",
        grantorHoldsRights: true, licenceExists: true, publisher: "Luis Blanco (Node3D)", year: 2025,
        spdx: "MIT", licence: null, licenceNote: "MIT, LICENSE (c) 2025 Luis Blanco; package.json agrees. v3.0.0.",
        redistributable: true, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "OpenCL bindings. The tree's GPGPU is WebGL2 transform feedback and WebGPU compute; OpenCL reaches " +
             "neither and adds a driver dependency. Refused.",
    },
    {
        repo: "node-3d/steam-api", sourceUrl: "https://github.com/node-3d/steam-api",
        grantorHoldsRights: true, licenceExists: true, publisher: "Node3D", year: 2026,
        spdx: "MIT", licence: null, licenceNote: "MIT, LICENSE (c) 2026 Node3D; package.json agrees, author Luis Blanco. v0.4.0.",
        redistributable: true, posture: POSTURE.REFUSED, taken: null, takenPaths: [], citedPaths: [],
        why: "Steamworks bindings. Nothing in this tree ships to Steam. Refused, and recorded so the URL is not read twice.",
    },
    {
        // v4305 -- cited in a module header since v4163 and registered by nobody (the #137 shape, a fifth time),
        // found because #35's last thirteen shaders needed the upstream opened, and opening it meant reading its
        // LICENSE for the first time. The header was right.
        repo: "krispuckett/SwiftUIShaders", sourceUrl: "https://github.com/krispuckett/SwiftUIShaders",
        grantorHoldsRights: true, licenceExists: true, publisher: "Kris Puckett", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, LICENSE (c) 2026 Kris Puckett, 21 lines; README: 'use them, ship them, remix them'. " +
                     "Second-hand from the README at v4163, FIRST-HAND from the LICENSE at v4305.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The 41 [[ stitchable ]] Metal shaders, each REWRITTEN as a CPU reference in JavaScript and a GLSL ES " +
             "3.00 fragment, with the six Metal-to-GLSL traps modelled rather than copied. No Metal source is in the tree.",
        takenPaths: ["render/swiftShaderModel.mjs", "render/swiftShaderPass.js"],
        citedPaths: ["tools/ship/swiftShaders-selfcheck.mjs", "render/perspectiveWarp.mjs", "render/atmosphere.mjs"],
        why: "The one source in this ledger whose taking is 41 functions deep and was graded on a GPU before its " +
             "licence file was ever opened. #35 closed at v4305 with all 41 ported; the register entry closes the " +
             "paperwork half, and moves the cited-but-unregistered debt from 50 to 49.",
    },
    // =========================================================================================================
    // v4473 -- SIX REPOSITORIES PUT TO THE TREE AS THE TEXTURE HALF OF THE DRACO QUESTION, AND THE LICENCES
    // ARE WHERE THE SURPRISES WERE. Every one below was fetched over the network and read in full; not one is
    // taken from a header that cites it. gpu/khronosSamples.mjs set the standing warning -- "it is published
    // by Khronos as a sample, so it must be free" IS FALSE -- and it is false again here, twice.
    //
    // SEVEN URLS WERE GIVEN AND THERE ARE SIX REPOSITORIES: binomialLLC/basis_universal and
    // BinomialLLC/basis_universal differ only in the owner's capitalisation, and GitHub owners are
    // case-insensitive. Recorded because a list that counts it twice would report a source it never read.
    // =========================================================================================================
    {
        repo: "BinomialLLC/basis_universal", sourceUrl: "https://github.com/BinomialLLC/basis_universal",
        grantorHoldsRights: true, licenceExists: true, publisher: "Binomial LLC", year: 2019,
        spdx: "Apache-2.0", licence: null,
        licenceNote: "Apache License 2.0. *** READ FIRST-HAND AT v4473: *** LICENSE on master, 201 lines, " +
             "sha256 065fcf48d6af21c0, appendix filled in as 'Copyright 2019-2026 Binomial LLC'. Filling the " +
             "appendix in is worth noting because the wrapper below did not.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: null,
        takenPaths: [],
        citedPaths: ["gpu/glbTexture.mjs", "tools/ship/glbTexture-selfcheck.mjs"],
        why: "The supercompressed texture format KHR_texture_basisu carries. NOTHING WAS TAKEN because the " +
             "measurement said not to: gpu/glbTexture.BUDGET records 0.37 MB of images on disk decoding to " +
             "4.25 MB of VRAM with mips, of which ONE unreferenced preview PNG is 81%. Everything this engine " +
             "actually loads decodes to 0.60 MB, and ETC1S would make that 0.08 MB -- a saving of under a " +
             "megabyte against a transcoder, a build step and a vendored dependency.",
    },
    {
        repo: "BinomialLLC/crunch", sourceUrl: "https://github.com/BinomialLLC/crunch",
        grantorHoldsRights: true, licenceExists: true, publisher: "Binomial LLC / Rich Geldreich", year: 2020,
        // A quoted licence needs an id, and the text lives in LICENCE_TEXTS with its URL, its retrieval date
        // and its digest -- the rule the codrops rows established, so a quote can be re-fetched and compared
        // rather than believed.
        spdx: null, licence: LICENCE_TEXTS["crunch-public-domain-2020"].text,
        licenceId: "crunch-public-domain-2020",
        licenceNote: "*** NOT AN SPDX LICENCE, AND spdx IS NULL FOR THAT REASON. *** license.txt on master, " +
             "3249 bytes, sha256 f46d74fe8d0c981a: a bespoke public-domain dedication with four numbered " +
             "fallback clauses, closer to CC0 in intent than to any identifier. *** AND IT WAS NEARLY MISSED: " +
             "*** the file is `license.txt`, lower case, and raw.githubusercontent is case-sensitive, so a " +
             "sweep over LICENSE/LICENSE.md/LICENSE.txt/COPYING returned NOT FOUND for a repository that has " +
             "one. The README named it; the sweep had stopped looking.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: null,
        takenPaths: [],
        citedPaths: ["gpu/glbTexture.mjs"],
        why: "The DXT-era ancestor of Basis, and the reason it is recorded rather than pursued is that its " +
             "output formats are the ones WebGPU does not name: crunch targets DXT1/DXT5, where the question " +
             "here is a transcodable format that reaches ETC, ASTC and BC alike.",
    },
    {
        repo: "KhronosGroup/KTX-Software", sourceUrl: "https://github.com/KhronosGroup/KTX-Software",
        grantorHoldsRights: true, licenceExists: true, publisher: "Mark Callow / The Khronos Group Inc.", year: 2013,
        spdx: "Apache-2.0", licence: null,
        licenceNote: "*** 'Apache-2.0' IS TRUE OF THE REPOSITORY AND FALSE OF SEVERAL FILES IN IT. *** " +
             "LICENSE.md on master, 36 lines, sha256 0f92b4ce771585df, says files unique to the repository " +
             "'generally' fall under Apache-2.0 and that 'there are many other licenses in this repository'. " +
             "A shallow clone at 16059fa shows LICENSES/ holding THIRTEEN: Apache-2.0, BSD-1/2/3-Clause, " +
             "BSL-1.0, CC-BY-3.0, CC0-1.0, MIT, Zlib, LicenseRef-ETCSLA, LicenseRef-HI-Trademark, " +
             "LicenseRef-Kodak, LicenseRef-fmt. *** AND ONE FILE IS NOT OPEN SOURCE AT ALL. *** LICENSE.md's " +
             "own Special Cases section says so: etcdec.cxx is under an Ericsson SLA. THE PATH IT GIVES IS " +
             "STALE -- it says lib/etcdec.cxx and the file is at external/etcdec/etcdec.cxx (68366 bytes) -- " +
             "so the fact is right and the location is not, which is the shape v4472 spent a round on.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: null,
        takenPaths: [],
        citedPaths: ["gpu/glbTexture.mjs", "tools/ship/glbTexture-selfcheck.mjs"],
        why: "*** THE ERICSSON TERMS ARE RECORDED VERBATIM BECAUSE THEIR SCOPE IS NAMED SPECIFICATIONS AND " +
             "WebGPU IS NOT AMONG THEM. *** LicenseRef-ETCSLA grants a free-of-charge perpetual worldwide " +
             "licence 'but only for the purpose of developing, manufacturing, selling, using and distributing " +
             "products including the Software in binary form, which products are used for compression and/or " +
             "decompression according to the Khronos standard specifications OpenGL, OpenGL ES and WebGL'. It " +
             "permits source redistribution of etcdec.cxx only unmodified and inside software the licensee " +
             "owns, and lets Ericsson terminate on patent litigation within the Khronos framework. THIS ENTRY " +
             "STATES WHAT THE TEXT SAYS AND DRAWS NO LEGAL CONCLUSION: a tree moving to WebGPU should have a " +
             "person read that scope before vendoring, which is precisely the judgement khronosSamples exists " +
             "to force rather than assume. Also structural: external/basis_universal is vendored INSIDE this " +
             "repository, so taking KTX-Software is taking Basis too.",
    },
    {
        repo: "BinomialLLC/KTX-Software-Binomial-Fork",
        sourceUrl: "https://github.com/BinomialLLC/KTX-Software-Binomial-Fork",
        grantorHoldsRights: true, licenceExists: true, publisher: "Mark Callow / The Khronos Group Inc.", year: 2013,
        spdx: "Apache-2.0", licence: null,
        licenceNote: "*** THE LICENCE FILE IS BYTE-IDENTICAL TO UPSTREAM'S -- SAME sha256 0f92b4ce771585df -- " +
             "AND STILL TITLED 'LICENSE file for the KhronosGroup/KTX-Software project'. *** A fork carrying " +
             "the parent's licence unchanged inherits every one of the thirteen, the Ericsson SLA included; it " +
             "does not inherit the parent's maintenance. Recorded as its own row rather than folded into the " +
             "one above, because a fork is a different grantor even when the text is the same bytes.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: null,
        takenPaths: [],
        citedPaths: ["gpu/glbTexture.mjs"],
        why: "Read to establish whether the fork diverges in what it grants. It does not: the comparison is " +
             "a hash, not a reading of two documents, which is the only way to say 'identical' and mean it.",
    },
    {
        repo: "KhronosGroup/glTF", sourceUrl: "https://github.com/KhronosGroup/glTF",
        grantorHoldsRights: true, licenceExists: true, publisher: "The Khronos Group Inc.", year: 2020,
        spdx: null, licence: LICENCE_TEXTS["gltf-four-class-2021"].text,
        licenceId: "gltf-four-class-2021",
        licenceNote: "*** FOUR LICENCE CLASSES, NOT ONE, WHICH IS WHY spdx IS NULL. *** LICENSE.adoc on " +
             "master, 37 lines, sha256 efd59d5f99852785, itself CC-BY-4.0. Apache-2.0 covers scripts and " +
             "tooling; CC-BY-4.0 the AsciiDoc specification sources; LicenseRef-KhronosSpecCopyright the " +
             "Markdown specification files -- WHICH IS THE CLASS KHR_texture_basisu FALLS IN, since it is a " +
             "ratified Khronos extension and not tooling. *** AND ONE CLASS ADMITS IT IS UNKNOWN: *** " +
             "LicenseRef-TBD, for vendor extensions, reads 'exact copyright holder and license terms " +
             "currently unknown. We are working on determining full details of these licenses in each case.' " +
             "A repository that says out loud which of its files it cannot license is more honest than most " +
             "and still means a vendor extension carries no grant anybody can name.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: null,
        takenPaths: [],
        citedPaths: ["gpu/glbTexture.mjs", "tools/ship/glbTexture-selfcheck.mjs"],
        why: "The specification for the extension this round measured. What was taken from it is the SHAPE of " +
             "KHR_texture_basisu -- that a texture may carry the extension alongside an optional fallback " +
             "`source` -- which gpu/glbTexture.mjs uses to predict, from a header alone, which of three " +
             "outcomes a load will reach. No specification text was copied.",
    },
    {
        repo: "Oefenweb/ktx-basis-universal", sourceUrl: "https://github.com/Oefenweb/ktx-basis-universal",
        grantorHoldsRights: false, licenceExists: true, publisher: null, year: null,
        spdx: "Apache-2.0", licence: null,
        licenceNote: "*** THE APACHE APPENDIX WAS NEVER FILLED IN, SO THE GRANT NAMES NOBODY. *** LICENSE on " +
             "master, 201 lines, sha256 c71d239df91726fc. It differs from BinomialLLC/basis_universal's copy " +
             "at EXACTLY ONE LINE, 189: upstream reads 'Copyright 2019-2026 Binomial LLC' and this reads the " +
             "unedited template, 'Copyright [yyyy] [name of copyright owner]'. The form is Apache-2.0 and the " +
             "copyright holder is a placeholder, so `publisher` and `year` are null and `grantorHoldsRights` " +
             "is FALSE -- not because anything suggests bad faith, but because a repackaging whose licence " +
             "identifies no owner is not evidence that its packager holds rights in what it repackages. THE " +
             "DIFF IS THE FINDING and it took one line of comparison; reading either file alone would have " +
             "reported 'Apache-2.0' and stopped.",
        redistributable: false, posture: POSTURE.REACHED,
        taken: null,
        takenPaths: [],
        citedPaths: ["gpu/glbTexture.mjs"],
        why: "A packaging of Basis Universal. Read to see whether it offered a shorter path to a transcoder " +
             "than upstream; the licence question above is reason enough not to prefer it, and the " +
             "measurement is reason enough not to want one yet.",
    },
    {
        // v4461 -- cited in render/retroRaster.mjs since v4442 and registered by nobody (the #137 shape, a sixth
        // time). *** THE UPSTREAM WAS OPENED FOR THE FIRST TIME TO WRITE THIS ENTRY, AND WHAT IT SAID CHANGED
        // THE RECORD RATHER THAN CONFIRMING IT: *** the v4442 header split the pack on FALSIFIABILITY and the
        // author's own Credits section splits it on OWNERSHIP, and the two lines fall in the same place.
        repo: "DaveFace/UnrealRetroShaders", sourceUrl: "https://github.com/DaveFace/UnrealRetroShaders",
        grantorHoldsRights: false, licenceExists: true, publisher: "Dave Watts (DaveFace)", year: 2020,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2020 Dave Watts. READ FIRST-HAND at v4461 from a shallow clone at bc2e5654: " +
                     "LICENSE, 21 lines, sha256 8e04615e7298ee64bc2408934fcc709889cda7495d4763fe29368898bd037cc9, " +
                     "unmodified MIT text; and the HEAD commit's git author is 'Dave Watts " +
                     "<dave.today.gone.tomorrow@gmail.com>', which is the copyright line and the repository owner " +
                     "agreeing. *** BUT grantorHoldsRights IS false ON THE AUTHOR'S OWN WORDS, NOT ON AN INFERENCE. *** " +
                     "README.md, 87 lines, sha256 5ee544dcbd4d621677c1015a35b27acb2b51275d4cfb89dfa836403e83b5b9b9, " +
                     "says at line 16 'Some functions are based on stuff I've found online, I've tried to include " +
                     "comments linking to their work where I can remember', and its Credits section names who: " +
                     "'YUV colour conversion / Bayer implementation by Jazz Mickle' under Core Content, and under " +
                     "Demo Content 'Texures based on images from www.textures.com' and 'a couple Epic samples'.",
        redistributable: false, posture: POSTURE.REACHED,
        taken: "Two techniques, REWRITTEN from their closed forms in JavaScript: affine texture interpolation " +
             "(sum(b_i a_i), against the perspective-correct sum(b_i a_i / w_i) / sum(b_i / w_i)) and vertex " +
             "quantisation to a fixed-point lattice. No .uasset, no material graph and no upstream text is in " +
             "the tree -- the pack is 321 binary UE4.27 assets over 55 MB and nothing in it is portable at the " +
             "file level.",
        takenPaths: ["render/retroRaster.mjs"],
        citedPaths: ["render/retroRaster-selfcheck.mjs", "tools/ship/gateSweep.mjs"],
        why: "*** THE ENTRY EXISTS BECAUSE OF WHAT THE UPSTREAM SAID ABOUT THE HALF v4442 REFUSED. *** v4442 took " +
             "affine warping and vertex snapping because each has a right answer a gate can fail, and left Bayer " +
             "dithering (already in fx/dither.js) and YUV/posterise (aesthetic, so no wrong answer to catch). " +
             "Reading the README to write this record found that Bayer and YUV are exactly the two the author " +
             "credits to a third party. So a split made on whether a check could fail turns out to be the same " +
             "cut as the licence boundary, and the tree took only the part the grantor holds -- by accident of " +
             "reasoning rather than by having looked. That is worth keeping precisely because it was luck: the " +
             "look should have come first, and this entry is what makes the next one come first. Nothing is " +
             "redistributable from here regardless -- the credited pieces are not the grantor's to license and " +
             "the taken pieces are 1994 console constraints that are nobody's.",
    },
    {
        // v4461 -- cited in physics/render/principled.mjs since v4432 and registered by nobody. Registered in
        // the same sweep as the retro pack above, and the pair is the contrast: one grantor holds the rights
        // to what was read and one does not.
        repo: "knightcrawler25/GLSL-PathTracer", sourceUrl: "https://github.com/knightcrawler25/GLSL-PathTracer",
        grantorHoldsRights: true, licenceExists: true, publisher: "Asif Ali", year: 2019,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2019 Asif Ali. READ FIRST-HAND at v4461 from a shallow clone at 291c1fdc: LICENSE, " +
                     "21 lines, sha256 449495ccec87c244499c7821d0c7ca9d718a4a9a38b6d7066fa1e7028f8a8d5f, " +
                     "unmodified MIT text; the HEAD commit's git author is 'Asif <knightcrawler25@gmail.com>', " +
                     "matching the copyright line and the repository owner. *** AND THE FILE ACTUALLY READ CARRIES " +
                     "THE GRANT ITSELF: *** src/shaders/common/disney.glsl, 350 lines, sha256 " +
                     "24de7964b6e1b051d1e30c66eeea02e4776916274b30ad9e0e0db77d553cdb77, opens with the same MIT " +
                     "block in a comment, so the licence does not have to be inherited from the repository root " +
                     "to cover it. Its own References list is nine published papers and other renderers " +
                     "(the Disney BRDF and BSDF course notes, Heitz's visible-normal sampling, Walter's rough " +
                     "refraction, tinsel, mitsuba3) -- ideas the author does not claim and did not need to. " +
                     "Vendored third-party code is quarantined under thirdparty/ (RadeonRays, SDL2, imgui, oidn, " +
                     "stb, tinygltf and five more), none of which was opened and none of which is covered by this note.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "The COMPOSITION, not a lobe. physics/render/principled.mjs assembles a principled BSDF out of " +
             "modules this tree already had -- GGX from microfacet.mjs, Fresnel from fresnel.mjs, the multi-scatter " +
             "table from energyCompensation.mjs, Oren-Nayar from roughDiffuse.mjs -- and grades whether the seams " +
             "double-count energy. No GLSL is in the tree and nothing was translated line for line.",
        takenPaths: ["physics/render/principled.mjs"],
        citedPaths: ["physics/render/principled-selfcheck.mjs", "tools/ship/gateSweep.mjs"],
        why: "The absence was real: before v4432 `grep -i disney` over this tree returned one comment about a " +
             "sphere radius, while every PIECE of a principled model was already here and unassembled. What the " +
             "upstream supplied was the ANSWER TO 'WHICH LOBES, IN WHAT PROPORTION', which is the one question a " +
             "pile of correct lobes cannot answer for itself -- and it is a design, not code, which is why the " +
             "taking is a composition over this tree's own modules rather than a port. MIT and redistributable, " +
             "so vendoring was permitted and was still refused: re-implementing the sampler or the intersection " +
             "would be a second declaration of something the tree already declares, which is the rule " +
             "physics/render/pathTracer.mjs states.",
    },
    {
        // v4647q -- cited in mesh/colliderFromGLB.mjs since v4629 and registered by nobody, which took the
        // ratchet to 52 and the gate red. Cleared by cloning the upstream and reading its licence first-hand,
        // the same method v4461 used. THE EARLIER NOTE ON THIS ENTRY SAID THE READING WAS UNAVAILABLE
        // -- api.github.com answered 403 through that session's proxy -- and it was wrong about the route
        // rather than about the wall: a shallow git clone of the same repository goes through and always did.
        // What was blocked was ONE HOST, and the fact I could not read the licence through it was recorded as
        // though the licence could not be read at all. A blocked route is not an absent fact.
        repo: "hh-hang/collider-forge", sourceUrl: "https://github.com/hh-hang/collider-forge",
        grantorHoldsRights: true, licenceExists: true, publisher: "hh-hang", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT. READ FIRST-HAND at v4647q from a shallow clone at 8bf41bab: LICENSE, 21 lines, " +
             "sha256 69dac344832b50d7f5f22e1c35fee62ca39cbbcdc04c60b01de71fbf1a3a722a, unmodified MIT text. " +
             "*** TWO WAYS THIS IS WEAKER EVIDENCE THAN THE GLSL-PathTracer ENTRY ABOVE, NAMED RATHER THAN " +
             "GLOSSED: *** (1) the copyright line reads `(c) 2026 collider-forge contributors` and names no " +
             "person, so it does not match the HEAD commit author (hh-hang <2452327415qh@gmail.com>) the way " +
             "Asif Ali\'s did -- the repository owner and the grantor are the same handle, and that is the whole " +
             "chain. (2) The file actually read, src/collider.ts (131 lines, sha256 " +
             "2b4143a76c83fdcfd547d286d981106a76e5d282e840c4beee93f6ed5e860843), carries NO licence block of " +
             "its own, so its grant is INHERITED from the repository root rather than repeated in the file. " +
             "package.json also says \"license\": \"MIT\", and that is not what this entry rests on: the " +
             "isaac-mason entry above records licenceExists:false for exactly that, on the grounds that a field " +
             "in a manifest is a statement of intent and not a grant with the text beside it. Here the text is " +
             "beside it, which is why this one is true.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "A DESCRIPTION OF A PIPELINE, and most of it turned out to be already built for another reason. " +
             "src/collider.ts traverses the loaded scene graph, bakes each mesh\'s matrixWorld into its geometry, " +
             "drops the index, merges everything with three.js\'s own BufferGeometryUtils.mergeGeometries, and " +
             "does NOT decimate, hull or voxelize. gpu/GLBParser.js already did the walk, the bake and the weld " +
             "-- to hand the renderer one draw-friendly buffer, not to make anything collidable. What entered " +
             "the tree is the BRIDGE from a parsed GLB to a MeshBVH, plus the decision to match that scope " +
             "exactly. No TypeScript was translated and no bytes were taken.",
        takenPaths: ["mesh/colliderFromGLB.mjs"],
        citedPaths: ["tools/ship/colliderFromGLB-selfcheck.mjs"],
        why: "*** grantorHoldsRights IS true HERE FOR THE MIRROR OF THE REASON IT IS false FOR DaveFace ABOVE. " +
             "*** That entry came back false because the author\'s own Credits section attributed the two " +
             "techniques v4442 wanted to a third party. This repository has a Credits section too -- three.js, " +
             "3d-tiles-renderer, Spark, Open3D, draco -- and a THIRD_PARTY_NOTICES.md, and BOTH WERE CHECKED " +
             "AGAINST WHAT WAS ACTUALLY TAKEN. The notices scope third-party code to prebuilt decoder binaries " +
             "under public/libs (Draco and Basis Universal, Apache-2.0); none of that was read. The one credited " +
             "dependency that IS a technique rather than a library is Open3D\'s Poisson reconstruction, and it " +
             "lives in tools/3dgs-collider/ as a separate Windows native tool with Open3D DLLs beside it -- " +
             "which is precisely the path mesh/colliderFromGLB.mjs\'s header names as NOT taken, for reasons " +
             "that predate this reading. So the part credited to a third party and the part taken are disjoint, " +
             "and src/collider.ts is the author\'s own code over a three.js utility.",
    },
    {
        // v4778 -- cited in ui/precisionProbe.mjs since v4612 on the rtx line and registered by nobody, which the
        // merge carried onto main as debt 52 against a baseline of 51. Cleared the way v4647q cleared the entry
        // above: a shallow clone of the upstream and its licence read first-hand, not taken from the header.
        repo: "gkjohnson/webgl-precision", sourceUrl: "https://github.com/gkjohnson/webgl-precision",
        grantorHoldsRights: true, licenceExists: true, publisher: "Garrett Johnson", year: 2021,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2021 Garrett Johnson. READ FIRST-HAND at v4778 from a clone whose HEAD is " +
             "f75d0aec16332ce6d371e75077655f08daa7b362 -- the same commit ui/precisionProbe.mjs's header pins: " +
             "LICENSE, 21 lines, sha256 2df239f3787d174fbd6ead7bc4c748bee526564aa2e67315afcae47e15552e00, " +
             "unmodified MIT text. The copyright line names a person and all 14 commits carry that name, so " +
             "the chain is the GLSL-PathTracer entry's shape rather than collider-forge's. The file taken from, " +
             "src/ComputePrecisionShader.js (133 lines, sha256 " +
             "1db0d418643e04e09ef0ce50d575725a0e2b19dfb93ad75aaf8c8ff7dd536247), carries no licence block of its " +
             "own; its grant is the repository root's.",
        redistributable: true, posture: POSTURE.REACHED,
        taken: "ONE GLSL FUNCTION, hand-adapted: computePrecision() -- add a shrinking power of two to 1.0 until " +
             "it stops registering, shift an int or uint until it turns negative or wraps -- each run in a local " +
             "and in a struct field, in both stages. Rewritten as GLSL ES 3.00, this tree\'s WebGL2 dialect, " +
             "with MODE as a real #define instead of three.js\'s `defines`. No bytes vendored, and no three.js " +
             "taken with it.",
        takenPaths: ["ui/precisionProbe.mjs"],
        citedPaths: ["tools/ship/precisionProbe-selfcheck.mjs"],
        why: "*** grantorHoldsRights IS true FOR THE SAME CHECK THAT MADE IT false FOR DaveFace: WHAT THE AUTHOR " +
             "CREDITS TO SOMEONE ELSE, AGAINST WHAT WAS TAKEN. *** The README credits ARM\'s two mobile-GPU " +
             "precision articles, and scopes that credit to the VISUAL test shader (src/YouiPrecisionShader.js, " +
             "whose one citation is the ARM post), and points to computePrecision, credited to nobody, for how the " +
             "bits are counted. The part credited to a third party is the part this tree did NOT take, so the " +
             "two are disjoint, and the function taken is the author\'s own.",
    },
    // =========================================================================================================
    // v4895 -- THE SNOW MATERIAL, THE CASCADES AND THE FINE SURFACE, VENDORED AND LIFTED.
    // Noniv/snowflow_demo (MIT, Maksymilian Dendura) is vendored byte for byte under vendor/snowflow (23 files, one commit, every
    // sha256 pinned by tools/ship/snowflowVendor-selfcheck.mjs, the notice in world/vendoredLicences.mjs). It is listed HERE because
    // the register is what answers "whose ideas are in the code": the render/ modules below are our own adaptations whose function
    // bodies are upstream's, said in each header.
    // =========================================================================================================
    {
        repo: "Noniv/snowflow_demo", sourceUrl: "https://github.com/Noniv/snowflow_demo",
        grantorHoldsRights: true, licenceExists: true, publisher: "Maksymilian Dendura", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2026 Maksymilian Dendura. LICENSE vendored at vendor/snowflow/LICENSE, sha256 b108a76735ab7cc0eab686fc3e85ca668bdb8866977093846d01bac5b6440453, at commit 545039733b74eec742862f161990142c7ca7c7ec.",
        redistributable: true, posture: POSTURE.VENDORABLE,
        taken: "The surface-deformation pass, the nested-ring clipmap, the Nishita sky bake and aerial perspective, PCSS, the cascade fit and lookup, " +
             "the TAA resolve, and the snow material's lighting and fine surface -- function bodies kept, the Babylon wiring rewritten as storage-buffer and " +
             "texture WGSL with a CPU twin each. Vendored bytes: vendor/snowflow (23 files). Not taken: the character, cloth, spells, water and the far-mountain raymarch.",
        takenPaths: ["render/toroidalDeform.mjs", "render/deformRead.mjs", "render/clipmapTerrain.mjs", "render/skyBake.mjs", "render/aerial.mjs", "render/pcssShadow.mjs", "render/taaResolve.mjs", "render/cascades.mjs", "render/snowFine.mjs", "render/snowShading.mjs", "render/snowGpu.mjs"],
        citedPaths: ["tools/ship/snowflowVendor-selfcheck.mjs", "physics/instruments.mjs"],
        why: "The licence is permissive and the bytes are pinned; what the register adds is the plain statement of what was taken and what was measured against upstream's own comments (render/*-selfcheck.mjs print the findings).",
    },
    // noniv/atlantis (MIT, Maksymilian Dendura) is vendored byte for byte under vendor/atlantis (21 files, one commit) and served as
    // atlantis-host.html with the patches of tools/ship/atlantisPatch.mjs. Recorded at v4939, the round that lifted it, so the cited-sources
    // debt does not rise by its header citation.
    {
        repo: "noniv/atlantis", sourceUrl: "https://github.com/noniv/atlantis",
        grantorHoldsRights: true, licenceExists: true, publisher: "Maksymilian Dendura", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2026 Maksymilian Dendura. LICENSE vendored at vendor/atlantis/LICENSE, sha256 b108a76735ab7cc0eab686fc3e85ca668bdb8866977093846d01bac5b6440453, at commit db852e84a0f47e7c211d5cd906d8e7288e245aad.",
        redistributable: true, posture: POSTURE.VENDORABLE,
        taken: "The whole page: upstream's sources (source/src/*.js, the template and the build), vendored byte for byte and each pinned by sha256, built into atlantis-host.html " +
             "as upstream's readable build with SweK's patches (a hosted camera, the WebGPU origin message). Not taken: the README, artstyle.md, prompt.txt, the concept art, .github and the lockfile.",
        takenPaths: ["atlantis-host.html", "render/atlantisBackdrop.mjs"],
        citedPaths: ["tools/ship/atlantisPatch.mjs", "tools/ship/atlantisPatch-selfcheck.mjs"],
        why: "The licence is permissive and the bytes are pinned; the register adds the plain statement of what was taken and which patches SweK applies (tools/ship/atlantisPatch-selfcheck.mjs checks the pins and the patches).",
    },
    // Meenic/firing-order (MIT): its LICENSE is vendored and what was recorded with the program is in vendor/firing-order. Listed here 2026-12-30, so that the
    // header citation in tools/ship/engineBake.mjs (2026-12-27) is not owed.
    // LootJunkieAzza/NVForever was owed until its licence was opened, the same day: the entry below. It has the shape of CliWaifuTamagotchi's: a GPL program
    // that runs on its own, started from here, with no byte of it in the tree.
    {
        repo: "LootJunkieAzza/NVForever", sourceUrl: "https://github.com/LootJunkieAzza/NVForever",
        grantorHoldsRights: true, licenceExists: true, publisher: "LootJunkieAzza and the NVForever contributors", year: 2026,
        spdx: "GPL-3.0-or-later", licence: null,
        licenceNote: "READ FIRST-HAND 2026-12-30 at commit 6482a2872fce0fafd3e3ed595364e1fdd54853fa: LICENSE is the FSF's GPL-3.0 text, 674 lines, sha256 3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986; " +
             "README and LEGAL.md say GPL-3.0-or-later. grantorHoldsRights RESTS ON THE PROJECT'S OWN WORD: LEGAL.md says it is a clean-room rebuild written from scratch, with no code of the " +
             "original game, its editor or Gamebryo, and no game files. Nobody here has compared its code with anything.",
        redistributable: true, posture: POSTURE.REACHED, taken: null, takenPaths: [], citedPaths: ["ai-bridge/nvForeverHost.js", "ai-bridge/nvForeverSetup.js"],
        why: "RECIPROCAL, so no byte of it may enter this tree. SweK starts it as a separate program and, when asked, fetches its makers' own release from GitHub to the user's computer; " +
             "it does not pass a copy on. Vendoring or bundling it would be a new question, and this entry does not answer it.",
    },
    {
        repo: "Meenic/firing-order", sourceUrl: "https://github.com/Meenic/firing-order",
        grantorHoldsRights: true, licenceExists: true, publisher: "Meenic", year: 2026,
        spdx: "MIT", licence: null,
        licenceNote: "MIT, (c) 2026 Meenic. LICENSE vendored at vendor/firing-order/LICENSE, sha256 d081be759a9544893ea05607d304c3831b3b3cd20509b1575733f3a9b9c45cad, at commit e4ee0402936cb94761ddd2bfd2aec2778f4606e6.",
        redistributable: true, posture: POSTURE.VENDORABLE,
        taken: "Sounds recorded with the program: its small diesel held at five speeds and two aircraft engines at three (vendor/firing-order/car.*, planes.*). Not taken: the program itself, firing-order.cpp.",
        takenPaths: ["world/townEngine.mjs", "audio/planeEngines.mjs"],
        citedPaths: ["tools/ship/engineBake.mjs"],
        why: "The licence is permissive and vendored beside the recordings; the register adds the plain statement of what was made with the program and that none of its code is here.",
    },
]);

/** Everything wrong with one entry. Empty means it can be trusted as a record. */
/**
 * *** THE DEBT, AS A NUMBER THAT MAY ONLY FALL. ***
 *
 * v4258 censused every `owner/repo (LICENCE)` citation in a module header and found 54 distinct sources --
 * and NOT ONE of them was in this register, while all eleven register entries appeared in NO header. Two
 * independent records of the same fact, grown from opposite ends: this file from assessment rounds, where
 * the answer is usually "read it, took nothing"; the headers from BUILD rounds, where something was taken
 * and the author wrote down whose idea it was. Nothing ever joined them.
 *
 * The repair is not a bulk import. Each entry needs grantorHoldsRights, licenceExists, redistributable and a
 * `why` that says what was taken -- judgements, one source at a time, and inventing them to clear a number
 * would be worse than the debt. So the number is a RATCHET: it may fall and it may not rise. Two are cleared
 * at v4258 (loov/jsfx and gibbok/animatelo, both from backlog #53), leaving 52, and one more at v4260
 * (activetheory/activeframe, backlog #70) -- registered in the SAME round its idea was taken, which is the
 * habit #53 said this ledger should have -- leaving 51.
 *
 * v4268 clears a fourth, boytchev/tsl-textures, leaving 50. *** THAT ONE WAS FOUND BY THE OPEN LIST BEING
 * WRONG ABOUT SOMETHING ELSE. *** Item #100 called an unpapered repository "the only TSL reference"; going to
 * check produced render/solidTexture.mjs, which has credited boytchev/tsl-textures in its header since v4243
 * and appeared in no register -- the same shape as #137 and #53, a third time. The debt did not shrink because
 * anybody set out to shrink it; it shrank because a claim was checked and the check ran into a citation.
 */
// v4305 clears a fifth, krispuckett/SwiftUIShaders, leaving 49 -- found the same way as the fourth: a round that
// had to open the upstream for another reason (#35's last thirteen shaders) read the LICENSE while it was there.
//
// *** v4442 AND v4432 EACH TOOK AN IDEA AND RECORDED NOTHING, SO THE RATCHET WENT UP TO 51 AND THE GATE WENT
// RED -- WHICH IS THE ONLY THING IT IS FOR. *** v4461 clears both by cloning the two upstreams and reading their
// licence files first-hand, and the reading was not a formality in either case. DaveFace/UnrealRetroShaders came
// back grantorHoldsRights:false on the author's own Credits section, and the two techniques he credits to a third
// party are exactly the two v4442 declined to take for an unrelated reason. knightcrawler25/GLSL-PathTracer came
// back clean, with the MIT block repeated inside the one file that was actually read. Back to 49, and the number
// has now been up as well as down, which is what makes it evidence rather than decoration.
// *** v4647p SAID THE LICENCE "COULD NOT BE OBSERVED", AND v4647q READ IT IN ONE COMMAND. ***
//
// v4629 cited hh-hang/collider-forge (MIT) in mesh/colliderFromGLB.mjs and registered nothing, so the debt
// went to 52 against a baseline of 51 and citedSources went red -- the ratchet doing exactly what its row
// says. v4647p was right to refuse to fabricate the entry and right to refuse to raise the baseline. What it
// got wrong is the sentence it wrote instead:
//
//     "api.github.com returns 403 through this session's proxy, so the observation is not available here."
//
// The first clause is true and the second does not follow. api.github.com is ONE HOST; the method this
// register already records for exactly this job is v4461's, "cloning the two upstreams and reading their
// licence files first-hand", and `git clone --depth 1 https://github.com/hh-hang/collider-forge` goes
// through and always did. *** A BLOCKED ROUTE WAS WRITTEN DOWN AS AN ABSENT FACT, *** which is the same
// species as a count standing in for a property: the thing measured (one host answered 403) was recorded as
// the thing wanted (the licence is unreadable). The owed entry sat there for a round over a wall that was
// never in front of it.
//
// v4647q clears it. The entry is in REACHED_SOURCES above with the LICENSE's sha256, its line count, the
// HEAD commit, and two named ways the evidence is WEAKER than the GLSL-PathTracer entry's -- the copyright
// line names no person, and the file actually read carries no licence block of its own. The debt is 51
// again, which equals the baseline, and the baseline has still never been raised.
//
// v4778 -- the rtx merge brought ui/precisionProbe.mjs (v4612 on that line), citing gkjohnson/webgl-precision
// (MIT) with no entry, and the debt read 52 against 51 again. Cleared by the same clone-and-read, entry above.
// 51, and still never raised.
export const UNREGISTERED_CITED_BASELINE = 51;

export function validateEntry(e) {
    const p = [];
    if (!e || typeof e !== "object") return ["not an object"];
    if (!e.repo) p.push("no repo");
    if (!Object.values(POSTURE).includes(e.posture)) p.push(`unknown posture "${e.posture}"`);
    // *** A LICENCE FIELD IS EITHER A QUOTATION, AN SPDX ID, OR AN EXPLICIT NOTE SAYING WHY IT IS NEITHER. ***
    // Silence in this field reads as "unlicensed" and could equally mean "nobody looked", and those are very
    // different facts. This is the same distinction world/orrery.mjs draws between UNPAPERED and unchecked.
    if (!e.licence && !e.spdx && !e.licenceNote) {
        p.push(`${e.repo}: no licence, no spdx and no note -- silence here cannot distinguish "unlicensed" from "nobody looked"`);
    }
    if (typeof e.redistributable !== "boolean") p.push(`${e.repo}: redistributable is not stated`);
    if (typeof e.licenceExists !== "boolean") {
        p.push(`${e.repo}: does not say whether a licence EXISTS -- distinct from whether we quoted it`);
    }
    // *** REQUIRED, AND THAT IS THE WHOLE MECHANISM. *** A severity level nobody remembers to apply is a
    // comment. Making the question mandatory at record time is what turns "did the grantor own this?" from
    // something you think of when it occurs to you into something you cannot file an entry without answering.
    // There is no null: an asset whose provenance has not been established is not yet an entry.
    if (typeof e.grantorHoldsRights !== "boolean") {
        p.push(`${e.repo}: does not say whether the GRANTOR HELD THE RIGHTS they licensed -- ` +
               `a permissive licence from someone who did not own the work grants nothing`);
    }
    if (!("taken" in e)) p.push(`${e.repo}: does not say what was taken (null is a real answer)`);
    if (!Array.isArray(e.takenPaths)) p.push(`${e.repo}: no takenPaths list -- the files allowed to name it`);
    if (!Array.isArray(e.citedPaths)) p.push(`${e.repo}: no citedPaths list -- files that name it to record that nothing was taken`);
    else if (!e.taken && e.takenPaths.length) p.push(`${e.repo}: took nothing, yet lists files that took something`);
    if (!e.why) p.push(`${e.repo}: no reason recorded -- the reason is the whole point of the register`);
    // *** A SOURCE URL, BECAUSE v4198 RECORDED A REPOSITORY THAT DOES NOT EXIST. *** "codrops/HeatDistortionEffect"
    // sat here for four versions looking like evidence and resolving to a 404. gpu/khronosSamples.mjs has had
    // licenceUrlFor() since it was written -- where a person goes to read the licence themselves, available
    // even for models nobody read. This register had no such field, so nothing in it could be checked.
    if (!e.sourceUrl) p.push(`${e.repo}: no sourceUrl -- an entry nobody can open reads as evidence and resolves to nothing`);
    // *** AND A QUOTATION MUST BE THE RECORDED ONE, NOT A STRING THAT RESEMBLES IT. *** Without this, an
    // entry can carry a hand-edited near-copy of a licence while LICENCE_TEXTS holds the checked version.
    if (e.licence) {
        if (!e.licenceId) p.push(`${e.repo}: quotes a licence with no licenceId -- unattributed, so uncheckable`);
        else if (!LICENCE_TEXTS[e.licenceId]) p.push(`${e.repo}: licenceId "${e.licenceId}" is not in LICENCE_TEXTS`);
        else if (LICENCE_TEXTS[e.licenceId].text !== e.licence) {
            p.push(`${e.repo}: its licence text differs from LICENCE_TEXTS["${e.licenceId}"] -- one of them is a copy that drifted`);
        }
    } else if (e.licenceId) p.push(`${e.repo}: names a licenceId but quotes nothing`);
    // *** THE DISAGREEMENT CASE. *** A repo whose LICENSE file and README say different things is not a
    // record error, it is a FACT about that repo -- and it must be stated, not silently resolved in favour
    // of whichever one a licence detector happened to read first.
    if (e.spdx && e.licence && !e.licenceNote) {
        p.push(`${e.repo}: carries both an SPDX id and a quoted bespoke licence with no note saying which governs what`);
    }
    // A source that may not be redistributed may not be vendored, so it cannot be VENDORABLE.
    if (e.redistributable === false && e.posture === POSTURE.VENDORABLE) {
        p.push(`${e.repo}: marked vendorable while its licence forbids redistribution`);
    }
    return p;
}

/** Every entry that must never contribute bytes to this tree. */
export function nonRedistributable(sources = REACHED_SOURCES) {
    return sources.filter((e) => e.redistributable === false);
}

/**
 * *** THE #59 FINDING, AS A FUNCTION RATHER THAN A SENTENCE -- SHARPENED AT v4203. ***
 *
 * Compares the two codrops licence texts and reports what actually changed. The answer a reader needs is not
 * "they differ" -- of course they differ -- but whether the TERMS moved or only the WORDS.
 *
 * *** THE EARLIER TEXT IS NOT A 2015 TEXT. *** v4198 labelled it by the year of the two repositories it was
 * read from. The identical 123 bytes -- sha256 92e30c8d -- also appear in lbebber/HeatDistortionEffect,
 * (c) Codrops 2016, which this file previously recorded as not restating its licence at all. So the earlier
 * wording is attested across at least 2015-2016 and the honest statement is a SPAN, not a year.
 *
 * *** AND THE 2018 TEXT ADDS A THIRD THING, WHICH v4198 COULD NOT SEE BECAUSE IT HAD DROPPED IT. *** The
 * recorded quotation stopped 29 words early, so the attribution requirement -- free plugins built on the
 * resource must carry a visible mention and link -- was missing from the record and therefore missing from
 * this function's answer. A drift detector cannot report a clause its own corpus does not contain.
 */
export function codropsDrift() {
    // `built? upon` was the first spelling here and it is WRONG: it matches "buil" or "built", never "build".
    // Both texts say "build upon" and so failed a clause they plainly contain, and codropsDrift() reported
    // bothGrantIntegration:false -- a made-up difference between two licences, inside the function written to
    // say whether they differ. An optional letter is not the same as a character class.
    //
    // *** AND WIDENING THE PATTERN WAS ONLY HALF THE FIX. *** The recorded 2018 text said "built upon"
    // where its source says "build upon", so the widened pattern was papering over a transcription error
    // rather than a spelling variance between the two eras. Both texts now read as their sources do, and
    // the character class stays because it is the correct pattern either way.
    const grants = (t) => /integrat/i.test(t) && /buil[dt] upon/i.test(t) && /free/i.test(t)
                       && /personal or commercial/i.test(t);
    const forbids = (t) => /(re-?publish)/i.test(t) && /redistribute/i.test(t) && /sell/i.test(t) && /as-is/i.test(t);
    const requiresAttribution = (t) => /visible mention and link/i.test(t);
    return {
        identical: CODROPS_2015 === CODROPS_2018,
        bothGrantIntegration: grants(CODROPS_2015) && grants(CODROPS_2018),
        bothForbidRedistribution: forbids(CODROPS_2015) && forbids(CODROPS_2018),
        earlierAttestedFrom: 2015, earlierAttestedTo: 2016, laterAttestedAt: 2018,
        yearsApart: 2018 - 2016,
        addedIn2018: [
            /web templates intended for sale/i.test(CODROPS_2018) && !/web templates/i.test(CODROPS_2015)
                ? "permits web templates intended for sale" : null,
            /pluginized/i.test(CODROPS_2018) && !/pluginized/i.test(CODROPS_2015)
                ? "forbids selling pluginized versions" : null,
            requiresAttribution(CODROPS_2018) && !requiresAttribution(CODROPS_2015)
                ? "requires a visible mention and link on free plugins built with it" : null,
            /consider the licenses of all included/i.test(CODROPS_2018) && !/included/i.test(CODROPS_2015)
                ? "points at the licences of bundled libraries, scripts and images" : null,
        ].filter(Boolean),
        verdict: "one licence, restated -- the prohibition did not move, and the restatement added an attribution requirement",
    };
}

/**
 * *** HOW FORMIDABLE A LICENCE IS, AS A NUMBER THE ORRERY CAN DRAW. ***
 *
 * Keith's framing, and it is the right one: a restrictive licence should make a BIGGER, angrier planet, not a
 * footnote. So severity is not "how bad" -- it is HOW FAR THE RESTRICTION REACHES, which is what makes one
 * feel dangerous to approach:
 *
 *   0 open        a standard permissive licence. Take it, ship it, keep the notice.
 *   1 unpapered   no licence at all. No grant, but no terms either -- inert rather than hostile.
 *   2 no-redist   a bespoke licence permitting use and forbidding movement of the bytes (Codrops).
 *   3 reciprocal  strong copyleft, and AGPL's network clause reaches your own work even unshipped.
 *   4 encumbered  a licence that EXISTS, reads as permissive, and was granted by someone who did not hold
 *                 the rights they were granting.
 *
 * All of 1-4 come to the same practical answer for this tree -- do not vendor -- and they get there for
 * completely different reasons, which is exactly why one number beats one boolean.
 *
 * *** ENCUMBERED RANKS HIGHEST, AND NOT BECAUSE IT FORBIDS THE MOST. *** Every other posture announces
 * itself: you read the licence and you know where you stand, and AGPL in particular is loud and honest about
 * following your work home. Encumbrance is the one case where READING THE LICENCE GIVES YOU THE WRONG
 * ANSWER, because the restriction reaches from OUTSIDE the agreement -- from a party who licensed you
 * nothing, never agreed to anything, and whose rights no document in your possession can settle. It is the
 * only posture you can walk into while doing everything right.
 *
 * *** THE WORKED CASE, WHICH IS WHY THIS CATEGORY EXISTS. *** Keith asked whether SweK's flight sims could
 * use TIE fighter models. Fan-made ones are everywhere and many carry CC-BY from the modeller, sincerely
 * meant. That licence is real and it covers what the modeller MADE -- the mesh, the topology, the texture
 * work. It cannot cover Lucasfilm's design, because the modeller never held that. So the file reads
 * licenceExists: true, redistributable: true by its own terms, and is still not vendorable.
 *
 * The practical answer was yes anyway, and for a reason this scale makes precise: ev/esShipModels.js (v3827)
 * assigns models per ship class from a local file or URL and keeps the assignment as a string in
 * localStorage. GPU_Assets/ships/ holds one README and no models. Nothing is redistributed when the bytes
 * never leave the machine -- so encumbrance bites on VENDORING and not on USE, which is the distinction the
 * rest of this register was already built on.
 */
export const SEVERITY = Object.freeze({ OPEN: 0, UNPAPERED: 1, NO_REDISTRIBUTION: 2, RECIPROCAL: 3, ENCUMBERED: 4 });

export function severityOf(e) {
    // *** THIS ASKED WHETHER THE LICENCE WAS QUOTED, NOT WHETHER ONE EXISTS. *** codrops/HeatDistortionEffect
    // came out UNPAPERED beside its three identically-licensed siblings, purely because its README links the
    // terms instead of restating them. "We did not copy the text" and "there is no text" are opposite facts,
    // and world/orrery.mjs draws exactly that line for vendored code. `licenceExists` is the field that
    // carries it, so a gap in OUR record can never be reported as a gap in THEIRS.
    // Checked BEFORE the licence itself, because an encumbered file's licence is exactly what misleads.
    if (e.grantorHoldsRights === false) return SEVERITY.ENCUMBERED;
    if (/^(AGPL|GPL|LGPL)/i.test(e.spdx || "")) return SEVERITY.RECIPROCAL;
    if (e.licenceExists === false) return SEVERITY.UNPAPERED;
    if (e.redistributable === false) return SEVERITY.NO_REDISTRIBUTION;
    return SEVERITY.OPEN;
}

/**
 * The register as orbital bodies, for world/orrery.mjs -- severity is the body's heft.
 *
 * *** THE `reached` FIELD WAS MISSING FOR ELEVEN ROUNDS AND THAT MADE THIS AN ACCUSATION. *** This function
 * says in its own name and its own comment that it exists to feed world/orrery.mjs. It was written at v4198
 * and its only caller until v4332 was its own gate, so nobody ran the sentence it describes. Run, measured:
 *
 *     buildOrrery(asBodies())  ->  39 UNPAPERED, 0 REACHED
 *
 * buildOrrery decides the state from `b.reached`, and this emitted `vendored: false` instead -- true, and
 * about a different question. With no `reached` and no `paths`, licenceFor([]) finds nothing, and all
 * thirty-nine sources were filed as "vendored here with no licence provenance in the tree": the twenty-two
 * whose licences are OPEN, the four quoted verbatim in LICENCE_TEXTS above, all of them. world/orrery.mjs's
 * own header calls that outcome "a false accusation against a dependency that is properly licensed", and it
 * was being produced by the function written to prevent it.
 *
 * `vendored` stays, because a reader of THIS register wants the plain fact; `reached` is added because the
 * consumer reads that name. The two agree by construction -- this register is what was not taken.
 */
export function asBodies(sources = REACHED_SOURCES) {
    return sources.map((e) => ({
        name: e.repo,
        severity: severityOf(e),
        posture: e.posture,
        vendored: false,                 // by definition: this register is what was NOT taken
        reached: true,                   // ...which is exactly what world/orrery.mjs calls REACHED
        took: e.taken || null,
    }));
}

/** A readable line per source, for a page or a console. */
export function describeSource(e) {
    // *** WHEN TWO LICENCES DISAGREE, SAY SO. *** This preferred `spdx` and would have described the
    // DesignTheWay entry as plain "MIT" -- the one word in that record that is misleading, and the reason
    // its severity is 4 rather than 0. A reader skimming this line is exactly the reader who needs the
    // conflict, not the tidier of the two answers.
    const both = e.spdx && e.licence;
    const lic = both ? `${e.spdx} file, but a bespoke licence in the README -- they DISAGREE`
                     : e.spdx || (e.licence ? "bespoke (quoted)" : e.licenceNote || "unknown");
    const sev = SEVERITY_NAMES[severityOf(e)];
    return `${e.repo} (${e.year || "year unknown"}) -- ${lic}, ${e.posture}, ${sev}` +
           (e.taken ? `, TOOK: ${e.taken}` : ", took nothing");
}

/** severityOf's numbers as words, so a console line does not read "4" and leave the reader to remember. */
export const SEVERITY_NAMES = Object.freeze(["open", "unpapered", "no-redistribution", "reciprocal", "ENCUMBERED"]);
