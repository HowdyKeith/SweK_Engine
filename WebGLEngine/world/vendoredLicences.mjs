// WebGLEngine/world/vendoredLicences.mjs -- v4257
//
// *** world/reachedLicences.mjs COVERS WHAT WAS READ AND NOT TAKEN. NOTHING COVERED WHAT WAS TAKEN. ***
//
// That module's own docstring says it plainly -- "sources read during assessment rounds and NOT vendored" --
// and it is a careful, well-gated record of thirty-odd repositories whose bytes never entered the tree. The
// asymmetry is that the bytes which DID enter had no record at all. Backlog #61 filed it as "box3d and htmx
// are vendored with no licence provenance", and a census says the shape was bigger and stranger than that.
//
// ---- THE CENSUS, AND WHY COUNTING BY FILENAME IS WRONG IN BOTH DIRECTIONS -------------------------------------
//
// Fourteen directories under vendor/, plus ui/vendor/. Asking "which have a file called LICENSE" returns
// four without one -- fonts, htmx, keyhunt, wasm -- and THREE OF THOSE FOUR ANSWERS ARE WRONG:
//
//   fonts    IS papered. The grant is IBMPlexSerif-OFL.txt, the SIL Open Font License, sitting right there
//            under a name the pattern did not match. A census keyed on filenames finds only the licences
//            somebody named conventionally.
//   keyhunt  needs no grant, because NOTHING IS VENDORED. Its ATTRIBUTION.txt records a technique reference
//            for physics/crypto/secp256k1.mjs and says "NO CODE WAS COPIED". It is a reachedLicences entry
//            that happens to live under vendor/.
//   wasm     needs no grant either, because it is OURS. sha256.wasm and graphlayout.wasm are compiled from
//            sha256.ts and graphlayout.ts, which are in the same directory, by AssemblyScript. First-party
//            build output filed under a directory named for its format rather than for its origin.
//
// So the naive count says four and the true answer is ONE: htmx, which really did carry no grant. It is
// Zero-Clause BSD, recovered from upstream at the pinned tag, because the minified bundle has no banner --
// grepping it for a licence word returns ten hits and all ten are the substring "submit".
//
// *** AND 0BSD IS MORE PERMISSIVE THAN MIT: it drops even attribution. So nothing was ever at risk. The gap
// *** was in the paperwork, which is exactly the kind of gap worth closing BEFORE it matters rather than after.
"use strict";

/** What a vendored directory IS, which decides whether a grant is even the right question. */
export const KIND = Object.freeze({
    THIRD_PARTY: "third-party",   // someone else's bytes: a grant is required
    FIRST_PARTY: "first-party",   // this tree's own output: no grant to record
    NOT_VENDORED: "not-vendored", // a note about a source whose bytes never came
});

/** Where the grant physically lives, because "it has a licence" is three different situations. */
export const GRANT = Object.freeze({
    LICENCE_FILE: "licence-file",   // a file named LICENSE/COPYING
    NAMED_OTHER: "named-other",     // a licence file under a name a pattern will miss
    IN_HEADER: "in-header",         // the grant is a comment at the top of the source
    NONE: "none",                   // no grant anywhere in the tree
});

/**
 * Every vendored path, what it is, and where its grant lives.
 *
 * `path` is relative to WebGLEngine/. The gate walks the filesystem and requires that this list and the disk
 * agree EXACTLY in both directions: a directory here that is not on disk is a stale record, and one on disk
 * that is not here is an undeclared dependency. Neither is allowed to pass quietly.
 */
