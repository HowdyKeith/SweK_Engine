// ===================================================================
// world/orreryEjecta.mjs -- v4266
// -------------------------------------------------------------------
// *** BACKLOG #46 ASKED FOR "VENDORING AS IMPACT EJECTA" AND NOTHING
// *** IN THE ORRERY MODELLED IT. *** world/orrery.mjs places a body by
// its licence state, its size and the date git says it arrived. That
// answers "what did we take and is it papered". It cannot answer the
// question the metaphor is actually about: HOW FAR DID THE MATERIAL
// SPREAD. A dependency that landed and stayed where it fell is a
// different object from one whose fragments are embedded through the
// whole tree, and the orrery drew them identically.
//
// Ejecta is the engine files that REACH a body. Measured:
//
//     three      67 importers        box3d      21
//     krbn        7                  htmx        5
//     taichi-js   4                  jolt        3
//     gifenc      3                  draco       2
//     fonts       2                  heerich     1
//     wasm        1                  grass       0
//     keyhunt     0                  slug        0
//
// *** THOSE ARE CODE-ONLY COUNTS AND THE FIRST DRAFT'S WERE NOT. *** Counting raw
// source gave box3d 31 and three 70; ten of box3d's "importers" were files that
// name vendor/box3d/ in a COMMENT. Stripping comments is the same rule v4262 and
// v4264 each arrived at independently, and it moved every figure here.
//
// ---- AND THE THREE ZEROES ARE NOT UNUSED DEPENDENCIES -------------
//
// *** grass, keyhunt AND slug CONTAIN NO CODE AT ALL. *** vendor/grass
// is one LICENSE file. vendor/keyhunt is one ATTRIBUTION.txt.
// vendor/slug is a LICENSE and a PROVENANCE.txt. They have zero
// importers because there is nothing to import: they are licence
// RECORDS for sources that were reached, filed under vendor/ because
// that is where the orrery looks.
//
// So the orrery has been drawing three planets made entirely of
// paperwork -- 21% of its bodies -- as though they were captured
// code, and counting their bytes as mass. That is the exact mirror of
// v4263, which found two bodies made of real copied code (Ashima's
// GLSL, Arase's QR generator) that the orrery CANNOT SEE because they
// do not live under the top-level vendor/. The register was wrong in
// both directions at once.
//
// ---- WHAT IS REFUSED, AND WHY ------------------------------------
//
// A first pass counted CITATIONS as well as imports -- files that
// merely name the body. *** THAT NUMBER IS NOISE AND IS NOT SHIPPED.
// *** It is a substring match on a directory name: "wasm" scored 216
// because the word appears in 216 files that have nothing to do with
// vendor/wasm, and "grass" scored 73 on grassField and grassModel.
// A measure that cannot tell a dependency from a common noun is not a
// measure. Imports are counted because an import specifier naming
// vendor/<name>/ is unambiguous.
// ===================================================================
"use strict";
import * as IP from "../tools/ship/importPosition.mjs";
import { isLicenceFile } from "./orrery.mjs";

/** What a body is made of. A planet with no code is a filed licence, not a captured dependency. */
export const SUBSTANCE = Object.freeze({ CODE: "CODE", PAPER_ONLY: "PAPER_ONLY" });

/**
 * Is this file paperwork rather than payload?
 *
 * Kept deliberately narrow and anchored to the FILENAME's start: world/orrery.mjs's own isLicenceFile has to
 * recognise IBMPlexSerif-OFL.txt and ATTRIBUTION.txt, and this list is the same idea used for the opposite
 * purpose -- there, to find provenance; here, to discount it from mass.
 */
export function isPaperFile(p) {
    const base = String(p || "").split("/").pop();
    // v4418 -- *** THE LICENCE HALF IS DELEGATED, BECAUSE THE SAME FILE WAS PAPERWORK TO ONE FUNCTION AND
    // PAYLOAD TO ANOTHER IN THIS MODULE. *** The comment above justified anchoring at the filename's start on
    // the grounds that a false positive here zeroes real payload -- a fair worry, and it made
    // IBMPlexSerif-OFL.txt and shaders/ASHIMA-LICENSE.txt into CODE MASS while world/orrery.mjs's
    // isLicenceFile, in the same tree, called them licences. Measured across vendor/: isLicenceFile matches 17
    // files and every one of them is a real licence, so the feared false positive does not exist here. What is
    // kept is the non-licence half -- PROVENANCE and README and AUTHORS are paperwork and are not licences.
    return isLicenceFile(base) || /^(PROVENANCE|README|AUTHORS|PATENTS|VERSIONS)/i.test(base);
}

/**
 * Split a scanned body into paperwork and payload.
 *
 * `codeBytes` is the number that should drive a planet's radius. Using total bytes makes a licence file into
 * mass, which is how three empty planets came to have a size at all.
 */
export function substance(body) {
    const files = (body && body.files) || [];
    const paper = files.filter((f) => isPaperFile(f.path));
    const code = files.filter((f) => !isPaperFile(f.path));
    const codeBytes = code.reduce((n, f) => n + (f.bytes || 0), 0);
    return {
        name: body && body.name,
        files: files.length, paper: paper.length, code: code.length,
        bytes: files.reduce((n, f) => n + (f.bytes || 0), 0),
        codeBytes,
        state: code.length === 0 ? SUBSTANCE.PAPER_ONLY : SUBSTANCE.CODE,
    };
}

/**
 * Count the engine files that IMPORT anything under vendor/<name>/.
 *
 * `files` is a list of {path, source} outside vendor/. The match is on an import-like specifier containing
 * `vendor/<name>/`, which cannot fire on the bare word -- see the header on why the citation count was
 * refused.
 */
// v4814: asked once per body over the same file list, so the files that mention "vendor" at all are found once and only
// they are searched for each body's needle -- which contains "vendor/", so no other file could match. Same answer.
const _vendorFiles = new WeakMap();
export function ejectaOf(name, files) {
    const needle = "vendor/" + name + "/";
    let v = _vendorFiles.get(files);
    if (!v) { v = files.filter((f) => f.source.includes("vendor/")); _vendorFiles.set(files, v); }
    return v.filter((f) => f.source.includes(needle)).map((f) => f.path);
}

/**
 * v4410 -- *** THE SAME QUESTION, ASKED POSITIONALLY. *** ejectaOf above asks whether the source CONTAINS
 * `vendor/<name>/`. That is true of a file that imports the body and equally true of one that quotes the path
 * inside a sentence, and v4406 found tools/ship/gateSweep.mjs filed as a box3d importer because a sweep
 * closing's verdict string explains that box3dLoader imports it.
 *
 * MEASURED ACROSS ALL 15 BODIES, and the old rule is wrong in BOTH directions: of its 138 entries, 12 are
 * records rather than dependencies -- and it MISSES 17 files that depend on a body through
 * `path.join(..., "vendor", "box3d", ...)`, which contains no `vendor/box3d/` substring at all. The corrected
 * population is 143. ejectaOf is kept, unchanged, because the gate compares the two and the difference is the
 * measurement.
 */
export function dependantsOf(name, files) {
    const needle = "vendor/" + name + "/";
    return files.filter((f) => IP.depends(f.source, needle, name)).map((f) => f.path).sort();
}

/** The occurrences the old rule counted that are records rather than dependencies. */
export function mentionsOf(name, files) {
    const needle = "vendor/" + name + "/";
    return ejectaOf(name, files).filter((p) => {
        const f = files.find((x) => x.path === p);
        return f && IP.kindOf(f.source, needle, name) === "record";
    }).sort();
}

/**
 * *** THE SECOND GUARD THIS FUNCTION USED TO CARRY WAS INERT, MEASURED DIRECTLY RATHER THAN INFERRED. ***
 *
 * The first draft matched `vendor/<name>/` and THEN required the hit to sit inside a quoted specifier. All 32
 * files containing `vendor/box3d/` also satisfy the quoted test, so the guard excluded nothing: the path
 * fragment is already unambiguous, and no sentence in 3,900 engine files carries it outside an import.
 *
 * A guard whose removal changes no count is not caution, it is an assertion that cannot fail, and this tree
 * has found three of those in its own gates already (v4255, v4256, v4258). It is gone.
 *
 * *** AND THE SABOTAGE THAT "PROVED" IT INERT PROVED NOTHING: *** it reported 0 red, and 0 red was a CRASH
 * whose exit code I did not read. The inertness is true; my evidence for it was not, and the direct
 * measurement above is what actually establishes it.
 */
/**
 * The measured spread, recorded so the gate compares against a number rather than re-deriving one silently.
 *
 * *** EVERY FIGURE HERE COMES FROM THE GATE'S OWN SWEEP, AND IT TOOK THREE TRIES TO MEAN THAT. ***
 * (1) The first draft recorded box3d as 29, from a throwaway probe with a looser regex, while ejectaOf
 * measured 31. (2) The gate then counted ITSELF -- its control fixture names vendor/box3d/box3d.js -- and
 * then main.js counted too, because this round's ENGINE_VERSION note quotes that path while explaining the
 * problem. (3) With comments stripped and the gate excluded, box3d is 21. A separate probe written to confirm
 * it returned 20, because it used `return` where it needed `continue` and silently abandoned a directory.
 *
 * So: the numbers here are the ones the SHIPPED sweep prints. Every time this baseline was taken from
 * something else -- a probe, a looser regex, an un-stripped read -- it disagreed with the code that ships.
 */
// *** three MOVED 67 -> 68 AT v4279, AND THE REASON IS RECORDED BECAUSE A RATCHET THAT MOVES SILENTLY IS
// NOT A RATCHET. *** The new importer is tools/ship/webgpuHarness.mjs, added at v4270, which loads three in
// order to render the SHIPPING three.js pass to pixels and compare it against the WGSL port. It is a real
// import of the real library, not a mention in prose and not the scanner counting itself -- both of which
// this file's own header records happening before. Established by diffing the importer list at v4266 against
// HEAD, which returned exactly one added path.
// *** AND three-webgpu WAS MISSING ENTIRELY UNTIL v4329, WHICH IS A DIFFERENT DEFECT FROM A MOVED COUNT. ***
// It was vendored on 2026-09-02 with seven importers. The gate loops over THIS object's keys, so a body with
// no key here is not checked and not reported -- it is invisible, and the gate said ALL GREEN over it. The
// gate now asserts that every body in the bake has an entry, so the next arrival cannot land unmeasured.
/*
 * v4410 -- *** FROZEN BY NAME, NOT BY COUNT, WHICH IS THE THING THIS FILE'S OWN CAUSE OF DEATH WAS. ***
 *
 * EJECTA_BASELINE was a map of NUMBERS -- three: 70, box3d: 21 -- and its inline comments show what that cost:
 * every time the count moved, somebody had to work out WHICH file had arrived, and twice the answer was that
 * no file had arrived at all and a scanner had counted a sentence. v4399 stated the rule after the same thing
 * happened to the register: a count ratchet drifts with the tree and cannot say which entry moved, and the
 * round that raises it is the one least able to tell.
 *
 * So the record is now the LIST. The counts below are derived from it and can never disagree with it. A gate
 * comparing against this reports an arrival and a departure BY NAME, and the round that changes one has to say
 * which and why -- which is what the two comments preserved above were doing by hand.
 */
