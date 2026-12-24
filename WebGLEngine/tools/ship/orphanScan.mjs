import { pathToFileURL, fileURLToPath } from "node:url";
// tools/ship/orphanScan.mjs
//
// v3126 -- CODE NOTHING CAN REACH IS THIS TREE'S RECURRING DEFECT.
//
// Four instances found by hand, all the same shape and all found by accident:
//   meshMerge.mjs      shipped with idempotence and commutativity PROVEN, and unreachable for three versions.
//   portableSuite      the iOS page advertised a gate that did not exist; every iPhone ran four unverified checks.
//   SSAOPass.js        347 lines, 2 exports, zero referrers -- while a SECOND SSAO lives inside bloomPass.js.
//   SpatialHash.js     referenced by nothing outside itself.
//
// A passing gate says the code works. It says nothing about whether anything calls it, and this tree has no
// check for that at all.
//
// THE HARD PART IS THE FALSE POSITIVES, and a first attempt produced 113 candidates -- mostly wrong. demos_code/*
// topped the list and is loaded BY DIRECTORY from server.html; nothing mentions those filenames because nothing
// needs to. A scanner that cried wolf 113 times would be switched off in a week, which is worse than no scanner.
// So reachability here means any of:
//
//   1. another file mentions the basename                      -- the ordinary import
//   2. it lives in a REGISTERED directory-loaded folder        -- see DIRECTORY_LOADED below
//   3. another file mentions its path relative to the engine   -- string-path dynamic import
//   4. it is an entry point: a bin, a CLI, or an HTML sidecar  -- reached by a human or a launcher, not by code
//
// Only what survives all four is a candidate, and even then this REPORTS rather than accuses: a candidate is a
// question for a person, not a verdict.

import fs from "node:fs";
import path from "node:path";

// v3126 -- DIRECTORY-LOADED FOLDERS, REGISTERED RATHER THAN GUESSED.
//
// Two heuristics were tried for this and both were worse than useless. `t.includes(dir)` marked every module
// under render/ reachable because "render" is an ordinary English word appearing in hundreds of files.
// Tightening it to `dir + "/"` did not help either: "render/" appears in every import of every OTHER file in
// that folder, so one live module made all of its neighbours look live. BOTH silently hid the two known
// orphans, which is the worst possible failure for a scanner -- a green result that checked nothing.
//
// So the exemption is a LIST, with a reason each, and adding to it is a deliberate act a reviewer can see.
const DIRECTORY_LOADED = {
    "demos_code": "server.html enumerates this folder and loads snippets by path at runtime; nothing mentions the filenames because nothing needs to",
    "ai-bridge/kaggle_templates": "notebook templates read by filename constructed at call time",
};
const inRegisteredDir = (rel) => Object.keys(DIRECTORY_LOADED).some((d) => rel === d || rel.startsWith(d + "/"));

// v3126 -- A LINT TOOL'S CONSUMER IS ITS GATE, AND THAT COUNTS AS WIRED UP.
//
// Excluding selfchecks from the corpus is right for a FEATURE module: meshMerge was proven, gated, and used by
// no product code, and that is exactly the defect worth catching. It is wrong for tools/ship, where being run by
// a gate IS the module's purpose and the suite runs every gate it discovers. The first version of this scan did
// not draw that line and flagged deadImportScan.mjs the moment it was written -- a gate failing on the arrival
// of a working lint is a gate telling you to stop writing lints.
// v4581 -- *** AND THE RULE NAMED ONE DIRECTORY WHERE TWO QUALIFY, WHICH ONLY SHOWED WHEN SOMETHING STOPPED
// HIDING THE SECOND. *** tools/mutate holds the mutation-testing tooling, and being read by a gate is the whole
// purpose of every module in it -- the same sentence as the paragraph above, about a different folder. It never
// surfaced because tools/ship/gateSweep.mjs's closing records mention "mechanicalSweep" in a verdict string, so
// the one module in there whose importers are ALL gates read as reached by prose. The moment gateSweep became a
// report module the scan reported it, correctly and for the first time.
//
// MEASURED before widening, so this is not a convenience: every one of the eight non-gate modules in
// tools/mutate is imported by at least one gate, and tools/mutate/mechanicalSweep.mjs is imported by exactly
// three -- shadowedDefaults-selfcheck, mechanical-selfcheck and operators-selfcheck -- and by nothing else at
// all. It is a frozen RECORD of a mutation sweep that three gates read; wiring it to product code would be
// inventing a caller to satisfy a scan.
const GATE_TOOL_DIRS = Object.freeze(["tools/ship", "tools/mutate"]);
const isGateTool = (rel) => GATE_TOOL_DIRS.some((d) => rel.startsWith(d + "/"));