export const VENDORED = Object.freeze([
    { path: "vendor/box3d",     kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/erincatto/box3d", pin: "v0.1.0 / 8441b4a06d6d09dcfb0b0f704df4d847d1437b92",
      note: "papered at v4256 alongside the vendored headers. PROVENANCE.md records the commit." },
    { path: "vendor/draco",     kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    { path: "vendor/draco-encoder", kind: KIND.THIRD_PARTY, spdx: "Apache-2.0", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/google/draco", pin: "draco3d@1.5.7 (npm tarball registry.npmjs.org/draco3d/-/draco3d-1.5.7.tgz)",
      note: "draco_encoder_nodejs.js + draco_encoder.wasm, vendored at v4601 for task #53's mesh-compression " +
            "export. The tarball itself carries no LICENSE file -- fetched directly from google/draco's own " +
            "repo root, per package.json's \"license\": \"Apache-2.0\" field. PROVENANCE.txt beside it records " +
            "the evidence and why the decoder half was left unvendored." },
    // v4486 -- vendor/fonts holds FOUR families now (Plex flat, cinzel/, jetbrains-mono/, source-sans-3/), each with its own
    // <Family>-OFL.txt beside it; this entry papers the directory under the Plex grant as before, and the per-family grants,
    // Reserved Font Names, sources and digests are text/fontRegistry.mjs, held by tools/ship/vendoredFonts-selfcheck.mjs.
    { path: "vendor/fonts",     kind: KIND.THIRD_PARTY, spdx: "OFL-1.1",   grant: GRANT.NAMED_OTHER,  file: "IBMPlexSerif-OFL.txt",
      note: "*** THE ONE A FILENAME CENSUS CALLS UNPAPERED AND IS WRONG ABOUT. *** IBM Plex Serif, SIL Open " +
            "Font License 1.1, Copyright 2017 IBM Corp with Reserved Font Name Plex. A font licence is also " +
            "the only one here that constrains RENAMING rather than copying." },
    { path: "vendor/gifenc",    kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    { path: "vendor/web-ocean", kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },   // v4880 spike: noniv/web-ocean ocean.html, byte-identical, pinned by tools/ship/oceanSpikePage-selfcheck.mjs
    { path: "vendor/smaa",      kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },   // v4933: SMAA's two lookup tables as PlayCanvas ships them (playcanvas/engine, MIT, "Copyright (c) 2011-2026 PlayCanvas Ltd."), decoded once into smaaLookup.mjs; vendor/smaa/PROVENANCE.md says what was taken
    { path: "vendor/snowflow", kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },   // v4895 snowflow lift: Noniv/snowflow_demo, five files byte for byte, pinned by tools/ship/snowflowVendor-selfcheck.mjs
    { path: "vendor/atlantis",       kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },   // 2026-12-05 atlantis lift: noniv/atlantis, every file byte for byte, pinned by tools/ship/atlantisPatch-selfcheck.mjs
    { path: "vendor/abyssal-garden", kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },   // 2026-12-05 abyssal-garden lift: noniv/abyssal-garden, every file byte for byte, pinned by tools/ship/gardenPatch-selfcheck.mjs; audio/seaAmbience.mjs is adapted from its source/src/audio.js and credits it (audio/seaAmbience-selfcheck.mjs section 1)
    // v4950 -- the fly-brain line vendored hyparquet and hyparquet-compressors (the Parquet reader the FlyWire loader reads its tables with, and its codecs), MIT, "Copyright Hyperparam", each with its LICENSE beside it and a PROVENANCE.txt naming the npm tarball and its sha256. The branch that vendored them did not declare them here; the register went red on the merged tree.
    { path: "vendor/hyparquet",             kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE" },   // hyparquet 1.33.2, src/*.js unchanged; vendor/hyparquet/PROVENANCE.txt
    { path: "vendor/hyparquet-compressors", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      note: "hyparquet-compressors 1.1.3, the Brotli decoder only (its PROVENANCE.txt). The package is MIT, but the Brotli files carry their own headers: Copyright 2015 Devon Govett, MIT, and Copyright 2013 Google Inc, Apache License 2.0 (the reference Brotli decoder they port). Said here because a one-word spdx hides the second grant; whether the Apache notice needs a copy beside the files is not decided by this entry." },
    // 2026-11-26 -- Santon et al. 2025's crab treadmill data (stealth masking reading). DATA, NOT CODE; the grant is Dryad's CC0 policy recorded in PROVENANCE.md, not re-read from the record's page.
    { path: "vendor/santon2025", kind: KIND.THIRD_PARTY, spdx: "CC0-1.0", grant: GRANT.NAMED_OTHER, file: "PROVENANCE.md",
      upstream: "https://datadryad.org/dataset/doi:10.5061/dryad.jh9w0vtkq (Santon, Troscianko, Heatubun, How 2025, Sci Adv 11:eadr3686, doi:10.1126/sciadv.adr3686)",
      pin: "Treadmill_data.csv as deposited (version of 27 Feb 2025), downloaded by Keith 2026-11-26; sha256 80da04ea975c3020fabdcdde8a7047342dde260be413e6db1983a91f9772aeab",
      note: "*** DATA, NOT CODE, AND THE GRANT IS DRYAD'S STATED CC0 POLICY, RECORDED IN PROVENANCE.md, NOT RE-READ FROM THE RECORD. *** One CSV of crab responses, unchanged. CC0 asks nothing; the citation is carried anyway." },
    // v4947 -- Drerup, Herbert-Read and How 2025's crab after-effect data (stealth line, rounds 103-104). DATA, NOT CODE; the grant is CC0 as NAMED in PROVENANCE.md beside the Dryad DOI, not re-read from the record's page.
    { path: "vendor/drerup2025", kind: KIND.THIRD_PARTY, spdx: "CC0-1.0", grant: GRANT.NAMED_OTHER, file: "PROVENANCE.md",
      upstream: "https://datadryad.org/dataset/doi:10.5061/dryad.280gb5n17 (Drerup, Herbert-Read, How 2025, Ecology and Evolution 15(5):e71426, doi:10.1002/ece3.71426)",
      pin: "Data_Experiment1.csv and Data_Experiment2.csv as deposited (version of 2025-05-05), from a zip Keith downloaded 2026-12-13; sha256 bd492722bbbc4579a67c0f6bf619d6fb8045f8e5d3440ad07526f442d30e50be and 7adb85faf8cadebe3b1e6cf3a8e2f05556859e37a4872067e688787df68b7578",
      note: "*** DATA, NOT CODE, AND THE GRANT IS CC0 AS A NAME IN PROVENANCE.md, BESIDE THE DRYAD DOI, NOT RE-READ FROM THE RECORD. *** Two CSVs of crab responses and the dataset's README, unchanged. CC0 asks nothing; the citation is carried anyway." },
    // UNNUMBERED (fly day stage 11b, brain/FLY_DAY_DEMO_WIP.md section 20) -- a small copy of a measured odour plume, made here. DATA, NOT CODE; the grant is CC0 as NAMED in PROVENANCE.md beside the Dryad DOI, not re-read from the deposit's page.
    { path: "vendor/plume", kind: KIND.THIRD_PARTY, spdx: "CC0-1.0", grant: GRANT.NAMED_OTHER, file: "PROVENANCE.md",
      upstream: "https://doi.org/10.5061/dryad.g27mq71 (the Dryad deposit of Alvarez-Salvado et al. 2018, eLife 7:e37815, doi:10.7554/eLife.37815; its file 10302017_10cms_bounded_2.h5)",
      pin: "the deposit's file, 2,525,646,200 bytes, sha256 a45d85c0f43f1d7f4a75e27b873b2d3b0438044b6f31d68724e94009db19cea7; the copy made from it here, 3,526,098 bytes, sha256 77e97987b956960dfe4001a14e42f726630440a57ad5d30bac0f1baff4a21812",
      note: "*** DATA, NOT CODE, AND NOT THE DEPOSIT'S FILE BUT A SMALL COPY OF IT. *** One gzipped file: the plume's 3600 frames as means of 6 x 6 pixels, 8 bits each (tools/flyPlumeCopy.mjs makes it again, byte for byte). " +
            "The grant is CC0 as a name in PROVENANCE.md, beside the DOI, not re-read from the record. CC0 asks nothing; the citation is carried anyway." },
    { path: "vendor/grass",     kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    // v4498 -- the core of guillermolg00/morphicons (three files, no DOM, no dependencies), vendored when physics/mesh/strokeMorph.mjs's
    // written refusal expired: font glyphs are closed multi-subpath outlines, which is the half that file said not to re-derive.
    { path: "vendor/morphicons", kind: KIND.THIRD_PARTY, spdx: "MIT",      grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/guillermolg00/morphicons", pin: "npm morphicons@1.7.1",
      note: "papered at v4498 with PROVENANCE.md beside it (the tarball's sha256, which files are vendored and which are not)." },
    { path: "vendor/heerich",   kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    { path: "vendor/nightglass-afterstrike", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/kevintngo/nightglass-afterstrike", pin: "f79f987",
      note: "2026-12-21, bomber.html's Afterstrike effects: source/fx and source/iii/fx unchanged, each shaders.mjs generated by upstream's " +
            "own tools/pack.mjs (PROVENANCE.txt says so; tools/ship/afterstrikeBomber-selfcheck.mjs re-derives it)." },
    { path: "vendor/handcraft", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/kevintngo/handcraft", pin: "af2c578",
      note: "2026-12-22, finger-layer.html's hand motions: library/hands.glb, its catalog and retarget/*.js, unchanged (PROVENANCE.txt has the " +
            "sha256 of each; tools/ship/fingerLayer-selfcheck.mjs holds them)." },
    { path: "vendor/emotes", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/kevintngo/emotes", pin: "f5ee4b2",
      note: "2026-12-22, finger-layer.html's character and its 36 body clips: pack/Emotes.glb and its catalog, unchanged (sha256 of each in PROVENANCE.txt)." },
    { path: "vendor/openultron", kind: KIND.THIRD_PARTY, spdx: "Apache-2.0", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/codewithnitish01/openultron", pin: "86bf7b6",
      note: "2026-12-21, the server.html avatar choice \"ultron\": frontend/src/lib/neuralOrb.ts and orbStates.ts, types erased " +
            "(each file's header says what changed, per Apache-2.0 4(b)). NOTICE travels with them (4(d)); PROVENANCE.txt " +
            "records what was taken and what was not." },
    { path: "vendor/visi", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/joshkim456/visi", pin: "a33c738",
      note: "2026-12-23, the server.html avatar choice \"visi\": src/core without its React wrapper, types erased (each file's " +
            "header says what changed). PROVENANCE.txt records what was taken and what was not." },
    { path: "vendor/astrobotany", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/AdamJSturrock/AstrobotanyJS", pin: "b0306fa",
      note: "2026-12-31, the alien garden in Avatar Town and alien-plants.html: the modules that grow, draw and move a plant, for thirteen of its files of families, byte for byte. " +
            "THIRD_PARTY.md is its own list of what it was built from; PROVENANCE.txt says what was taken and what was not." },
    { path: "vendor/cloud-lab", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/lovisdotio/cloud-lab", pin: "ca81df1",
      note: "2027-01-02, the real clouds over Avatar Town and my-town.html (ui/cloudLabSky.mjs): its folder engine/, byte for byte." },
    { path: "vendor/procthreetree", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/SamG-Coder/ProcThreeTree", pin: "cd8dfc8",
      note: "2027-01-02, the real trees of my-town.html and Avatar Town (render/townWood.mjs): eight trees grown with it and packed by tools/trees/bakeTrees.mjs; none of its code." },
    { path: "vendor/flybody", kind: KIND.THIRD_PARTY, spdx: "Apache-2.0", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/TuragaLab/flybody", pin: "d015e9b",
      note: "2026-12-24, the body of the \"real fly\" avatar choice and of its page: the published fruit fly model's skeleton and its 85 meshes, " +
            "packed by tools/ship/flyRealBake.mjs into fly.json and fly.bin. PROVENANCE.txt says what was changed (Apache-2.0 4(b)), what was " +
            "taken and what was not; the upstream has no NOTICE file, so there is none to carry (4(d))." },
    { path: "vendor/opencities", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/william-wei-zhu/opencities", pin: "0.2.1",
      note: "2026-12-29, bomber-city.html's real cities: the npm package's own bundle of its three.js loader, byte for byte. The city data is not here: it is " +
            "ODbL 1.0, fetched from opencities.dev when the page is opened, and the page shows its credit." },
    { path: "vendor/firing-order", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/Meenic/firing-order", pin: "e4ee040",
      note: "2026-12-27, the engine of Avatar Town's car: five short pieces of sound the program made (tools/ship/engineBake.mjs), not the program. " +
            "PROVENANCE.txt says how they were made and what was not taken." },
    { path: "vendor/htmx",      kind: KIND.THIRD_PARTY, spdx: "0BSD",      grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/bigskysoftware/htmx", pin: "v2.0.10",
      note: "*** THE ONLY GENUINELY UNPAPERED ONE, AND #61's ACTUAL SUBJECT. *** The bundle carries no banner: " +
            "ten licence-word hits in htmx.2.0.10.min.js are all the substring 'submit'. Recovered from " +
            "upstream at the pinned tag at v4257. 0BSD drops even attribution, so nothing was at risk." },
    { path: "vendor/jolt",      kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    // Racing city 0 (task 63) -- Kenney's two Godot starter kits, models and the colormap only: the road tiles the flat track is laid
    // from, the cars a brain learns to drive, the small buildings CityGen's stand beside. Each LICENSE was read off the file in this
    // tree (MIT, holder Kenney); the README of each says the models are CC0 and its License section carries a DIFFERENT YEAR from the
    // file (2026 against 2023 and 2025), recorded in each PROVENANCE.md. world/kenneyKit.mjs holds the manifest with bytes and hashes.
    { path: "vendor/kenney-city", kind: KIND.THIRD_PARTY, spdx: "MIT",     grant: GRANT.LICENCE_FILE, file: "LICENSE.md",
      upstream: "https://github.com/KenneyNL/Starter-Kit-City-Builder", pin: "4535092b740b378b700efd9df9e27a631815b84a",
      note: "LICENSE.md, Copyright (c) 2025 Kenney, MIT; 15 GLB models and models/Textures/colormap.png; PROVENANCE.md beside it." },
    { path: "vendor/kenney-racing", kind: KIND.THIRD_PARTY, spdx: "MIT",   grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/KenneyNL/Starter-Kit-Racing", pin: "2f2e5f2646dda89cb21d4e8539bab60c6e955dc8",
      note: "LICENSE, Copyright (c) 2023 Kenney, MIT; 13 GLB models and models/Textures/colormap.png; PROVENANCE.md beside it." },
    { path: "vendor/keyhunt",   kind: KIND.NOT_VENDORED, spdx: "MIT",      grant: GRANT.NAMED_OTHER,  file: "ATTRIBUTION.txt",
      note: "*** NOTHING IS VENDORED HERE. *** ATTRIBUTION.txt records gpu-keyhunt as a TECHNIQUE reference " +
            "for physics/crypto/secp256k1.mjs and states 'NO CODE WAS COPIED' -- that project is Python/GPU " +
            "and this is BigInt on the CPU. It is a reachedLicences-shaped entry filed under vendor/, which " +
            "is why a directory census must ask what a directory IS before asking for its grant." },
    // 2026-12-26 (every open branch merged for one publish) -- the fly day's stage 17 read four papers; their registration (brain/FLY_DAY_DEMO_WIP.md 30.2) names this path for the list of them.
    { path: "vendor/papers-stage17", kind: KIND.NOT_VENDORED, spdx: null,    grant: GRANT.NAMED_OTHER,  file: "PROVENANCE.md",
      note: "*** NOTHING IS VENDORED HERE EITHER. *** PROVENANCE.md lists four papers Keith shared for the fly day's stage 17 with their names, sizes, page counts and sha256s, written before any was opened, and what was taken from them. " +
            "No page or figure of a paper is in it. spdx is null because there is nothing here to grant; the note itself says that three of the four files name a Creative Commons Attribution licence and the fourth names none." },
    { path: "vendor/krbn",      kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    { path: "vendor/slug",      kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    { path: "vendor/taichi-js", kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    { path: "vendor/three",     kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE" },
    { path: "vendor/three-webgpu", kind: KIND.THIRD_PARTY, spdx: "MIT",    grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://registry.npmjs.org/three/-/three-0.186.1.tgz", pin: "three@0.186.1",
      note: "*** VENDORED AT v4319 AND UNDECLARED UNTIL v4371 -- FIFTY ROUNDS RED AND NOBODY SAW IT. *** The " +
            "TSL build (three.webgpu.js, three.core.js, three.tsl.js) beside r160, with three's own MIT LICENSE " +
            "copied in the same commit, so nothing was ever unpapered on disk; what was missing was the RECORD, " +
            "which is what this list is for. The gate that says so takes 15 s and is therefore outside verify's " +
            "3 s quick sweep, so it went red on every run and was reported by none of them -- found by a round " +
            "that ran it by hand for an unrelated reason. A standing red nobody runs is a check nobody has. " +
            "*** RE-VENDORED 2026-09-08, 0.178.0 -> 0.185.1: *** tools/ship/three-probe.json settled the question " +
            "vendor/three-webgpu/README.md's history section describes -- the 0.185 refusal at v4319 was one " +
            "build box's WebGPU implementation lagging the spec, not a fact about the fleet. Same pin shape, " +
            "same one-line edit, same grant. *** v4805: 0.185.1 -> 0.186.1, *** the same three files and edit again, the " +
            "LICENSE byte for byte the same; the 0.185.1 files moved, unchanged, to vendor/three-webgpu-r185." },
    { path: "vendor/three-webgpu-r185", kind: KIND.THIRD_PARTY, spdx: "MIT", grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://registry.npmjs.org/three/-/three-0.185.1.tgz", pin: "three@0.185.1",
      note: "*** KEPT, NOT IMPORTED BY THE ENGINE. *** vendor/three-webgpu's files from 2026-09-08 until v4805, moved here " +
            "unchanged when that directory went to 0.186.1, so the r185 drafts in docs/upstream-three/ and their patches " +
            "still have the build they are written against: tools/ship/threePatch.mjs applies the patches to it, and " +
            "threeUpstream-selfcheck.mjs and threeUpstreamPaths-selfcheck.mjs run it. The same blobs git already held, so " +
            "the copy adds nothing to the repository; three's own MIT LICENSE beside it, as for the other two copies." },
    { path: "vendor/wasm",      kind: KIND.FIRST_PARTY, spdx: null,        grant: GRANT.NONE,         file: null,
      note: "*** OURS, NOT SOMEBODY ELSE'S. *** sha256.wasm and graphlayout.wasm are AssemblyScript output " +
            "from sha256.ts and graphlayout.ts in the same directory. A filename census calls this unpapered; " +
            "the right answer is that there is nobody to ask." },
    { path: "vendor/xatlas",    kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.LICENCE_FILE, file: "LICENSE",
      upstream: "https://github.com/jpcy/xatlas", pin: "f700c7790aaa030e794b52ba7791a05c085faf0c",
      note: "*** A REFERENCE ORACLE, NOT A DEPENDENCY, AND THE DISTINCTION IS ENFORCED BY THE LANGUAGE. *** " +
            "xatlas.h and xatlas.cpp are C++ and there is no emscripten in this sandbox, so nothing the engine " +
            "ships can load them and nothing does -- tools/mesh/xatlasRef.mjs COMPILES them on demand with g++ " +
            "and runs the binary as a subprocess, to grade physics/mesh/uvLscm.mjs against the reference " +
            "implementation of the same pipeline. (c) 2018-2020 Jonathan Young. The LICENCE IS TWENTY LINES, " +
            "sha256 2c16d5b1c280, which is NOT the 21-line MIT text six other bodies here share -- the length " +
            "is what says it was read rather than assumed, and world/licenceSweep.mjs records the hash for " +
            "exactly that reason. Only the two source files and the licence were taken: no models, no build " +
            "script, no thirdparty tree. vendor/xatlas/PROVENANCE.txt carries the evidence commands." },
    // v4778 -- TWO BODIES THE rtx LINE VENDORED WITHOUT A LINE HERE, found by this gate at the merge. Each grant was read
    // off the files in this tree, not remembered: the zlib text at the top of both MikkTSpace sources, and the licence
    // line of male-cns's PROVENANCE.md, which records what the Neuprint server declares and says in the same breath that
    // the declaration was not re-confirmed against Janelia's own terms. That caveat is carried below, not dropped.
    { path: "vendor/male-cns",  kind: KIND.THIRD_PARTY, spdx: "CC-BY-4.0", grant: GRANT.NAMED_OTHER,  file: "PROVENANCE.md",
      upstream: "https://neuprint.janelia.org (Janelia FlyEM male-cns connectome)", pin: "male-cns:v1.0, fetched 2026-09-21T13:46:26Z",
      note: "*** DATA, NOT CODE, AND THE GRANT IS A SERVER'S DECLARATION RECORDED IN PROVENANCE.md. *** Two baked " +
            "circuits (the 34-neuron Giant Fiber Circuit and the 50-neuron EPG compass) from a Neuprint fetch the " +
            "maintainer ran on their own machine. PROVENANCE.md states CC-BY-4.0 'as declared by the Neuprint server' " +
            "and that the version was not independently re-confirmed against Janelia's publication terms -- verify " +
            "before any redistribution wider than this repo's demo use. CC-BY asks for attribution, which that " +
            "file carries." },
    // THE LARVAL-ZEBRAFISH GRAVITY-SENSING CONNECTIVITY (UNNUMBERED, the fish vestibular helper branch). Data, not code, taken from an OPEN-ACCESS paper's supplementary files, byte for byte; the grant is the
    // article's own CC BY 4.0 licence element, quoted word for word in PROVENANCE.md, which also says what that licence text does and does not say about the supplementary files.
    { path: "vendor/zebrafish-vestibular", kind: KIND.THIRD_PARTY, spdx: "CC-BY-4.0", grant: GRANT.NAMED_OTHER, file: "PROVENANCE.md",
      upstream: "https://pmc-oa-opendata.s3.amazonaws.com/PMC9420129.1/ (PubMed Central Open Access Subset; Liu, Hildebrand, Morgan, Jia, Slimmon, Bagnall 2022, Nat Commun 13:5060, doi:10.1038/s41467-022-32824-w)",
      pin: "PMC9420129.1, fetched 2026-10-24T22:25Z; sha256 of all three files in PROVENANCE.md",
      note: "*** DATA, NOT CODE, AND THE GRANT IS THE ARTICLE'S CC BY 4.0, QUOTED IN PROVENANCE.md. *** Two connectivity tables (hair cell to afferent, afferent to central target) and the Source Data zip (SWC skeletons and figure JSON), " +
            "none opened for editing. The article's licence speaks of 'images or other third party material in this article'; it does not say in so many words that the supplementary files are under it, and PROVENANCE.md says " +
            "that covering them is a reading, not a quotation. CC BY asks for credit to the authors and the source, a link to the licence and a note of changes (none were made); PROVENANCE.md carries the citation." },
    // THE FISH1 TEN-ANALYSIS CORE, AND THE GRANT HERE IS A DATA POLICY, NOT A LICENCE. Recorded the way male-cns is (the grant lives in PROVENANCE.md), but the facts differ and are said:
    // the Fish1 data policy (https://fish1-release.storage.googleapis.com/data_policy.html) makes the release open access and asks that work using it cite the resource paper; it states NO licence text
    // and names no licence, and PROVENANCE.md quotes it as that. The identifier below is an SPDX LicenseRef, a label for that policy, not a licence anyone granted by name.
    { path: "vendor/zebrafish", kind: KIND.THIRD_PARTY, spdx: "LicenseRef-Fish1-data-policy", grant: GRANT.NAMED_OTHER, file: "PROVENANCE.md",
      upstream: "https://storage.googleapis.com/fish1-release/paper_data/TEN_analysis.zip (Fish1 larval-zebrafish EM connectome, Petkova, Januszewski et al., 2025)", pin: "fish1_v250915, TEN_analysis.zip sha256 fa18e512cdf4eaceb195ae0ee4b9812ec0c85b3a0a20969a085ac38b2da4fe92",
      note: "*** DATA, NOT CODE, AND THE GRANT IS A DATA POLICY WITH NO LICENCE TEXT. *** One baked circuit (the densest 34-neuron, 153-synapse core of the paper's TEN-analysis set) derived by tools/fishCircuit.mjs from an OPEN bucket, and (from the same bucket's HMI_analysis.zip, sha256 5507d2d32e0a111faf8a07ab69edb33f8325f4a1bbc3c74ddd5fb33f6383feca) a second, the 99-neuron hindbrain-integrator route to the spinal projection neurons cut by tools/fishHmi.mjs; no " +
            "token used. The policy asks for citation, which PROVENANCE.md and the baked topology's header carry. IT IS NOT CC-BY OR ANY NAMED LICENCE AND THE ENTRY MUST NOT BE READ AS ONE: " +
            "verify the terms with the Fish1 team before any redistribution wider than this repo's demo use. This register accepts the policy as the grant the way it accepted male-cns's server declaration; a maintainer who does not should un-vendor the file." },
    // THE HEMIBRAIN HEADING LOOP (UNNUMBERED, the fly central-complex round). Data, not code, fetched from the OPEN adjacency export with no token; the grant is CC-BY 4.0 as the release states it, recorded in PROVENANCE.md, which says in the same breath that the sandbox could not re-read it from the release's own text.
    { path: "vendor/hemibrain", kind: KIND.THIRD_PARTY, spdx: "CC-BY-4.0", grant: GRANT.NAMED_OTHER, file: "PROVENANCE.md",
      upstream: "https://storage.googleapis.com/hemibrain/v1.2/exported-traced-adjacencies-v1.2.tar.gz (Janelia FlyEM and Google hemibrain v1.2; Scheffer et al. 2020, eLife 9:e57443)", pin: "hemibrain:v1.2, exported-traced-adjacencies-v1.2.tar.gz sha256 07d8946eb0c4e3a5cb23d5769c9817847494f9fcadbc0ca239eed7bbd5555cf7",
      note: "*** DATA, NOT CODE, AND THE GRANT IS THE RELEASE'S STATED CC-BY 4.0 RECORDED IN PROVENANCE.md, NOT RE-READ FROM THE RELEASE'S OWN TEXT. *** One baked circuit (the 148 neurons and 7,080 edges of five central-complex cell types) cut by tools/flyCx.mjs from the open export, no token used. " +
            "CC-BY asks for attribution, which PROVENANCE.md and the JSON's meta carry. THE SIGNS ARE THE LITERATURE'S, ASSIGNED BY TYPE, NOT THE DATA'S, and the file says so. Verify the terms against Janelia's own publication before any redistribution wider than this repo's demo use." },
    { path: "vendor/mikktspace", kind: KIND.THIRD_PARTY, spdx: "Zlib",     grant: GRANT.IN_HEADER,    file: "mikktspace.h",
      upstream: "https://github.com/mmikk/MikkTSpace", pin: "3e895b49d05ea07e4c2133156cfa94369e19e409",
      note: "*** A REFERENCE ORACLE LIKE xatlas, AND PAPERED IN THE HEADER LIKE ui/vendor. *** (C) 2011 Morten S. " +
            "Mikkelsen, zlib; the upstream repository carries no LICENSE file and the grant is the comment at the " +
            "top of mikktspace.c and mikktspace.h, verbatim. tools/mesh/mikktRef.mjs compiles the two files with " +
            "g++ to grade physics/mesh/mikktSpace.mjs; nothing the engine ships loads them. PROVENANCE.txt beside " +
            "them carries the pin and both sha256 digests." },
    { path: "ui/vendor",        kind: KIND.THIRD_PARTY, spdx: "MIT",       grant: GRANT.IN_HEADER,    file: "qrcode.mjs",
      upstream: "qrcode-generator, Kazuhiko Arase, 2009",
      note: "*** AND A SECOND vendor/ DIRECTORY ENTIRELY, which a census pointed at the top-level one misses. " +
            "*** The grant is a comment at the top of the file -- 'Licensed under the MIT license' -- so it is " +
            "papered without a licence FILE existing at all." },
]);

/** Only these need a grant. The other two kinds are the census's real content. */
export const needsGrant = (e) => e.kind === KIND.THIRD_PARTY;

/** Third-party entries with no grant anywhere. This must stay empty, and it is the whole point. */
export const unpapered = (list = VENDORED) => list.filter((e) => needsGrant(e) && e.grant === GRANT.NONE);

/** Distinct SPDX identifiers actually vendored, which is a different set from the ones REACHED. */
export const spdxSet = (list = VENDORED) =>
    [...new Set(list.filter((e) => e.spdx).map((e) => e.spdx))].sort();

/**
 * What a naive filename census would report, kept as an executable statement of the error rather than a
 * remark about it. Anything whose grant is not a conventionally-named file looks unpapered to it.
 */
export const naiveUnpapered = (list = VENDORED) =>
    list.filter((e) => e.grant !== GRANT.LICENCE_FILE).map((e) => e.path);
