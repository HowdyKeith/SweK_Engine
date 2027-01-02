// WebGLEngine/render/colourReach.mjs -- v4424
//
// *** v4421 SAID THE POPULATION WAS SMALL. THAT WAS A CLAIM ABOUT DRAW SITES, AND I GENERALISED IT TO
// COLOURS. KEITH NAMED THREE EFFECTS AND THE DETECTOR COULD NOT SEE ANY OF THEM. ***
//
// v4412 built render/fireColour.mjs to answer "what colour is fire at heat h" and its SOURCES table holds
// NAMED RAMP FUNCTIONS -- {file, symbol, sample}. v4421 added the fifth entry after finding a colour typed
// into a draw call, and asked how many more there were. It answered with this detector:
//
//     files that call gl.blendFunc(..., gl.ONE)      -- 12 in the tree
//
// and concluded, in ev/shipDebris.mjs's own header: "the population is SMALL and it is named rather than
// guessed at". *** THAT SENTENCE IS TRUE OF DRAW SITES AND FALSE OF COLOURS, *** and the difference is a whole
// mechanism: an effect that hands a colour to a SHARED PARTICLE SYSTEM never calls blendFunc at all. Keith
// asked about fireworks, plasma and lightning. All three are exactly that shape:
//
//     world/fireworkShell.mjs     blendFunc calls: 0
//     world/kaijuAttackFx.js      blendFunc calls: 0     8 distinct inline colour literals
//     ui/pageFxOverlay.js         blendFunc calls: 0     and NO GATE OF ANY KIND
//
// ---- THE POPULATION, RE-TAKEN WITH A DETECTOR THAT LOOKS FOR COLOURS RATHER THAN FOR DRAWING ---------------
//
//     KIND                                                        files
//     A  a NAMED ramp function, which fireColour can hold             5   (its whole SOURCES table)
//     B  a literal colour inside an additive DRAW call               13   (v4421's detector)
//     C  a literal colour naming a colour for something else         77
//
//     files in BOTH B and C                                           0
//     of C, files that also talk about HOT effects                   20
//
// *** THOSE NUMBERS ARE THE MODULE'S OWN PREDICATES, NOT MY SHELL SWEEP, AND THE TWO DISAGREED. *** The first
// draft of this header said 12 and 87, measured with grep from a terminal; census() below says 13 and 75
// because it EXCLUDES gates and vendor and the ad-hoc greps did not. A census whose headline numbers come
// from a different reader than its code is two censuses, and the round whose whole subject is a detector's
// reach is the worst possible place to keep one. Every number here is now produced by KINDS above.
//
// The frozen list was worse: it was pasted from a terminal `head -16` and the real count is 29. A LIST
// TRUNCATED BY A PAGER IS NOT A MEASUREMENT, and it would have ratcheted thirteen real files into invisibility.
//
// *** ZERO OVERLAP. *** The two mechanisms do not share a single file, which is why one detector reported the
// other's population as absent rather than as small. This is v4413's substring rule that could not see a path
// built by path.join, one more time -- and it is the third round running in which the instrument's REACH, not
// its arithmetic, was the thing that was wrong.
//
// ---- WHAT THIS ROUND DOES AND DOES NOT DO -------------------------------------------------------------------
//
// IT DOES NOT REGISTER 87 FILES. A colour literal is not a fire: most of those 87 are weather, water, chess
// pieces, biome tints and UI. Registering them would turn a census with a question into a list with none.
//
// What it does is make the REACH itself measurable and ratcheted: HOT_UNREGISTERED below is the frozen list of
// files that both name a literal colour AND talk about fire, plasma, lightning, fireworks, sparks, embers or
// explosions -- the ones a fire census would want and does not have. The gate re-derives that list every run
// and refuses to let it grow silently. A NUMBER THAT ONLY MOVES WHEN SOMEBODY EDITS THIS FILE IS THE ONLY KIND
// THAT MEANS ANYTHING, which is v4399's rule about count ratchets and v4413's about naming the arriving file.
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SOURCES } from "./fireColour.mjs";
import { SOURCE_EXT } from "../tools/ship/moduleRefs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Directories a colour census has no business walking. vendor is somebody else's palette. */
const SKIP = new Set(["node_modules", ".git", "vendor", "GPU_Assets"]);
const CODE = SOURCE_EXT;