// UNNUMBERED (the v4874 ship) -- FOUR ARRIVALS, EACH BY NAME. three: bomber.html, dogfight.html and space-battleship.html (the guns line's pages, which
// import the vendored three; the third was battleship.html until the launch index folded that name into the board game's built-in launcher). three-webgpu
// and three-webgpu-r185: render/renderNow-selfcheck.mjs, which READS both builds' source to pin that renderAsync is exactly `await this.init();
// this.render(scene, camera)` -- a real dependency, since a vendor move or an edit to those bodies is what makes it red.
export const DEPENDANTS_AT_V4410 = Object.freeze({
    // UNNUMBERED -- v4880: vendor/web-ocean (noniv/web-ocean, MIT) arrived with the ocean spike. Its dependants, each by name: ocean-spike.html (the page whose
    // frame loads vendor/web-ocean/ocean.html), and the gate that pins the vendored bytes by hash.
    "web-ocean": Object.freeze([
        "ocean-spike.html",
        "tools/ship/oceanSpikePage-selfcheck.mjs",
        // v4890 -- the opt-in sea (slice 4): the module that builds the sea's URL and reads its declared defaults, and its gate, which pins the bundle's hash and reads its qs.get calls.
        "ui/oceanReadings-selfcheck.mjs",
        "ui/oceanSea-selfcheck.mjs",
        "ui/oceanSea.mjs",
        // v4895 -- the sea patch layer and its generated modules, the live-tune and frame gates, and the ocean source rebuild; the orphan ratchet names the vendored original as data.
        "tools/ship/oceanSeaPage-selfcheck.mjs",
        "tools/ship/oceanSrcRebuild-selfcheck.mjs",
        "tools/ship/orphanSets.mjs",
        "tools/ship/seaPatch-selfcheck.mjs",
        "tools/ship/seaPatch.mjs",
        "ui/oceanLiveTune-selfcheck.mjs",
        "ui/seaFrame-selfcheck.mjs",
        "world/ocean/seaMain.mjs",
        "world/ocean/seaOceanWgsl.mjs",
    ]),
    // v4895 -- vendor/snowflow (Noniv/snowflow_demo, MIT) arrived with the snow GPU lift: 23 pinned originals, read by the adaptations in render/ and their gates and loaded by none.
    "snowflow": Object.freeze([
        "render/aerial-selfcheck.mjs",
        "render/cascades-selfcheck.mjs",
        "render/clipmapTerrain-selfcheck.mjs",
        "render/deformRead-selfcheck.mjs",
        "render/pcssShadow-selfcheck.mjs",
        "render/skyBake-selfcheck.mjs",
        "render/snowFine-selfcheck.mjs",
        "render/snowGpu-selfcheck.mjs",
        "render/snowShading-selfcheck.mjs",
        "render/taaResolve-selfcheck.mjs",
        "render/toroidalDeform-selfcheck.mjs",
        "tools/ship/orphanSets.mjs",
        "tools/ship/snowflowVendor-selfcheck.mjs",
        "tools/ship/wgslCorpus.mjs",
    ]),
    // UNNUMBERED (2026-11-04) -- TWO ARRIVALS IN box3d, BY NAME: tools/roundhouse/angularImpulseCensus.mjs and its gate, the angular-impulse census
    // (physics/mechanics/BOX3D_ANGULAR_IMPULSE_CAP_WIP.md, built at e1a56d0d). The census serves its hook's stand-in at /vendor/box3d/box3d.js with the real
    // file behind it, and the gate reads that file to check the stand-in serves it byte for byte -- a real dependency: a move of the vendored box3d.js turns both red.
    "box3d": Object.freeze([
        "ai-bridge/doctorBridge.js",
        "ai-bridge/routes/box3d.js",   // 2026-12-30: out of server.js, which still asks for it too
        "ai-bridge/server.js",
        "physics/backendRouting-selfcheck.mjs",
        "physics/box3d/box3dConformance-selfcheck.mjs",
        "physics/box3d/box3dLoader.js",
        "physics/box3d/box3dNode.mjs",
        "physics/box3d/sensorsCcd-selfcheck.mjs",
        "physics/box3d/wasmBuild-selfcheck.mjs",
        "physics/box3dFingerprint-selfcheck.mjs",
        "physics/box3dMathImports-selfcheck.mjs",
        "physics/wheelJoint-selfcheck.mjs",
        "simulation/life/paramecium3d-selfcheck.mjs",
        "simulation/life/parameciumBox3d-selfcheck.mjs",
        "simulation/life/parameciumDrive-selfcheck.mjs",
        "tools/crossarch-box3d.mjs",
        "tools/crossarchBox3d-selfcheck.mjs",
        "tools/macSession.mjs",
        "tools/roundhouse/angularImpulseCensus-selfcheck.mjs",
        "tools/roundhouse/angularImpulseCensus.mjs",
        "tools/roundhouse/backendRotation.mjs",
        "tools/roundhouse/box3dBind-selfcheck.mjs",
        "tools/roundhouse/box3dBind.mjs",
        "tools/ship/artifactWeight.mjs",
        "tools/ship/box3dFilter-selfcheck.mjs",
        "tools/ship/box3dRay-selfcheck.mjs",
        "tools/ship/copiedOutsideVendor-selfcheck.mjs",
        "tools/ship/jointDrive-selfcheck.mjs",
        "tools/ship/ragdollSelfCollide-selfcheck.mjs",
    ]),
    "draco": Object.freeze([
        "gpu/gltfDraco.js",
        "tools/ship/dracoWeld-selfcheck.mjs",
    ]),
    // vendor/draco-encoder arrived as a distinct body from vendor/draco (the decoder): it is google/draco's own
    // encoder build, gated by tools/ship/dracoEncode-selfcheck.mjs and driven by tools/export/dracoEncode.mjs --
    // a new key rather than folding into "draco", because the bake (world/orrery.mjs) already scans it as its
    // own vendor/ directory with its own LICENSE and PROVENANCE.
    "draco-encoder": Object.freeze([
        "tools/export/dracoEncode.mjs",
        "tools/ship/dracoEncode-selfcheck.mjs",
    ]),
    // v4476 MERGE -- tools/ship/slugWgsl-selfcheck.mjs (main, v4457) reads
    // vendor/fonts/IBMPlexSerif-Regular.ttf as its test corpus. IT IS A DEPENDANT, NOT A SCANNER: the
    // NOT_IMPORTERS rows are files that ENUMERATE a vendor directory to assert facts about it, and this one
    // consumes a specific font in order to grade glyph rasterisation against it. A font is data; readFileSync
    // is how you depend on one.
    "fonts": Object.freeze([
        // 2026-12-24 -- the avatar pages and their gates, and the words in the air of Gauges 3000. Read off this gate.
        "ui/ticker3d.mjs",
        "ev/esShipLabels-selfcheck.mjs",
        "ev/esShipLabels.js",
        // v4461 -- a REAL arrival, accepted rather than excluded, and the distinction is the point. It was
        // found in the same red as tools/ship/orreryUniverse-selfcheck.mjs and got the OPPOSITE answer:
        // that one names vendor paths while measuring the vendor tree and is now in NOT_IMPORTERS, this one
        // reads vendor/fonts/IBMPlexSerif-Regular.ttf and parses it as the input its assertions run on. Eject
        // vendor/fonts and this gate has nothing to test, which is precisely what a dependant is. Two arrivals
        // in one gate's red, two different causes -- which is the argument for a ratchet frozen BY NAME:
        // a count would have said "fonts went 3 -> 4" and left both of them indistinguishable.
        "tools/ship/slugWgsl-selfcheck.mjs",
        // v4477 -- THE MERGE PRODUCED THIS LINE TWICE. Both branches added slugWgsl-selfcheck to fonts in the
        // same window and git kept both copies, so the baseline read 5 against a fleet of 4 and orreryFleet went
        // red on a list that agreed with itself about which files it names. A ratchet frozen BY NAME catches a
        // duplicate; a count would have read "fonts went 4 -> 5" and looked like an arrival.
        "slug-text.html",
        // *** v4526 MERGE -- TWENTY-TWO ARRIVALS AT ONCE, AND EVERY ONE IS A READER OF vendor/fonts. *** main's v4461 rule
        // (a font is data; readFileSync is how you depend on one) met this branch's Slug arc: every slug-* page and gate,
        // the ASCII shape page and gate, the orrery-gpu labels and the per-draw uniforms gate parse a vendored face as the
        // input their assertions run on. Under this branch's own scanner they were not counted; under main's they are
        // dependants, and eject vendor/fonts and each has nothing to test -- which is precisely what a dependant is.
        "ascii-shape.html",
        "orrery-gpu.html",
        "slug-curved.html",
        "slug-device.html",
        "slug-fire.html",
        "slug-morph.html",
        "slug-projective.html",
        "slug-ticker.html",
        "tools/ship/asciiShape-selfcheck.mjs",
        "tools/ship/deviceUniformsPerDraw-selfcheck.mjs",
        "tools/ship/gposKern-selfcheck.mjs",
        "tools/ship/slugCurve-selfcheck.mjs",
        "tools/ship/slugDevice-selfcheck.mjs",
        "tools/ship/slugFill-selfcheck.mjs",
        "tools/ship/slugMelt-selfcheck.mjs",
        "tools/ship/slugMorph-selfcheck.mjs",
        "tools/ship/slugNapalm-selfcheck.mjs",
        "tools/ship/slugProjective-selfcheck.mjs",
        "tools/ship/slugReupload-selfcheck.mjs",
        "tools/ship/slugShatter-selfcheck.mjs",
        "tools/ship/slugTicker-selfcheck.mjs",
        "tools/ship/slugTsl-selfcheck.mjs",
    ]),
    "gifenc": Object.freeze([
        "render/gifRecorder-selfcheck.mjs",
        "render/gifRecorder.js",
    ]),
    "grass": Object.freeze([
        "tools/ship/grassField-selfcheck.mjs",
        "tools/ship/orrery-selfcheck.mjs",
    ]),
    "heerich": Object.freeze([
        "heerich-avatar.html",
    ]),
    // v4498 -- vendor/morphicons arrived with render/slugMorph.mjs, its one importer (the gate imports the module, not the vendor)
    "morphicons": Object.freeze([
        "render/slugMorph.mjs",
    ]),
    // Racing city 0 -- Kenney's two kits arrived with world/kenneyKit.mjs, whose KITS table names each body's models directory and
    // colormap as whole specifiers (a `path` the tool handles); the page and the gate reach the bodies through that module. The
    // first draft named the directory as `dir: "vendor/kenney-racing"` and joined "/models/" at runtime -- no `vendor/<name>/`
    // substring anywhere, so the rule saw NO dependant at all: the same invisibility as path.join, one level up.
    "kenney-city": Object.freeze([
        // 2026-12-24 -- the avatar pages and their gates, and the words in the air of Gauges 3000. Read off this gate.
        "tools/ship/avatarTown-selfcheck.mjs",
        "tools/ship/makeAvatar-selfcheck.mjs",
        "tools/ship/townCar-selfcheck.mjs",
        "tools/ship/townPinball-selfcheck.mjs",
        "town-pinball.html",
        // 2026-12-25 -- the same table on the big screen in Avatar Town, where a brain plays it
        "ui/townPinballShow.mjs",
        "world/kenneyKit.mjs",
        // v4778 -- the rtx line, merged: rtx-viewer.html fetches /vendor/kenney-city/models/pavement.glb as its
        // default scene and its gate reads the same file off disk to trace it. Two genuine readers; that line
        // never re-took this record, so the merge does.
        "rtx-viewer.html",
        "tools/ship/rtViewer-selfcheck.mjs",
    ]),
    "kenney-racing": Object.freeze([
        "world/kenneyKit.mjs",
    ]),
    "htmx": Object.freeze([
        "ai-bridge/ensureHtmx.js",
        "clients.html",
        "server.html",
        "tools/ship/artifactWeight.mjs",
        "tools/ship/vendoredLicences-selfcheck.mjs",
    ]),
    "jolt": Object.freeze([
        "physics/jolt/joltLoader.js",
        "tools/ship/artifactWeight.mjs",
        // v4938 -- TWO ARRIVALS, EACH BY NAME: the coin pusher. render/coinPusherWorker.mjs (the page's physics worker) and its gate both import
        // the vendored Jolt build directly rather than through joltLoader.js.
        "render/coinPusherSim-selfcheck.mjs",
        "render/coinPusherWorker.mjs",
    ]),
    "keyhunt": Object.freeze([
        "physics/crypto/secp256k1-selfcheck.mjs",
    ]),
    "krbn": Object.freeze([
        "krbn-avatar.html",
        "krbn-compare.html",
        "krbn-lyapunov.html",
        "krbn-rigged.html",
        "krbn.html",
        "render/holoPicture-selfcheck.mjs",
        "tools/krbn/krbnCompareLive-selfcheck.mjs",
        "tools/krbnVendor-selfcheck.mjs",
        // v4886 -- orphanSets.mjs NAMES vendor paths of this body as recorded orphans (strings, not imports); the census reads a name as a dependant.
        "tools/ship/orphanSets.mjs",
    ]),
    "slug": Object.freeze([
    ]),
    "taichi-js": Object.freeze([
        "tools/roundhouse/androidPeer-selfcheck.mjs",
        "tools/roundhouse/magmapTaichi-selfcheck.mjs",
        "tools/roundhouse/magmapTaichi.mjs",
        "tools/roundhouse/magmapTaichiRun-selfcheck.mjs",
    ]),
    // UNNUMBERED (v4933) -- vendor/smaa (SMAA 1x lookup textures) arrived with the SMAA pass; its dependants, each by name:
    "smaa": Object.freeze([
        "render/smaaPass.js",
        "render/smaaPassGPU.mjs",
        "tools/ship/smaaPass-selfcheck.mjs",
    ]),
    "three": Object.freeze([
        // 2026-12-31: the plant page, by name, off the gate (its orbit controls).
        "alien-plants.html",
        // 2026-12-31 (the owner's own town: its hours, its weather, its people): by name, off the gate.
        "tools/ship/townSky-selfcheck.mjs",
        // 2026-12-29 (the chats' work merged for a test version): by name, off the gate.
        "ai-bridge/phoneDoor.js",
        "room-fly.html",
        "tools/ship/flyDoomBodyBake.mjs",
        "tools/ship/flyHeadBake.mjs",
        "tools/ship/roomFloor-selfcheck.mjs",
        "tools/ship/roomFlyHere-selfcheck.mjs",
        "ui/townRoom.mjs",
        "ui/roomBuild.mjs",   // 2026-12-31 -- reading a scanned room, taken out of ui/townRoom.mjs for the front door of the own town
        "world/moveBody.mjs",
        // 2026-12-24 -- the avatar pages and their gates, and the words in the air of Gauges 3000. Read off this gate.
        "avatar-touch.html",
        "avatar-town.html",
        "make-avatar.html",
        "paint-model.html",
        // 2026-12-25 -- the pinball table draws itself now, for the brain that plays it
        "town-pinball.html",
        // 2026-12-24 -- the two avatars that talk, and the page that rigs a model with no skeleton.
        "avatar-duet.html",
        "rig-avatar.html",
        "tools/ship/humanoidRig-selfcheck.mjs",
        // 2026-12-22 -- finger-layer.html, a hand motion laid over a moving character: the page, its module and its gate all load vendor/three. Read off this gate.
        "finger-layer.html",
        "render/fingerLayer.mjs",
        "tools/ship/fingerLayer-selfcheck.mjs",
        // 2026-12-23 -- the same page's camera half: the solver and its gate.
        "render/handPose.mjs",
        "tools/ship/handPose-selfcheck.mjs",
        // 2026-12-23 -- the arm that carries the hand, and the character that fingerspells: its module, page and gate.
        "render/armPose.mjs",
        "render/fingerspell.mjs",
        "fingerspell.html",
        "tools/ship/fingerspell-selfcheck.mjs",
        // 2026-12-23 -- the letters read off a camera's hand, and the things it picks up: two modules and their gates.
        "render/letterReader.mjs",
        "tools/ship/letterReader-selfcheck.mjs",
        "render/handGrab.mjs",
        "tools/ship/handGrab-selfcheck.mjs",
        // *** v4647p -- A FIXTURE, AND THE CENSUS CANNOT TELL IT FROM A REAL PATH DEPENDENCY. ***
        // This gate holds `const POSIX = "WebGLEngine/vendor/three/three.module.js"` and its Windows twin as
        // test data for the separator work at c00f2ec3. Nothing imports, loads or joins them; ejecting three
        // would leave the strings naming a path that does not exist, which is already true of the Windows
        // spelling on this box. By the meaning of this list -- what breaks if the body is ejected -- it does
        // not belong here.
        //
        // IT IS LISTED ANYWAY, BECAUSE A DISCRIMINATOR WAS LOOKED FOR AND MEASURED NOT TO EXIST. A first
        // draft added a `fixtureOnly()` rule: no import occurrence, no load occurrence, no path.join of the
        // name. Run against physics/box3d/box3dLoader.js -- a real dependant that reaches its body through a
        // runtime path -- it returned TRUE. The two are the same shape to importPosition: both classify as
        // `path`, both have zero import and zero load occurrences. Telling them apart means knowing whether
        // the constant is ever USED to reach the file, which a textual census cannot answer, so the rule was
        // deleted rather than shipped wrong. The list is what the census MEASURES -- files naming a vendor
        // path in a quoted specifier -- and this entry says where that differs from what it MEANS.
        "bomber.html",
        "dogfight.html",
        "space-battleship.html",
        "tools/ship/afterstrikeBomber-selfcheck.mjs",   // 2026-12-21: imports vendor/three to check the attacks' turned group
        "tools/ship/treeRead-selfcheck.mjs",
        "ai-bridge/ensureThree.js",
        "aquarelle.html",
        "ascii-avatar.html",
        "ascii-object.html",
        "asset2voxels.html",
        "avatarpreview.html",
        "battleship3d.html",
        "blob-selfie.html",
        "blob-shock.html",
        "blobulator.html",
        "box3d-blobs.html",
        "brain-3d.html",
        "celltrack-viewer.html",
        "codemap.html",
        "cosmic-web.html",
        "es-box3d-3d.html",
        "es-box3d-fly3d.html",
        // v4778 -- the rtx line, merged: its two 6DOF pages import three.module.js and OrbitControls through an
        // importmap, the same shape as the es-box3d pages beside them. Two arrivals, none gone.
        "es-aircraft.html",
        "es-box3d-6dof.html",
        // v4867 -- es-flight6dof.html, real flight with three pilots (importmap and OrbitControls, as es-aircraft.html beside it). One arrival, none gone: 80 -> 81.
        "es-flight6dof.html",
        "ev/esShipModels.js",
        "ev/spriteHull.js",
        "eve.html",
        "face/robotFaceAvatar.js",
        "fire-demo.html",
        "fluid-selfie.html",
        "fog-of-war.html",
        "fpscontrol.html",
        "fpsmirror.html",
        "glb_viewer.html",
        "gpu/gltfKtx2.js",
        "gpu/gpuAssetLoader.js",
        "graph_viewer.html",
        "heerich-avatar.html",
        "index.html",
        "krbn-avatar.html",
        "krbn-compare.html",
        "krbn-rigged.html",
        "lbm3d-flow.html",
        "lbm3d-gpu.html",
        "main/playing.mjs",   // 2026-12-30: main.js's own importing lines, moved
        "mpm3d.html",
        "physics/box3dMeshOverlay.js",
        "physics/fire/fireMesh.js",
        // (physics/mesh/triArrangement.mjs, round 9's importer of three's Earcut, was removed at round 27 with the snapped arrangement: 81 -> 80)
        "pipboy-models.html",
        "render/svgExtrude.js",
        "render/tools/meshopt-selfcheck.mjs",
        "rle-mesh-demo.html",
        "scene-view.html",
        "server.html",
        "shipavatar.html",
        "shipview.js",
        "song-globe.html",
        "splat_viewer.html",
        "svg-forge.html",
        "thead.html",
        "thermal3d-cells.html",
        "tomography.html",
        "tools/krbn/krbnCompareLive-selfcheck.mjs",
        "tools/ship/artifactWeight.mjs",
        "tools/ship/boundaryLint-selfcheck.mjs",
        // dracoEncode-selfcheck round-trips a real GLTFLoader through /vendor/three/jsm/loaders/GLTFLoader.js
        // to confirm the KHR_draco_mesh_compression export decodes; pipboyWireframe-selfcheck builds its
        // barycentric wireframe geometry with vendor/three/three.module.js directly.
        "tools/ship/dracoEncode-selfcheck.mjs",
        "tools/ship/dracoWeld-selfcheck.mjs",
        "tools/ship/fbxIngest-selfcheck.mjs",
        "tools/ship/pipboyWireframe-selfcheck.mjs",
        "tools/ship/threeImportmap-selfcheck.mjs",
        "tools/ship/tsl-selfcheck.mjs",
        "tools/ship/webgpuHarness.mjs",
        "toroidal-wave.html",
        "torrents.html",
        "universal-viewer.html",
        "uvtt.html",
        "view.html",
        "voxearth.html",
        "voxel-photo-cube.html",
        "wallpaper.html",
        "warp-map.html",
        "wasm-bench.html",
        "wear-field.html",
        // v4886 -- orphanSets.mjs NAMES vendor paths of this body as recorded orphans (strings, not imports); the census reads a name as a dependant.
        "tools/ship/orphanSets.mjs",
        // v4895 -- the shared three.js sea surface, the sub-aquarium 3D view, the snow deform page and the gates that read them.
        "render/seaThree-selfcheck.mjs",
        "render/skyBake-selfcheck.mjs",
        "render/subAquarium3d-selfcheck.mjs",
        "snow-deform.html",
        "sub-aquarium.html",
        "ui/seaDepthTint-selfcheck.mjs",
        "ui/seaFrame-selfcheck.mjs",
        // v4901 -- the Sea OGRE round: the 3D replay's gate and its page, and the sea picker's and ballast cues' gates, each importing the vendored three.js to draw a scene (named, not counted).
        "render/seaOgre3d-selfcheck.mjs",
        "render/seaPicker-selfcheck.mjs",
        "render/subBallastCues-selfcheck.mjs",
        "sea-ogre.html",
        // v4910 -- the sub .glb model swap (render/subModels3d.mjs, its picker and the host's gate): the host builds a boat's model as three.js objects, the picker takes THREE as a parameter and its gate drives the form in a browser. Three arrivals, each by name.
        "render/subModels3d-selfcheck.mjs",
        "render/subModels3d.mjs",
        "render/subModelsPanel-selfcheck.mjs",
        // v4926 -- TWO ARRIVED with this round (named by orreryEjecta-selfcheck): the 3D view's marks and nav gates import the vendored three to build the scene they check.
        "render/subAquarium3dMarks-selfcheck.mjs",
        // v4932 -- render/subAquarium3dNav-selfcheck.mjs is GONE with main's navStore and render/subAquarium3dDark-selfcheck.mjs ARRIVED (named by orreryEjecta-selfcheck): the merge of claude/inspiring-mayer-9mdcut.
        "render/subAquarium3dDark-selfcheck.mjs",
        // UNNUMBERED (v4933) -- ONE ARRIVAL, BY NAME: space-duel.html, the Space duels page, which imports the vendored three.
        "space-duel.html",
        // 2026-11-30 -- NINE ARRIVED with this line's downloaded-model rounds (the dogfight, bomber and battleship pickers, the space battleship's rig, the model inspector),
        // named by orreryEjecta-selfcheck: each gate imports three to build or load a test model.
        // v4939 -- ONE ARRIVED with the garden depth composite (named by orreryEjecta-selfcheck): its gate builds the three.js scene it composites against.
        "render/gardenDepth-selfcheck.mjs",
        "render/modelRig3d-selfcheck.mjs",
        "render/planeModels3d-selfcheck.mjs",
        "render/planeModelsCore-selfcheck.mjs",
        "render/shipModels3d-selfcheck.mjs",
        "tools/ship/battleship3dModels-selfcheck.mjs",
        "tools/ship/bomberCity-selfcheck.mjs",   // 2026-12-29: holds vendor/opencities to the names it takes from three, and stands a city of one tower in the page
        "tools/ship/bomberModels-selfcheck.mjs",
        "tools/ship/dogfightModels-selfcheck.mjs",
        "tools/ship/glbNodes-selfcheck.mjs",
        "tools/ship/spaceBattleshipModels-selfcheck.mjs",
        // v4937 -- THREE ARRIVALS, EACH BY NAME, through the publish merge of claude/epic-cori-2hm1my: lights-three.html (the engine's clustered lighting on a
        // three.js scene) and sub-vs-ship3d.html (the sub against a surface ship) import the vendored three; tools/ship/shipHulls3d-selfcheck.mjs builds
        // battleship3d's hulls (render/shipHulls3d.mjs, renamed at the merge from shipModels3d.mjs, which the .glb dresser kept) with the real three in node.
        "lights-three.html",
        "sub-vs-ship3d.html",
        "tools/ship/shipHulls3d-selfcheck.mjs",
        // v4938 -- ONE ARRIVAL: coin-pusher.html maps "three" to vendor/three/three.module.js and draws the machine with it.
        "coin-pusher.html",
        // v4943 -- TWO ARRIVALS through the publish merge of six chat branches (named by orreryEjecta-selfcheck): sleigh.html (Santa's Sleigh) maps "three" to the
        // vendored module and draws its run with it, and render/xmasPack.mjs, the Christmas pack's part table, loads three's GLTFLoader to read the downloaded pack.
        "render/xmasPack.mjs",
        "sleigh.html",
        // Round C -- THREE ARRIVALS, each by name (recorded by me, not on Keith's direction; named by orreryFleet-selfcheck): sprite-stack.html maps "three" to the vendored module and
        // draws the stacks with it, and the two sprite-stack gates import it to voxelise the demo group (tools/ship/spriteStack-selfcheck.mjs) and to build the three.js geometry in node.
        "sprite-stack.html",
        "tools/ship/spriteStack-selfcheck.mjs",
        "tools/ship/spriteStackRun-selfcheck.mjs",
        // Round F -- TWO ARRIVALS, each by name (recorded by me, not on Keith's direction; named by orreryFleet-selfcheck): the perspective stack's pure gate imports three to voxelise the demo group, and the scale Run gate does
        // the same and draws N stacks with the three.js side in a headless page.
        "tools/ship/spriteStackPersp-selfcheck.mjs",
        "tools/ship/spriteStackScaleRun-selfcheck.mjs",
        // Round J -- ONE ARRIVAL, by name (recorded by me, not on Keith's direction; named by orreryFleet-selfcheck): the sprite-stacking Run gate voxelises the Round C demo group with three, as the two Round F gates above do,
        // and draws the depth-range ladder, the walk, the four models and the clock jobs with the three.js side in a headless page.
        "tools/ship/spriteStackJRun-selfcheck.mjs",
        // Round K -- FOUR ARRIVALS, each by name (recorded by me, not on Keith's direction; named by orreryFleet-selfcheck): the pure gate voxelises the models and the stand-ins with three, the two Run gates voxelise the demo group and draw the visibility, perspective and
        // ladder jobs with the three.js side in a headless page, and sprite-stack-table.html maps "three" to the vendored module and draws the pinball table both ways.
        "sprite-stack-table.html",
        "tools/ship/spriteStackK-selfcheck.mjs",
        "tools/ship/spriteStackKSRun-selfcheck.mjs",
        "tools/ship/spriteStackKVRun-selfcheck.mjs",
        // Round L -- FOUR ARRIVALS, each by name (recorded by me, not on Keith's direction; named by orreryFleet-selfcheck): sprite-stack-lab.html maps "three" to the vendored module and draws five panels of sprite stacking,
        // the pure gate voxelises the models with three and reads the front door's panel logic, and the two Run gates voxelise the demo group with three and draw the table scene's cost cells and the lab page in a headless page.
        "sprite-stack-lab.html",
        "tools/ship/spriteStackL-selfcheck.mjs",
        "tools/ship/spriteStackLRun-selfcheck.mjs",
        "tools/ship/spriteStackOvRun-selfcheck.mjs",
        // Round M -- THREE ARRIVALS, each by name (recorded by me, not on Keith's direction; named by orreryFleet-selfcheck): sprite-stack-tight.html maps "three" to the vendored module and draws the default and the tight sprite-stack scene side by side,
        // the pure gate voxelises the models with three to read the tight rects of the merged atlas, and the Run gate voxelises the demo group with three and draws the tight and reversed-order scenes in a headless page.
        "sprite-stack-tight.html",
        "tools/ship/spriteStackM-selfcheck.mjs",
        "tools/ship/spriteStackMRun-selfcheck.mjs",
        // 2026-12-21 (Round P) -- FIVE ARRIVALS, each by name (recorded by me, not on Keith's direction; named by orreryFleet-selfcheck, which read three at 140 against 135 with no other body moved): sprite-stack-adapters.html and sprite-stack-world.html map "three" to the vendored module and draw the scale ladder, the flicker walk and the world scene,
        // sprite-stack-adapters-standalone.html carries the vendored three.core.js and three.module.js inline as module text (the one-file page for Keith's laptop, built by the standalone tool), the pure gate voxelises the models with three, and the Run gate imports three inside its headless page to draw the ladder, the walk and the scene.
        "sprite-stack-adapters-standalone.html",
        "sprite-stack-adapters.html",
        "sprite-stack-world.html",
        "tools/ship/spriteStackP-selfcheck.mjs",
        "tools/ship/spriteStackPRun-selfcheck.mjs",
        // 2026-12-23 (branches merged): four files of this line's sprite-stack Rounds T and the draw survey; the gate named them.
        "sprite-stack-ties.html",
        "tools/ship/drawSurveyCmd.mjs",
        "tools/ship/spriteStackT-selfcheck.mjs",
        "tools/ship/spriteStackTRun-selfcheck.mjs",
        // 2026-12-24 -- the camera an avatar holds in Avatar Town: the arm that holds it, the camera, the film, and their gate. They name the file, so that Node can load them too. Read off this gate.
        "tools/ship/townCamera-selfcheck.mjs",
        "ui/townFilm.mjs",
        "world/townCamera.mjs",
        "world/townReach.mjs",
        // 2026-12-25 -- Avatar Town in a headset: your own hands, what they do, and fewer things to draw. They name the file, so that their gate can load them in Node.
        "tools/ship/townHands-selfcheck.mjs",
        "world/townHands.mjs",
        "world/townThrift.mjs",
        "world/townTouch.mjs",
        // 2026-12-25 -- Town TV: how Ada and Bo walk about the town, feet and all. It names the file, so that its gate can load it in Node.
        "world/townStroll.mjs",
        // 2026-12-23: the gate of the Spark install holds the one three addon that Spark imports (vendor/three/jsm/postprocessing/Pass.js) to being there.
        "tools/ship/terrainBuild-selfcheck.mjs",
        // 2026-12-24 -- ONE ARRIVAL (recorded by me, not on Keith's direction): the real fly's materials, lamps and passes (fly-real.html draws through it).
        "render/flyRealLook.mjs",
        // 2026-12-30 -- TWO ARRIVALS (recorded by me, not on Keith's direction): the page that shows your own town, house by house, and the gate of the town it draws.
        "my-town.html",
        // 2026-12-30 (real weather, fire and ice in Avatar Town): by name, off the gate.
        "tools/ship/townReact-selfcheck.mjs",
        "tools/ship/townFromMap-selfcheck.mjs", "tools/ship/townVisit-selfcheck.mjs",
        // 2027-01-02, the towns' real trees: the gate, the tool that packs them, and the choice.
        "tools/ship/townWood-selfcheck.mjs",
        "tools/trees/bakeTrees.mjs",
        "ui/townTrees.mjs",
    ]),
    "three-webgpu": Object.freeze([
        // 2026-12-31: the plant page, by name, off the gate.
        "alien-plants.html",
        // backlog #31/#49/#51 -- the AI-presence orb (krispuckett/murmur-web ported into tslSource.mjs) is a
        // real WebGPU/TSL scene: the standalone page, its mount widget, and the gates that drive both import
        // /vendor/three-webgpu/three.webgpu.js and three.tsl.js directly, the same shape as the other TSL rows
        // already in this list.
        "ai-presence-orb.html",
        "orrery-gpu.html",
        "render/renderNow-selfcheck.mjs",
        "tools/ship/aiPresenceOrb-selfcheck.mjs",
        "tools/ship/aiPresenceOrbPresent-selfcheck.mjs",
        "tools/ship/brainTsl-page.js",
        "tools/ship/carveGpu-selfcheck.mjs",
        "tools/ship/tslIsing-selfcheck.mjs",
        "tools/ship/divineEye-selfcheck.mjs",
        "tools/ship/generatedLadder-selfcheck.mjs",
        "tools/ship/img2three-selfcheck.mjs",
        "tools/ship/tsl-selfcheck.mjs",
        "tools/ship/tslPhysics-selfcheck.mjs",
        "tools/ship/tslRace-selfcheck.mjs",
        "tools/ship/tslSource-selfcheck.mjs",
        "tsl-probe.html",
        "tsl-rig.html",
        // v4526 MERGE -- four of this branch's gates really do `await import("/vendor/three-webgpu/three.webgpu.js")`
        // (the Slug TSL graph, the three probe, the TSL loop bound and the widened transplant), the same shape v4472 recorded
        // for carveGpu and tslIsing: genuine importers, recorded here as the ratchet instructs.
        "tools/ship/slugTsl-selfcheck.mjs",
        "tools/ship/threeProbe-selfcheck.mjs",
        "tools/ship/tslLoopBound-selfcheck.mjs",
        "tools/ship/tslWide-selfcheck.mjs",
        // webgpuHarness.mjs renders the SHIPPING three.js pass to pixels through both bodies at once -- three
        // (the WGSL comparand named in its v4279 arrival, above) and three-webgpu (the WebGPU renderer under
        // test) -- so it is a dependant of each, correctly, rather than a sign one of the two rows is wrong.
        "tools/ship/webgpuHarness.mjs",
        "ui/aiPresenceOrbWidget.js",
        // v4776 -- THE exported-functions-mesh LINE, MERGED: its FSR-on-three.js work (FSR1/2/3 as TSL nodes, frame
        // generation, the flow and hole-fill stages, fsr-three.html) imports three.webgpu.js and three.tsl.js directly,
        // like the TSL rows above. That line never re-took this record, so the merge does: 45 arrivals, none gone.
        "fsr-three.html",
        "fx/fsr/fsr3Hold-selfcheck.mjs",
        "fx/fsr/fsr3Late-selfcheck.mjs",
        "fx/fsr/fsr3LiveClock-selfcheck.mjs",
        "fx/fsr/fsr3Pacing-selfcheck.mjs",
        "fx/fsr/fsr3Tsl-selfcheck.mjs",
        "fx/fsr/fsrFlicker-selfcheck.mjs",
        "fx/fsr/fsrFlowCost-selfcheck.mjs",
        "fx/fsr/fsrFlowGrid-selfcheck.mjs",
        "fx/fsr/fsrFlowRetry-selfcheck.mjs",
        "fx/fsr/fsrFlowSeed-selfcheck.mjs",
        "fx/fsr/fsrFlowStill-selfcheck.mjs",
        "fx/fsr/fsrFrameGen-selfcheck.mjs",
        "fx/fsr/fsrFrameGenArc-selfcheck.mjs",
        "fx/fsr/fsrFrameGenBackdrop-selfcheck.mjs",
        "fx/fsr/fsrFrameGenFlow-selfcheck.mjs",
        "fx/fsr/fsrFrameGenLayerCost-selfcheck.mjs",
        "fx/fsr/fsrFrameGenParticles-selfcheck.mjs",
        "fx/fsr/fsrFrameGenReach-selfcheck.mjs",
        "fx/fsr/fsrFrameGenScene-selfcheck.mjs",
        "fx/fsr/fsrFrameGenTranslucent-selfcheck.mjs",
        "fx/fsr/fsrFrameGenUi-selfcheck.mjs",
        "fx/fsr/fsrFrameGenWorld-selfcheck.mjs",
        "fx/fsr/fsrTemporalHalf-selfcheck.mjs",
        "fx/fsr/fsrTemporalHalfQuality-selfcheck.mjs",
        "fx/fsr/fsrTemporalLockGhost-selfcheck.mjs",
        "fx/fsr/fsrTemporalLocks-selfcheck.mjs",
        "fx/fsr/fsrTemporalQuality-selfcheck.mjs",
        "fx/fsr/fsrTemporalTsl-selfcheck.mjs",
        "fx/fsr/fsrTsl-selfcheck.mjs",
        "render/flowReconcileTsl-selfcheck.mjs",
        "render/frameInterpTsl-selfcheck.mjs",
        "render/holeFillTsl-selfcheck.mjs",
        "render/opticalFlowTsl-selfcheck.mjs",
        "render/reactiveTsl-selfcheck.mjs",
        "render/temporalClipTsl-selfcheck.mjs",
        "render/temporalLockTsl-selfcheck.mjs",
        "render/temporalTsl-selfcheck.mjs",
        "render/temporalTslCompute-selfcheck.mjs",
        "render/temporalTslCoverage-selfcheck.mjs",
        "render/temporalTslMany-selfcheck.mjs",
        "render/temporalTslMeshes-selfcheck.mjs",
        "render/temporalTslNodes-selfcheck.mjs",
        "render/temporalTslZoo-selfcheck.mjs",
        "render/translucentLayer-selfcheck.mjs",
        // v4809 -- the engine's ways around r186's issues 17 and 18, held on both backends against three's own behaviour beside them.
        "render/threeWorkarounds-selfcheck.mjs",
        // v4778 (main) -- the rtx line, merged: the batched GPU capsule kernel's gate imports three.webgpu.js and
        // three.tsl.js to run physics/character/capsuleCollideTsl.mjs, like the TSL rows above. One arrival.
        "tools/ship/capsuleCollideTsl-selfcheck.mjs",
        // the lock-sums round (main) -- render/temporalLockSumsTsl-selfcheck.mjs drives the sums' TSL port on both backends, the
        // same import of three.webgpu.js and three.tsl.js as render/temporalLockTsl-selfcheck.mjs above. One arrival.
        // v4819: git's merge filed these two under three-webgpu-r185, matching main's last line of this list against that
        // list's only line (threePatch); orreryEjecta-selfcheck named both as GONE there and ARRIVED here.
        "render/temporalLockSumsTsl-selfcheck.mjs",
        // v4805 -- the engine moved to r186 and kept r185 beside it: threePatch.mjs applies the r185 patches to vendor/three-webgpu-r185
        // now (its row below), and threeUpstream-selfcheck.mjs's section 6 runs the issues on this body's r186. One gone, one arrived.
        "tools/ship/threeUpstream-selfcheck.mjs",
        // v4854 -- three's own textureBarrier unit test, run before and after its one-line diff through this body's r186
        // (the page imports three.webgpu.js and three.tsl.js, as threeUpstream does). One arrival.
        "tools/ship/threeTextureBarrier-selfcheck.mjs",
        // v4901 -- the merged FSR4 branch's frame-generation cost gate.
        "render/denoiseFrameGenCost-selfcheck.mjs",
    ]),
    // v4805 -- r185's three files, kept unchanged for the r185 drafts when vendor/three-webgpu moved to r186. Nothing in the engine
    // imports them: the patch applier reads them, and the upstream gates load them by a path they build.
    "three-webgpu-r185": Object.freeze([
        "render/renderNow-selfcheck.mjs",
        "tools/ship/threePatch.mjs",
        // rig run 2 (main) -- threeUpstream-selfcheck's overlay section reads three.core.js through the overlay where a file
        // symlink is refused, and compares it with the vendored copy: a real read of this body, by name. v4819: the copy it
        // compares with is r185's since the merge, the build threePatch links into each patched slot since v4805.
        "tools/ship/threeUpstream-selfcheck.mjs",
        // v4886 -- orphanSets.mjs NAMES vendor paths of this body as recorded orphans (strings, not imports); the census reads a name as a dependant.
        "tools/ship/orphanSets.mjs",
    ]),
    "wasm": Object.freeze([
        "ai-bridge/wasmDemoBridge.js",
        "ai-bridge/wasmJsSandbox.js",
        "ai-bridge/wasmSandbox.js",
        "wasm-bench.html",
    ]),
    // v4560 -- vendor/xatlas arrived as a REFERENCE ORACLE rather than a dependency, and it has exactly ONE
    // dependant on purpose: nothing the engine ships loads it, and nothing can, because it is C++ and there is
    // no emscripten here. The one file names the two vendored sources in order to COMPILE them on demand --
    // a build input rather than an import, which the substring rule reads the same way and should. Ejecting
    // this body would take out tools/mesh/xatlasRef-selfcheck.mjs's reference half; that gate would still
    // grade this tree's own unwrapper against the recorded numbers, which is why the record is hash-pinned.
    "xatlas": Object.freeze([
        "tools/mesh/xatlasRef.mjs",
    ]),
    // v4778 -- two bodies arrived with the rtx line and no entry, which importPosition-selfcheck's "every vendored
    // body has an entry" row turned red on. Both lists are dependantsOf() over engineSources() at the merge, run,
    // not typed. vendor/male-cns (Janelia's connectome circuits, baked JSON): 8 dependants; the substring rule
    // sees 10, and the three it wrongly keeps (es-box3d-fly3d.html, race-brain.html, server.html) name the body
    // inside a sentence -- a citation, a comment, a record -- while tools/bakeGfcTopology.mjs is a `joined`
    // (path.join(ROOT, "vendor", "male-cns", ...)) the substring rule never saw.
    // v4875 -- 8 -> 10: ai-bridge/subAquariumBridge.js and its selfcheck name vendor/male-cns/giant-fiber-circuit.json to ask whether the fly circuit is on the disk (the FLY BRAIN chip's availability probe); the file is not read, it is
    // looked for. A dependant by the substring rule's own test, the same kind as the three citations above, and listed because the fleet counts it.
    // UNNUMBERED (the fish round) -- 10 -> 11: tools/fishCircuit-selfcheck.mjs READS vendor/male-cns/giant-fiber-circuit.json, to hold that the vendored fish circuit has the fly circuit file's shape (the keys the baker reads); a real reader, and the only new one.
    "male-cns": Object.freeze([
        // 2027-01-02 (v4957) -- 120 -> 130, the fly clock's stages 20g and on: five runs and their gates read the clock circuit. Named by orreryEjecta-selfcheck.
        "tools/flyClockDepthRun.mjs",
        "tools/ship/flyClockDepth-selfcheck.mjs",
        "tools/flyClockOneRun.mjs",
        "tools/ship/flyClockOne-selfcheck.mjs",
        "tools/flyClockRepeatRun.mjs",
        "tools/ship/flyClockRepeat-selfcheck.mjs",
        "tools/flyClockSpreadRun.mjs",
        "tools/ship/flyClockSpread-selfcheck.mjs",
        "tools/flyClockTypesRun.mjs",
        "tools/ship/flyClockTypes-selfcheck.mjs",
        // 2027-01-01 (the chats' work joined for v4956): by name, off the gate; recorded by me, not on Keith's direction.
        "brain/flyClock.mjs",
        "brain/flySing.mjs",
        "brain/flySingPage.mjs",
        "tools/flyClockDayRun.mjs",
        "tools/flyClockOutRun.mjs",
        "tools/flyClockRun.mjs",
        "tools/flyClockShapeRun.mjs",
        "tools/flySingCut.mjs",
        "tools/flySingRun.mjs",
        "tools/ship/flyAdapt-selfcheck.mjs",
        "tools/ship/flyBlind-selfcheck.mjs",
        "tools/ship/flyClock-selfcheck.mjs",
        "tools/ship/flyClockDay-selfcheck.mjs",
        "tools/ship/flyClockOut-selfcheck.mjs",
        "tools/ship/flyClockShape-selfcheck.mjs",
        "tools/ship/flySing-selfcheck.mjs",
        "tools/ship/flySingPage-selfcheck.mjs",
        // 2026-12-29 (the chats' work merged for a test version): by name, off the gate.
        "tools/ship/flyHard-selfcheck.mjs",
        "ai-bridge/subAquariumBridge-selfcheck.mjs",
        "ai-bridge/subAquariumBridge.js",
        "brain/gunnerPolicy-selfcheck.mjs",
        "fly-connectome.html",
        "tools/bakeGfcTopology.mjs",
        "tools/fishCircuit-selfcheck.mjs",
        "tools/maleCnsBake.mjs",
        "tools/maleCnsLoader-selfcheck.mjs",
        "tools/ship/drivePolicy-selfcheck.mjs",
        "tools/ship/flyConnectomePage-selfcheck.mjs",
        "tools/ship/pilotPolicy-selfcheck.mjs",
        // v4932 -- THREE ARRIVED with the merge of claude/inspiring-mayer-9mdcut (named by orreryEjecta-selfcheck): the stealth line's fly looming model gate and two of its run scripts read the Giant Fiber's visual circuit.
        "brain/flyEmdLplc2Gf-selfcheck.mjs",
        "brain/openItems1-run.mjs",
        "brain/stealthRound3-run.mjs",
        // UNNUMBERED (v4933) -- SIX ARRIVALS, BY NAME: the five fly pathways' gates and the gunner seat's (flySteering, flyTracking, helmCompassPolicy, helmSteerPolicy, maleCnsCircuits, seatTrackGunner), each reading the male-cns circuits.
        "brain/flySteering-selfcheck.mjs",
        "brain/flyTracking-selfcheck.mjs",
        "brain/helmCompassPolicy-selfcheck.mjs",
        "brain/helmSteerPolicy-selfcheck.mjs",
        "brain/maleCnsCircuits-selfcheck.mjs",
        "brain/seatTrackGunner-selfcheck.mjs",
        // v4936 -- ELEVEN ARRIVED with the fly line shipped in the publish merge (named by orreryEjecta-selfcheck): the compass and mushroom body rounds' two topology bakers,
        // their gates and commands, and the three male-cns circuit gates (compass ring, mushroom body, projection neurons onto Kenyon cells), each reading a vendored circuit file.
        "tools/bakeCompassRingTopology.mjs",
        "tools/bakeGfVisualTopology.mjs",
        "tools/ship/flyCompass-selfcheck.mjs",
        "tools/ship/flyEscapeVision-selfcheck.mjs",
        "tools/ship/flyMushroom-selfcheck.mjs",
        "tools/ship/flyMushroom.mjs",
        "tools/ship/flyMushroomOdours-selfcheck.mjs",
        // 2026-12-14 (the fly-eye branch, before its ship) -- 35 -> 37: tools/ship/flyEyeLattice.mjs READS vendor/male-cns/giant-fiber-visual-retinotopy.json (the LPLC2 units at the
        // lattice positions, its RETINO path) and its gate holds the 57 units read from it; a real read in both.
        "tools/ship/flyEyeLattice.mjs",
        "tools/ship/flyEyeLattice-selfcheck.mjs",
        "tools/ship/flyMushroomOdours.mjs",
        "tools/ship/maleCnsCompassRing-selfcheck.mjs",
        "tools/ship/maleCnsMushroomBody-selfcheck.mjs",
        "tools/ship/maleCnsPnKc-selfcheck.mjs",
        // 2026-11-30 -- TWO ARRIVED with this line's LPLC2 population round (named by orreryEjecta-selfcheck): its gate and its command read giant-fiber-visual-retinotopy.json.
        "brain/lplc2Population-selfcheck.mjs",
        "tools/ship/takeLplc2Population.mjs",
        // 2026-11-30 -- TWO ARRIVED with the lattice calibration (Part 46 of brain/FLY_RETINOTOPY_RF_WIP.md): its gate reads eye-lattice-landmarks.json, and its command reads that and giant-fiber-visual-retinotopy.json.
        "brain/flyLatticeCalibration-selfcheck.mjs",
        "tools/ship/takeFlyLatticeCalibration.mjs",
        // v4948 -- 37 -> 38, ONE ARRIVED (named by orreryEjecta-selfcheck in afterVerdict): line B's take script, lifted from claude/epic-cori-2hm1my with
        // takeLplc2Population's preamble, reads giant-fiber-visual-retinotopy.json the same way. Its gate does not read the body.
        "tools/ship/takeLplc2PopulationB.mjs",
        // 2026-12-23 (branches merged): the fly day's stages 5 to 12a and the ear (claude/swek-engine-upgrade-ugijhw), read off the fleet scan.
        "brain/flyDayDirection.mjs",
        "brain/flyDayEscape.mjs",
        "brain/flyDayForage.mjs",
        "brain/flyEar.mjs",
        "brain/flyJoOut.mjs",
        "fly-day.html",
        "tools/flyDayBinocularRun.mjs",
        "tools/flyDayCpuDayRun.mjs",
        "tools/flyDayCpuRun.mjs",
        "tools/flyDayDirectionRun.mjs",
        "tools/flyDayStealthRun.mjs",
        "tools/flyEarSweep.mjs",
        "tools/flyJoOutSweep.mjs",
        "tools/ship/flyDayBinocular-selfcheck.mjs",
        "tools/ship/flyDayCpuDay-selfcheck.mjs",
        "tools/ship/flyDayDirection-selfcheck.mjs",
        "tools/ship/flyDayEscape-selfcheck.mjs",
        "tools/ship/flyDayRun-selfcheck.mjs",
        "tools/ship/flyDayStealth-selfcheck.mjs",
        "tools/ship/flyEar-selfcheck.mjs",
        "tools/ship/flyJoOut-selfcheck.mjs",
        // 2026-12-23: the fly day's song (stage 12b) and its gate.
        "brain/flyDaySong.mjs",
        "tools/ship/flyDaySong-selfcheck.mjs",
        // 2026-12-25 -- 61 -> 67, with the rain garden (named by orreryEjecta-selfcheck): its page reads the looming cells' places and the Kenyon cells, four gates and one command read a circuit file each.
        "rain-garden.html",
        "rain-garden-flight.html",
        // 2027-01-01 (alien plants in the rain garden) -- 119 -> 120: their gate reads the circuit files the roaming fly is made of. Named by orreryEjecta-selfcheck.
        "tools/ship/gardenAliens-selfcheck.mjs",
        // 2027-01-01 (v4956) -- 115 -> 119, the fly clock's stages 20e and 20f: two runs and their gates read the clock circuit. Named by orreryEjecta-selfcheck.
        "tools/flyClockCarveRun.mjs",
        "tools/flyClockNightRun.mjs",
        "tools/ship/flyClockCarve-selfcheck.mjs",
        "tools/ship/flyClockNight-selfcheck.mjs",
        // 2026-12-30 -- stage 19d, the meal: the sugar circuit, its cutter, its run and its gate
        "brain/flyMeal.mjs",
        "tools/flyMealCut.mjs",
        "tools/flyMealRun.mjs",
        "tools/ship/flyMeal-selfcheck.mjs",
        "tools/ship/flyBothEyes-selfcheck.mjs",
        "tools/ship/flyMirror-selfcheck.mjs",
        "tools/ship/flyRoam-selfcheck.mjs",
        "tools/ship/flyRoamLooks-selfcheck.mjs",
        "tools/ship/flyRoamRun.mjs",
        // 2026-12-27 -- 83 -> 84: the gate of the calm fly's hard cases (section 22), which reads the Kenyon cells as flyRoam's does. Named by orreryEjecta-selfcheck.
        // 2026-12-27 (the rain garden at real speed) -- 84 -> 86: two gates that hold the garden's quick steps read the LPLC2 places the page reads.
        "tools/ship/flyQuickEye-selfcheck.mjs",
        "tools/ship/treeAhead-selfcheck.mjs",
        // 2026-12-26 (every open branch merged for one publish) -- 67 -> 83, the fly day's stages 12 to 19 (courtship, the Giant Fibers' two-step check, the jump's motor end, wind from the antenna, sugar and
        // bitter): five modules that hold a circuit file's path, their five mutation sweeps and six gates. dependantsOf run, not typed.
        "brain/flyDayCourt.mjs",
        "brain/flyGfJump.mjs",
        "brain/flyGfTwoStep.mjs",
        "brain/flyTaste.mjs",
        "brain/flyWindAnt.mjs",
        "tools/flyDayCourtSweep.mjs",
        "tools/flyGfJumpSweep.mjs",
        "tools/flyGfTwoStepSweep.mjs",
        "tools/flyTasteLoop.mjs",
        "tools/flyTasteSweep.mjs",
        "tools/flyWindAntSweep.mjs",
        "tools/ship/flyDayCourt-selfcheck.mjs",
        "tools/ship/flyDayCourtPage-selfcheck.mjs",
        "tools/ship/flyGfJump-selfcheck.mjs",
        "tools/ship/flyGfTwoStep-selfcheck.mjs",
        "tools/ship/flyTaste-selfcheck.mjs",
        "tools/ship/flyWindAnt-selfcheck.mjs",
        // 2027-01-01 (the looming cells' rounds, Parts 161 to 207) -- 92 -> 97: three commands that read the cells' places or synapses, and Part 207's command and gate. Named by orreryEjecta-selfcheck.
        "brain/lplc2Drives-selfcheck.mjs",
        "tools/ship/takeLplc2Drives.mjs",
        "tools/ship/takeLplc2Eye.mjs",
        "tools/ship/takeLplc2Layout.mjs",
        "tools/ship/takeLplc2Li17.mjs",   // Part 209, the same day: 97 -> 98
        "tools/ship/takeLplc2Weight.mjs",
    ]),
    // v4936 -- vendor/santon2025 (Santon et al. 2025's crab treadmill data) arrived with no entry, which importPosition-selfcheck's "every vendored body has an entry"
    // turned red on. dependantsOf run, not typed: the stealth line's three crab aggregation scripts read Treadmill_data.csv.
    "santon2025": Object.freeze([
        "brain/crabGain32Agg.mjs",
        "brain/crabReadout31Agg.mjs",
        "brain/crabTexture33Agg.mjs",
        // v4939 -- SIXTEEN ARRIVED with the stealth line merged at v4939 (named by orreryEjecta-selfcheck, dependantsOf run, not typed): the aggregation scripts of crab rounds 34 to 54 each read Treadmill_data.csv.
        "brain/crabCV35Agg.mjs",
        "brain/crabCV36Agg.mjs",
        "brain/crabCV37Agg.mjs",
        "brain/crabCV38Agg.mjs",
        "brain/crabCV40Agg.mjs",
        "brain/crabCV41Agg.mjs",
        "brain/crabCV45Agg.mjs",
        "brain/crabCV50Agg.mjs",
        "brain/crabCV5152Agg.mjs",
        "brain/crabCV5354Agg.mjs",
        "brain/crabExp44Agg.mjs",
        "brain/crabGrid43Agg.mjs",
        "brain/crabMotionTex39Agg.mjs",
        "brain/crabOrder42Agg.mjs",
        "brain/crabPolarity49Agg.mjs",
        "brain/crabTexture34Agg.mjs",
        // v4942 -- TWO ARRIVED with the crab threshold line (claude/inspiring-mayer-9mdcut, rounds 55-58) merged at v4942, named by orreryEjecta-selfcheck in step 4b's run (dependantsOf run, not typed): the aggregation scripts of rounds 55-56 and 57-58 read Treadmill_data.csv.
        "brain/crabCV5556Agg.mjs",
        "brain/crabCV5758Agg.mjs",
        // v4943 -- ONE ARRIVED with the stealth line's rounds 59-61 merged at v4943 (named by orreryEjecta-selfcheck): their aggregation script reads the vendored data.
        "brain/crabCV61Agg.mjs",
        // v4944 -- TWO ARRIVED with the crab line's rounds 62-63 merged at v4944 (named by orreryEjecta-selfcheck in step 4b's run; each reads Treadmill_data.csv).
        "brain/crabCV62Agg.mjs",
        "brain/crabGraded63Agg.mjs",
        // v4945 -- ONE ARRIVED with the crab line's round 64 merged at v4945 (claude/inspiring-mayer-9mdcut; named by orreryEjecta-selfcheck in step 4b's run, dependantsOf run, not typed): its aggregation script reads Treadmill_data.csv.
        "brain/crabOffsets64Agg.mjs",
    ]),
    // v4939 -- vendor/abyssal-garden and vendor/atlantis (noniv's two WebGPU pages, MIT) arrived with the garden lifts merged at v4939, with no entry; dependantsOf run, not typed. The sea ambience's gate reads the
    // garden's music source; the atlantis patch library reads every vendored file (its DIR is written joined so this scan can see it).
    "abyssal-garden": Object.freeze([
        "audio/seaAmbience-selfcheck.mjs",
    ]),
    "atlantis": Object.freeze([
        "tools/ship/atlantisPatch.mjs",
    ]),
    // UNNUMBERED (the fish round) -- vendor/zebrafish arrived (the Fish1 TEN-analysis core, baked circuit JSON) with no entry, which importPosition-selfcheck's "every vendored body has an entry" turned red on. The list is dependantsOf() over
    // engineSources(), run, not typed: the command that writes it (tools/fishCircuit.mjs) and three files that read it (the fish circuit's gate, the fish pilot's gate, the aquarium bridge's gate, which writes a temp tree with a vendor/zebrafish/ in it).
    // v4898 -- RE-TAKEN 4 -> 8 at the merge of the submarine branches (dependantsOf over the swept files, run): the hindbrain-integrator command (tools/fishHmi.mjs), the rung-3 trainer and its gate, and the circuit pilot's gate now read the baked circuit.
    "zebrafish": Object.freeze([
        "ai-bridge/subAquariumBridge-selfcheck.mjs",
        "brain/pilotSubCircuit-selfcheck.mjs",
        "brain/pilotSubFish-selfcheck.mjs",
        "tools/fishCircuit-selfcheck.mjs",
        "tools/fishCircuit.mjs",
        "tools/fishHmi.mjs",
        // 2026-12-24 -- the fish of Avatar Town's pond (its gate, its trainer and the page's brains), ARRIVED named by orreryEjecta-selfcheck.
        "tools/ship/townFish-selfcheck.mjs",
        // 2026-12-25 -- Town TV: its gate lets the pond's fish into the picture with its own brain.
        "tools/ship/townTv-selfcheck.mjs",
        "tools/ship/trainSubCircuits-selfcheck.mjs",
        "tools/ship/trainSubCircuits.mjs",
        "tools/ship/trainTownFish.mjs",
        "ui/townBrains.mjs",
    ]),
    // v4898 -- vendor/hemibrain (the fly central-complex heading loop) arrived at the merge with no entry; its four dependants, dependantsOf run, not typed: the exporter (tools/flyCx.mjs), the rung-4a trainer and its gate, and the stateful pilot's gate.
    "hemibrain": Object.freeze([
        "brain/pilotSubCircuitState-selfcheck.mjs",
        // v4905 -- the piece 4 trainer reads the vendored circuit (CIRCUIT_FILE), ARRIVED named by orreryEjecta-selfcheck.
        "tools/ship/trainNeedsCircuit.mjs",
        "tools/ship/trainSubState-selfcheck.mjs",
        "tools/ship/trainSubState.mjs",
        // v4901 -- the aquarium page loads the hemibrain-backed pilots (named by the sub-aquarium round).
        "sub-aquarium.html",
        // v4929 -- tools/flyCx.mjs is GONE and tools/flyCxLib.mjs and tools/flyCx-selfcheck.mjs ARRIVED (named by orreryEjecta-selfcheck): the steering readout moved the heading loop's file name from the command into the
        //   library's circuit table (CIRCUITS.headingLoop.out), and the gate now names both vendored files. The command still writes the body; it reads the name from the library.
        "tools/flyCx-selfcheck.mjs",
        "tools/flyCxLib.mjs",
        // v4912 -- ARRIVED with the merge of the sub-aquarium, needs and plain-net lines (named by orreryEjecta-selfcheck): the aquarium core and sim gates, the brain panel gate, the stateful pilot's file library, its gate, and the tank fly bench.
        "ai-bridge/subAquariumCore-selfcheck.mjs",
        "render/brainPanel-selfcheck.mjs",
        "render/subAquariumFlyCx-selfcheck.mjs",
        "render/subAquariumSim-selfcheck.mjs",
        "tools/ship/flyCxPilotFile-selfcheck.mjs",
        "tools/ship/flyCxPilotFile.mjs",
        "tools/tankFlyCxBench.mjs",
        // 2026-11-08 -- THREE ARRIVED with the merge of claude/wizardly-einstein-wr30pd (the head-to-head line, at d4615eea; named by orreryEjecta-selfcheck): the round H4 gate and its command, and the H8 command, each of which loads the vendored circuit to fly the fly's arms.
        "tools/ship/headToHead4-selfcheck.mjs",
        "tools/ship/headToHead4Cmd.mjs",
        "tools/ship/headToHead8Cmd.mjs",
        // v4922 -- NINE ARRIVED with this round (named by orreryEjecta-selfcheck): the switchboard page and its command load the stateful fly (brain/lesionFlyCx.mjs), the fly's lesion gate, the reservoir kernel's gate and rig command, the left-side lesion round's gate and command, rung 4a v6's gate, and the switchboard view's gate (it checks the page loads the circuit).
        "brain/lesionFlyCx-selfcheck.mjs",
        "brain/reservoirGpu-selfcheck.mjs",
        "render/switchboardView-selfcheck.mjs",
        "switchboard.html",
        "tools/ship/lesionLeftSide-selfcheck.mjs",
        "tools/ship/lesionLeftSideCmd.mjs",
        "tools/ship/takeReservoirGpu.mjs",
        "tools/ship/takeSwitchboard.mjs",
        "tools/subReservoirV6-selfcheck.mjs",
        // v4926 -- TWO ARRIVED with this round (named by orreryEjecta-selfcheck): the GPU reservoir pilot's gate and the lateness study each read the vendored heading loop (vendor/hemibrain/hemibrain-cx-heading-loop.json) to build the circuit they fly.
        "brain/reservoirPilotGpu-selfcheck.mjs",
        "tools/ship/latenessStudy.mjs",
        // v4932 -- ONE ARRIVED with the merge of claude/inspiring-mayer-9mdcut (named by orreryEjecta-selfcheck): the kinds module's gate loads the hemibrain-backed fly kind it registers.
        "render/subAquariumKinds-selfcheck.mjs",
    ]),
    // v4898 -- vendor/zebrafish-vestibular is a PAPER-ONLY body: the supplementary files of an article, read by no source file (dependantsOf returns []), which is a measurement and not an omission.
    // v4906 -- ONE DEPENDANT ARRIVED: tools/fishVestibularCircuit.mjs reads the supplementary spreadsheets (the rung 4b extraction), so the body is no longer reached by nothing. It is still DATA and holds no code on disk.
    "zebrafish-vestibular": Object.freeze([
        "tools/fishVestibularCircuit.mjs",
    ]),
    // v4947 -- vendor/drerup2025 (Drerup et al. 2025's crab after-effect data) arrived with the stealth line's round 103 and no entry, which importPosition-selfcheck's "every vendored body has an entry" turned red on.
    // dependantsOf run, not typed: NONE. Its two readers are Python (tools/segmentOrder103Agg.py, tools/causticMove104Agg.py), which no import walk reads, so it is DATA_ONLY like zebrafish-vestibular at v4898.
    "drerup2025": Object.freeze([]),
    // vendor/mikktspace is xatlas's shape: a C reference oracle, compiled on demand by its one dependant to grade
    // physics/mesh/mikktSpace.mjs. The substring rule sees NONE -- the path is built with path.join -- which is the
    // v4410 case this record exists for, and the positional rule's `joined` kind is what finds it.
    "mikktspace": Object.freeze([
        "tools/mesh/mikktRef.mjs",
    ]),
    // v4950 -- vendor/hyparquet and vendor/hyparquet-compressors arrived with the fly-brain branch (the H142 loader of the FlyWire parquet files), and neither had an entry, which importPosition-selfcheck and
    // orreryEjecta-selfcheck named at the step-4b grade, each body by name. Measured with this module's own dependantsOf over the merged tree, every hit an import (importPosition's census: 3 import, 0 of the other kinds):
    // brain/flywireData.mjs imports hyparquet; fly-brain.html and the head-to-head gate import hyparquet-compressors. Recorded here, not excused.
    "hyparquet": Object.freeze([
        "brain/flywireData.mjs",
        // 2026-12-23: named by path in the orphan register, which is a mention and not a load; the scan counts it as it does for krbn, snowflow and web-ocean.
        "tools/ship/orphanSets.mjs",
        // 2026-12-26: named by path in the taste gate's list of the files its runner hashes, which is a mention and not a load; the scan counts it as it does the line above.
        "tools/ship/flyTaste-selfcheck.mjs",
    ]),
    "hyparquet-compressors": Object.freeze([
        "fly-brain.html",
        "tools/ship/headToHead142-selfcheck.mjs",
    ]),
    // UNNUMBERED (fly day stage 11b, brain/FLY_DAY_DEMO_WIP.md section 20) -- vendor/plume arrived (a small copy of a measured odour plume, one gzipped file), which importPosition-selfcheck's "every vendored body has an entry" named.
    // dependantsOf run, not typed: the module that holds its path and both sha256s, through which node's tool and the page load it, and the stage's two gates, which name the file. It is data, and holds no
    // code on disk.
    "plume": Object.freeze([
        "brain/flyPlumeCopy.mjs",
        "tools/ship/flyDayPlume-selfcheck.mjs",
        "tools/ship/flyDayRun-selfcheck.mjs",
        // 2026-12-26 -- two more gates of the same line: a learned smell choosing between two plumes (stage 15), and the walk with wind from the antenna (stage 17). dependantsOf run, not typed.
        "tools/ship/flyDayLearnedPlume-selfcheck.mjs",
        "tools/ship/flyWindWalk-selfcheck.mjs",
    ]),
    // 2026-12-26 -- vendor/papers-stage17 is the fourth PAPER-ONLY body: one PROVENANCE.md that names four papers with their sizes, pages and hashes, and holds none of them. The registration it was written for
    // (brain/FLY_DAY_DEMO_WIP.md 30.2) names this path, and one gate reads the list back. dependantsOf run, not typed.
    "papers-stage17": Object.freeze([
        "tools/ship/flyWindAnt-selfcheck.mjs",
    ]),
    // 2026-12-21 -- vendor/openultron (codewithnitish01/openultron's neural orb, Apache-2.0) arrived as the "ultron"
    // avatar choice. Its importers: the page that draws it, its gate, and orreryAuthor's gate (its LICENSE is that gate's Apache fixture). ui/openUltronDrive.mjs names the directory
    // only in a comment, which the scan strips, so it is not one. Read off this gate.
    // 2026-12-21 -- vendor/nightglass-afterstrike (kevintngo/nightglass-afterstrike, MIT): bomber.html's Afterstrike effects, and their gate.
    "nightglass-afterstrike": Object.freeze([
        "bomber.html",
        "tools/ship/afterstrikeBomber-selfcheck.mjs",
    ]),
    // 2026-12-22 -- vendor/handcraft and vendor/emotes (kevintngo, MIT): the hand motions and the character of finger-layer.html, and their gate.
    "handcraft": Object.freeze([
        "finger-layer.html",
        "render/fingerLayer.mjs",
        "tools/ship/fingerLayer-selfcheck.mjs",
        "render/handPose.mjs",
        "tools/ship/handPose-selfcheck.mjs",
        "render/armPose.mjs",
        "tools/ship/fingerspell-selfcheck.mjs",
    ]),
    "emotes": Object.freeze([
        // 2026-12-29 (the chats' work merged for a test version): by name, off the gate.
        "tools/ship/townMoves-selfcheck.mjs",
        // 2026-12-24 -- the avatar pages and their gates, and the words in the air of Gauges 3000. Read off this gate.
        "avatar-touch.html",
        "avatar-town.html",
        "make-avatar.html",
        "tools/ship/makeAvatar-selfcheck.mjs",
        "tools/ship/paintGlb-selfcheck.mjs",
        "tools/ship/solidMaterials-selfcheck.mjs",
        // 2026-12-24 -- the two avatars that talk, and the page that rigs a model with no skeleton.
        "avatar-duet.html",
        "rig-avatar.html",
        "tools/ship/avatarDuet-selfcheck.mjs",
        "tools/ship/humanoidRig-selfcheck.mjs",
        "finger-layer.html",
        "tools/ship/fingerLayer-selfcheck.mjs",
        "tools/ship/handPose-selfcheck.mjs",
        "fingerspell.html",
        "tools/ship/fingerspell-selfcheck.mjs",
        "tools/ship/letterReader-selfcheck.mjs",
        "tools/ship/handGrab-selfcheck.mjs",
        // 2026-12-23: the avatars that answer the AI; the rigged person is this pack's.
        "tools/ship/avatarBodies-selfcheck.mjs",
        "tools/ship/avatarVoice-selfcheck.mjs",
        // 2026-12-24 -- the camera an avatar holds: its gate moves the rigged person's arm.
        "tools/ship/townCamera-selfcheck.mjs",
        // 2026-12-25 -- the pair of hands seen in a headset is cut from the rigged person.
        "tools/ship/townHands-selfcheck.mjs",
        // 2026-12-25 -- Town TV: its gate lets the rigged person walk, who came without a walk.
        "tools/ship/townTv-selfcheck.mjs",
        "ui/avatarOrientation.js",
        "ui/avatarSwitch.js",
    ]),
    // 2026-12-23 -- vendor/visi (joshkim456/visi's face, MIT) arrived as the "visi" avatar choice: the page that draws it, and its gate.
    "visi": Object.freeze([
        "tools/ship/visiAvatar-selfcheck.mjs",
        "visi-avatar.html",
        // 2026-12-23: the gate of the look the AI names.
        "tools/ship/aiFeeling-selfcheck.mjs",
        // 2026-12-23: the gate of the avatars' mouths.
        "tools/ship/avatarVoice-selfcheck.mjs",
    ]),
    // 2027-01-02, later -- vendor/procthreetree (SamG-Coder/ProcThreeTree, MIT): eight trees grown with it, for the two towns, with their gate and the tool that grew them.
    "procthreetree": Object.freeze([
        "render/townWood.mjs",
        "tools/ship/townWood-selfcheck.mjs",
        "tools/trees/bakeTrees.mjs",
    ]),
    // 2027-01-02 -- vendor/cloud-lab (lovisdotio/cloud-lab, clouds marched in a shader, MIT) arrived for the sky over the two towns, with its gate.
    "cloud-lab": Object.freeze([
        "tools/ship/cloudLabSky-selfcheck.mjs",
        "ui/cloudLabSky.mjs",
        "ui/cloudLabWorker.mjs",
    ]),
    // 2026-12-31 -- vendor/astrobotany (AdamJSturrock/AstrobotanyJS, plants from a seed, MIT) arrived for the garden in Avatar Town and the plant page.
    "astrobotany": Object.freeze([
        "alien-plants.html",
        "world/plantForge.mjs",
    ]),
    // 2026-12-24 -- vendor/flybody (TuragaLab/flybody's fruit fly, Apache-2.0) arrived as the "flyreal" avatar choice: the switch that looks for it, the tool that packs it, and two of its gates.
    // The page's own loader (ui/flyRealStage.mjs) takes the folder as a parameter, which this scan does not count, and the skeleton and skin modules only name it in their comments.
    "flybody": Object.freeze([
        // 2027-01-01: the lighter, flying and quicker lifelike fly's gates and packer, by name, off the gate; recorded by me, not on Keith's direction.
        "tools/ship/flyRealFirst-selfcheck.mjs",
        "tools/ship/flyRealSplit-selfcheck.mjs",
        "tools/ship/flyRealThin-selfcheck.mjs",
        "tools/ship/flyRealThinBake.mjs",
        // 2026-12-29 (the chats' work merged for a test version): by name, off the gate.
        "ai-bridge/phoneDoor.js",
        "tools/ship/flyDoomBodyBake.mjs",
        "tools/ship/flyGun-selfcheck.mjs",
        "tools/ship/flyHeadBake.mjs",
        "tools/ship/flyQuakeRide-selfcheck.mjs",
        "tools/ship/flyRide-selfcheck.mjs",
        "tools/ship/roomFly-selfcheck.mjs",
        "tools/ship/roomFlyHere-selfcheck.mjs",
        "tools/ship/townFlyStand-selfcheck.mjs",
        "ui/flyQuake.js",
        "world/flyAliveWorker.mjs",
        "world/roomFlyWorker.mjs",
        "world/townFlyStandWorker.mjs",
        "tools/ship/flyReal-selfcheck.mjs",
        "tools/ship/flyRealBake.mjs",
        // 2026-12-25 -- the gate of the male, who is made from the same two files (recorded by me, not on Keith's direction).
        "tools/ship/flyRealMale-selfcheck.mjs",
        "tools/ship/flyRealRun-selfcheck.mjs",
        "ui/avatarSwitch.js",
    ]),
    // 2026-12-29 -- vendor/opencities (william-wei-zhu/opencities' three.js loader, MIT) arrived for bomber-city.html: the module that puts a city under the bomber, and its gate.
    // 2026-12-27, recorded 2026-12-29: vendor/firing-order (Meenic/firing-order, MIT), the sound of the town's car and of the aircraft: what bakes it, and its two gates.
    "firing-order": Object.freeze([
        "tools/ship/engineBake.mjs",
        "tools/ship/planeEngines-selfcheck.mjs",
        "tools/ship/townEngine-selfcheck.mjs",
    ]),
    "opencities": Object.freeze([
        "render/bomberCity.mjs",
        "tools/ship/bomberCity-selfcheck.mjs",
    ]),
    "openultron": Object.freeze([
        "openultron-orb.html",
        "tools/ship/openUltronOrb-selfcheck.mjs",
        "tools/ship/orreryAuthor-selfcheck.mjs",   // reads vendor/openultron/LICENSE as the Apache-2.0 fixture for holderFrom's terms rule
    ]),
});