// v3126 -- AND THE BASELINE ITSELF MUST NOT BE CORPUS. It lists all 147 orphan paths, so including it marks
// every one of them "mentioned" and the scan reports zero. Third time in a single round that this scanner was
// blinded by something describing it: first its own header comment, then prose docs, now its own output.
// A file that RECORDS references is not a file that MAKES them.
// v3900 -- *** THE RULE ABOVE WAS RIGHT AND WAS APPLIED TO ONE FILE BY NAME, SO TWO MORE WALKED IN. ***
// v3126 excluded orphan-baseline.json because "a file that RECORDS references is not a file that MAKES them",
// and then named a single file. Since then two more GENERATED RECORDS have arrived in tools/ship and both are
// corpus: population-census.json (a list of every module path, which marks simulation/SpatialHash.js reached)
// and duplicate-files-baseline.json (a list of byte-identical paths, which marks ai-bridge/haDiscovery.js
// reached). Keith's rig ran baselineHygiene and it duly reported both suppressions STALE -- prescribing the
// deletion of the protection on two files that are still orphans, one of which (SpatialHash) was ALREADY SWEPT
// ONCE AT v3159 and had to be restored from a shipped zip.
//
// *** SO THE EXCLUSION IS A PROPERTY, NOT A LIST. *** A generated artefact declares its own provenance in this
// tree -- populationCensus stamps `generatedFrom`, the baselines stamp `captured`/`generated` -- so the corpus
// asks the file what it is instead of matching its name. A name list would need editing every time somebody
// writes a new report, which is precisely the maintenance nobody does and how these two got in.
//
// *** v4572 -- AND THE PROPERTY HAS NEVER WORKED ON THE ONE FILE IT WAS WRITTEN FOR, BECAUSE THE NAME WAS
// STILL DOING THE JOB. *** orphan-baseline.json carries `"captured": "2026-08-25"` -- it is stamped, exactly as
// this comment says the baselines are -- AT BYTE 6,940, because its `note` runs six and a half kilobytes
// first. The test read `text.slice(0, 4096)`, so it returned FALSE, and the file stayed out of the corpus
// solely because `orphan-baseline\.json` sits in the SKIP regex below: the very name list v3900 replaced with
// a property, quietly propping up the property that replaced it. Nobody could see it, because the two agreed
// about the outcome and disagreed about the reason.
//
// THE WINDOW WAS ALWAYS THE BUG AND v4571 WALKED PAST IT. That round put `generatedFrom` FIRST in
// input-sets.json's payload and wrote a comment explaining that the note runs ~700 characters so the key must
// be inside the window -- treating a defect in the CHECK as a placement rule for every future writer. A record
// is JSON. Its top-level keys are exactly knowable by parsing it, at no window at all, and a rule that depends
// on where in a file a key happens to fall is a rule about formatting wearing a rule about provenance.
//
// AND THE VOCABULARY WAS TOO NARROW BY ONE, FOUND THE SAME WAY: gate-plan-snapshot.json declares
// `producedBy`, which is provenance in a different word, and the three-name list did not know it. Both
// halves are fixed together because both were found by asking what the records actually say instead of
// what the check assumes they say.
const SKIP = /node_modules|(^|[\\/])vendor[\\/]|\.git|render-qa[\\/]out|[\\/]dist[\\/]|\.min\./;
/** The words a record uses in this tree to say where it came from. */
// EACH WORD NAMES A SOURCE OR AN ACT OF CAPTURE, NEVER A TIME. `producedAt` and `refreshedAt` were both
// considered and both REFUSED: a timestamp says when a file was written and nothing about who wrote it, and
// a hand-edited file carrying a date would be excluded from the corpus on the strength of the date. Widening
// this set makes the scanner blinder, which is the direction that costs orphans, so it widens on evidence
// rather than on convenience -- gate-plan-snapshot.json carries `producedBy` beside its `producedAt`, and
// tools/ship/releases.json was given a real `generatedFrom` rather than having `refreshedAt` admitted here.
const PROVENANCE = new Set(["generatedFrom", "generated", "captured", "producedBy"]);
/**
 * A JSON file that declares it was generated is a RECORD of references, never a maker of them.
 *
 * PARSED, NOT MATCHED. The parse is the point: a top-level key is a fact about the document and a regex over
 * the first 4 KB is a fact about its layout. An unparseable file is not a record -- it is a broken file, and
 * saying so by returning false keeps it in the corpus where somebody will notice it.
 */