export function walk(dir = ENG, out = []) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (SKIP.has(e.name)) continue;
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walk(full, out);
        else if (CODE.test(e.name)) out.push(full);
    }
    return out;
}

/**
 * *** THE THREE KINDS, AS PREDICATES OVER SOURCE, EACH NAMED AND EACH SEPARATELY WRONG IN A STATED WAY. ***
 *
 * `drawSite` is v4421's detector, KEPT rather than replaced: it is not a bad detector, it answers a different
 * question, and deleting it would lose the ability to show that the two populations do not overlap.
 */
export const KINDS = Object.freeze({
    // A file that blends additively itself -- it owns its draw call.
    drawSite: (src) => /blendFunc\([^)]*gl\.ONE\)/.test(src),
    // A file that names a literal colour for something else to draw. Both spellings the tree actually uses.
    // 2026-11-20 (backlog colour-reach-literal-predicate): an r, g, b triple followed by a `w:` field is an ACCUMULATOR (EASU's tap sums in fx/fsr/fsr.js,
    // the weight beside them is the tell), not a chosen colour, and is refused. The lookahead also stops the number backtracking to shed its last digit.
    literalColour: (src) => /color: \[[0-9]/.test(src) || /[^a-zA-Z]r: [0-9.]+, ?g: [0-9.]+, ?b: [0-9.]+(?![0-9.]|, ?w:)/.test(src),
    // A file that talks about a HOT effect. Crude and says so: it reads words, not behaviour, so it counts a
    // file that merely mentions fire and misses one that draws a flame without naming it.
    hot: (src) => (src.match(/fire|plasma|lightning|firework|spark|ember|explosion|flame/gi) || []).length >= 4,
});

/** Every file, tagged by kind. The census this file is about, taken from the tree rather than recorded. */
/**
 * *** COMMENTS ARE STRIPPED BEFORE ANY PREDICATE RUNS, AND THIS ROUND IS WHY. ***
 *
 * The first draft read raw source. It measured 13 draw sites -- and then WRITING THIS ROUND changed the
 * answer to 17, because main.js's version comment, brain/brain.js's, tools/ship/gateSweep.mjs's ledger entry
 * and this file's own header all QUOTE the string `gl.blendFunc(..., gl.ONE)` while explaining the detector.
 * The census counted prose ABOUT the detector as instances OF it, and two of those files then showed up in
 * the "both kinds" overlap that the whole finding rests on being empty.
 *
 * *** A CENSUS THAT READS PROSE MEASURES ITS OWN CHANGELOG. *** This is commentFalsePass a third time in one
 * session -- v4421's gate was satisfied by the comment above the line it was checking, and here the
 * instrument was contaminated by the round that built it. The numbers below the fix are the ones that mean
 * anything; the 13/77 recorded before it were taken before the prose existed and would have drifted the
 * moment anybody described this file.
 */
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");

/** The census's own reading of a source: predicates applied to CODE, never to prose. Exported so the gate
 *  can show that the two differ on a file whose only mention of the pattern is a comment. */
export const countsAsDrawSite = (raw) => KINDS.drawSite(stripComments(raw));

export function census(root = ENG) {
    const rows = [];
    for (const f of walk(root)) {
        let raw = "";
        try { raw = fs.readFileSync(f, "utf8"); } catch { continue; }
        const src = stripComments(raw);
        const rel = path.relative(root, f).replace(/\\/g, "/");
        if (/-selfcheck\.mjs$/.test(rel)) continue;   // a gate that mentions a colour is not an effect
        const draw = KINDS.drawSite(src), lit = KINDS.literalColour(src), hot = KINDS.hot(src);
        if (draw || lit) rows.push({ file: rel, draw, literal: lit, hot });
    }
    return rows;
}

/** The files a FIRE colour census would want: they name a literal colour and they talk about hot things. */
export const hotUnregistered = (rows = census()) => {
    const named = new Set(SOURCES.map((s) => s.file));
    return rows.filter((r) => r.literal && r.hot && !named.has(r.file)).map((r) => r.file).sort();
};