/** DERIVED from the list above, never typed. The old EJECTA_BASELINE shape, for readers that want a count. */
export const EJECTA_BASELINE = Object.freeze(Object.fromEntries(
    Object.entries(DEPENDANTS_AT_V4410).map(([k, v]) => [k, v.length])));

/** The four that are paperwork rather than payload, named so a rise or a fall is visible. */
export const PAPER_ONLY_BODIES = Object.freeze(["grass", "keyhunt", "papers-stage17", "slug"]);   // 2026-12-26: +papers-stage17, a list of four papers read for the fly day
/** v4898 -- bodies that hold DATA and no code, reached by no source file: zebrafish-vestibular is the supplementary tables (two spreadsheets, a zip) of an article, which a gate may read one day but no file in the tree does. They are payload, so they are not PAPER_ONLY_BODIES, and they are not code, so the "no vendored code nothing reaches" claim survives; the gate checks the second half against the disk. */
export const DATA_ONLY_BODIES = Object.freeze(["zebrafish-vestibular", "drerup2025"]);   // v4947: +drerup2025 (two CSVs and a README; read only by Python aggregators)

/**
 * Every directory named `vendor` in the tree, not just the top-level one.
 *
 * *** world/orrery.mjs's scanner reads path.join(engineRoot, "vendor") AND NOTHING ELSE, *** so ui/vendor/
 * has been invisible to it since the directory was created. v4263 found Kazuhiko Arase's 2,237-line QR
 * generator sitting there, out of licence compliance, in a folder literally called vendor.
 */
export function vendorDirs(engineRoot, readdir, join) {
    const found = [];
    const walk = (dir, rel) => {
        let entries = [];
        try { entries = readdir(dir); } catch { return; }
        for (const e of entries) {
            if (!e.isDirectory()) continue;
            if (/^(node_modules|\.git|GPU_Assets|demos_code)$/.test(e.name)) continue;
            const child = join(dir, e.name), childRel = rel ? rel + "/" + e.name : e.name;
            if (e.name === "vendor") { found.push(childRel); continue; }   // do not recurse INTO a vendor dir
            walk(child, childRel);
        }
    };
    walk(engineRoot, "");
    return found.sort();
}

/** A body's mass for drawing: code only. Paper-only bodies get zero, which is the honest radius. */
export const massOf = (body) => substance(body).codeBytes;