const isGeneratedRecord = (file, text) => {
    if (!/\.json$/.test(file) || !/^\s*\{/.test(text)) return false;
    let j = null;
    try { j = JSON.parse(text); } catch { return false; }
    if (!j || typeof j !== "object" || Array.isArray(j)) return false;
    return Object.keys(j).some((k) => PROVENANCE.has(k));
};

// v4009 -- A THIRD FILE WALKED IN, AND THIS TIME THE PROPERTY DID NOT EXIST TO ASK FOR.
// render/ssaoCompare.mjs is a hand-written report comparing two SSAO implementations. Its data table stores
// each one's path as documentation -- `file: "render/SSAOPass.js"` -- and that bare string satisfied rule 3
// (path-substring), un-orphaning SSAOPass.js by accident. A later baselineHygiene run read the disappearance
// from the candidate list as PROGRESS and deleted its baseline entry, exactly the outcome v3900 warned about.
//
// isGeneratedRecord() does not cover it: that check is JSON-only, keyed on a provenance property
// (generatedFrom/generated/captured) that GENERATED files carry for reasons that predate the gate. A
// hand-written report has no such property to ask for -- ssaoCompare.mjs's own key is `file:`, and grepping the
// corpus for that exact property turns up 60+ unrelated hits (URLs, Python paths, log strings, .uvtt map names)
// in ui/installPanel.js, tools/mutate/mutate.mjs and elsewhere. Keying the exclusion on that property name would
// silently blind the scanner to real references far past this one file.
//
// No safe PROPERTY exists here, so this follows DIRECTORY_LOADED below instead of forcing one: a short LIST,
// with a reason each, that costs a deliberate and reviewable edit to grow -- the same trade DIRECTORY_LOADED
// already made when its two general heuristics both turned out worse than useless.
// NOTE: this reason string deliberately avoids spelling out either implementation's literal path -- doing so
// would recreate the exact bug being excluded, this time inside orphanScan.mjs's own corpus text.
const REPORT_MODULE = {
    // v4624 -- the v4623 entry for render/murmurKitTsl.mjs is DELETED here, on its own stated expiry.
    // It read "delete this entry once aiPresenceOrbTsl.mjs imports it", and that import now exists: the
    // species marches the kit's volume instead of approximating it, so the module is reached statically
    // and needs no exemption. Recorded rather than silently removed, because the useful half is that the
    // expiry was written INTO the entry and then honoured -- an exemption nobody revisits is how a
    // temporary note becomes a permanent hole.
    "render/ssaoCompare.mjs": "compares the two render/ SSAO implementations named in its own header from " +
        "source; its data table names each by path as documentation and loads neither -- the live one stays " +
        "reached on its own via main.js's real import",
    "ssao-compare.html": "the human-readable rendering of the same report -- imports ssaoCompare.mjs for real " +
        "(that import stands on its own) but its page text also NAMES both implementations by path in prose, " +
        "which is the same documentation-not-a-load-path shape as the .mjs table it renders",
    // v4571 -- *** THE REGISTER OF A FAILURE BECAME THE REASON THE FAILURE PERSISTED. ***
    // These two RECORD what gates said. register-audit.mjs stores each red gate's first failing line
    // VERBATIM; redCensus.mjs stores the reason each red was registered. baselineHygiene's failing line is
    // "STALE, DELETE THESE: <seven paths>" -- so the moment that red was written down, both files contained
    // all seven paths as string data, orphanScan read them as mentions, and the seven stopped being
    // candidates. The gate's own failure message is what made its next run fail: recording the red is what
    // kept it red. Neither file imports anything it names; naming a path IS their job.
    "tools/ship/redCensus.mjs": "the register of red gates -- it stores the REASON each red was registered, " +
        "and a reason quotes the paths the gate named. A record of what failed is not a call site",
    "tools/ship/register-audit.mjs": "the recorded output of the register's own audit -- each entry holds a " +
        "gate's first failing line verbatim, so every path a red gate prints lands here as data",
    // v4581 -- *** THE BACKLOG NAMES THE THING THAT NEEDS DOING, SO WRITING AN ITEM DOWN HIDES ITS SUBJECT. ***
    // This is the fifth face of the trap this file's own header describes four times -- its header comment,
    // prose docs, its own output, a tooltip -- and I walked into it by FILING one. Round #44 was filed at
    // v4579 as "ten standalone shader files are outside every reachability census" and listed all ten paths
    // in its `what`. Four of them (shaders/ghost.frag.glsl, shaders/selection.frag.glsl,
    // shaders/selection.vert.glsl, shaders/biome.vert.glsl) were named by NOTHING ELSE IN THE TREE, so the
    // act of scheduling the round is what would have made its subjects read as reached the moment shaders
    // entered the population.
    //
    // Naming a path IS this file's job, exactly as it is redCensus's and register-audit's, and it makes no
    // reference it does not also describe: every entry is a string in an exported array of prose.
    "tools/ship/nextRounds.mjs": "the backlog -- every entry names the paths a future round must touch, in " +
        "prose held as string data. A plan to work on a file is not a call to it, and an item that hid its " +
        "own subject would be a round that could never be seen to be needed",
    // v4581 -- TWO MORE OF THE SAME, AND THE FIRST IS THE SHARPEST INSTANCE THIS FILE HAS. exactHash.mjs's
    // SHADER_SINHASH_V4578 carries a `notLoaded` array -- a record whose CONTENT is "nothing loads these
    // files" -- and holding that record is what made the scanner believe something did. MEASURED: every one
    // of the ten paths it names in non-comment text sits inside that census, and the module makes no file
    // reference of its own.
    "render/exactHash.mjs": "the sin-hash census -- SHADER_SINHASH_V4578 names every site the idiom survives " +
        "at, classified by what its hash feeds, including a `notLoaded` list of files nothing loads. Every " +
        "path in the module is inside that record; the arithmetic it exports refers to no file at all",
    // v4950 -- *** THE SIXTH FACE, AND IT HAD BEEN READ AS PROGRESS FOR TWO HUNDRED VERSIONS WITHOUT ANYBODY RE-TIMING THE GATE. ***
    // orphanSets.mjs (v4673) records the orphan census BY NAME -- hundreds of module paths as string data, so a ratchet can say WHICH
    // one moved -- and six of the seven files the orphan baseline suppresses are among them. orphanScan read each name as a mention and
    // the six stopped being candidates; baselineHygiene-selfcheck then called them stale and prescribed deleting the baseline entries,
    // exactly the v4571 outcome with a different record. Nobody saw it because that gate costs minutes, sits over the quick sweep's
    // budget, and its last reading (2026-09-09, green) predates the record. Naming a path IS this module's job, as it is redCensus's.
    "tools/ship/orphanSets.mjs": "the recorded sets of the orphan census -- it names every module of its populations by path, as " +
        "data, so the ratchets can report WHICH one moved; the paths are the record's contents and none is loaded from it, so a name " +
        "held here is a census row and not a call site",
    "tools/ship/gateSweep.mjs": "the sweep's closings -- each `since<N>` entry records which gates a round " +
        "added and swept, so 348 gate paths sit in it as history. The phase-2 runner takes its work from " +
        "argv and a TSV, never from those arrays: a record of what was swept is not a call site",
};
const isReportModule = (rel) => Object.prototype.hasOwnProperty.call(REPORT_MODULE, rel);
const CODE = /\.(js|mjs)$/;
// v4581 -- *** AND A SECOND POPULATION, BECAUSE A SHADER FILE WAS IN NO REACHABILITY CENSUS AT ALL. ***
// This tree keeps 26 standalone .glsl/.frag/.vert/.wgsl files. None of them has ever been scanned: CODE is the
// population, CODE is .js and .mjs, and a dead shader is therefore invisible to the one instrument whose job
// is reachability. That is round #31's finding (".cjs files are outside every census this tree runs") in a
// second extension, and it is the same shape -- nothing distinguished a deliberate keep from an oversight.
//
// THE RULES DIFFER FROM CODE'S IN TWO WAYS, AND BOTH ARE PROPERTIES OF WHAT A SHADER IS:
//
//   NO EXPORTS. The module scan skips a file with no `export` as "a script, not a module". A shader has no
//   exports by construction, so that skip would drop the entire population and report a clean zero.
//
//   THE WHOLE FILENAME. The module rule strips the extension, because `import "./x.mjs"` may be written
//   `./x` -- an extension-less import is a real thing. A shader is FETCHED, always by its whole name, so the
//   stripped rule is wrong for it and measurably so: shaders/transitions/swekWipe.glsl reads as reached
//   because the string "swekWipe" appears in render/transitionModel.mjs, and what that module actually loads
//   is a different transition. One of 26 turns on this.
const SHADER = /\.(glsl|frag|vert|wgsl)$/;
// v3126 -- PROSE IS NOT REACHABILITY, and this cost a round to learn. The corpus first included .md and .txt,
// and this scanner's OWN header names the orphans it was written for -- so documenting SSAOPass and SpatialHash
// as motivation made both invisible to it. Same for a design doc that mentions a class. A file is reached when
// CODE refers to it, so comments are stripped from source before matching and prose files are not corpus at all.
const CORPUS = /\.(js|mjs|html|json|sh|bat|command)$/;
// v3126 -- COMMENT STRIPPING, LINE-WISE, AFTER THE NAIVE VERSION ATE 71.7% OF server.js.
//
// The obvious `/\*[\s\S]*?\*\//g` is wrong on real JavaScript: a `/*` inside a string, a regex literal or a
// URL opens a "comment" that the non-greedy match then closes at the next `*/` thousands of lines later. On
// ai-bridge/server.js it deleted 965,179 of 1,345,736 characters and took every bridge mount with it -- so 25
// bridges that ARE mounted scanned as unreachable, and the orphan count was inflated by the scanner's own bug.
//
// Line-wise is the fix that fits the purpose. The thing being excluded is PROSE -- a header naming a module does
// not call it -- and prose lives in whole-line comments. A `/*` in the middle of a line of code is left alone,
// because it is far more likely to be a string than a doc block.
const stripComments = (t) => {
    const out = [];
    let inBlock = false;
    for (const line of t.split("\n")) {
        const trimmed = line.trimStart();
        if (inBlock) { if (/\*\//.test(line)) inBlock = false; out.push(""); continue; }
        if (trimmed.startsWith("/*")) { if (!/\*\//.test(trimmed.slice(2))) inBlock = true; out.push(""); continue; }
        if (trimmed.startsWith("//") || trimmed.startsWith("<!--")) { out.push(""); continue; }
        out.push(line);
    }
    return out.join("\n");
};

// v4009 -- A FOURTH FACE OF THE SAME DEFECT, THIS TIME A TOOLTIP. server.html's link to ssao-compare.html
// carries a `title="..."` naming both implementations by path, for a human hovering the link -- and that
// attribute value is neither a comment nor a load path, so stripComments() left it alone and rule 1 (basename)
// matched it. A `title` attribute is NEVER a load path in any runtime that reads HTML -- it exists solely for a
// tooltip -- so blanking it is a PROPERTY of the attribute, general across the whole corpus rather than a fact
// about this one page. Checked against the full corpus before shipping: the only candidate this newly reveals
// is render/SSAOPass.js: nothing that was reached only via a title attribute elsewhere loses its reason.
// `.title = "..."` (the JS-side assignment of the same tooltip text) is blanked for the identical reason;
// `title: "..."` (a colon, an ordinary object property that is sometimes real data) is deliberately left alone.
const stripTitleAttrs = (t) => t.replace(/\btitle\s*=\s*"[^"]*"/g, 'title=""').replace(/\btitle\s*=\s*'[^']*'/g, "title=''");

export function walk(root, test, acc = []) {
    for (const e of fs.readdirSync(root, { withFileTypes: true })) {
        const p = path.join(root, e.name);
        if (SKIP.test(p)) continue;
        if (e.isDirectory()) walk(p, test, acc);
        else if (test.test(e.name)) acc.push(p);
    }
    return acc;
}

/**
 * Find modules that export something and that nothing appears to reach.
 * `root` is the engine directory. Returns { candidates, scanned, corpus }.
 */
export { DIRECTORY_LOADED, REPORT_MODULE };

/**
 * *** ONE IMPLEMENTATION, TWO POPULATIONS. *** The corpus, the comment strip, the title strip, the
 * generated-record property and the report-module list are the hard-won parts and are shared exactly. What a
 * caller varies is which files are being ASKED about and how a reference to one is spelled.
 */
export const MODULE_POP = Object.freeze({
    name: "module", test: CODE, wholeName: false, requireExports: true,
});
export const SHADER_POP = Object.freeze({
    name: "shader", test: SHADER, wholeName: true, requireExports: false,
});

/**
 * For each name, up to two of the files whose text contains it as a substring (two are enough to answer "any file other than this one?").
 * 2026-12-23: ONE PASS OVER THE TEXT FOR ALL THE NAMES (Aho-Corasick), where the scan asked `text.includes(name)` for every name of every file in turn. That had grown to 455 s, past toolFrontDoor's cap
 * and the tools page's, as the recorded data grew. The answer is the same substring test; the gate holds it to `includes` on texts made to be awkward.
 */
export function filesNaming(names, files, textOf) {
    const found = new Map(names.map((n) => [n, []])), W = 128, plain = [];
    const next = [new Int32Array(W)], ends = [null];
    for (const n of found.keys()) {
        if (n === "" || /[^\x00-\x7f]/.test(n)) { plain.push(n); continue; }
        let q = 0; for (let i = 0; i < n.length; i++) { const c = n.charCodeAt(i); if (!next[q][c]) { next[q][c] = next.length; next.push(new Int32Array(W)); ends.push(null); } q = next[q][c]; }
        ends[q] = found.get(n);
    }
    // fail links folded into the table, breadth first; `link` is the nearest shorter name that ends at the same place
    const S = next.length, go = new Int32Array(S * W), fail = new Int32Array(S), link = new Int32Array(S), order = [0];
    for (let h = 0; h < order.length; h++) {
        const q = order[h]; link[q] = q === 0 ? 0 : ends[fail[q]] ? fail[q] : link[fail[q]];
        for (let c = 0; c < W; c++) { const t = next[q][c]; if (t) { fail[t] = q === 0 ? 0 : go[fail[q] * W + c]; go[q * W + c] = t; order.push(t); } else go[q * W + c] = q === 0 ? 0 : go[fail[q] * W + c]; }
    }
    const hit = new Uint8Array(S); for (let q = 0; q < S; q++) hit[q] = ends[q] || link[q] ? 1 : 0;
    for (const g of files) {
        const t = textOf(g), L = t.length; let q = 0;
        for (let i = 0; i < L; i++) { const c = t.charCodeAt(i); q = c < W ? go[q * W + c] : 0; if (hit[q]) for (let e = q; e; e = link[e]) { const f = ends[e]; if (f && f.length < 2 && f[f.length - 1] !== g) f.push(g); } }
        for (const n of plain) { const f = found.get(n); if (f.length < 2 && t.includes(n)) f.push(g); }
    }
    return found;
}

export function orphanScan(root, pop = MODULE_POP) {
    const codeFiles = walk(root, pop.test);
    const corpusFiles = walk(root, CORPUS);
    const texts = new Map();
    for (const f of corpusFiles) {
        try {
            const raw = fs.readFileSync(f, "utf8");
            const relF = path.relative(root, f).replace(/\\/g, "/");
            // v3900 -- a generated record is dropped from the corpus entirely rather than stripped, because
            // EVERY path in it is a mention and none of them is a call.
            // v4009 -- a listed report module gets the same treatment, for the same reason.
            texts.set(f, (isGeneratedRecord(f, raw) || isReportModule(relF)) ? "" : stripTitleAttrs(stripComments(raw)));
        } catch { texts.set(f, ""); }
    }

    // Files with no text left (a generated record) and gates are dropped here, once.
    const searched = corpusFiles.filter((g) => texts.get(g) && !/selfcheck/.test(g));
    const baseOf = (f) => (pop.wholeName ? path.basename(f) : path.basename(f).replace(pop.test, ""));
    const whereNamed = filesNaming(codeFiles.map(baseOf), searched, (g) => texts.get(g));
    const candidates = [];
    for (const f of codeFiles) {
        const rel = path.relative(root, f).replace(/\\/g, "/");
        // whole filename for a fetched asset; extension stripped for an importable module -- see SHADER above
        const base = baseOf(f);
        const dir = path.dirname(rel);

        let src = texts.get(f);
        if (src === undefined) { try { src = fs.readFileSync(f, "utf8"); } catch { continue; } }

        // a file with no exports cannot be orphaned in the sense that matters -- it is a script, not a module.
        // A SHADER has none by construction, so the population says whether to ask.
        if (pop.requireExports && !/\bexport\b|module\.exports/.test(src)) continue;
        // gates, tests and entry points are reached by a runner or a person, not by an import
        if (/selfcheck|-test$|\.test$/.test(base)) continue;
        if (/^#!/.test(src) || /process\.argv\[1\]/.test(src)) continue;
        if (inRegisteredDir(rel)) continue;
        if (isGateTool(rel)) continue;

        // v3126 -- A GATE IS NOT A CALL SITE. Excluding selfchecks from the corpus is not a convenience: a
        // module whose ONLY referrer is its own test is still unreachable in the sense that matters, and that
        // is precisely the meshMerge case -- proven, gated, and called by nothing. Leaving them in also let
        // this gate's own message strings mark SSAOPass and SpatialHash reachable, which is the fourth face
        // of the same self-reference trap in one round. (`searched` leaves them out.)
        // The basename is inside the engine-relative path, so a text that holds the path holds the name: one question, not two.
        const reached = whereNamed.get(base).some((g) => g !== f);
        if (!reached) candidates.push({ file: rel, bytes: src.length, exports: (src.match(/^export /gm) || []).length });
    }
    candidates.sort((a, b) => b.bytes - a.bytes);
    return { candidates, scanned: codeFiles.length, corpus: corpusFiles.length, population: pop.name };
}

const ENGROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// v3219 -- A FRONT DOOR. *** RUNNING THIS FILE PRINTED NOTHING AND EXITED 0, WHICH READS AS A CLEAN BILL. ***
// EIGHT of this tree's analysis tools did that, not the two on record: an empty report and a tool that never
// ran are indistinguishable from a shell, and every one of them was ALSO reported by graveyard-selfcheck as an
// orphaned utility -- because its only consumer was its own gate. One main block answers both: the tool becomes
// runnable by a person, and it acquires a caller that is not a test.

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    const r = orphanScan(ENGROOT);
    console.log("[orphanScan] " + r.candidates.length + " module(s) nothing reaches, of " + r.scanned + " scanned.");
    console.log("[orphanScan] SUBSTRING-MATCHED, not parsed -- it over-reports rather than under-reports, which is");
    console.log("[orphanScan] the safe direction for a list somebody might delete from.");
    for (const c of r.candidates) console.log("      " + (typeof c === "string" ? c : (c.file || JSON.stringify(c))));
    const sh = orphanScan(ENGROOT, SHADER_POP);
    console.log("[orphanScan] " + sh.candidates.length + " shader file(s) nothing loads, of " + sh.scanned + " scanned.");
    console.log("[orphanScan] A shader is FETCHED by its whole name, so no extension is stripped and no export");
    console.log("[orphanScan] is required -- see the SHADER note above for what each of those costs.");
    for (const c of sh.candidates) console.log("      " + c.file);
}