/**
 * *** THE RATCHET IS A LIST OF NAMES, NOT A COUNT. *** v4399's rule: a count drifts with the tree and cannot
 * say which entry moved, and v4413 spent two rounds working out by hand which file had arrived before
 * replacing its own count baseline with names. Frozen at v4424.
 */
export const HOT_UNREGISTERED = Object.freeze([
    "demos_code/aquarium.js",
    "demos_code/testfire_skirmish.js",
    "flight-gpu.html",
    "main.js",
    "main/creatures.mjs",   // 2026-12-30: this and the next moved out of main.js, their colours with them
    "main/kaiju.mjs",
    "phone.html",
    "render/particleEmitters.js",
    "simulation/AsteroidsDemo.js",
    "simulation/BotManager.js",
    "simulation/CivilizationManager.js",
    "simulation/DungeonDemo.js",
    "simulation/FPSShooter.js",
    "simulation/KaijuManager.js",
    "simulation/KaijuSandbox.js",
    "simulation/MissileCommandDemo.js",
    "simulation/OgreScenario.js",
    "simulation/ProjectileManager.js",
    "simulation/RagdollDismember.js",
    "simulation/WeaponSystem.js",
    "world/biomeAmbience.js",
    "world/kaijuAttackFx.js",
    // v4500: slug-fire.html -- a word filled with the Doom Fire through render/slugDevice.mjs. It says "fire" a dozen
    // times and names the HUD's hexes; its fire colours are render/doomFire.mjs's PALETTE bytes, not literals here.
    "slug-fire.html",
    // 2026-12-02 publish merge: battleship3d.html and sub-vs-ship3d.html -- claude/epic-cori-2hm1my lit their battles (?lights=1): every explosion, splash
    // and shell in flight a clustered point light, the searchlights and the ship's lamp spot lights, their colours literals; and both pages say
    // explosion, fire and flash enough to be hot by the word count. Light colours for render/clusteredLightsThree.mjs, not a fire palette.
    "battleship3d.html",
    "sub-vs-ship3d.html",
    // v4501: slug-morph.html -- its melt mode fills the glyph with the Doom Fire (the same HUD hexes as before; it was counted as a
    // literal-colour file at v4498 and now says "fire" enough to be a hot effect too).
    "slug-morph.html",
    // v4502: slug-ticker.html -- its napalm mode: fire-filled glyph bodies and a trail of fire puddles (the same HUD hexes; counted
    // as a literal-colour file at v4497 and now a hot effect by its words).
    "slug-ticker.html",
    // v4505: ascii-shape.html -- the shape-aware ASCII page, whose scene selector offers the Doom Fire; it says "fire"
    // enough times for the word count and names the HUD's hexes; the glyphs are drawn white-ish by luminance.
    "ascii-shape.html",
]);

/**
 * What v4424 measured. Re-take with: node render/colourReach-selfcheck.mjs
 * v4464: literalColourFiles 75 -> 76. The arrival is slug-device.html (v4460), whose legend names five hex colours
 * for the two backends' pictures; it draws nothing additively, so the overlap stays 0 and section 2 is untouched.
 * v4490: 76 -> 77. The arrival is slug-rig.html, whose table styles a row over the plan's 1.5 ms and its verdict lines with named hexes;
 * it draws its glyph wall through render/slugDevice.mjs and nothing additively, so the overlap stays 0.
 * v4491: 77 -> 78. The arrival is slug-curved.html (the same HUD as slug-device.html, the same hexes), drawing its
 * arcs through render/slugDevice.mjs and nothing additively; the overlap stays 0.
 * v4496: 78 -> 79. The arrival is slug-projective.html (slug-device.html's HUD hexes), drawing rotated and
 * perspective text through render/slugDevice.mjs and nothing additively; the overlap stays 0.
 * v4497: 79 -> 80. The arrival is slug-ticker.html (the same HUD hexes), glyph bodies through render/slugDevice.mjs,
 * nothing additively; the overlap stays 0.
 * v4498: 80 -> 81. The arrival is slug-morph.html (the same HUD hexes), one morphed glyph through render/slugDevice.mjs,
 * nothing additively; the overlap stays 0.
 * v4500: 81 -> 82. The arrival is slug-fire.html (the same HUD hexes plus a button face), a fire-filled word through
 * render/slugDevice.mjs's fill pipeline; the fire's palette lives in render/doomFire.mjs as bytes, not hex literals
 * on the page; nothing additively; the overlap stays 0.
 * v4505: 82 -> 83. The arrival is ascii-shape.html (the same HUD hexes), the shape-aware ASCII picks drawn through
 * render/slugDevice.mjs; nothing additively; the overlap stays 0.
 * v4506: 83 stays 83. water-2d.html arrived with the same HUD hexes and the detector does NOT count it (a first draft
 * raised the count to 84 and the gate measured 83); recorded so the next arrival is not blamed for a page that was
 * never in the population. Nothing additively; the overlap stays 0.
 * v4517: 83 -> 84. The arrival is render/voxelDevice.mjs, whose colourOf() names the grey [0.5, 0.5, 0.5] the renderer
 * falls back to for an unknown material id (voxelrenderer.js's own fallback, restated); every other colour it draws is
 * the registry's or the mesher's PALETTE. Nothing additively (the sandbox world is lit, not blended); the overlap stays 0.
 * v4518: 84 -> 85. The arrival is render/voxelDeviceEdit.mjs, whose splitMesh() restates the mesh's one colour [1, 1, 1, 1]
 * (gpuDriven's own default) beside the per-vertex colours it unpacks; the edit path draws through the same lit pipeline,
 * nothing additively; the overlap stays 0.
 * v4523 (Racing city 0): 85 -> 86. The arrival is world/kenneyKit.mjs, whose kitMesh() restates the same [1, 1, 1, 1] beside
 * the colours it bakes from Kenney's colormap (every colour it draws is the kit's own texel, read at load time, not a literal);
 * the kit draws through litSphere's lit pipeline in quat mode, nothing additively; the overlap stays 0.
 * v4591 (Racing city 11, task 80): 86 -> 87. The arrival is world/buildingTopple.mjs, whose reservedMesh() restates the same
 * [1, 1, 1, 1] (gpuDriven's default) on the empty mesh a falling block's fleet is reserved with; the block's own colours are
 * the mesher's, unpacked per vertex, and it draws through the bodies' lit pipeline in quat mode, nothing additively; the
 * overlap stays 0.
 * v4571: 86 -> 87. The arrival is fx/fsr/fsr.js (added at ff463a60), and it is a FALSE POSITIVE of the literal-colour
 * predicate, which this file's own comment already calls crude. What it matched is EASU's tap accumulator,
 * `const a = { r: 0, g: 0, b: 0, w: 0 }` -- four running sums, not a colour anybody chose; the `w` beside them is the
 * weight total, which is the tell. The predicate reads a SHAPE (r:, g:, b: adjacent) and cannot see that. THE PREDICATE IS
 * NOT CHANGED HERE: narrowing it moves this census and the hot one with it, and that is a round of its own. 2026-11-20: CHANGED -- the
 * SETTLED at v4936: the predicate was narrowed (render/colourReach.mjs PREDICATES.literalColour refuses an r, g, b triple followed by w:).
 * predicate refuses the accumulator shape (a w: after the triple); literalColourFiles 90 -> 89, the hot census unmoved. The count is
 * re-taken because it is a true count of what the detector detects, and the detector is described accurately.
 * *** AND IT WAS RED IN THE TREE FOR TWO ROUNDS BEFORE ANYONE LOOKED. *** ff463a60 landed on 2026-09-09; v4569 and v4570
 * both shipped after it with this gate red, because those rounds' verify sweeps ran the arc they were working in rather
 * than the directory. recordDrift's six pre-flight checks do not cover this record either -- they know about gates,
 * modules exporting reportLines, and .mjs file counts, and a per-module census like this one is outside all six. That is
 * the seventh obligation, and nothing names it.
 */
export const MEASURED_AT_V4424 = Object.freeze({
    namedRamps: 5,
    drawSiteFiles: 13,
    // *** RE-DERIVED AT THE main MERGE. *** Both lines re-took this against a tree the other could not see,
    // and the readings overlap on everything predating the split, so they are run over the merged tree rather
    // than added. Both prior readings are kept in the chain above; a discarded one is evidence about the method.
    literalColourFiles: 103,   // 2027-01-02: 102 -> 103, tools/ship/upscalerCardRun.mjs, the card test of the FSR 2 upscaler, whose clear colour is a literal. // 2026-12-30: 100 -> 102, main/creatures.mjs and main/kaiju.mjs, lines of main.js in files of their own. // 2026-12-25 (main merged into the rain garden's branch): 99 -> 100, render/solidWall.mjs -- the wall it returns carries a white literal (color: [1, 1, 1, 1]), its colours being the vertices' own; found by classing every changed file on both trees. Before that: 2026-12-24 (the fly day line merged, v4952): 98 -> 99, brain/flyDayStealth.mjs -- its patch mesh carries a white literal (color: [1, 1, 1, 1]); found by listing the literal files of both trees. Before that: 2026-12-14 (the fly-eye branch, before its ship): 97 -> 98, brain/flyEngineView.mjs -- stage 1's field names its sky, ball and marker colours as literal RGB (FIELD.sky, FIELD.ball, FIELD.marker), read off the census, not set. 2026-12-02 publish merge (v4937): 94 -> 97, the lit battles of claude/epic-cori-2hm1my -- battleship3d.html (the searchlights' color: [0.9, 0.95, 1] and the shells' [1, 0.78, 0.45]), sub-vs-ship3d.html (the ship's lamp [1, 0.96, 0.85]) and render/subAquarium3d.mjs (SUB_LAMP's [1, 0.95, 0.85]): light colours handed to render/clusteredLightsThree.mjs, nothing additive here (overlap stays 0); found by running this census over the merged tree and over code-review's alone.   // 2026-11-30: 93 -> 94, render/planeModels3d.mjs (the downloaded-aircraft loader of the dogfight, bomber and space pages): its tint reads each material's colour into a scratch target written { r: 0, g: 0, b: 0 }, which the literal-colour predicate counts. A target, not a colour named for something; recorded, not dodged.   // 2026-11-27 publish merge: 92 -> 93, ocean-default.html (claude/epic-cori-2hm1my's sea lighting: the lights' colours, the sun's color: [1, 0.72, 0.52] and the searchlights' [0.95, 0.97, 1]), a colour named for something else to draw.   // 2026-11-26 merge of main into the claude/code-review-nr3a0i line: main's v4933 90 -> 93 (gizmo-demo.html, render/lightsDemoScene.mjs, render/splatLod.mjs) and this line's 90 -> 89 (fx/fsr/fsr.js LEAVES: the predicate refuses an r, g, b triple followed by a w: field, EASU's tap accumulator) together: 92, re-read by the gate on the merged tree. v4910: 89 -> 90 for render/subModels3d.mjs (the sub .glb model swap: the depth tint of a boat's model names its colour ramp as literals; it draws nothing additively, so the overlap stays 0). BEFORE: 89, v4895: 88 -> 89 for world/ocean/seaMain.mjs (the generated, patched sea: the vendored web-ocean sea names its sky and water colours as literals; not additive). BEFORE THAT, RE-DERIVED AT THE main MERGE: both lines re-took this at 87 for DIFFERENT arrivals -- fx/fsr/fsr.js here (a false positive of the crude predicate, EASU's tap accumulator) and world/buildingTopple.mjs on main. Two arrivals, one shared baseline of 86, so the merged reading is 88 and not 87
    overlapDrawAndLiteral: 0,
    hotUnregistered: 28,   // 2026-12-30: main/creatures.mjs and main/kaiju.mjs, out of main.js. // 2026-12-02: battleship3d.html and sub-vs-ship3d.html arrived (see HOT_UNREGISTERED)   // v4505: ascii-shape.html arrived (see HOT_UNREGISTERED)   // v4500: slug-fire.html arrived; v4501: slug-morph.html's melt mode; v4502: slug-ticker.html's napalm mode (see HOT_UNREGISTERED)
    // The three Keith named, and what the old detector saw of them.
    keithsThree: Object.freeze({
        "world/fireworkShell.mjs": Object.freeze({ blendFunc: 0, gate: "tools/ship/fireworkShell-selfcheck.mjs" }),
        "world/kaijuAttackFx.js": Object.freeze({ blendFunc: 0, distinctColourLiterals: 8, gate: null }),
        "ui/pageFxOverlay.js": Object.freeze({ blendFunc: 0, gate: null }),
    }),
});
