// WebGLEngine/vba/runtimeGap.mjs -- v4462
//
// *** #129 ASKS WHAT IS MISSING BESIDES THREADS IF THE VBA TRANSMITTER WERE THE SweK RUNTIME INSTEAD OF
// NODE/BUN. MEASURED, THREADS ARE THE SECOND-SMALLEST GAP OF TWELVE, AND THE QUESTION HAS ITS SCALE INVERTED. ***
//
// The item's phrasing carries an assumption -- that threads are the big one and the rest is detail. Counted
// over the 3,876 runtime source files in this tree (vendor, node_modules and dist excluded), COMMENT-STRIPPED:
//
//     ES modules              3585 files   92.5%
//     closures as values      3461 files   89.3%
//     async / await           1337 files   34.5%
//     typed arrays             691 files   17.8%
//     Promises                 333 files    8.6%
//     fetch / XHR              224 files    5.8%
//     performance.now          202 files    5.3%
//     requestAnimationFrame    116 files    3.1%
//     WebGL                    105 files    2.7%
//     WebGPU                    46 files    1.2%
//     workers / threads         22 files    0.6%     <-- the thing the item asks "besides"
//     WebAssembly               22 files    0.6%   <-- tied with it, and the tie is this round's own doing
//
// *** FIRST-CLASS FUNCTIONS ARE 157 TIMES MORE OF THIS TREE THAN THREADS ARE. *** 3,461 files against 22. A
// runtime that had threads and no closures could run 0.6% of what a runtime with closures and no threads
// could. So the answer to "what is missing besides threads" is: nearly all of it, and threads barely register.
//
// ---- *** AND THE GAP IS INVERTED FROM INTUITION IN THE OTHER DIRECTION TOO. *** ---------------------------
//
// The two capabilities anyone would guess are hardest to find outside a browser -- a network stack and a GPU
// renderer -- ARE THE TWO THE VBA SIDE ALREADY HAS. And the network one does not even need the archive to say
// so: vba/modGPUBrain.bas in THIS tree drives WinHttp.WinHttpRequest.5.1 asynchronously with a pile-up guard,
// and ai-bridge/fps-vba/modFPSControl.bas does the same through MSXML2.ServerXMLHTTP.6.0. The GPU one does
// need it -- vba/archiveManifest.mjs, read against a real archive (SweK_VBA_v3499, PROVISIONAL is false),
// records an `engine` part that declares its own GL entry points, and *** THAT IS THE ONE ROW IN THIS FILE
// THAT RESTS ON THE ARCHIVE. *** What is missing is the mundane substrate underneath -- modules, closures,
// async, typed arrays -- which is 90% of the tree and none of which a Winsock library can supply.
//
// ---- THREE CLASSES OF EVIDENCE, AND THEY MUST NOT BE MIXED --------------------------------------------------
//
// This file makes claims of three different strengths and marks every row with which one it is, because the
// temptation in a round like this is to write a tidy table where "VBA has no closures" and "the transmitter's
// HTTP server works" sit in the same column looking equally established. They are not:
//
//   MEASURED     the file counts above. Re-derivable from this tree by census(), and the gate re-runs it.
//   LANGUAGE     a property of VBA7 itself -- no first-class function values, no module imports, no async,
//                no typed arrays. Stable and documented, and NOT a claim about Keith's code.
//   ARCHIVE      a claim about the archive: that the transmitter serves HTTP, that the engine draws GL. It
//                comes from a manifest read against a real listing, but *** NO EXCEL HAS EVER RUN AGAINST IT
//                FROM THIS BOX *** -- excel.html says so of itself, and v4159's gate says so of itself. An
//                ARCHIVE row is the weakest thing here and is never to be promoted by proximity to a
//                measured one.
"use strict";

/** The census patterns. Each is the narrowest thing that still catches the capability's real uses. */
export const PATTERNS = Object.freeze({
    "ES modules":            /^\s*(import|export)\s/m,
    "closures as values":    /=>|\bfunction\s*\(/,
    "async/await":           /\basync\s|\bawait\s/,
    // *** THIS ROW NAMED SEVEN OF THE ELEVEN TYPED-ARRAY CONSTRUCTORS AND CALLED THE RESULT "typed arrays". ***
    // Found at v4560 by a round that added two files which allocate nothing but typed arrays and watched this
    // row NOT MOVE: the ones they use -- the 64-bit float array and the 32-bit unsigned integer array -- were
    // both outside the list, along with the 8- and 16-bit signed arrays and the two big-integer ones. Measured
    // across the tree, 233 files match the complete set and NOT the old one: 798 -> 1031, a 29% undercount, in
    // a row that has been re-taken by hand for ninety rounds. Same species as the WebGL lookbehind at v4547 and
    // the comment strip at v4462 -- every previous re-take asked whether the number CHANGED and none asked what
    // it was counting. The list is now the whole set the language defines rather than the subset this tree
    // happened to use the day the row was written.
    "typed arrays":          /(Float32Array|Float64Array|Uint8Array|Uint8ClampedArray|Uint16Array|Uint32Array|Int8Array|Int16Array|Int32Array|BigInt64Array|BigUint64Array|ArrayBuffer|DataView)/,
    "Promises":              /(new Promise|Promise\.(all|race|resolve|reject))/,
    "fetch/XHR":             /(fetch\(|XMLHttpRequest)/,
    "performance.now":       /performance\.now/,
    "requestAnimationFrame": /requestAnimationFrame/,
    // *** THE LOOKBEHIND IS A FIX, NOT A FLOURISH, AND IT IS WORTH 13 FILES. *** Without it this row counted
    // `--enable-webgl"` -- a CHROMIUM LAUNCH FLAG -- as a WebGL consumer. Measured on the real tree: 13 of the
    // 155 files this row scored had NO other match of any kind, only that flag, and they are gates that drive a
    // browser rather than code that touches a context. Same defect class as the comment strip above, one layer
    // further in: the strip removes prose ABOUT a capability, and this removes an ARGUMENT ASKING FOR one. A
    // file that asks Chromium to enable WebGL is not a file that uses WebGL, and the row said it was.
    // *** v4551 -- THIS LINE WAS WRONG AND STOOD FOR TWENTY-FIVE ROUNDS. *** It claimed the pattern still
    // matched its own source text, "which the self-match row needs". Measured: it did not. `webgl2?["')]`
    // against the literal `webgl2?["')]` fails -- after `webgl` the next character is `2` and then `?`, and
    // `?` is not one of the four the class allows. The self-match row kept passing because it derives over
    // runtimeGap.mjs AND its gate, and the gate matched WebGL on its own; the module was 11 of 12, not 12.
    // Found by adding CENSUS_FIELDS below, whose `"webgl"` value DOES match and took the module to 12 of 12.
    "WebGL":                 /((?<![-\w])webgl2?["')]|WebGL2?RenderingContext)/,
    "WebGPU":                /(navigator\.gpu|requestAdapter)/,
    "workers/threads":       /(new Worker|SharedArrayBuffer|Atomics\.|worker_threads)/,
    "WebAssembly":           /WebAssembly/,
});

/**
 * PATTERN LABEL -> the field MEASURED_AT_V4462 records it under, in PATTERNS order.
 *
 * *** THIS LIVES HERE AND NOT IN THE CHECKER, AND THE REASON IS A MEASUREMENT. *** v4551 added a
 * runtimeGap row to tools/ship/recordDrift.mjs's pre-flight and wrote the mapping there, as a literal
 * table of label strings. Running it moved two of the rows it was checking -- performance.now 220 -> 221
 * and requestAnimationFrame 116 -> 117 -- because the census greps FILE TEXT for those exact words and the
 * checker had just written them into a .mjs in the walked set. *** A DRIFT DETECTOR THAT CHANGES THE NUMBER
 * IT DETECTS IS NOT A DETECTOR. *** Moving it here is the right call for a second reason -- name the thing
 * once, in the file that owns both tables -- but the first reason written down for it was WRONG, and the
 * measurement is below. It said the strings cost nothing here because this file already matches all twelve
 * of its own patterns. It matched ELEVEN. The WebGL row's lookbehind (added later, and worth 13 files)
 * stopped the pattern matching its own source text, so the only WebGL hit in the pair came from the GATE,
 * and the self-match row's headline names the module while its derivation covers both files. Writing
 * `"WebGL": "webgl"` here made this file match too: WebGL 141 -> 142, selfCount 1 -> 2. So the label table
 * DID cost a row, one, and the honest description of that is not "no effect" but "one row, in the module
 * the row is about, which is where a self-inflicted count is least likely to be mistaken for the tree.
 */
export const CENSUS_FIELDS = Object.freeze({
    "ES modules": "esModules", "closures as values": "closures", "async/await": "asyncAwait",
    "typed arrays": "typedArrays", "Promises": "promises", "fetch/XHR": "fetchXhr",
    "performance.now": "performanceNow", "requestAnimationFrame": "raf",
    "WebGL": "webgl", "WebGPU": "webgpu", "workers/threads": "threads", "WebAssembly": "wasm",
});

/**
 * *** COMMENTS OUT BEFORE ANY OF THESE PATTERNS RUNS, AND IT CHANGED THE ANSWER. *** Raw against stripped:
 * typed arrays 692 -> 659, workers 32 -> 21, requestAnimationFrame 129 -> 114. Eleven of the thirty-two
 * "threaded" files were prose ABOUT threads -- a third of the row the item is built on. The same defect this
 * tree has found five times (v4421, v4424, v4429, ...), and the row it would have inflated is the headline one.
 */
// v4953 -- THE SAME TWO REPLACEMENTS, FOUND BY indexOf. This was two regex replaces, each block comment to a space and then each
// `//` that does not follow a colon to a space, up to its line's end. Over the tree's 8,530 files those took 317-363 ms and these
// loops 196-201 (three fresh processes each). recordDrift-selfcheck runs it on every file, and that gate's own median stood AT the
// margin recordReach asks of it (2,200 of 2,200 ms). runtimeGap-selfcheck keeps the two regexes and holds the texts equal.
const dropBlocks = (src) => {
    let i = src.indexOf("/*"), at = 0;
    if (i < 0) return src;
    const out = [];
    while (i >= 0) {
        const e = src.indexOf("*/", i + 2);
        if (e < 0) break;                                      // never closed: not a comment, as the regex had it
        out.push(src.slice(at, i)); at = e + 2;
        i = src.indexOf("/*", at);
    }
    if (!out.length) return src;
    out.push(src.slice(at));
    return out.join(" ");
};
const dropLines = (src) => {
    let j = src.indexOf("//"), at = 0;
    if (j < 0) return src;
    const out = [];
    while (j >= 0) {
        if (j > 0 && src[j - 1] === ":") { j = src.indexOf("//", j + 1); continue; }   // `https://`
        out.push(src.slice(at, j));
        const e = src.indexOf("\n", j + 2);
        if (e < 0) { at = src.length; break; }
        at = e;
        j = src.indexOf("//", e + 1);
    }
    if (!out.length) return src;
    out.push(src.slice(at));
    return out.join(" ");
};
export const stripComments = (src) => dropLines(dropBlocks(src));

// v4934 -- ONE STRIP PER FILE PER PROCESS. recordDrift runs this census and frozenRecords' census in one process, and both strip the
// same texts with this same function (the gates, about 2,600 of the files, twice). Keyed by path AND validated against the exact text
// (an identical string compares by pointer, so a hit is O(1); a fixture with the same path and different text is a miss and is
// stripped afresh), so a caller that injects its own text can never be handed another file's answer.
const _stripMemo = new Map();
export function strippedOnce(file, text) {
    const e = _stripMemo.get(file);
    if (e !== undefined && e.text === text) return e.out;
    const out = stripComments(text);
    _stripMemo.set(file, { text, out });
    return out;
}

/** Count, per capability, how many of `files` ({path, text}) use it in CODE. */
// v4934 -- A PRE-TEST BEFORE THE PATTERN: a file that cannot match is skipped, and the regex still decides the rest.
// v4953 -- BY A SHORT PIECE OF EACH NAME, NOT BY THE WHOLE NAMES. v4934 looked for every fixed string of four patterns (13 for the
// typed arrays), and measured again on 8,530 files and 99 million characters that pre-test COST more than the regexes it was put
// in front of: typed arrays 128 ms against 72, WebGPU 106 against 79. What `includes` costs is its first letter and its length: a
// piece under seven letters that starts with a rare one is found by a byte search ("Prom" 14 ms, "Promise" 45; "Adap" 17,
// "requestAdapter" 67). So each row carries pieces, every way its pattern can match holds one of them, and nine rows have some.
// runtimeGap-selfcheck proves that from each pattern's own source and holds the counts to the plain regexes' on the real tree.
export const PREFILTER_ANCHORS = Object.freeze({
    "typed arrays": Object.freeze(["Array", "DataV"]),
    "Promises": Object.freeze(["Prom"]),
    "fetch/XHR": Object.freeze(["fetch", "XML"]),
    "performance.now": Object.freeze(["perfo"]),
    "requestAnimationFrame": Object.freeze(["Anim"]),
    "WebGL": Object.freeze(["WebG", "webg"]),
    "WebGPU": Object.freeze(["vigat", "Adap"]),
    "workers/threads": Object.freeze(["Work", "Shared", "Atom", "_thre"]),
    "WebAssembly": Object.freeze(["WebA"]),
});
export function census(files, patterns = PATTERNS) {
    const out = {};
    const keys = Object.keys(patterns);
    for (const k of keys) out[k] = 0;
    // the pre-test applies only to the real table: a caller passing its own patterns gets the plain regex test
    const pre = patterns === PATTERNS ? PREFILTER_ANCHORS : {};
    for (const f of files) {
        const code = patterns === PATTERNS && f.path ? strippedOnce(f.path, f.text) : stripComments(f.text);
        for (const k of keys) {
            const pieces = pre[k];
            if (pieces && !pieces.some((p) => code.includes(p))) continue;
            if (patterns[k].test(code)) out[k]++;
        }
    }
    return { files: files.length, counts: out };
}

/** The census as rows, biggest first -- the ordering IS the finding, so it is derived and never typed. */
export function ranked(c) {
    return Object.entries(c.counts).sort((a, b) => b[1] - a[1])
        .map(([capability, n]) => ({ capability, files: n, pct: (100 * n / c.files) }));
}

export const EVIDENCE = Object.freeze(["measured", "language", "archive"]);

/**
 * What the VBA side offers, one row per capability, each tagged with HOW that is known AND -- since v4462's
 * sabotage pass -- with the BYTES that corroborate it.
 *
 * *** THE `has` COLUMN IS THE ONE A TABLE LIKE THIS GETS WRONG, BECAUSE NOTHING PUSHES BACK ON IT. *** The
 * first draft of this file declared an evidence CLASS per row and stopped there, so flipping "closures as
 * values" to `has: true` -- crediting VBA with the single capability this whole finding says it lacks -- was
 * a silent pass. A class name is a label, not a check. So every `has: true` row now names a `via`:
 *
 *   {kind: "vba-source", token}   a token that must appear in the .bas/.cls/.frm files IN THIS TREE
 *   {kind: "manifest", part, marker}   a part id and a marker that vba/archiveManifest.mjs must really hold
 *
 * and every `has: false` row carries `via: null`. The gate requires both directions, and requires the
 * corroborator to actually be found, so a flipped row has to invent bytes that exist before it can pass.
 *
 * *** POINTING THE ROWS AT BYTES IMMEDIATELY CORRECTED TWO OF THEM. *** (1) performance.now said
 * "QueryPerformanceCounter through the WinAPI declares the archive already carries" -- and this tree's VBA
 * contains no QueryPerformanceCounter at all. What it declares is kernel32 GetTickCount, at ~15.6ms, which
 * is a whole frame of quantisation at 60fps. (2) fetch/XHR was filed as an ARCHIVE claim about the
 * transmitter's servers, and the client half needs no archive: vba/modGPUBrain.bas creates
 * WinHttp.WinHttpRequest.5.1 and ai-bridge/fps-vba/modFPSControl.bas creates MSXML2.ServerXMLHTTP.6.0, both
 * async with a pile-up guard, both readable from this box. So *** ONLY ONE ROW IN THIS TABLE ACTUALLY RESTS
 * ON THE ARCHIVE, AND IT IS WebGL *** -- there is no GL of any kind in the in-tree VBA.
 */
export const VBA_SIDE = Object.freeze([
    Object.freeze({ capability: "ES modules", has: false, evidence: "language", via: null,
        note: "VBA has modules and no module SYSTEM -- no import, no export, no resolution, one flat name space per project" }),
    Object.freeze({ capability: "closures as values", has: false, evidence: "language", via: null,
        note: "no first-class function values; AddressOf yields a pointer usable only by API callbacks, and captures nothing" }),
    Object.freeze({ capability: "async/await", has: false, evidence: "language", via: null,
        note: "single-threaded and synchronous; DoEvents yields the message pump, which is not a continuation" }),
    Object.freeze({ capability: "typed arrays", has: false, evidence: "language", via: null,
        note: "Variant and fixed-type arrays exist; a contiguous byte-addressable buffer with views over it does not" }),
    Object.freeze({ capability: "Promises", has: false, evidence: "language", via: null,
        note: "follows from the absence of async/await: nothing to represent a value that is not ready yet" }),
    Object.freeze({ capability: "WebAssembly", has: false, evidence: "language", via: null,
        note: "no engine to host a module; the 21 files that touch it would need a native shim per call site" }),
    Object.freeze({ capability: "WebGPU", has: false, evidence: "language", via: null,
        note: "no adapter and no shading language binding; the archive GL engine is fixed-function OpenGL, not WebGPU" }),
    Object.freeze({ capability: "workers/threads", has: false, evidence: "language", via: null,
        note: "the item's own premise, and the second-smallest gap of the twelve rather than the defining one" }),
    Object.freeze({ capability: "requestAnimationFrame", has: false, evidence: "language", via: null,
        note: "no vsync callback; a timer loop is the substitute and is not the same contract with the compositor" }),
    // ---- the three VBA actually has, each pointed at bytes ----------------------------------------------
    Object.freeze({ capability: "performance.now", has: true, evidence: "language",
        via: Object.freeze({ kind: "vba-source", token: "GetTickCount" }),
        note: "kernel32 GetTickCount, declared PtrSafe in vba/modGPUBrain.bas -- but at ~15.6ms it quantises to " +
              "a whole frame at 60fps, so it is the capability at a resolution that cannot time frames" }),
    Object.freeze({ capability: "fetch/XHR", has: true, evidence: "language",
        via: Object.freeze({ kind: "vba-source", token: "WinHttp.WinHttpRequest" }),
        note: "async HTTP needs no archive: modGPUBrain.bas drives WinHttp.WinHttpRequest.5.1 with a pile-up " +
              "guard, and the transmitter adds the SERVER half (manifest part `transmitter`) on top of that" }),
    Object.freeze({ capability: "WebGL", has: true, evidence: "archive",
        via: Object.freeze({ kind: "manifest", part: "engine", marker: "modGL_Declares" }),
        note: "the OpenGL render engine draws through real GL -- manifest part `engine`. THE ONLY ROW HERE " +
              "resting on the archive: the in-tree VBA contains no GL call, no WGL context and no D3D of any kind" }),
]);

/** Rows whose truth rests on the archive rather than on the language. The weakest claims, listed as such. */
export const archiveRows = () => VBA_SIDE.filter((r) => r.evidence === "archive");

/** What v4462 measured. Re-take with: node tools/ship/runtimeGap-selfcheck.mjs */
export const MEASURED_AT_V4462 = Object.freeze({
    // *** THESE ARE THE SHIPPED-STATE COUNTS, AND THE FIRST SET WAS TAKEN BEFORE THIS ROUND'S OWN FILES
    // EXISTED. *** Measured at 3,795 files / 21 threads / 3,387 closures; adding runtimeGap.mjs and its gate
    // moved every row by one or two and the ratio from 161 to 154. The gate re-derives the census on each run
    // against the tree AS IT SHIPS, so the pre-round numbers would have been red forever. v4424 shipped a
    // round whose census counted its own changelog; this is the same shape, caught by the check rather than
    // by luck, and the numbers below are the ones a reader can reproduce. They moved a second time when
    // origin/main was merged in before shipping -- TWICE, and the gate caught it both times. First v4449 and
    // v4450 (four rows, four files). Then TEN concurrent versions, v4452 to v4461, which moved five rows and
    // thirteen files and pushed the ratio from 154 to 155. Then v4463's own two files, one round later, moved
    // two more rows -- the FOURTH drift this table has survived, and the fourth time the gate named it. A table
    // read back rather than re-derived would have shipped the first set of numbers four times over. *** AND THE ROUND'S OWN NUMBER COLLIDED: *** a
    // concurrent session shipped a different v4451 and reached main first, so this round is v4462.
    //
    // *** AND A THIRD MERGE MOVED THEM AGAIN, WHICH IS THE POINT OF RE-DERIVING RATHER THAN READING BACK. ***
    // *** AND THE HEADER TABLE ABOVE WENT STALE AGAINST THESE CONSTANTS, WHICH IS THE SAME DEFECT ONE LEVEL
    // OUT. *** v4477's merge re-froze the constants here and left the prose table at v4463's numbers, so the
    // file's own header disagreed with the file's own data and NOTHING CHECKED, because the gate compares the
    // census to the constants and never to the table. Both are corrected at v4478 and the divergence is
    // recorded rather than quietly repaired -- this file's header is a complaint about exactly this shape.
    // v4477 merged this round's branch, and the census grew by 54 files: 3814 -> 3868. Eight of the twelve rows
    // moved -- ES modules +54, closures +50, async/await +20, typed arrays +29, Promises +3, fetch/XHR +1,
    // WebGPU +10 -- and threads and WebAssembly did NOT, which is the finding surviving a 54-file arrival
    // rather than a claim needing protection. The ratio went 155 -> 157. The comment above says a table read
    // back rather than re-derived would have shipped the first set three times over; this is the fourth, and
    // the gate caught it every time. THE HEADLINE IS UNCHANGED: threads still rank eleventh of twelve.
    // AND A FIFTH TIME, one merge later: v4463 arrived while v4477 was verifying and added two more files
    // (3868 -> 3870, ES modules and closures +2 and +1). FIVE RE-DERIVATIONS, FIVE DIFFERENT TABLES, ONE
    // UNCHANGED HEADLINE -- threads have read 22 through every one of them. A row that survives five
    // independent populations is a finding; a row read back from the first would have been wrong five times.
    // v4487 -- 3887, MEASURED. A TENTH re-derivation in ten rounds, and the round that took it is the one
    // that measured how few frozen numbers anything checks -- THIS ONE IS CHECKED, by its own gate, on all
    // twelve rows, which v4462 fixed here after shipping with three. assertionShape shipped the identical
    // defect at v4480 and it was found by corruption rather than by reading. THREADS: 22 THROUGH ALL TEN.
    // v4485 -- 3885, MEASURED. A NINTH re-derivation in nine rounds. Two files added, and exactly two rows
    // moved by two: ES modules and closures. async/await did NOT move, because neither new file awaits --
    // a census whose rows all moved together under a two-file addition would be measuring the tree's size
    // rather than its capabilities. THREADS HAVE READ 22 THROUGH ALL NINE.
    // v4484 -- 3883, MEASURED. AN EIGHTH re-derivation in eight rounds. This round added ONE file and
    // touched five, so ES modules moved by one and closures by TWO -- the second is ui/stageInfo, which
    // gained a closure when its hardcoded path became a call. A census pinned to a file count cannot see
    // that, which is why it is re-taken and never incremented. THREADS HAVE READ 22 THROUGH ALL EIGHT.
    // v4483 -- 3882, MEASURED. A SEVENTH re-derivation in seven rounds. This round's two files are ES
    // modules using closures and NOT using await, so exactly two rows moved by two and ten did not move at
    // all -- and async/await stayed at 1342, which last round moved. A census whose rows all move together
    // under a two-file addition would be measuring the tree's size; two of twelve moving is the shape that
    // says the patterns discriminate. THREADS HAVE READ 22 THROUGH ALL SEVEN.
    // v4482 -- 3880, MEASURED, AND RE-TAKEN A SECOND TIME IN THE SAME ROUND: the first reading of 3879 was
    // taken after recordDrift.mjs existed and before its gate did, and it was stale by the time the file it
    // was measuring the cost of was finished. The ship verify caught it, not me. That is a SIXTH
    // re-derivation and the sixth different table -- and threads have still read 22 through every one.
    // It is also the exact record this round's own recordDrift.mjs does NOT check, for the reason recorded
    // there: this module has zero imports on purpose, so the walker cannot live in it and the drift
    // detector cannot see it. The one record left unwatched is the one that went stale.
    // And v4481's note on this line was WRONG: it said budgetMargin's two files
    // "sit outside the population that census walks", which is why the total had not moved. They are both in
    // the walked set -- checked directly -- so that explanation does not hold and I cannot reconstruct why
    // the earlier reading was 3878. What survives is the rule the wrong explanation was reaching for: this
    // number is MEASURED every round, never incremented from the last one, and a reason invented to explain a
    // count is worth less than re-taking it. FIVE ROUNDS RUNNING this table has been re-taken by hand.
    // *** v4623 -- RE-TAKEN 4160 -> 4163 for render/murmurKit.mjs, render/murmurKitTsl.mjs and
    // tools/ship/murmurKit-selfcheck.mjs. esModules, closures and asyncAwait move with them by construction.
    // *** THE WebAssembly ROW (23 -> 24) IS NOT THIS ROUND'S AND IS NOT REPORTED AS IF IT WERE. *** It was
    // already red on a clean checkout of d2388463 -- verified by stashing this round's work entirely and
    // re-running the gate, which still failed on that one row and only that one row. Absorbing another
    // round's drift into this round's numbers without saying so would make the next reader believe five rows
    // moved here when four did.
    //
    // *** AND IT WAS A HALF-FINISHED RE-TAKE RATHER THAN A MISSED ONE, WHICH IS THE MORE INTERESTING SHAPE. ***
    // The v4622 merge DID notice: the rank note below says in so many words "WebAssembly moved to 24 (one
    // file...)" and re-took the DERIVED rank from 11 to 12 on that basis. The census row it derives FROM was
    // left at 23. So one record in this file said 24 and another said 23 for as long as nothing re-ran the
    // gate -- a derived number updated past the measurement it is derived from. The row is corrected here
    // because a red on a number nobody disputes would block every later round for a fact already agreed.
    // v4626: 4163 -> 4164 for tools/ship/murmurSpecies-selfcheck.mjs, the species gate split out of
    // murmurKit-selfcheck so neither crosses the ship-time budget as the remaining fifteen land.
    // v4627: 4164 -> 4165 for tools/ship/fixtures/tslBuilderThrows.mjs -- ONE file for a round that shipped a
    // module's worth of colour rail, because the rail went into files that already existed. The one new file
    // is a FIXTURE: a TSL builder that throws on purpose, so the row asserting that a shader which failed to
    // build is a failed render has a subject that actually fails to build. esModules and closures moved with
    // it; nothing else did, and the WebAssembly/threads rank below is untouched.
    // v4630: 4165 -> 4167 for tools/ship/murmurSpecies2-selfcheck.mjs and tools/ship/murmurSpeciesFrames.mjs,
    // the species-gate split made BEFORE the species that would have crossed the budget. Two files for ONE
    // new gate, which is the shape of a split done properly: the second gate, and the shared measurements
    // both gates import rather than each keeping a copy free to drift.
    // v4632: 4167 -> 4169 for TWO gates. tools/ship/murmurSpecies3-selfcheck.mjs carries opal and abyss, the
    // fifth and sixth of murmur's eighteen; tools/ship/murmurSpecies4-selfcheck.mjs carries droplet, split
    // out of gate two in the same round because its swell pair cost a PAIRED 206-287 ms against a 3,000 ms
    // ceiling. Neither needed a module beside it: the measurements they use were already in
    // tools/ship/murmurSpeciesFrames.mjs, which is what the v4630 split was for -- so this count moved by two
    // where a module-plus-gate round moves it by two per SUBJECT.
    // v4634: 4169 -> 4170 for tools/ship/murmurSpecies5-selfcheck.mjs (nebula and tempest). ONE file for
    // TWO species and no module beside it -- the pair needed nothing the kit did not already have, which is
    // what v4623's kit round and v4629's mh_surface round were for.
    // *** v4645 -- THE MERGE PRODUCED TWO `files:` KEYS IN THIS ONE FROZEN OBJECT AND JS TOOK THE
    // SECOND SILENTLY. *** Both lines' rounds re-took the count and each wrote its own field; taking
    // one side of one conflict hunk and keeping the other side's elsewhere left them both in. A
    // duplicate key is not a merge artefact you can see in a diff -- the file parses, the record
    // freezes, and the earlier number is simply gone. main's per-round chain is kept here as PROSE so
    // nothing is lost, and the single live field is below.
    // main's chain: v4644 -- RE-TAKEN 4182 -> 4184 for the two SUCCESS-flash gates.  // v4641 -- RE-TAKEN 4180 -> 4182 for the two mh_live gates.  // v4640 -- RE-TAKEN 4178 -> 4180 for the two prism/helix gates.  // v4639 -- RE-TAKEN 4176 -> 4178 for the two duet/chorus gates.  // v4638 -- RE-TAKEN 4174 -> 4176 for the two aura/flux gates.  // v4637 -- RE-TAKEN 4172 -> 4174 for the two arc/sol gates.  // v4636 -- RE-TAKEN 4170 -> 4172 for the two fathom/geode gates.  // v4622-merge-b -- RE-TAKEN after the actual merge landed: 4135 -> 4160.
                                   // shared history through v4582: 4079 for tools/ship/zipWriter-selfcheck.mjs (commit c3f1fecb's, not either branch's own round) -- v4526 merge: 3887 -> 4002, this branch's rounds; v4527: 4004; v4528: 4007; v4529: 4009; v4530: 4011; v4533: 4012 (ai-bridge/runBusy.js); v4536: 4014 (physics/mesh/uvUnwrap.mjs and its gate); v4537: 4016 (physics/mesh/uvLscm.mjs and its gate); v4539: 4018 (physics/render/splitSum.mjs and its gate); v4543: 4020 (nav/navmesh.mjs and its gate); v4544: 4022 (physics/character/terrainWalk.mjs and its gate); v4545: 4023 (tools/ship/navWiring-selfcheck.mjs); v4546: 4024 (tools/ship/navWiringLive-selfcheck.mjs; the harness is HTML and not counted); v4547: 4025 (tools/ship/engineSceneBot-selfcheck.mjs); v4548: 4029 (tools/ship/treeRead.mjs, tools/ship/recordReach.mjs and their two gates); v4550: 4031 (tools/export/glbConformance.mjs and its gate); v4552: 4033 (nav/detourScale.mjs and its gate; the terrain fixture is JSON and not counted); v4554: 4035 (world/surfaceProbe.mjs and its gate); v4555: 4036 (world/chunk-selfcheck.mjs; the module it gates already existed); v4556: 4038 (tools/ship/versionMarker.js and its gate -- .js RATHER THAN .cjs on purpose: this walk matches .js/.mjs and NOT .cjs, so the first draft of that module was invisible here and moved this count by one where a module-plus-gate round moves it by two); v4557: 4039 (tools/ship/ritualCoherence-selfcheck.mjs; the ritual it gates already existed); v4559: 4041 (ui/pipboyItems.mjs and its gate); v4560: 4043 (tools/mesh/xatlasRef.mjs and its gate; the C++ harness and the JSON record are neither .js nor .mjs and are not counted); v4563: 4044 (world/fluidSystem-selfcheck.mjs; the module it gates already existed); v4564: 4052 -- 4050 with NO NEW FILE, the walk starting to count the six .cjs modules it had never been able to see, then 4052 for tools/ship/sourceKind.mjs and its gate; v4566: 4056 for the incremental-sweep round -- tools/ship/inputProbe.mjs, tools/ship/inputSets.mjs, tools/ship/recordInputs.mjs and tools/ship/inputSets-selfcheck.mjs. FOUR files for one gate, which is unusual here and is the shape of the thing: the probe must be a SEPARATE module because it is loaded with --import into the gate being measured, the rule has to be importable by both the recorder and quickSweep, and the recorder is the expensive pass nobody wants inside the rule; v4567: 4062 for the loader-hook probe -- tools/ship/probe/{record,fsShim,fsPromisesShim,cpShim,cpWrap,hooks}.mjs. SIX files and NO new gate, which is the opposite of the usual shape: a module.register() hook needs its shims in their own directory so the hook can tell the shim's own import of the real builtin from everybody else's by a single prefix test, and the wrappers are shared between the ESM shim and the CJS patch so the two cannot make different judgements about the same spawn; v4577: 4074 for physics/raceKnob-selfcheck.mjs, ONE file -- the module it gates already existed, and the round wrote a gate rather than a module because MEASURED_V4527's only reader was the module's own reportLines(); v4579: 4076 for render/starField.mjs and its gate -- the shared starfield the three star pages had each hand-copied; v4580: 4078 for render/skyStars.mjs and its gate -- the engine's own night sky, which had no CPU reference at all.
                                   // DIVERGED AT 4079: this branch went its own way to 4123 via the origin/main MERGE (the 25-gate arrival re-taken alongside it -- F82 Fresnel / specular-probe family, AI-presence-orb set, FXAA, Draco encode and others -- read off census(), not guessed), then v4622 -- RE-TAKEN: 4123 -> 4135 from the ordinary growth of concurrent rounds on this same unshipped branch; see esModules/closures/asyncAwait/typedArrays/promises/fetchXhr/performanceNow/raf/threads below for what moved with it. webgpu and wasm held.
                                   // MEANWHILE origin/main went its own way from 4079 to 4104: v4584: 4081; v4585: 4083; v4586: 4087; v4587: 4090 (the three sibling gates of the v4586 knob modules: physics/apsidalKnob-, impactKnob- and hologramKnob-selfcheck.mjs); v4588: 4096 (the turret copilot: physics/turret.mjs, brain/gunnerPolicy.mjs, render/raceTurret.mjs and their gates physics/turret-, brain/gunnerPolicy- and tools/ship/raceTurret-selfcheck.mjs); v4589: 4098 (render/carViews.mjs and tools/ship/carViews-selfcheck.mjs); v4590: 4100 (physics/slick.mjs and physics/slick-selfcheck.mjs); v4591: 4102 (world/buildingTopple.mjs and world/buildingTopple-selfcheck.mjs); v4592: 4104 (physics/spellAmmo.mjs and physics/spellAmmo-selfcheck.mjs).
                                   // v4622-merge -- RE-TAKEN on this branch's actual merge of origin/main: both histories above diverged from 4079 and are both real. The final reading is a fresh census() over the merged tree.

    // v4536 -- RE-TAKEN AT THE MERGE: 4066 -> 4069. Both lines added files in the same window -- two here
    // for the partition scorer and one on main for the provenance gate -- and each side's note was right for
    // a tree holding only its own. Re-derived from the merged tree rather than summed from the two notes.
    // v4537 -- RE-TAKEN: 4071 -> 4073, the two files of the backlog-absence round.
    // v4537 -- RE-TAKEN AT THE MERGE: 4079 -> 4083, the four files this branch added across two rounds.
    // v4538 -- RE-TAKEN: 4083 -> 4085, the two files of the path-cost round.
    // v4539 -- RE-TAKEN: 4085 -> 4087, the two files of the ground-probe round.
    // v4540 -- RE-TAKEN AT THE MERGE: 4081 -> 4089.
    // v4541 -- RE-TAKEN: 4089 -> 4091, for physics/character/capsuleMove.mjs and its gate -- the
    // ordinary module-plus-gate shape, two files.
    // v4543 -- RE-TAKEN: 4091 -> 4093, for physics/character/capsuleGround.mjs and its gate.
    // v4544 -- RE-TAKEN: 4093 -> 4095, for physics/character/fallBody.mjs and its gate.
    // v4545 -- RE-TAKEN: 4095 -> 4096, for tools/ship/playerGround-selfcheck.mjs. ONE file and not two,
    // because the round's other half edits camera/camera.js, which this walk has always counted.
    // v4546 -- RE-TAKEN: 4096 -> 4097, for tools/ship/playerSlope-selfcheck.mjs. ONE file again, and for
    // the same reason: the slope rule lands in camera/camera.js, which was already counted.
    // v4547 -- RE-TAKEN: 4097 -> 4099, TWO this time -- tools/ship/controllerAgreement.mjs and its gate.
    // v4548 -- RE-TAKEN: 4099 -> 4100, for tools/ship/cameraFall-selfcheck.mjs. ONE file, and the round's
    // other half DELETES code: two copies of a fall out of camera/camera.js, which was already counted.
    // v4549 -- RE-TAKEN: 4100 -> 4101, for tools/ship/playerBody-selfcheck.mjs.
    // v4550 -- RE-TAKEN: 4101 -> 4102, for tools/ship/playerWater-selfcheck.mjs.
    // v4551 -- RE-TAKEN: 4102 -> 4103, for the device half split out of voxelAvatar-selfcheck. A SPLIT
    // MOVES THIS COUNT THOUGH NO NEW CODE WAS WRITTEN, which is what a file census measures.
    // v4552 -- RE-TAKEN: 4103 -> 4104, for tools/ship/walkGround-selfcheck.mjs.
    // v4554 -- RE-TAKEN: 4104 -> 4105, for tools/ship/kaijuGround-selfcheck.mjs.
    // *** BOTH LINES RE-TOOK THIS TABLE AGAINST A TREE THE OTHER COULD NOT SEE, AND THE READINGS BELOW ARE
    // NEITHER OF THEIRS. *** The sets overlap on everything predating the split, so the two are not summed;
    // they are RE-DERIVED by running the census over the merged tree. Both note chains are kept, because a
    // chain that loses a round stops being a history of how the number moved.
    // this line's chain:      // v4526 merge: 3887 -> 4002, this branch's rounds; v4527: 4004; v4528: 4007; v4529: 4009; v4530: 4011; v4533: 4012 (ai-bridge/runBusy.js); v4536: 4014 (physics/mesh/uvUnwrap.mjs and its gate); v4537: 4016 (physics/mesh/uvLscm.mjs and its gate); v4539: 4018 (physics/render/splitSum.mjs and its gate); v4543: 4020 (nav/navmesh.mjs and its gate); v4544: 4022 (physics/character/terrainWalk.mjs and its gate); v4545: 4023 (tools/ship/navWiring-selfcheck.mjs); v4546: 4024 (tools/ship/navWiringLive-selfcheck.mjs; the harness is HTML and not counted); v4547: 4025 (tools/ship/engineSceneBot-selfcheck.mjs); v4548: 4029 (tools/ship/treeRead.mjs, tools/ship/recordReach.mjs and their two gates); v4550: 4031 (tools/export/glbConformance.mjs and its gate); v4552: 4033 (nav/detourScale.mjs and its gate; the terrain fixture is JSON and not counted); v4554: 4035 (world/surfaceProbe.mjs and its gate); v4555: 4036 (world/chunk-selfcheck.mjs; the module it gates already existed); v4556: 4038 (tools/ship/versionMarker.js and its gate -- .js RATHER THAN .cjs on purpose: this walk matches .js/.mjs and NOT .cjs, so the first draft of that module was invisible here and moved this count by one where a module-plus-gate round moves it by two); v4557: 4039 (tools/ship/ritualCoherence-selfcheck.mjs; the ritual it gates already existed); v4559: 4041 (ui/pipboyItems.mjs and its gate); v4560: 4043 (tools/mesh/xatlasRef.mjs and its gate; the C++ harness and the JSON record are neither .js nor .mjs and are not counted); v4563: 4044 (world/fluidSystem-selfcheck.mjs; the module it gates already existed); v4564: 4052 -- 4050 with NO NEW FILE, the walk starting to count the six .cjs modules it had never been able to see, then 4052 for tools/ship/sourceKind.mjs and its gate; v4566: 4056 for the incremental-sweep round -- tools/ship/inputProbe.mjs, tools/ship/inputSets.mjs, tools/ship/recordInputs.mjs and tools/ship/inputSets-selfcheck.mjs. FOUR files for one gate, which is unusual here and is the shape of the thing: the probe must be a SEPARATE module because it is loaded with --import into the gate being measured, the rule has to be importable by both the recorder and quickSweep, and the recorder is the expensive pass nobody wants inside the rule; v4567: 4062 for the loader-hook probe -- tools/ship/probe/{record,fsShim,fsPromisesShim,cpShim,cpWrap,hooks}.mjs. SIX files and NO new gate, which is the opposite of the usual shape: a module.register() hook needs its shims in their own directory so the hook can tell the shim's own import of the real builtin from everybody else's by a single prefix test, and the wrappers are shared between the ESM shim and the CJS patch so the two cannot make different judgements about the same spawn; v4577: 4074 for physics/raceKnob-selfcheck.mjs, ONE file -- the module it gates already existed, and the round wrote a gate rather than a module because MEASURED_V4527's only reader was the module's own reportLines(); v4579: 4076 for render/starField.mjs and its gate -- the shared starfield the three star pages had each hand-copied; v4580: 4078 for render/skyStars.mjs and its gate -- the engine's own night sky, which had no CPU reference at all; v4582: 4079 for tools/ship/zipWriter-selfcheck.mjs, which is commit c3f1fecb's and not this round's; v4584: 4081
    // the FSR line's chain:   // v4526 merge: 3887 -> 4002, this branch's rounds; v4527: 4004; v4528: 4007; v4529: 4009; v4530: 4011; v4533: 4012 (ai-bridge/runBusy.js); v4536: 4014 (physics/mesh/uvUnwrap.mjs and its gate); v4537: 4016 (physics/mesh/uvLscm.mjs and its gate); v4539: 4018 (physics/render/splitSum.mjs and its gate); v4543: 4020 (nav/navmesh.mjs and its gate); v4544: 4022 (physics/character/terrainWalk.mjs and its gate); v4545: 4023 (tools/ship/navWiring-selfcheck.mjs); v4546: 4024 (tools/ship/navWiringLive-selfcheck.mjs; the harness is HTML and not counted); v4547: 4025 (tools/ship/engineSceneBot-selfcheck.mjs); v4548: 4029 (tools/ship/treeRead.mjs, tools/ship/recordReach.mjs and their two gates); v4550: 4031 (tools/export/glbConformance.mjs and its gate); v4551: 4045 -- FOURTEEN files at once, because this record was not re-taken for the five rounds of the FSR arc; v4552: 4048 (render/temporalReject.mjs, its WGSL and its gate); v4553: 4051 (render/temporalLock.mjs, its WGSL and its gate); v4554: 4052 (one gate; the round extended two existing modules rather than adding any); v4555: 4053 (the same shape again -- one gate, two modules extended); v4556: 4054 (and again -- three rounds running); v4557: 4055 (four); v4558: 4056 (five); v4559: 4057 (six); v4560: 4060 -- THREE, the first round of the arc to add a module, a kernel and a gate at once; v4561: 4061 (one gate; the round changed the shared harness rather than adding a module); v4562: 4062 (one gate; the round extended ringFloor and its kernel rather than adding a module); v4563: 4063 (one gate; the round extended ringFloor and temporalLock rather than adding a module); v4564: 4064 (one gate; the round added a phase form to ringFloor rather than a module); v4565: 4065 (one gate; the round composed a second step bound into ringFloor rather than adding a module); v4566: 4066 (one gate; the round gated ringFloor's ring term rather than adding a module); v4567: 4067 (one gate; the round added a yawing fixture and a row to motionVectors rather than a module); v4568: 4068 (one gate; the round added quantiles to ringFloor rather than a module); v4569: 4069 (one gate; the round brought the kernel up rather than adding a module); v4570: 4070 (one gate; the round audited the arc's twelve kernels rather than adding a module); v4571: 4071 (one gate; the round measured what a half-texel fixture hides and built the shape row rather than adding a module); v4572: 4073 -- TWO, a gate and tools/ship/temporalCorpus.mjs, the first round of this arc to add a module since v4560; v4573: 4073 (no new file; the round widened three existing gates); v4574: 4074 (one gate); v4575: 4075 (one gate); v4576: 4076 (one gate); v4577: 4077 (one gate); v4578: 4078 (one gate); v4579: 4079 (one gate); v4580: 4080 (one gate); v4581: 4081 (one gate); v4582: 4082 (one gate); v4583: 4083 (one gate); v4584: 4084 (one gate); v4585: 4085 (one gate); v4588: 4087 (fx/fsr/fsrGPU.js and its gate -- the FSR kernels' first caller outside a gate); v4589: 4089 (tools/ship/kernelReach.mjs and its gate); v4590: 4091 (render/temporalGPU.mjs and its gate); v4592: 4093 (render/motionVectorsGPU.mjs and its gate); v4593: 4095 (render/temporalRejectGPU.mjs and its gate) -- AND THE workers/threads ROW DID NOT MOVE, WHICH TOOK AN EDIT TO THE ARRIVING GATE. Its first draft asserted that tools/ship/selfchecks.mjs contains no /parallelWorkers|new Worker\\(/, and the literals in that regex put the gate into THIS census's workers/threads bucket -- a MENTION counted as a USE, which would have taken closuresOverThreads from 166 to 159 and made this module's headline finding turn on a file that spawns nothing. The row was rewritten to require a SYNCHRONOUS spawn instead, which is the stronger property anyway: execFileSync in a sequential loop cannot be concurrent, and no absence needs asserting. The detector is unchanged and still counts mentions; this is recorded as its known limit rather than papered over
    // *** RE-DERIVED AT THE main MERGE. *** Both lines re-took this against a tree the other could not see,
    // and the readings overlap on everything predating the split, so they are run over the merged tree rather
    // than added. Both prior readings are kept in the chain above; a discarded one is evidence about the method.
    // *** v4776 -- RE-DERIVED AT THE MERGE OF THE exported-functions-mesh LINE (its commits labelled v4646-v4775,
    // ENGINE_VERSION never bumped). Both lines re-took these rows over their own tree, so neither figure
    // describes the union. Both histories are kept below; the live figures are re-derived over the merged tree. ***
    // ---- this line (main, v4680-v4697) ----
    // v4647g -- RE-DERIVED: 4286 -> 4288 for tools/ship/cliArgs.mjs and its gate. THREE of the thirteen
    // rows moved and the shape is the point: ES modules +2 and closures +2 (both files are modules and
    // both hold arrow functions), but async/await only +1 -- the gate awaits an import, the parser does
    // not await anything. A files-only check would call this a two-file round and miss that the two files
    // are not alike, which is the distinction the twelve rows beside the count exist to make.
    // v4647p -- 4288 -> 4289: tools/ship/sweepRotation-selfcheck.mjs. ES modules and closures by one
    // each; async/await unmoved, because the gate awaits nothing.
    // *** v4667 -- RE-DERIVED AT THE MERGE: both lines re-took this over their own tree, so
    // neither figure describes the union. Both histories kept; the numbers are re-derived below.
    // ---- this branch's line ----
    // (this branch's figure and its history, superseded by the merge re-derive below)
    // files: 4298,               // v4666 -- RE-DERIVED: two files (tools/ship/declaredCost.mjs, its gate); three rows moved, nine held. v4664 -- RE-DERIVED: two files (tools/ship/thrownRow.mjs, its gate); five rows moved, seven held. v4663 -- RE-DERIVED: three files (tools/ship/wasmTeardown.mjs, its gate, tools/ship/wasmExitHook.cjs); seven rows moved, five held. v4649r -- RE-DERIVED: tools/ship/pixelWorst.mjs arrived, one ES module with no closure, no await and no device call in it -- TWO rows moved and ten held. v4649 -- RE-DERIVED: tools/ship/fixtureLitter.mjs arrived, one ES module using closures and one await (a dynamic import in playwrightResolve-selfcheck at v4648r) -- four rows moved, eight held. v4647 -- RE-DERIVED after this session's own eleven files; see the note below. v4645 -- RE-DERIVED AT THE main MERGE over the merged tree. RE-DERIVED AT THE main MERGE: 4169 on this branch, 4172 on main, 4260 merged -- LESS than the sum, which is why it is run
    // ---- the murmuration line ----
    // *** v4667 -- RE-DERIVED OVER THE MERGED TREE, and it is LESS than the sum of the two lines'
    // figures for the reason the v4645 note beside this already records: the two branches share files.
    // 4298 here, 4300 on main, 4307 merged. SEVEN rows moved and five held -- ES modules +6, closures
    // +7, async/await +3, typed arrays +1, Promises +2, WebAssembly 23 -> 24. That last one is this
    // branch's tools/ship/wasmExitHook.cjs, the file the wasm census could not see either, arriving in
    // a row that counts it correctly because this census reads every extension rather than three.
    // v4677 -- RE-DERIVED: THREE files arrived (tools/ship/cloneProvision-selfcheck.mjs at v4676, which did not
    // re-take this, plus tools/ship/exitBusy.mjs and its gate) and SEVEN of twelve rows moved while five held.
    // *** THE ONE WORTH READING IS workers/threads, 23 -> 25, WHICH HAD NOT MOVED IN TWENTY-FIVE ARRIVALS. ***
    // It moved because exitBusy's probe uses SharedArrayBuffer and Atomics.wait -- and it uses them to DEMONSTRATE
    // A MEASUREMENT THAT DOES NOT WORK: parking the main thread reads ~0.1 ms where an awaited window reads 40-100,
    // because the queued work is main-thread work and parking the thread forbids it. The capability is genuinely
    // there, the census is right to count it, and the reason it is there is a disproven instrument kept in place
    // so the next reader sees the number instead of rebuilding the hook. A census read back rather than
    // re-derived would have missed all seven.
    // v4678 -- RE-DERIVED: TWO files arrived (tools/ship/deadlineLeak.mjs and its gate) and FIVE of twelve rows
    // moved while seven held -- files +2, ES modules +2, closures +2, async/await +1, Promises +2. workers/threads
    // did NOT move this time, which is right: v4677 moved it because its probe genuinely uses SharedArrayBuffer,
    // and a round about a timer handle touches no threading primitive at all. A census whose rows moved together
    // under every arrival would be measuring the tree's size rather than its capabilities.
    // v4679 -- RE-DERIVED: TWO files arrived (tools/ship/boxTimings.mjs and its gate) and THREE of twelve rows
    // moved -- files +2, ES modules +2, closures +2. Nine held: no async/await, no Promises, no typed arrays and
    // no threading primitive, which is right for a pair that reads JSON records and spawns gates synchronously.
    // (superseded at the v4776 merge) files: 4316,                              // v4691 -- RE-DERIVED: tools/ship/textureInProbe.mjs arrived, one ES module with a closure and top-level await -- four rows moved (files, ES modules, closures, async/await) and eight held.
    // v4687 -- RE-DERIVED: world/traderGraphGithub.mjs arrived, one ES module using closures and await -- four rows moved (files, ES modules, closures, and async/await +2 -- the census counts FILES, and the second is tools/ship/traderGraph-selfcheck.mjs, which awaits the new module for the first time), eight held.  // v4660 -- RE-DERIVED: tools/ship/murmurIgniteFour-selfcheck.mjs arrived, one ES module using closures and await -- four rows moved, eight held, and closuresOverThreads did NOT move (3866 / 23 still rounds to 168).  // v4659 -- RE-DERIVED: tools/ship/murmurIgniteAxis-selfcheck.mjs arrived, one ES module using closures and await -- four rows moved, eight held, and closuresOverThreads did NOT move (3865 / 23 still rounds to 168).  // v4658 -- RE-DERIVED: tools/ship/murmurComplete-selfcheck.mjs arrived, one ES module using closures and await -- four rows moved, eight held, and closuresOverThreads did NOT move (3864 / 23 still rounds to 168).  // v4656 -- RE-DERIVED: tools/ship/murmurGesture-selfcheck.mjs arrived, one ES module using closures and await -- four rows moved, eight held, and closuresOverThreads did NOT move (3863 / 23 still rounds to 168).  // v4655 -- RE-DERIVED: tools/ship/murmurClock2-selfcheck.mjs arrived, one ES module using closures and await -- four rows moved, eight held, and closuresOverThreads did NOT move (3862 / 23 still rounds to 168).  // v4654 -- RE-DERIVED: tools/ship/murmurClock-selfcheck.mjs arrived, one ES module using closures and await -- four rows moved, eight held, and closuresOverThreads did NOT move (3861 / 23 still rounds to 167).  // v4653 -- RE-DERIVED: the two st.drive gates arrived, both ES modules using closures and await -- four rows moved, eight held, and closuresOverThreads did NOT move (3860 / 23 still rounds to 167).  // v4650 -- RE-DERIVED: tools/ship/murmurTempo-selfcheck.mjs arrived, one ES module using closures and one await (its render section) -- four rows moved, eight held, and closuresOverThreads did NOT move (3858 / 23 still rounds to 167).  // v4649r -- RE-DERIVED: tools/ship/pixelWorst.mjs arrived, one ES module with no closure, no await and no device call in it -- TWO rows moved and ten held. v4649 -- RE-DERIVED: tools/ship/fixtureLitter.mjs arrived, one ES module using closures and one await (a dynamic import in playwrightResolve-selfcheck at v4648r) -- four rows moved, eight held. v4647 -- RE-DERIVED after this session's own eleven files; see the note below. v4645 -- RE-DERIVED AT THE main MERGE over the merged tree. RE-DERIVED AT THE main MERGE: 4169 on this branch, 4172 on main, 4260 merged -- LESS than the sum, which is why it is run
    // ---- the exported-functions-mesh line ----
    // (superseded at the v4776 merge) files: 4453,               // v4775: no file added; Promises 384 -> 385, tools/ship/threeUpstream-selfcheck.mjs running its two pages
                               // at once (Promise.all).
                               // v4773: 4451 -> 4453 for tools/ship/threeUpstreamPaths-selfcheck.mjs (the patches on the paths their drafts'
                               // reproductions skip) and tools/ship/threePatch.mjs (the hunk applier, moved out of threeUpstream-selfcheck).
                               // v4772: 4450 -> 4451 for render/temporalTslMany-selfcheck.mjs -- the motion stage past 1024 instances, on both
                               // backends (WebGL +1: it names WebGL2; requestAnimationFrame +1: it steps one browser frame at a time).
                               // v4771: no file added; typedArrays 1214 -> 1215, tools/ship/threeUpstream-selfcheck.mjs allocating one now
                               // (its stage row's Float32Array, on the patched three.js build).
                               // v4770: 4449 -> 4450 for render/temporalTslNodes-selfcheck.mjs -- what the motion stage refused, followed, on both
                               // backends (WebGL +1: it names the WebGL2 one). Every row from the census.
                               // v4769: 4448 -> 4449 for fx/fsr/fsrFrameGenReach-selfcheck.mjs -- where the flow lost to the vectors on pans, and a
                               // fill that reaches 16 (performance.now +1: it times the fill). Every row from the census.
                               // v4768: 4447 -> 4448 for fx/fsr/fsrFlowRetry-selfcheck.mjs -- the flow's blocks the window did not explain, searched
                               // again wider. Closures +2: the gate, and render/flowCost.mjs's first arrow (the retry's levels, filtered).
                               // v4767: 4446 -> 4447 for fx/fsr/fsrFrameGenLayerCost-selfcheck.mjs -- the translucent layer's depth from the generator,
                               // not a geometry pass (performance.now +1: it times). Every row from the census.
                               // v4766: 4445 -> 4446 for tools/ship/fsrThreeWorld-selfcheck.mjs -- fsr-three.html showing the translucent layer, the
                               // lens, the batch, the sprites and the compute particles. Every row from the census.
                               // v4765: 4444 -> 4445 for fx/fsr/fsrFrameGenBackdrop-selfcheck.mjs -- lenses that read the frame behind them, drawn over
                               // the generated frame (performance.now +1: it times its page). Every row from the census.
                               // v4764: 4442 -> 4444 for tools/ship/realGpuRun.mjs and its selfcheck -- the FSR gates on a real GPU (performance.now
                               // and requestAnimationFrame +1 each: the runner's sorting rule NAMES them). Every row from the census.
                               // v4763: 4441 -> 4442 for tools/ship/threeUpstream-selfcheck.mjs -- the three.js bug-report drafts' reproductions, run
                               // against the vendored r185 (WebGL +1: they name forceWebGL). Every row from the census.
                               // v4762: 4440 -> 4441 for render/temporalTslCompute-selfcheck.mjs -- particles a compute pass moves, through the motion
                               // stage, on both backends (WebGL +1: it names forceWebGL). Every row from the census.
                               // v4761: 4439 -> 4440 for render/temporalTslZoo-selfcheck.mjs -- the rest of the mesh zoo through the motion stage, on both
                               // backends (WebGL +1: it names forceWebGL). Every row from the census.
                               // v4760: 4436 -> 4439 for render/translucentLayer.mjs, render/translucentLayer-selfcheck.mjs and fx/fsr/fsrFrameGenTranslucent-selfcheck.mjs
                               // -- translucent things as a layer drawn at the generated time (WebGL +1: the layer's gate names forceWebGL). Every row from the census.
                               // v4759: 4435 -> 4436 for fx/fsr/fsrFlowStill-selfcheck.mjs -- standing still as a flow guess below the coarsest\nlevel, and a still highlight on a moving belt. Every row from the census.
                               // v4758: 4434 -> 4435 for fx/fsr/fsrFlowSeed-selfcheck.mjs -- the optical flow seeded with the application's vectors\nunder fast pans. Every row from the census.
                               // v4757: 4433 -> 4434 for render/temporalTslMeshes-selfcheck.mjs -- skinned and morphed meshes and an orthographic camera\nthrough the motion stage, on both backends (WebGL +1: it names forceWebGL). Every row from the census.
                               // v4756: 4432 -> 4433 for fx/fsr/fsr3LiveClock-selfcheck.mjs -- FSR3 paced on the browser's own clock, the first gate in\nthe tree to drive a render loop from requestAnimationFrame (+2 rows there). Every row from the census.
                               // v4755: 4431 -> 4432 for fx/fsr/fsrFrameGenUi-selfcheck.mjs -- a translucent, moving UI over a generated frame,\nand the UI drawn at the time generated. Every row from the census.
                               // v4753: 4430 -> 4431 for fx/fsr/fsrFlowGrid-selfcheck.mjs -- the optical flow with each level of its pyramid on its\nown block grid, the generator's default. Every row from the census.
                               // v4752: 4429 -> 4430 for fx/fsr/fsrFrameGenParticles-selfcheck.mjs -- particles through the generator: the motion stage's\nown instance history, and particles drawn at the generated time. Every row from the census.
                               // v4751: 4428 -> 4429 for fx/fsr/fsr3Hold-selfcheck.mjs -- FSR3 holding two pairs, the pacer's line kept with its\nmargin. Every row from the census.
                               // v4750: 4427 -> 4428 for fx/fsr/fsrFrameGenWorld-selfcheck.mjs -- the reconciliation's still test in the world, with the\ncamera's own motion from the motion stage. Every row from the census.
                               // v4748: 4424 -> 4427 for render/flowCost.mjs and two gates -- the optical flow's reads counted, held to the mirror\nand to the device's time. Every row from the census.
                               // v4747: 4423 -> 4424 for fx/fsr/fsr3Late-selfcheck.mjs -- a late real frame through FSR3 and the pacer on the device,\nwith the pacer confined to the pair the generator holds. Every row from the census.
                               // v4746: 4420 -> 4423 for render/flicker.mjs and two gates -- what a displayed sequence alternates that the scene does not,\nand frame generation graded by it. Every row from the census.
                               // v4745: 4419 -> 4420 for fx/fsr/fsrFrameGenScene-selfcheck.mjs -- shadows, a reflection and a HUD between two frames, the\nstill-surface margin and the UI composited. Every row from the census.
                               // v4744: 4418 -> 4419 for fx/fsr/fsrFrameGenArc-selfcheck.mjs -- the toward stage and the arc generator, and the measurement that\ncorrected v4741. Every row from the census.
                               // v4743: 4415 -> 4418 for render/framePacer.mjs and two gates -- a pacer for frame generation, four policies graded by judder,\nnew images and latency, and FSR3 driven by it on the device. Every row from the census.
                               // v4742: 4413 -> 4415 for fx/fsr/fsr3Tsl.mjs and its gate -- FSR2 with frame generation between its upscaled frames, from\nthe field FSR2 already renders. Every row from the census.
                               // v4741: 4410 -> 4413 for render/flowReconcileTsl.mjs and two gates -- the vectors reconciled with the optical flow, per block as the\nmirror and per pixel as measured. Every row from the census.
                               // v4740: 4408 -> 4410 for render/opticalFlowTsl.mjs and its gate -- the optical flow as TSL: a luma pyramid built on the device and one\nsearch pass per level, nested Loops named. Every row from the census.
                               // v4739: 4406 -> 4408 for tools/ship/pageShot.mjs and its gate -- WebGPU pages shot as presented, under PRESENT_ARGS: the device loss
                               // Level 11 recorded was the launch flags. Every row from the census.
                               // v4738: 4404 -> 4406 for fx/fsr/fsrFrameGenTsl.mjs and its gate -- the frame-generation driver: motion field to flow, splat, fill,
                               // warp, and the older depth kept. Every row from the census.
                               // v4737: 4402 -> 4404 for render/holeFillTsl.mjs and its gate -- the fill as a fragment gather, both preferences and all five side modes,
                               // and the side-aware warp. Every row from the census.
                               // v4736: 4400 -> 4402 for render/frameInterpTsl.mjs and its gate -- frame interpolation as TSL: one instanced quad per block,
                               // depth-tested strictly, so the nearer block wins and a tie keeps the first writer. Every row from the census.
                               // v4735: 4399 -> 4400 for fx/fsr/fsrTemporalLockGhost-selfcheck.mjs -- the case a lock is dangerous in, through the driver: a chequer
                               // the lock detector reads as ridges everywhere, a box sliding across it. Every row from the census.
                               // v4734: 4398 -> 4399 for render/shaderRound-selfcheck.mjs -- the census of round() in shipped shaders, after frameInterp, holeFill and
                               // opticalFlow were found rounding ties to even against Math.round mirrors. Every row from the census.
                               // v4733: 4396 -> 4398 for fx/fsr/fsrTemporalHalf-selfcheck.mjs and fx/fsr/fsrTemporalHalfQuality-selfcheck.mjs -- the driver's default
                               // HalfFloat targets graded at last: the chain against a mirror rounded where the device writes half, and against float. Every row from the census.
                               // v4732: 4395 -> 4396 for fx/fsr/fsrTemporalLocks-selfcheck.mjs -- the gate that measures what the locks buy: wires thinner than
                               // a render pixel, still and moving, and a knot with nothing thin. Every row from the census.
                               // v4731: 4390 -> 4395 for render/reactiveTsl.mjs, fx/fsr/fsrTemporalTsl.mjs and three gates -- the reactive mask, the driver that
                               // composes FSR2's chain over a three.js scene, and the gate that measures it against FSR1. Every row from the census.
                               // v4730: 4386 -> 4390 for render/temporalClipTsl.mjs, render/temporalLockTsl.mjs and their two gates -- the depth clip and the lock ring,
                               // split out of render/temporalTsl.mjs. Every row from the census.
                               // v4727: 4384 -> 4386 for render/temporalTsl.mjs and its gate -- the temporal chain's inputs as TSL. ES modules,
                               // closures and async/await by two, typed arrays by one, WebGL by one. Every row from the census.
                               // v4726: 4382 -> 4384 for fx/fsr/fsrTsl.mjs and its gate -- FSR1 as TSL nodes. ES modules,
                               // closures and async/await by two, typed arrays by one (the gate's float fixtures), and WebGL
                               // by one: the module and its gate name three's WebGL2 backend. Every row from the census.
                               // v4723: 4381 -> 4382 for tools/ship/frameDisagreeMeasure-selfcheck.mjs, the measurement
                               // gates' shape: async/await by one for C12. Every row from the census.
                               // v4722: 4379 -> 4381 for tools/ship/frameDisagree.mjs and its gate. async/await by one --
                               // the runner's harvest; the gate drives no page. Every row from the census.
                               // v4721: 4378 -> 4379 for tools/ship/frameSwayRepMeasure-selfcheck.mjs, the measurement
                               // gates' shape: async/await by one for C12. Every row from the census.
                               // v4720: 4376 -> 4378 for tools/ship/frameSwayRep.mjs and its gate. async/await by two --
                               // the runner's harvest and the gate's x1 drives. Every row from the census.
                               // v4719: 4375 -> 4376 for tools/ship/frameSwayMeasure-selfcheck.mjs, the measurement
                               // gates' shape: async/await by one for C12. Every row from the census.
                               // v4718: 4372 -> 4375 for render/slabPath.mjs, tools/ship/frameSway.mjs and its gate.
                               // async/await by two -- the runner's harvest and the gate's x1 drives. The page's new
                               // path option is .html and uncounted. Every row from the census.
                               // v4717: 4371 -> 4372 for tools/ship/frameReverseMeasure-selfcheck.mjs, the measurement
                               // gates' shape: async/await by one for C12. Every row from the census.
                               // v4716: 4369 -> 4371 for tools/ship/frameReverse.mjs and its gate. async/await by one --
                               // the runner's harvest; the gate drives no page. Every row from the census.
                               // v4715: 4368 -> 4369 for tools/ship/frameGainMeasure-selfcheck.mjs, the measurement
                               // gates' shape: async/await by one for C12. Every row from the census.
                               // v4714: 4366 -> 4368 for tools/ship/frameGain.mjs and its gate. async/await by two --
                               // the runner's harvest and the gate's x1 drives. Every row from the census.
                               // v4713: 4364 -> 4366 for render/frameVerdicts.mjs and its gate. async/await by one and
                               // Promises by one, both the gate's page drive; the page's edit is .html and uncounted.
                               // Every row from the census.
                               // v4712: 4363 -> 4364 for tools/ship/frameVerticalMeasure-selfcheck.mjs, the measurement
                               // gates' shape: async/await by one for C12. Every row from the census.
                               // v4711: 4361 -> 4363 for tools/ship/frameVertical.mjs and its gate. async/await moves by
                               // two -- the runner's harvest and C22's page drives. The page's new slab direction is
                               // .html and uncounted. Every row from the census.
                               // v4710: 4360 -> 4361 for tools/ship/frameHoledMeasure-selfcheck.mjs, the shape of the
                               // two measurement gates before it: async/await by one for C12. Every row from the census.
                               // v4709: 4358 -> 4360 for tools/ship/frameHoled.mjs and its gate. async/await moves by
                               // two -- the runner's harvest and the gate's C21, which drives the page twice to prove
                               // the ratio is honoured. Every row from the census.
                               // v4708: 4357 -> 4358 for tools/ship/frameHolesMeasure-selfcheck.mjs -- v4706's shape to
                               // the row: async/await moves by one for C12's re-harvest. Every row from the census.
                               // v4707: 4355 -> 4357 for tools/ship/frameHoles.mjs and its gate. async/await moves by
                               // one, for the runner's harvest; the gate drives no page -- v4705's C18 already tied the
                               // harvested dB to the readout. Every row from the census.
                               // v4706: 4354 -> 4355 for tools/ship/frameGateMeasure-selfcheck.mjs. async/await moves
                               // by one: C12 AWAITS a real re-harvest of the first declared cell rather than trusting the
                               // cache. Every row from the census.
                               // v4705: 4352 -> 4354 for tools/ship/frameGate.mjs and its gate -- the frame-level
                               // pre-registration's statistic and runner. async/await moves by two (the runner's
                               // harvest and the gate's page drive) and Promises by one (the gate's settle wait); the
                               // .md and the fsr.html harvest field are uncounted. Every row from the census.
                               // v4704: 4350 -> 4352 for render/genGateVerdicts.mjs and its gate. async/await and
                               // Promises move by one each, for the gate's page drive -- it RUNS a learned arm to
                               // read the readout a user would see. The module itself is browser-safe and names no
                               // capability; fsr.html's edit is .html and uncounted. Every row from the census.
                               // v4703: 4349 -> 4350 for tools/ship/genGateRuleMeasure-selfcheck.mjs. Typed arrays
                               // move by one for its per-block score buffers; nothing awaits, because a rule needs no
                               // page and no training. Every row from the census.
                               // v4702: 4347 -> 4349 for tools/ship/genGateRule.mjs and its gate -- the parameter-free
                               // rule. Typed arrays move by two (the score buffer and the gate's synthetic frames);
                               // async/await and Promises hold, because neither file drives the page and the rule
                               // needs no harvest. Every row from the census.
                               // v4701: 4346 -> 4347 for tools/ship/genGateAbsoluteMeasure-selfcheck.mjs -- the same
                               // shape as v4699's measurement gate to the row: ES modules and closures move, and
                               // nothing else, because it reads committed data and drives nothing. Every row from
                               // the census.
                               // v4700: 4345 -> 4346 for tools/ship/genGateAbsolute.mjs, H5's runner -- a thin CLI over
                               // v4698's. ONE file and NO gate: the round widened foldStats-selfcheck and
                               // genGateFoldsMeasure-selfcheck rather than adding one, and its pre-registration is
                               // .md. async/await moves for the CLI's page drive; closures hold, because it declares
                               // none -- the loop it runs is genGateFolds.mjs's. Every row from the census.
                               // v4699: 4344 -> 4345 for tools/ship/genGateFoldsMeasure-selfcheck.mjs. ONE file:
                               // the measurement ran through v4698's runner as committed, and its data are a .json
                               // and a .json.gz, which this walk does not count. Only ES modules and closures move --
                               // no await (it reads committed data, never drives the page) and no typed-array name
                               // (it borrows the runner's rows). Every row from the census.
                               // v4698: 4341 -> 4344 for tools/ship/foldStats.mjs, tools/ship/genGateFolds.mjs and
                               // tools/ship/foldStats-selfcheck.mjs -- the pre-registered statistic, its runner,
                               // and their synthetic-data gate. THREE files; the pre-registration is .md and the
                               // edits to brain/learn.js and the two older learned-gate tools add none. async/await
                               // moves by ONE, not two: genGateFolds' harvestAll is async and the gate is not,
                               // because nothing in it drives the page -- the whole point of the round. Promises
                               // holds at 377 for the same reason. Every row from the census.
                               // v4697: 4340 -> 4341 for tools/ship/fsrContent-selfcheck.mjs, the census of what
                               // fsr.html's seven scenes contain. ONE file and not two: the round's other change
                               // is to fsr.html itself, and this walk matches .js/.mjs/.cjs and not .html, so the
                               // four new scenes and the removed silent fallback are invisible here. Six rows move
                               // together -- ES modules, closures, async/await, typed arrays and Promises -- which
                               // is the ordinary shape of a gate that awaits a page drive and reads Float64Array
                               // back out of it. WebGL and WebGPU hold: the gate names neither, because the page
                               // harness it borrows does the reaching. Every row from the census.
                               // v4696: 4338 -> 4340 for tools/ship/genGateTransfer.mjs and its gate -- the
                               // leave-one-scene-out comparison, and the control that stopped it. Promises does
                               // NOT move: the gate reads a cached fold file rather than driving the page, which
                               // is why it costs 419 ms where the other two measurement gates cost two minutes.
                               // Every row from the census.
                               // v4694: NO new file -- the round restored rows to an existing gate. Two rows
                               // move anyway and both belong to render/genGate-selfcheck.mjs getting its C4
                               // section back: async/await 1550 -> 1551 for the awaited device drive, and WebGL
                               // 166 -> 167 for the refusal row that builds a webgl2 device to prove the runner
                               // throws on it. Both had been counted at v4690 and were LOST when that round
                               // removed the section; this is the census recording the repair rather than an
                               // arrival. Every row from the census.
                               // v4693: 4336 -> 4338 for tools/ship/genGateCalibrate.mjs and its gate -- the
                               // three-way split's threshold, chosen on VALIDATION. Promises moves 375 -> 376 for
                               // the calibration tool's page drive; the gate's own await is on the same harness.
                               // Every row from the census.
                               // v4691: 4333 -> 4336 for render/genGateGPU.mjs, tools/ship/genGateTrain.mjs and
                               // tools/ship/genGateMeasure-selfcheck.mjs -- the device runner v4690 held back, the
                               // harvest-and-train tool, and the pre-registered held-out measurement. PROMISES moves
                               // 373 -> 375 for the first time in this arc: both new tools AWAIT a page drive, and
                               // the census reads what a file's text names. WebGPU holds at 53 and WebGL at 166 --
                               // the runner reaches the device through gfx/device.js and names neither backend
                               // except in the refusal its gate exercises. Every row from the census.
                               // v4690: 4331 -> 4333 for render/genGate.mjs and its gate -- the learned per-block
                               // gate's apparatus, CPU side. TWO files and not three: render/genGateGPU.mjs was
                               // built, measured at 5.96e-8 against the CPU twin, and then HELD BACK, because a
                               // compute runner nothing outside a gate can construct would have forced this arc's
                               // third widening of runnerCallers' ratchet in twelve rounds. It arrives with the
                               // round that wires it. WebGL does NOT move here for the same reason -- the refusal
                               // row that names the backend it declines travels with the runner.
                               // Every row from the census. v4687: 4328 -> 4331 for render/holeFillWgsl.mjs, its runner and its gate -- the hole
                               // filler on the device, and the last of FSR3's four passes to leave the CPU. WebGPU moves
                               // 52 -> 53 for the first time in this arc, and it is worth saying why the other two rounds
                               // did not: the runner names `navigator.gpu` only where it refuses a non-webgpu device, and
                               // this gate is the one that also reads maxStorageBuffersPerShaderStage off the adapter to
                               // do section 5's arithmetic. WebGL moves 165 -> 166 for the same refusal row the last two
                               // rounds moved it for -- this arc names WebGL exactly when it proves it is not WebGL.
                               // Every row taken from the census, after v4684 and v4685 each guessed and each was wrong.
                               // v4686: 4325 -> 4328 for render/frameInterpWgsl.mjs, its runner and its gate -- frame
                               // generation on the device. Every row taken from the census rather than predicted, after v4685 got two wrong. v4685: 4322 -> 4325 for render/flowReconcileWgsl.mjs, its runner and its gate -- FSR3's
                               // reconciliation on the device. WebGL 163 -> 164 because a kernel gate mentions the backend it refuses,
                               // which v4739's note calls a MENTION counted as a USE and is this census's own recorded limit. v4684: 4319 -> 4322 for tools/ship/pairedStats.mjs, its gate, and tools/ship/fsrPageConfirm-selfcheck.mjs. v4683: 4318 -> 4319 for tools/ship/fsrPageField-selfcheck.mjs. v4681: 4317 -> 4318 for tools/ship/fsrPageGen-selfcheck.mjs; fsr.html is not a .js or .mjs and is not counted. v4678: 4315 -> 4317 for render/holeFill.mjs and its gate. v4677: 4313 -> 4315 for render/frameInterp.mjs and its gate -- the first generated frame. v4676: 4311 -> 4313 for render/flowReconcile.mjs and its gate -- FSR3's reconciliation of the two motion fields. v4645 -- RE-DERIVED AT THE main MERGE over the merged tree. RE-DERIVED AT THE main MERGE: 4169 on this branch, 4172 on main, 4260 merged -- LESS than the sum, which is why it is run
    // v4776 -- the merged tree's own figures:
    // v4776 -- then 4494 -> 4495 in the same round: tools/rig/run-trader-github.mjs, the trader graph's rig job (one ES module, one closure).
    // v4778 -- 4495 -> 4581 at the rtx merge (86 files: its 45 gates and the modules they test), RE-DERIVED over the merged tree.
    // v4778 -- then 4581 -> 4583 for tools/ship/fsrCaches.mjs and tools/ship/fsrCaches-selfcheck.mjs -- the FSR caches in their own folder.
    // v4814 -- 4583 -> 4584 for tools/ship/deviceComputeDiag.mjs, the rig diagnostic for deviceCompute's two-path disagreement.
    // v4814 -- 4584 -> 4585 for tools/ship/rtPipelineDiag.mjs, where rtPipeline-selfcheck's time goes, per row.
    // v4814 -- 4585 -> 4586 for tools/ship/gateProfile.mjs, any gate's time split into filesystem-by-caller and CPU-by-function.
    // Round A -- 4586 -> 4588 for camera/cameraBoom.js and camera/cameraBoom-selfcheck.mjs, the third-person camera boom.
    // the rtPipeline cache round -- 4588 -> 4589 for physics/render/rtCpuCache.mjs.
    // the lock-sums round -- 4589 -> 4593 for render/temporalLockSums.mjs, render/temporalLockSumsTsl.mjs and their two gates.
    // the splat-collision round -- 4593 -> 4595 for world/splatVoxelWorld.mjs and tools/ship/splatVoxelWorld-selfcheck.mjs.
    // v4779 -- 4495 -> 4496 for render/temporalTslCoverage-selfcheck.mjs.
    // v4799 -- no file added; asyncAwait 1667 -> 1668, tools/ship/threePatch.mjs running the dev issues' pages (its command, folded in).
    // v4809 -- 4496 -> 4498 for render/threeWorkarounds.mjs and its gate.
    // v4819 -- 4595 -> 4598 at the merge of the two lines: the exported-functions line's three files since the split --
    // render/temporalTslCoverage-selfcheck.mjs, render/threeWorkarounds.mjs and its gate. Re-derived over the merged tree.
    // the lockstep round (v4822) -- main's 4598 -> 4605 for brain/raceLockstep.mjs, brain/raceLockstepPeer.mjs, brain/raceLockstep-selfcheck.mjs, tools/ship/miniWs.mjs,
    // tools/ship/lockstepRelay.mjs, tools/ship/lockstepPeer.mjs and tools/ship/lockstepRelay-selfcheck.mjs.
    // v4824 -- 4605 -> 4607 for ui/pick.mjs and ui/pick-selfcheck.mjs.
    // v4826 -- 4607 -> 4612 for tools/ship/flakeProbe.mjs, flakeCompare.mjs, stableWrite.mjs and the two gates beside them (flakeProbe-selfcheck, stableWrite-selfcheck).
    // v4827 -- 4612 -> 4616 for brain/roster.mjs, brain/racePlay.mjs, race-lockstep.html and the two gates beside the modules (roster-selfcheck, racePlay-selfcheck); race-brain.html grew a panel.
    // v4830 -- 4617 -> 4621 for brain/pilotRoster.mjs, brain/pilot6dofPolicy.mjs and the two gates beside them (pilotRoster-selfcheck, pilot6dofPolicy-selfcheck), over v4829's murmurParity-selfcheck.mjs (4616 -> 4617); the fly3d and 6DOF pages grew a panel each.
    // v4831 -- 4621 -> 4625 for ui/publishCommands.mjs, ui/brainAsk.mjs and their two gates (publishHygiene-selfcheck, brainStages-selfcheck).
    // BVH-CSG round 9, at its merge onto main's v4831 -- RE-TAKEN: 4625 -> 4627 for physics/mesh/triArrangement.mjs and its gate.
    // v4834 -- 4625 -> 4626 for tools/ship/reportFresh-selfcheck.mjs.
    // RE-DERIVED at this branch's merge of main's v4834: 4628 -- main's 4626 (reportFresh) plus this branch's two (triArrangement and its gate).
    // v4835 -- 4626 -> 4628 for tools/ship/afterVerdict.mjs and its gate (on main).
    // v4837 -- 4628 -> 4636 for tools/ship/poolWatch.mjs, sysLagReading.mjs, takeLagReading.mjs, train6dofPilot.mjs, trainPilot6dof.mjs and their three gates (poolWatch-selfcheck, sysLagReading-selfcheck, train6dofPilot-selfcheck); verify.mjs, deviceOwed.mjs and the 6DOF page grew.
    // the denoiser arc, round 1 -- 4595 -> 4597 for brain/conv2d.mjs and brain/conv2d-selfcheck.mjs.
    // the denoiser arc, round 2 -- 4597 -> 4610: six modules, six gates, tools/denoiseStudy.mjs.
    // the denoiser arc, round 4 -- 4610 -> 4612 for render/denoiseTemporal.mjs and its gate.
    // the denoiser arc, round 6 -- 4612 -> 4614 for render/denoiseMask.mjs and its gate.
    // the denoiser arc, round 7 -- 4614 -> 4616 for render/denoiseCache.mjs and its gate.
    // the denoiser arc, round 9 -- 4616 -> 4618 for render/denoisePool.mjs and its gate.
    // the denoiser arc, round 12 -- 4618 -> 4621 for render/denoiseDevice.mjs, its gate and tools/denoiseDevice.mjs;
    // denoise.html and render/denoise-net-r11.json are not .js or .mjs and are not counted.
    // the denoiser arc, round 12 again -- 4621 -> 4622 for render/denoiseTiming-selfcheck.mjs.
    // the denoiser arc, round 14 -- 4622 -> 4624 for render/denoiseCompile.mjs and its gate.
    // the denoiser arc, section 56 -- 4624 -> 4625 for tools/denoiseBuildProbe.mjs.
    // v4838 -- THE DENOISER ARC'S MERGE: RE-DERIVED over the merged tree: main's 4636 plus the arc's 30 files since the v4818 split.
    // v4840 -- files 4636 -> 4637: tools/ship/wasmDoors-selfcheck.mjs.
    // v4842 -- main's v4838 merged with this line's v4838-v4841: RE-DERIVED over the merged tree.
    // v4854 -- files 4684 -> 4685: tools/ship/threeTextureBarrier-selfcheck.mjs (three's own test file is kept as .txt, not counted).
    // v4867 -- files 4689 -> 4696, ES modules 4384 -> 4391, closures 4229 -> 4236, async/await 1769 -> 1772, typed arrays 1304 -> 1306, Promises 430 -> 431, performance.now 250 -> 251: brain/autopilotFlight.mjs, brain/flightTask.mjs, brain/pilotFlightPolicy.mjs and their three gates, es-flight6dof.html's page gate (tools/ship/flightPage-selfcheck.mjs), and es-flight6dof.html itself.
    // v4866 -- files 4687 -> 4689, ES modules 4382 -> 4384, closures 4227 -> 4229 and async/await 1768 -> 1769: physics/mechanics/flightModel6dof.mjs and its gate (the guarded top-level await import of node:url is the one await).
    // v4857 -- files 4685 -> 4687: tools/ship/strandCensus.mjs and tools/ship/strandCensus-selfcheck.mjs.
    // v4868 -- files 4696 -> 4698, ES modules 4391 -> 4393, closures 4236 -> 4238, async/await 1772 -> 1773, typed arrays 1306 -> 1308: render/denoiseUpscale.mjs and its gate, the denoiser arc's round 26.
    // v4869 -- files 4698 -> 4702, ES modules 4393 -> 4397, closures 4238 -> 4241, async/await 1773 -> 1776, typed arrays 1308 -> 1311, Promises 431 -> 432: tools/ship/trainFlightPilot.mjs, tools/ship/trainPilotFlight.mjs and the two gates, tools/ship/trainFlightPilot-selfcheck.mjs and brain/pilotFlightTrain-selfcheck.mjs (the command awaits its child processes; the gate awaits the command). performance.now held at 251.
    // v4878 -- the BVH-CSG round 9 branch (physics/mesh/triArrangement.mjs and its gate): files 4813 -> 4815, ES modules 4506 -> 4508, closures 4347 -> 4349, typed arrays 1357 -> 1359; the other rows held.
    // v4879 -- the BVH-CSG arc (rounds 10-25: twelve new files, the rest changed): files 4815 -> 4827, ES modules 4508 -> 4520, closures 4349 -> 4361, async/await 1826 -> 1828, typed arrays 1359 -> 1367, Promises 449 -> 450, performance.now 259 -> 260; the other rows held.
    // v4880 -- the ocean spike (ocean-spike.html and its gate): files 4827 -> 4828, ES modules 4520 -> 4521, closures 4361 -> 4362, async/await 1828 -> 1829, Promises 450 -> 451, WebGPU 63 -> 64; the other rows held.
    // v4884 -- the long-silence merge (fourteen new files): files 4858 -> 4872, ES modules 4551 -> 4565, closures 4388 -> 4401, async/await 1838 -> 1847, typed arrays 1372 -> 1374 (read off the gate); the other rows held.
    // v4883 -- the default water (world/oceanWater.mjs, ocean-default.html and two gates): files 4855 -> 4858, ES modules 4548 -> 4551, closures 4385 -> 4388, async/await 1837 -> 1838, typed arrays 1371 -> 1372, Promises 452 -> 453, performance.now 261 -> 262, WebGL 202 -> 203, requestAnimationFrame 128 -> 129 (read off the gate); the other rows held.
    // the merge of main at v4885 into the denoiser branch (rounds 31-32, unshipped): files 4872 -> 4876, ES modules 4565 -> 4569, closures 4401 -> 4405, async/await 1847 -> 1850, typed arrays 1374 -> 1378, Promises 453 -> 454, performance.now 262 -> 263, WebGL 203 -> 204, WebGPU 65 -> 66 -- the branch's four new files and their capabilities, re-derived over the merged tree, not summed by hand.
    // round 32 (unshipped) -- the temporal upscale (render/denoiseTemporalUpscale.mjs and its gate): files 4857 -> 4859, ES modules 4550 -> 4552, closures 4387 -> 4389, async/await 1839 -> 1840, typed arrays 1373 -> 1375; the other rows held. Read off the gate.
    // round 31 (unshipped) -- the emitter-aware chain on a device (render/denoiseUpscaleGPU.mjs and its gate): files 4855 -> 4857, ES modules 4548 -> 4550, closures 4385 -> 4387, async/await 1837 -> 1839, typed arrays 1371 -> 1373, WebGL 202 -> 203 (the gate's refused-WebGL2 row), WebGPU 65 -> 66; the other rows held. Read off the gate. Then its timing (DenoiseUpscaleGPU's time, timeHalfChain): Promises 452 -> 453, performance.now 261 -> 262.
    // v4891 -- the denoiser arc's rounds 31-35 merged over main's v4890: files 4884 -> 4888, ES modules 4577 -> 4581, closures 4413 -> 4417, async/await 1853 -> 1856, typed arrays 1375 -> 1379, Promises 454 -> 455, performance.now 264 -> 265, WebGL 203 -> 204, WebGPU 67 -> 69; the other rows held. Read off the gate.
    // v4881 -- the CPU sea (physics/ocean/oceanSurface.mjs and its gate): files 4853 -> 4855, ES modules 4546 -> 4548, closures 4383 -> 4385, performance.now 260 -> 261 (the gate names it in its list of things the module must not read); the other rows held.
    // v4880 (later) -- tools/ship/register-audit-v4490.mjs, the auditCap snapshot: files 4852 -> 4853, ES modules 4545 -> 4546, WebAssembly 27 -> 28 (read off the gate).
    // v4880 -- the orrery-seeded merge (24 files): files 4828 -> 4852, ES modules 4521 -> 4545, closures 4362 -> 4383, async/await 1829 -> 1837, typed arrays 1367 -> 1371, Promises 451 -> 452, WebGL 200 -> 202, WebGPU 64 -> 65; the other rows held. Read off the gate, not typed.
    // v4905 -- files 5096 -> 5114, ES modules 4787 -> 4805, closures 4609 -> 4624, async/await 1953 -> 1962, typed arrays 1457 -> 1467, Promises 493 -> 494: the survey run, the piece 4 pilot and trainer, the rung 4a v4 and v5 libraries and studies, and their gates and commands; the other rows held. Read off the gate, not typed.
    // v4906 -- files 5114 -> 5141, ES modules 4805 -> 4832, closures 4624 -> 4644, async/await 1962 -> 1977, typed arrays 1467 -> 1473, Promises 494 -> 497, fetch/XHR 260 -> 262: the advisor chip, transcript seat, live adapter, local-model tool, browser-gates installer, Round 5 audit, and the vestibular extraction, pilot and trainer with their gates and commands, read off the gate's own report.
    // v4908 -- files 5141 -> 5142, ES modules 4832 -> 4833, closures 4644 -> 4645: brain/needsAdvisor.mjs, the one module this round added (the aquarium advisor); nothing else moved.
    // v4910 -- files 5150 -> 5180, ES modules 4841 -> 4871, closures 4653 -> 4682, async/await 1982 -> 1986, typed arrays 1480 -> 1492, Promises 498 -> 501, fetch/XHR 263 -> 264, WebGL 207 -> 208: the sub-model swap (core, host, picker), the capability map, the Round 6-10 libraries, commands and gates and Addendum 15's fish file, read off the code's own report.
    // rounds 77-78 (sections 176-179) merged over v4911 -- files 5193 -> 5195, ES modules 4884 -> 4886, closures 4695 -> 4697, async/await 1987 -> 1988, typed arrays 1492 -> 1494: render/movingScenes.mjs and its gate, as at round 77's own re-derivation; nothing else moved.
    // backlog denoise-framegen-page-chain -- files 5195 -> 5198, ES modules 4886 -> 4889, closures 4697 -> 4700, async/await 1988 -> 1991, typed arrays 1494 -> 1496, Promises 502 -> 503, performance.now 277 -> 278, fetch/XHR 264 -> 265, WebGPU 82 -> 83, workers 28 -> 29: render/frameGenChainLive.mjs, its worker and its gate (the worker's fetch and timer, the gate's browser runs).
    // the render upscaler switch -- files 5198 -> 5200, ES modules 4889 -> 4891, closures 4700 -> 4702, async/await 1991 -> 1992, Promises 503 -> 504, WebGPU 83 -> 84: ui/upscalerSwitch.mjs and its gate (the gate's browser run).
    // round 82 (section 186) -- files 5200 -> 5201, ES modules 4891 -> 4892, closures 4702 -> 4703, typed arrays 1496 -> 1497: render/adaptiveSampling.mjs; nothing else moved.
    // 2026-11-05 (later) -- ONE FILE MORE, ONE ES MODULE MORE: tools/takeTankFlyCxBench.mjs, the export-free command for the tank fly bench (files 5393 -> 5394, ES modules 5082 -> 5083), re-derived by the gate.
    // 2026-11-05 -- THE MERGE OF FOUR LINES AND THE v4912 ROUND, RE-DERIVED over the merged tree (nothing hand-adjusted): files 5201 -> 5393, ES modules 4892 -> 5082, closures 4703 -> 4882, async/await 1992 -> 2077, typed arrays 1497 -> 1536, Promises 504 -> 535, performance.now 278 -> 282, fetch/XHR 265 -> 266, WebGL 208 -> 210, workers/threads 29 -> 31; raf, WebGPU and WebAssembly did not move.
    // 2026-11-08 (second take, same round: six thin command wrappers, tools/ship/*Cmd.mjs, wired the six CLI tools the orphan ratchets named: 5566 -> 5572 files, async/await 2167 -> 2173, nothing else moved) -- 5394 -> 5566 files, MEASURED (the merge of this branch's 140 commits and the other chat's head-to-head line, 172 files): ES modules +168, closures +154, async/await +90, typed arrays +47, Promises +39, fetch/XHR +1, requestAnimationFrame +1; performance.now, WebGL, WebGPU, threads and WebAssembly did NOT move. Re-taken from the gate's own census, not typed.
    // v4922 -- this round's fourteen files (the lesion toggle and the fly's lesions, the left-side round, rung 4a v6, the GPU reservoir kernel and their gates and commands): files 5572 -> 5586, re-derived by tools/ship/recordDrift.mjs; the other rows below.
    // v4927 -- the submarine duel series merged from claude/fish-vestibular-helper (its 46 source files: the evade-read commands, their gates and libraries, the ECCM and energy work, the league and tournament commands): files 5653 -> 5699, re-derived by tools/ship/recordDrift.mjs.
    // v4927 (later, same ship) -- the seventeen export-free *Cmd.mjs wrappers that wire the series' commands for the orphan censuses: files 5699 -> 5716 and async/await 2226 -> 2243 (each awaits its import); ES modules did not move (the census counts modules by their import/export, and a wrapper uses a dynamic import).
    // v4928 -- MERGED with v4927: main's 5716 plus this branch's nine files of Needs Rounds 38-40 (circuitBias, ruleMove, circuitRetrain: a library, a command and a gate each) = 5725, re-derived by the gate.
    // v4929 -- this round's thirteen files (the submarine stations' four libraries and five gates, the advisor trace and its gate, the aquarium captain gate, tools/ship/takeStationRun.mjs): 5725 -> 5738, re-derived by the gate.
    // v4930 -- the merge: this line's ten files beside v4929's thirteen (tools/ship/circuitRetrain2*, spaceDoctrineStudy*, plannerCircuit* -- three each -- and brain/plannerCircuitSeat.mjs): 5738 -> 5748, re-derived by the gate.
    // v4931 -- eight files of stations rounds 7 to 12 (brain/breachCourierTask.mjs, learnedCaptain.mjs, learnedCourier.mjs, their three gates, tools/ship/trainLearnedCaptain.mjs and trainLearnedCourier.mjs): 5748 -> 5756, re-derived by the gate.
    // v4932 -- the merge of claude/inspiring-mayer-9mdcut (its looming modules, gates and run scripts) and stations rounds 13-15, less the two removed Sub Aquarium modules and their gates, and the stealthFigure4 command: files 5756 -> 5814, read off the gate.
    // v4933 -- the round that built the PlayCanvas line, the space duel's studies and the five fly pathways (the whole branch since v4932), every row read off the gate: files 5814 -> 6054.
    // v4934 -- the merge of this branch's navigation and head-to-head rounds (the 79 gates, their modules and studies) beside main: files 6054 -> 6274, read off the gate.
    // v4935 -- stealth Round 30's two modules (brain/crabOrder30.mjs, the held-out worker; brain/crabRepl30Agg.mjs, its aggregator): files 6274 -> 6276, read off the gate.
    // 2026-11-27 -- the publish merge of the open branches (the fly rounds, the space doctrine and rock nav, series B's follow-ups 13-15, the denoiser's rounds 84-88, the sea lighting
    // and USDZ export, and this round's own repairs): files 6276 -> 6509, read off the gate (recordDrift's report), not set.
    // 2026-12-02 -- the v4937 publish merge (code-review's fly Parts and model swaps, epic-cori's sub-vs-ship studies and lit pages, the denoiser's rounds 87-89, series B's
    // follow-up 15 and this line's fly rounds): files 6558 -> 6685, read off the gate (recordDrift's report), not set.
    // 2026-12-04 -- the v4938 publish merge (ccr-ca830954's H87, H88, the coin pusher and its Jolt page, the denoiser's rounds 89-91, epic-cori's mate studies,
    // the fly escape and gain rounds): files 6685 -> 6759, read off the gate (recordDrift's report), not set.
    // 2026-12-08 -- the dock's cards: ui/dockNotify.js, ui/peerRequestNotify.js and ui/dockNotify-selfcheck.mjs: files 6896 -> 6899, read off recordDrift.
    // 2026-12-08 -- the v4942 merge (crab rounds 55-58: brain/crabThr55.mjs, tools/extractFish4bEWeights.mjs and two more): files 6892 -> 6896, read off recordDrift.
    // 2026-12-08 -- the PDF Extract page: ai-bridge/pdfExtractBridge.js and its gate: files 6890 -> 6892, read off recordDrift.
    // 2026-12-09 -- tools/ship/serverZoom-selfcheck.mjs: files 6896 -> 6897, read off recordDrift.
    // 2026-12-08 -- Santa's sleigh (brain/sleighRun.mjs, its gate, sleigh.html, its page gate): files 6899 -> 6902, read off recordDrift.
    // 2026-12-08 -- the Christmas models (render/xmasPack.mjs and its gate): files 6902 -> 6904, read off runtimeGap.
    // 2026-12-08 -- the head-on second-pass round's tool and gate: files 6904 -> 6906, read off runtimeGap.
    // 2026-12-08 -- the second-pass-angle round's tool and gate: files 6906 -> 6908, read off runtimeGap.
    // 2026-12-08 -- the second-pass-phase round's tool and gate: files 6908 -> 6910, read off runtimeGap.
    // 2026-12-09 -- the dive-shape round's tool and gate: files 6910 -> 6912, read off runtimeGap.
    // 2026-12-09 -- the short-dive round's tool and gate: files 6912 -> 6914, read off runtimeGap.
    // 2026-12-09 -- the gun-dive round's tool and gate: files 6914 -> 6916, read off runtimeGap.
    // 2026-12-09 -- the boom-and-zoom round's tool and gate: files 6916 -> 6918, read off runtimeGap.
    // 2026-12-09 -- the sync-dive and turret-reach tools and gates: files 6918 -> 6922, read off runtimeGap.
    // 2026-12-09 -- the jet-class round's tool and gate: files 6922 -> 6924, read off runtimeGap.
    // 2026-12-09 -- the jet break-off round's tool and gate: files 6924 -> 6926, read off runtimeGap.
    // 2026-12-09 -- the jet slide, jet second-pass and scale-today tools and gates: files 6926 -> 6932, read off runtimeGap.
    // 2026-12-09 -- the jet re-attack round's tool and gate: files 6932 -> 6934, read off runtimeGap.
    // 2026-12-09 -- the re-attack recorder and the straight re-attack, tools and gates: files 6934 -> 6938, read off runtimeGap.
    // 2026-12-09 -- the re-attack approach tool and gate: files 6938 -> 6940, read off runtimeGap.
    // 2026-12-09 -- the re-attack heading tool and gate: files 6940 -> 6942, read off runtimeGap.
    // 2026-12-09 -- the line-up tool and gate: files 6942 -> 6944, read off runtimeGap.
    // v4943 -- the six-branch merge and H96-H102: files 6944 -> 7044, read off recordDrift.
    // 2026-12-10 -- H103-H108 and the durable timing run: files 7044 -> 7060, read off the gate.
    // v4944 -- the merge of six chat branches with H109-H115, the lab's GPU DAT and the TailRemote bridge: files 7060 -> 7102, read off the gate.
    // v4945 -- Rounds 12 to 15 and six more chat branches: files 7102 -> 7155, read off recordDrift and the gate.
    // v4950 -- the merge of origin/main (v4949), the three chat branches since and this branch's fly rounds 49 to 51: files 7351 -> 7517, read off the gate.
    // 2026-12-19 (Round E) -- the 16 files Rounds A to D brought (sprite stacking's three modules, page and two gates, pinball round 11's library, command and gate, the fly-eye delta and bridge-spread libraries, commands and gates, afterVerdict): files 7517 -> 7533, read off recordDrift.
    // 2026-12-19 (Round F) -- the 5 files the round added (the perspective stack module and its gate, the scale layouts module, the hardware ladder and the scale Run gate): files 7533 -> 7538, read off recordDrift.
    // 2026-12-19 (Round G) -- the 3 files the round added (pinball round 12's library, its command and its gate): files 7538 -> 7541, read off recordDrift.
    // 2026-12-19 (Rounds H and J) -- the 8 files the two rounds added (the cold bridge's library, command and two gates; sprite stacking's models and depth modules and two gates): files 7541 -> 7549, read off recordDrift.
    // 2026-12-20 (Round I) -- the 5 files the round added (the probe's library, command and stand-in, and its two gates): files 7549 -> 7554, read off recordDrift.
    // 2026-12-20 (Round K) -- the 11 files the round added that the census counts (six pure modules, the perspective and table adapters, and the three gates): files 7554 -> 7565, read off recordDrift.
    // 2026-12-20 (Round L) -- the 5 files the round added that the census counts (the overdraw module, the front door's panel logic, and the three gates): files 7565 -> 7570, read off recordDrift.
    // 2026-12-20 (Round M) -- the 4 files the round added that the census counts (the tight-quad module, the adapter, and the two gates; the page is not counted): files 7570 -> 7574, read off recordDrift.
    // 2026-12-21 (Round P) -- the 9 files the round added that the census counts (the three pure modules, the two three.js adapters, the standalone tool, the block command and the two gates; the three pages are not counted): files 7574 -> 7583, read off the gate's own line. Recorded by me, not on Keith's direction.
    // 2026-12-21 -- the OpenUltron avatar choice: ui/openUltronDrive.mjs and its gate, files 7517 -> 7519, read off runtimeGap.
    // 2026-12-21 -- Afterstrike in bomber.html: render/afterstrikeCues.mjs and its gate, files 7519 -> 7521, read off runtimeGap.
    // 2026-12-21 -- the scale-4 ram round's tool and gate: files 7521 -> 7523, read off runtimeGap.
    // 2026-12-21 -- the scale-4 vertical pass, tool and gate: files 7523 -> 7525, read off runtimeGap.
    // 2026-12-21 -- the pass-height diagnostic, tool and gate: files 7525 -> 7527, read off runtimeGap.
    // 2026-12-25 -- the battleship page's fruit fly gunner put right, a brain module: files 7721 -> 7722, read off recordDrift.
    // 2026-12-24 -- the battleship's fly-aim round, tool and gate: files 7719 -> 7721, read off recordDrift.
    // 2026-12-24 -- the battleship's trained-gunners round, tool and gate: files 7717 -> 7719, read off recordDrift.
    // 2026-12-24 -- the battleship page's league-trained pilot trimmed, a brain module: files 7716 -> 7717, read off recordDrift.
    // 2026-12-24 -- the battleship's league-trim round, tool and gate: files 7714 -> 7716, read off recordDrift.
    // 2026-12-24 -- the fight log under the bar (render/underBar.mjs), a module and its gate: files 7712 -> 7714, read off recordDrift.
    // 2026-12-24 -- the battleship page's autopilot aims ahead, a brain module: files 7711 -> 7712, read off recordDrift.
    // 2026-12-24 -- the battleship's autopilot-aim round, tool and gate: files 7709 -> 7711, read off recordDrift.
    // 2026-12-24 -- the battleship's middle-gunners round, tool and gate: files 7707 -> 7709, read off recordDrift.
    // 2026-12-24 -- the page's sharper turn and held speed, a brain module each: files 7705 -> 7707, read off recordDrift.
    // 2026-12-23 -- the sharp-pass round, tool and gate: files 7703 -> 7705, read off recordDrift.
    // 2026-12-23 -- the held-speed round, tool and gate: files 7701 -> 7703, read off recordDrift.
    // 2026-12-23 -- the narrow-passes round, tool and gate: files 7699 -> 7701, read off recordDrift.
    // 2026-12-23 -- the battleship-guns round, tool and gate: files 7697 -> 7699, read off recordDrift.
    // 2026-12-23 -- the own-pilots round, tool and gate: files 7695 -> 7697, read off recordDrift.
    // 2026-12-23 -- the five-trainers round, tool and gate: files 7693 -> 7695, read off recordDrift.
    // 2026-12-23 -- the battleship-hands round, tool and gate: files 7691 -> 7693, read off recordDrift.
    // 2026-12-23 -- the keep-apart-pilots round, tool and gate: files 7689 -> 7691, read off recordDrift.
    // 2026-12-23 -- the trainer-pilot round, tool and gate: files 7687 -> 7689, read off recordDrift.
    // 2026-12-23 -- the gunner-skill round, tool and gate: files 7685 -> 7687, read off recordDrift.
    // 2026-12-23 -- the jets-from-the-beam round, tool and gate: files 7683 -> 7685, read off recordDrift.
    // 2026-12-23 -- the watch-confirmation round, tool and gate: files 7681 -> 7683, read off recordDrift.
    // 2026-12-23 -- the jets-from-behind round, tool and gate: files 7679 -> 7681, read off recordDrift.
    // 2026-12-23 -- the page-fights round, tool and gate: files 7677 -> 7679, read off recordDrift.
    // 2026-12-23 -- the jets head-on round, tool and gate: files 7675 -> 7677, read off recordDrift.
    // 2026-12-23 -- the trained gunners confirmation, tool and gate: files 7673 -> 7675, read off recordDrift.
    // 2026-12-22 -- the trained gunners round, tool and gate: files 7671 -> 7673, read off recordDrift.
    // 2026-12-22 -- the fair GPU Brain round, tool and gate: files 7669 -> 7671, read off recordDrift.
    // 2026-12-22 -- the fair jet fight round, tool and gate: files 7667 -> 7669, read off recordDrift.
    // 2026-12-22 -- the GPU Brain beam round, tool and gate: files 7665 -> 7667, read off recordDrift.
    // 2026-12-22 -- brain/bomberKeepApart.mjs, the page's: files 7664 -> 7665, read off recordDrift.
    // 2026-12-22 -- the keep-apart and big-bomber rounds, tools and gates: files 7660 -> 7664, read off recordDrift.
    // 2026-12-22 -- the small lead round, tool and gate: files 7658 -> 7660, read off recordDrift.
    // 2026-12-22 -- the trim confirmation round, tool and gate: files 7656 -> 7658, read off recordDrift.
    // 2026-12-22 -- the aim and gunners round, tool and gate: files 7654 -> 7656, read off recordDrift.
    // 2026-12-22 -- the head-on aim round, tool and gate: files 7652 -> 7654, read off recordDrift.
    // 2026-12-22 -- the 240 s trainer round, tool and gate: files 7650 -> 7652, read off recordDrift.
    // 2026-12-22 -- the trainers' head-on round, tool and gate: files 7648 -> 7650, read off recordDrift.
    // 2026-12-22 -- the trainer chance round, tool and gate: files 7646 -> 7648, read off recordDrift.
    // 2026-12-22 -- the five follow-up rounds (page scales, page gunners, default scale, page parts, page trainers), tools and gates: files 7636 -> 7646, read off recordDrift.
    // 2026-12-22 -- the confirmation round, tool and gate: files 7634 -> 7636, read off recordDrift.
    // 2026-12-22 -- the beam fix round, tool and gate: files 7632 -> 7634, read off recordDrift.
    // 2026-12-22 -- the re-attack round, tool and gate: files 7630 -> 7632, read off recordDrift.
    // 2026-12-22 -- the page pair round, tool and gate: files 7628 -> 7630, read off recordDrift.
    // 2026-12-22 -- the no-slide round, tool and gate: files 7626 -> 7628, read off recordDrift.
    // 2026-12-22 -- the line-up path round, tool and gate: files 7624 -> 7626, read off recordDrift.
    // 2026-12-22 -- the line-up beam round, tool and gate: files 7622 -> 7624, read off recordDrift.
    // 2026-12-22 -- the radius page round, tool and gate: files 7620 -> 7622, read off recordDrift.
    // 2026-12-22 -- the radius sweep, tool and gate: files 7618 -> 7620, read off recordDrift.
    // 2026-12-22 -- the spheres reach round, tool and gate: files 7616 -> 7618, read off recordDrift.
    // 2026-12-22 -- the beam spheres round, tool and gate: files 7614 -> 7616, read off recordDrift.
    // 2026-12-22 -- the beam trigger round, tool and gate: files 7612 -> 7614, read off recordDrift.
    // 2026-12-22 -- the beam size round, tool and gate: files 7610 -> 7612, read off recordDrift.
    // 2026-12-22 -- the beam height round, tool and gate: files 7608 -> 7610, read off recordDrift.
    // 2026-12-22 -- the beam split round, tool and gate: files 7606 -> 7608, read off recordDrift.
    // 2026-12-22 -- the beam slow round, tool and gate: files 7604 -> 7606, read off recordDrift.
    // 2026-12-22 -- the beam closing round, tool and gate: files 7602 -> 7604, read off recordDrift.
    // 2026-12-22 -- the beam course round, tool and gate: files 7600 -> 7602, read off recordDrift (green).
    // v4951 (the ship) -- the merge of claude/swek-engine-upgrade-ugijhw, claude/code-review-nr3a0i, ccr-6c3eeb7c-pxz6kx, ccr-ca830954-770ho4 and claude/wizardly-einstein-wr30pd: files 7583 -> 7647, read off recordDrift.
    // 2026-12-23 -- the Visi avatar choice: ui/visiDrive.mjs and its gate, files 7647 -> 7649, read off runtimeGap.
    // 2026-12-23 -- the AI picks the avatar's feeling: ui/aiFeeling.mjs and its gate, files 7649 -> 7651, read off runtimeGap.
    // 2026-12-23 -- ui/avatarFeelings.mjs, the four other avatars and the AI's signal: files 7651 -> 7652, read off runtimeGap.
    // 2026-12-23 -- ui/avatarSignals.mjs, tools/stickFigures.mjs and the avatarBodies gate: files 7652 -> 7655, read off runtimeGap.
    // 2026-12-23 -- the voice, mood, duet and rigging modules and their three gates: files 7655 -> 7665, read off runtimeGap.
    // 2026-12-22 -- the finger layer: render/fingerLayer.mjs and its gate, files 7647 -> 7649, read off runtimeGap.
    // 2026-12-23 -- the camera's hand: render/handPose.mjs and its gate, files 7649 -> 7651, read off runtimeGap.
    // 2026-12-23 -- the arm and the alphabet: render/armPose.mjs, render/fingerspell.mjs and its gate, files 7651 -> 7654, read off runtimeGap.
    // 2026-12-23 -- the letters read off a camera's hand, the things it picks up, escape round 34 and the even-cut round: two modules and their gates, and two rounds' library, command and gate, files 7654 -> 7664, read off runtimeGap.
    // 2026-12-22 (the native Windows path shim and its gate): files 7647 -> 7649, read off recordDrift.
    // 2026-12-22 (the card's state at GPU timing runs and its gate): files 7649 -> 7651, read off recordDrift.
    // 2026-12-22 (LPLC2's onset term, its command and its gate): files 7651 -> 7654, read off the gate.
    // 2026-12-23 (Round Q, the fly avatar) -- the 7 files the round added that the census counts (the body, the painter, the activity rule, the drive, the page's text, and the two gates; the page is not counted): files 7654 -> 7661, read off the gate's own line. Recorded by me, not on Keith's direction.
    // 2026-12-23 (Round R, the fly avatar's second round) -- the 6 files the round added that the census counts (the glow, the placement adapter, the bake tool, the cost tool and the two gates; the baked file, the doc and the page's edits are not counted): files 7661 -> 7667, read off recordDrift. Recorded by me, not on Keith's direction.
    // 2026-12-23 (the merge of the other chats' branch into Round R's) -- 11 files that are theirs (the sudden-change term and its command and gate, the rainbow optics and its page's gates, sprite stacking's Round T): files 7667 -> 7678, read off recordDrift; caught up to the merge, not mine.
    // 2026-12-23 (the second merge) -- 3 files that are theirs (navigation FOLLOW-UP 44's study, its command and its gate): files 7678 -> 7681, read off recordDrift; caught up to the merge, not mine.
    // 2026-12-23 (the fly avatar's paint probe) -- the 1 file the round added (its gate): files 7681 -> 7682, read off the gate's own census line. THE OTHER CHATS' NEWER FILES ARE NOT IN THIS (recordDrift reads 7695 on the tree); this line is mine only.
    // 2026-12-23 (seven chat branches merged into the work branch, after the finger, face and avatar rounds): files 7682 -> 7928. Read off recordDrift.
    // 2026-12-23 (the four chats' newer work): files 7928 -> 7942. Read off recordDrift.
    // 2026-12-23 (the ship's last merge: the bomber line, the two avatars, the plants, the cloth lab, rounds 2 to 4): files 7942 -> 8135, read off recordDrift.
    // 2026-12-24 (what the rig's verify found): files 8135 -> 8137, recordedPow and its gate. Read off recordDrift.
    // 2026-12-25 (main merged into the rain garden's branch): files 8137 -> 8232, the garden's modules, tools and gates and its branch's texture studies. Read off recordDrift.
    // 2026-12-24 (the fly avatar's second paint probe) -- the 1 file the round added (its gate): files 8135 -> 8136, read off recordDrift, which on the tree at this commit names only this file.
    // 2026-12-24 (the avatar line's rounds 3 to 7: talking aloud, a high five by webcam, painting a model; seven files, three of them gates): files 8136 -> 8143. Read off recordDrift.
    // 2026-12-24 (the avatar line's second rounds 3 to 8: memory and actions, seeing, Make My Avatar, Avatar Town, ready-made materials; thirteen files, five of them gates): files 8143 -> 8156. Read off recordDrift.
    // 2026-12-24 (the ten improvement rounds: the front page, the test picker, the hardware session, the split-off routes, Gauges 3000 and the town): files 8156 -> 8174. Read off recordDrift.
    // 2026-12-24 (tunnel visitors log in: the rule and its gate): files 8174 -> 8176. Read off recordDrift.
    // 2026-12-24 (the fly in Avatar Town: its brain, its body and the gate): files 8176 -> 8179. Read off recordDrift.
    // 2026-12-24 (the car in Avatar Town, and the lab's experiments in a file of their own): files 8179 -> 8187. Read off recordDrift.
    // 2026-12-24 (the physics lab's yard in Avatar Town (world/labYard.mjs, world/labYardScene.mjs, world/townControls.mjs, ui/townLab.mjs, ui/labWorker.mjs), the lab's AI and the curriculum in threads of their own (ai-bridge/labRun.js, labRunWorker.mjs, curriculumWorker.mjs), and their gate): files 8187 -> 8196. Read off recordDrift.
    // 2026-12-24 (the pond and the fish of Avatar Town): files 8196 -> 8203. Read off recordDrift.
    // 2026-12-24 (the beach and the crab of Avatar Town): files 8203 -> 8208. Read off recordDrift.
    // 2026-12-24 (the pinball table made from Avatar Town, and main's last ten commits merged in): files 8208 -> 8218. Read off recordDrift.
    // 2026-12-24 (the owner's real lamps in Avatar Town): files 8218 -> 8223. Read off recordDrift.
    // 2026-12-24 (a camera to hold in Avatar Town and its film on a TV): files 8223 -> 8228. Read off recordDrift.
    // 2026-12-24 (Avatar Town in a headset, with your own hands): files 8228 -> 8236. Read off recordDrift.
    // 2026-12-25 (the big screen in Avatar Town, and films on a Roku without AirPlay): files 8236 -> 8246. Read off recordDrift.
    // 2026-12-25 (live on a Roku: ai-bridge/hlsLive.js, its gate and the pretend Roku): files 8246 -> 8249. Read off recordDrift.
    // 2026-12-25 (the test that a peer who checks in is seen by both pages): files 8249 -> 8250. Read off recordDrift.
    // 2026-12-25 (the town's fly decides with a trained escape circuit): files 8250 -> 8251. Read off recordDrift.
    // 2026-12-25 (a brain that plays the town's pinball table): files 8251 -> 8262. Read off recordDrift.
    // 2026-12-25 (the bridge keeps its keys to itself): files 8262 -> 8271. Read off recordDrift.
    // 2026-12-25 (the bridge's terminal and password only from its own pages): files 8271 -> 8272. Read off recordDrift.
    // 2026-12-25 (webLive: YouTube and Twitch from Avatar Town): files 8272 -> 8276. Read off recordDrift.
    // 2026-12-24 (the ground out to the horizon, and the page check of a release): files 8135 -> 8141, read off recordDrift.
    // 2026-12-24 (the evening's colors, the corner shading, place names and trees): files 8141 -> 8150, read off recordDrift.
    // 2026-12-24 (the where-to-correct compass round and escape round 36, on v4952): two rounds' library, command and gate, files 8135 -> 8141, read off recordDrift.
    // 2026-12-25 (main's v4952 release merged, and escape round 37's library, command and gate): files 8135 + 2 + 6 + 3 -> 8146. Read off recordDrift.
    // 2026-12-25 (escape round 38's library, command and gate, and the page of the jump's module and gate): files 8146 -> 8151. Read off recordDrift.
    // 2026-12-25 (escape round 39's library, command and gate): files 8151 -> 8154. Read off recordDrift.
    // 2026-12-25 (the catch-the-fly page's module and gate): files 8154 -> 8156. Read off recordDrift.
    // 2026-12-25 (main brought into the fight-page branch): files 8137 -> 8162, the branch's own 25 (its nine rounds' commands and gates, four brain modules, render/underBar.mjs and its gate). Read off recordDrift.
    // 2026-12-25 (the bomber's sharper-sights round, its command and gate): files 8162 -> 8164, read off recordDrift.
    // 2026-12-25 (the three-jets confirmation, its command and gate): files 8164 -> 8166, read off recordDrift.
    // 2026-12-25 (the battleship's gunners behind the bomber's sharper sights, the round's command and gate): files 8166 -> 8168, read off recordDrift.
    // round 102 (2026-12-24) -- render/relightHistory.mjs and its gate: files 8135 -> 8137, read off runtimeGap.
    // 2026-12-24 (the real fly, docs/fly-real.md) -- the 12 files the round added: files 8138 -> 8150 (five modules in render/, three in ui/, the packing tool and three gates). Read off recordDrift, which on the tree at this commit names only them.
    // 2026-12-25 (the real fly, male, docs/fly-real-male.md) -- the 2 files the round added: files 8150 -> 8152 (the module that makes him, in render/, and its gate). Read off recordDrift, which names only them.
    // 2026-12-25 (the city of blocks): files 8152 -> 8154, read off recordDrift.
    // 2026-12-25 (the models the right way out): files 8154 -> 8155, read off recordDrift.
    // 2026-12-26 (every open branch merged for one publish) [files]: files 8137 -> 8530, against main's v4952. Read off recordDrift.
    // 2026-12-27 (the bomber's six-attackers round, its command and gate): files 8530 -> 8532, read off recordDrift.
    // 2026-12-27 (the battleship's one-escort round, its command and gate): files 8532 -> 8534, read off recordDrift.
    // 2026-12-28 (the battleship's near-escort round: the escort's module, the command and its gate): files 8534 -> 8537, read off recordDrift.
    // 2026-12-28 (the eight-with-the-near-escort round, its command and gate): files 8537 -> 8539, read off the gate.
    // 2026-12-28 (the two-near-escorts round, its command and gate): files 8539 -> 8541, read off the gate.
    // 2026-12-28 (the two-battleships round, its command and gate): files 8541 -> 8543, read off the gate.
    // 2026-12-28 (the two-battleships-against-eleven round, its command and gate): files 8543 -> 8545, read off the gate.
    // 2026-12-28 (the two-battleships-against-the-league round, its command and gate): files 8545 -> 8547, read off the gate.
    // 2026-12-29 (the battleship-among-the-rocks round, its command and gate): files 8547 -> 8549, read off the gate.
    // 2026-12-27 (the painted fly in a worker): files 8530 -> 8532, its worker and its gate. Read off recordDrift.
    // 2026-12-27 (the engine page's slow frames): files 8532 -> 8536, two modules and two gates. Read off recordDrift.
    // 2026-12-27 (the cave search): files 8536 -> 8539, one module and two gates. Read off recordDrift.
    // 2026-12-27 (the stray slow frames): files 8539 -> 8540, one gate. Read off recordDrift.
    // 2026-12-27 (fly day stage 14a): files 8540 -> 8544, two modules, their command and gate. Read off recordDrift.
    // 2026-12-27 (the tiles' texts): files 8544 -> 8546, one module and its gate. Read off recordDrift.
    // 2026-12-28 (what the page writes to itself: the gates of the tabs and of the page's writes): files 8546 -> 8548. Read off the gate.
    // 2026-12-28 (fly day stage 14b): files 8546 -> 8550, two modules, their command and gate. Read off recordDrift.
    // 2026-12-29 (bomber-city.html): files 8550 -> 8552, its module and its gate. Read off recordDrift.
    // 2026-12-29 (background training): files 8552 -> 8557, its rules, bridge, worker, panel and gate. Read off the gate.
    // 2026-12-29 (the chats' work put together: Avatar Town's room and flies, the fights, the page's writes, the rig runner's bundles, the fly garden): files 8557 -> 8741. Read off recordDrift.
    // 2026-12-29 (the battleship-alone-among-the-rocks round, its command and gate): files 8549 -> 8551, read off the gate.
    // 2026-12-29 (the rocks round joined to the combined version): files 8741 -> 8743. Read off recordDrift.
    // 2026-12-27 (six things asked for after v4953): files 8539 -> 8554, their modules and eight gates. Read off recordDrift.
    // 2026-12-29 (the rain garden's last commits joined to the combined version): files 8743 -> 8751. Read off recordDrift.
    // 2026-12-29 (dory's rounds joined with the release): files 8776 -> 8790. Read off recordDrift.
    // 2026-12-29 (all rounds joined): files 8790 -> 8801. Read off recordDrift.
    // 2026-12-29 (the last battleship rounds joined): files 8801 -> 8805. Read off recordDrift.
    // 2026-12-29 (the version notes out of main.js and brain.js, and the tool that keeps them out): files 8805 -> 8807. Read off recordDrift.
    // 2026-12-29 (the bridge taken apart: 106 parts of 51 families in ai-bridge/routes): files 8807 -> 8862. Read off recordDrift.
    // 2026-12-29 (main.js taken apart: 32 parts in main/, and the tests that read either file): files 8862 -> 8876. Read off recordDrift.
    // 2026-12-29 (Android apps in a window of this computer (TinyDroid), 2026-12-30): files 8876 -> 8880. Read off recordDrift.
    // 2026-12-29 (dory's town rounds and Nedo's repairs joined with the split files and TinyDroid, 2026-12-30): files 8880 -> 8892. Read off recordDrift.
    // 2026-12-31 (the list of the land's tiles, its module and its gate): files 8892 -> 8894. Read off recordDrift.
    // 2026-12-31 (the little robot's gate): files 8894 -> 8895. Read off recordDrift.
    // 2026-12-31 (the fly on a wall, the garden's blind spots, the lighter lifelike fly): files 8895 -> 8904. Read off recordDrift, by me, not on Keith's direction.
    // 2027-01-01 (the wing layer, the garden fly's seat again, slow gates): files 8904 -> 8910. Read off recordDrift, by me, not on Keith's direction.
    // 2026-12-29 (the alien garden): files 8892 -> 8902. Read off recordDrift.
    // 2026-12-29 (the garden that lives, the houses of the computers, alien plants elsewhere): files 8902 -> 8912. Read off recordDrift.
    // 2027-01-01 (FSR 1 in the main engine): files 8892 -> 8894; ES modules 8446 -> 8448, closures as values 8245 -> 8247, async/await 3685 -> 3686, typed arrays 2840 -> 2841, Promises 1332 -> 1333, WebGL 262 -> 263. Read off recordDrift.
    // 2026-12-31 (H196, H197 and fly Part 155): files 8892 -> 8901. Read off recordDrift.
    // 2026-12-31 (fly Part 157): files 8901 -> 8904. Read off recordDrift.
    // 2026-12-31 (fly Part 159): files 8904 -> 8907. Read off recordDrift.
    // 2026-12-31 (fly Part 161): files 8907 -> 8910. Read off recordDrift.
    // 2026-12-31 (fly Part 163): files 8910 -> 8913. Read off recordDrift.
    // 2026-12-31 (fly Part 165): files 8913 -> 8916. Read off recordDrift.
    // 2026-12-31 (fly Part 167): files 8916 -> 8919. Read off recordDrift.
    // 2026-12-31 (fly Part 169): files 8919 -> 8922. Read off recordDrift.
    // 2026-12-31 (fly Part 171): files 8922 -> 8925. Read off recordDrift.
    // 2026-12-31 (fly Part 173): files 8925 -> 8928. Read off recordDrift.
    // 2026-12-31 (fly Part 175): files 8928 -> 8931. Read off recordDrift.
    // 2026-12-31 (fly Part 177): files 8931 -> 8934. Read off recordDrift.
    // 2026-12-31 (fly Part 179): files 8934 -> 8937. Read off recordDrift.
    // 2026-12-31 (fly Part 181): files 8937 -> 8940. Read off recordDrift.
    // 2026-12-31 (fly Part 183): files 8940 -> 8943. Read off recordDrift.
    // 2026-12-31 (fly Part 185): files 8943 -> 8946. Read off recordDrift.
    // 2026-12-31 (fly Part 187): files 8946 -> 8949. Read off recordDrift.
    // 2026-12-31 (fly Part 189): files 8949 -> 8952. Read off recordDrift.
    // 2026-12-31 (fly Part 191): files 8952 -> 8955. Read off recordDrift.
    // 2026-12-31 (fly Part 193): files 8955 -> 8958. Read off recordDrift.
    // 2026-12-31 (fly Part 195): files 8958 -> 8961. Read off recordDrift.
    // 2026-12-31 (fly Part 197): files 8961 -> 8963. Read off recordDrift.
    // 2026-12-31 (fly Part 199): files 8963 -> 8966. Read off recordDrift.
    // 2026-12-31 (fly Part 201): files 8966 -> 8968. Read off recordDrift.
    // 2026-12-31 (fly Part 203): files 8968 -> 8971. Read off recordDrift.
    // 2027-01-01 (fly Part 205): files 8971 -> 8974. Read off recordDrift.
    // 2027-01-01 (fly Part 207): files 8974 -> 8977. Read off recordDrift.
    // 2027-01-01 (fly Part 209): files 8977 -> 8980. Read off recordDrift.
    // 2027-01-01 (escape round 41): files 8980 -> 8983. Read off recordDrift.
    // 2027-01-01 (escape round 40): files 8983 -> 8986. Read off recordDrift.
    // 2027-01-01 (escape round 42): files 8986 -> 8989. Read off recordDrift.
    // 2026-12-31 (fly day stage 18, the male sings back): files 8892 -> 8895. Read off recordDrift.
    // 2026-12-31 (fly day stage 18b, his song on the page): files 8895 -> 8899. Read off recordDrift.
    // 2027-01-01 (FSR 2 in the main engine): files 8894 -> 8896; ES modules 8448 -> 8450, closures as values 8247 -> 8249, async/await 3686 -> 3687, typed arrays 2841 -> 2843, Promises 1333 -> 1334, performance.now 617 -> 618, WebGL 263 -> 264. Read off recordDrift.
    // 2027-01-01 (every chat's open work joined for v4956): files 8910 -> 9119, ES modules 8464 -> 8667, closures as values 8263 -> 8470, async/await 3693 -> 3782, typed arrays 2852 -> 2964, Promises 1338 -> 1411, performance.now 626 -> 655, fetch/XHR 376 -> 391, WebGL 265 -> 269, requestAnimationFrame 206 -> 216, WebGPU 204 -> 205, workers/threads 88 -> 120. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (escape round 43, its library, command and gate): files 8989 -> 8992, ES modules 8543 -> 8546, closures as values 8341 -> 8344, async/await 3716 -> 3717, typed arrays 2895 -> 2896, promises 1359 -> 1360. Read off recordDrift.
    // 2027-01-01 (every chat's open work joined for v4956, the rounds since): files 9119 -> 9122, ES modules 8667 -> 8670, closures as values 8470 -> 8473, async/await 3782 -> 3783, typed arrays 2964 -> 2966, Promises 1411 -> 1412, workers/threads 120 -> 121. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (FSR 2's second step, escape round 43, fly stage 20e, a gate brought back): files 9122 -> 9124, ES modules 8670 -> 8672, closures as values 8473 -> 8475, async/await 3783 -> 3784, typed arrays 2966 -> 2968, performance.now 655 -> 656. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (v4956: fly stage 20f and FSR 2's locks): files 9124 -> 9127, ES modules 8672 -> 8675, closures as values 8475 -> 8478, async/await 3784 -> 3785, typed arrays 2968 -> 2970, Promises 1412 -> 1413, workers/threads 121 -> 122. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01: async/await 3785 -> 3786. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (alien plants in the rain garden, and every page's buttons read): +2 gates, gardenAliens and pageHandlers: files 9127 -> 9131, ES modules 8675 -> 8679, closures as values 8478 -> 8482, async/await 3786 -> 3788, typed arrays 2970 -> 2972, Promises 1413 -> 1415, performance.now 656 -> 658, requestAnimationFrame 216 -> 217. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (the rain garden's fly holds its head steady): files 9131 -> 9134, ES modules 8679 -> 8682, closures as values 8482 -> 8485, typed arrays 2972 -> 2973. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (the rain garden's fly holds its head steady): async/await 3788 -> 3789. Read off the gate, by me, not on Keith's direction.
    // 2027-01-02, lightning in three dimensions and the towns' real clouds: files 9134 -> 9138, ES modules 8682 -> 8686, closures as values 8485 -> 8489, async/await 3789 -> 3791, typed arrays 2973 -> 2974, Promises 1415 -> 1416, performance.now 658 -> 662, WebGL 269 -> 270. Read off the gate, by me, not on Keith's direction.
    // a second fly in the rain garden: files 9138 -> 9142, ES modules 8686 -> 8690, closures as values 8489 -> 8493, async/await 3791 -> 3793, typed arrays 2974 -> 2977, Promises 1416 -> 1417. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (FSR 2's movers, render/fsr2Movers.js): files 8896 -> 8897; ES modules 8450 -> 8451, closures as values 8249 -> 8250, typed arrays 2843 -> 2844.
    // 2027-01-01 (tools/ship/upscalerCardRun.mjs, the upscalers timed on a real card): files 8897 -> 8898; ES modules 8451 -> 8452, closures as values 8250 -> 8251, async/await 3687 -> 3688, typed arrays 2844 -> 2845, Promises 1334 -> 1335, performance.now 618 -> 619, requestAnimationFrame 201 -> 202.
    // 2027-01-01 (the roundhouse's three dearest solvers): files 8898 -> 8901 (simulation/lbm/lbmStep.mjs, tools/build-lbmstep.mjs, tools/ship/sameSolvers-selfcheck.mjs); ES modules 8452 -> 8455, closures as values 8251 -> 8254, typed arrays 2845 -> 2847, WebAssembly 39 -> 42. Read off recordDrift.
    // 2027-01-02 (a limb that is cut off is off): files 8901 -> 8903 (rig/limbCut.mjs, tools/ship/limbCut-selfcheck.mjs); ES modules 8455 -> 8457, closures as values 8256 -> 8258, async/await 3690 -> 3691, typed arrays 2850 -> 2852, Promises 1336 -> 1337, WebGL 264 -> 265. Read off recordDrift.
    // 2027-01-02 (the outlines after the upscale): files 8903 -> 8905 (render/outlineLate.mjs, tools/ship/outlineLate-selfcheck.mjs); ES modules 8457 -> 8459, closures as values 8258 -> 8259, async/await 3691 -> 3692, typed arrays 2852 -> 2853, Promises 1337 -> 1338, WebGL 265 -> 266. Read off recordDrift.
    // 2027-01-02 (FSR 1 in the two towns): files 9172 -> 9174 (render/fsr1Three.mjs, tools/ship/fsr1Three-selfcheck.mjs); ES modules 8720 -> 8722, closures as values 8523 -> 8525, async/await 3806 -> 3807, typed arrays 3003 -> 3004, Promises 1426 -> 1427, fetch/XHR 391 -> 392, performance.now 664 -> 665. Read off recordDrift.
    // 2027-01-02 (FSR 4's round 104, and a headset trial): files 9174 -> 9177 (render/metalMovers-selfcheck.mjs, ui/vrTrial.mjs, tools/ship/vrTrial-selfcheck.mjs); ES modules 8722 -> 8725, closures as values 8525 -> 8528, async/await 3807 -> 3810, typed arrays 3004 -> 3005, Promises 1427 -> 1428, performance.now 665 -> 667. Read off recordDrift.
    // 2027-01-01 (C++ where it pays): files 9127 -> 9131, ES modules 8675 -> 8679, closures as values 8478 -> 8481, async/await 3785 -> 3786, typed arrays 2970 -> 2973, WebAssembly 39 -> 43. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (the other flies' trainings): files 9131 -> 9134, ES modules 8679 -> 8682, closures as values 8481 -> 8484, async/await 3786 -> 3787, typed arrays 2973 -> 2976, performance.now 656 -> 657, WebAssembly 43 -> 46. Read off the gate, by me, not on Keith's direction.
    // every open branch joined for v4957: files 9142 -> 9172, ES modules 8690 -> 8720, closures as values 8493 -> 8523, async/await 3793 -> 3805, typed arrays 2977 -> 3002, Promises 1417 -> 1426, performance.now 662 -> 664, WebGL 270 -> 272, requestAnimationFrame 217 -> 219, workers/threads 122 -> 128, WebAssembly 39 -> 48. Read off the gate, by me, not on Keith's direction.
    // seven faster loops held to the old ones; the near-line checks timed alone: typed arrays 3002 -> 3003. Read off the gate, by me, not on Keith's direction.
    // the sweep timings rows move to boxTimings' check: async/await 3805 -> 3806. Read off the gate, by me, not on Keith's direction.
    files: 9177,                              // v4950: +166 files, the fly-brain rounds H133-H168, the pinball and escape rounds, rounds 95-98 and the fly-eye chain gates; was 7351. Before that: 2026-12-16 (v4949): +55 files, the three chat branches and H125-H132; was 7296. Before that: 2026-12-15 (v4948): +8 files (line B's module, take script, gate, head-to-head 117 and its gate, the vpinball page, its helper and gate); was 7288. Before that: 2026-12-15 (v4947, the publish merge of five chat branches): +18 files from the merged lines; was 7270. Before that: 2026-12-14 (3g, register 45): +3 files, the round's timing module, command and gate; was 7267. Before that: 2026-12-14 (3e, register 44): +3 files, the round's timing module, command and gate; was 7264. Before that: 2026-12-14 (3f, register 43): +4 files, the engine module brain/flyEyeFrame.mjs, its timing module, command and gate; was 7260. Before that: 2026-12-14 (3d, register 42): +3 files, the round's timing module, command and gate; was 7257. Before that: 2026-12-14 (3c, register 41): +3 files, the round's timing module, command and gate; was 7254. Before that: 2026-12-14 (3b, register 40): +3 files, brain/flySchedTiming.mjs, tools/ship/flySched.mjs and its gate; was 7251. Before that: 2026-12-14 (3a, register 39): +3 files, brain/flyCardTiming.mjs, tools/ship/flyCard.mjs and its gate; was 7248. Before that: 2026-12-14 (2z, register 37): +3 files, brain/flyPairTiming.mjs, tools/ship/flyPair.mjs and its gate; was 7245. Before that: 2026-12-14 (2y, register 36): +3 files, brain/flySpreadTiming.mjs, tools/ship/flySpread.mjs and its gate; was 7242. Before that: 2026-12-14 (2x, register 35): +3 files, brain/flyLodTiming.mjs, tools/ship/flyLod.mjs and its gate; was 7239. Before that: 2026-12-14 (2p, register 34): +3 files, brain/flyManyTiming.mjs, tools/ship/flyMany.mjs and its gate; was 7236. Before that: 2026-12-14 (2w, register 32): +3 files, brain/flyTailTiming.mjs, tools/ship/flyTail.mjs and its gate; was 7233. Before that: 2026-12-14 (2v, register 31): +3 files, brain/flyAtlasTiming.mjs, tools/ship/flyAtlas.mjs and its gate; was 7230. Before that: 2026-12-14 (2u, register 30): +3 files, brain/flyGapTiming.mjs, tools/ship/flyGap.mjs and its gate; was 7227. Before that: 2026-12-14 (2t, register 29): +5 files, gfx/hearSooner.mjs and its gate, brain/flyHearEngineTiming.mjs, tools/ship/flyHearEngine.mjs and its gate; was 7222. Before that: 2026-12-14 (2s, register 28): +3 files, brain/flyHearTiming.mjs, tools/ship/flyHear.mjs and its gate; was 7219. Before that: 2026-12-14 (2r, register 27): +3 files, brain/flyCadenceTiming.mjs, tools/ship/flyCadence.mjs and its gate; was 7216. Before that: 2026-12-14 (2q, register 26): +3 files, brain/flyApartTiming.mjs, tools/ship/flyApart.mjs and its gate; was 7213. Before that: 2026-12-14 (2o, register 25): +3 files, brain/flyDeliveryTiming.mjs, tools/ship/flyDelivery.mjs and its gate; was 7210. Before that: 2026-12-14 (2n, register 24): +3 files, brain/flyTurnTiming.mjs, tools/ship/flyTurn.mjs and its gate, re-derived by the gate, not set; was 7207. Before that: 2026-12-14 (the fly-eye branch, claude/sweet-lovelace-8leivh, before its ship): +52 files, the fly-eye stages 2a to 2m and the merges they rode on, re-derived by tools/ship/recordDrift, not set; was 7155; was 6942 (the line-up round); was 6940 (the heading diagnostic); was 6938 (the approach diagnostic); was 6934 (the recorder and the straight re-attack); was 6932 (the re-attack tool); was 6926 (three tools); was 6924 (the jet-break tool); was 6922 (the jet-class tool); was 6918 (sync dive, turret reach); was 6916 (the boom-zoom tool); was 6914 (the gun-dive tool); was 6912 (the short-dive tool); was 6910 (the dive-shape tool); was 6908 (the phase tool); was 6906 (the angle tool); was 6904 (the second-pass tool); was 6902 (the Christmas models); was 6899 (the sleigh); was 6896 (the dock's cards); was 6892 (the v4942 merge); was 6890 (the PDF Extract page); was 6759 (the v4939 merge); was 6685; was 6558; 2026-11-30 (the catch-up round; was 6509: +49, this line's rounds since v4926 -- the LPLC2 population, the bomber classes and seat-gunner training, the downloaded-model pickers and rigs, the aquarium and stations rounds, series B follow-ups 16 to 19; read off the census, not typed); v4926 (was 5586: +67, this round's modules, gates and the eight study commands); v4912 (was 5201 at v4911; see the line above); v4911 (Rounds 11-13: the planner seat, its audit libraries, the perturbed twin and the tolerance sweep, their commands and gates -- 5180 -> 5193, ES modules 4871 -> 4884, closures 4682 -> 4695, async/await 1986 -> 1987, Promises 501 -> 502). v4910 (the FSR4 branch's rounds 70-76 merged over v4908 -- 5142 -> 5150: the temporal modules, study, GPU pass, live page and their gates (ES modules +8, closures +8, async/await +5, typed arrays +7, Promises +1, fetch +1, WebGPU +1, workers +1: path-tracer.html's temporal worker). v4901 -- RE-DERIVED over the Sea OGRE round on the merged tree (+54 files: the sub round, the Sea OGRE, the bridge, the squad, the 3D view and the merged FSR4 and rung 4a lines). v4897 -- RE-DERIVED over the beauty-pass round (+14 files). v4895 -- RE-DERIVED over the snow/sea round (+39 files; threads 26 and wasm 28 did not move). v4776 -- RE-DERIVED over the merged tree: 4316 on this line, 4453 on the exported-functions-mesh line, 4494 merged (they share files). ten rows moved, three held (fetch/XHR, threads, WebAssembly).
    // (v4691 note, carried)                               // v4691 -- RE-DERIVED: tools/ship/textureInProbe.mjs arrived, one ES module with a closure and top-level await -- four rows moved (files, ES modules, closures, async/await) and eight held.
                               // v4639: 4260 -> 4261 for tools/ship/fsrPage-selfcheck.mjs, named by the pre-flight before the verify rather than after
                          // ROUNDS, THREE RE-TAKES, each caught by the ship gate rather than by me.
                          // RE-TAKEN TWICE IN TWO ROUNDS, and the second time only because the ship gate
                          // caught it: v4478's re-take was correct for v4478 and stale the moment v4479
                          // added its own two files. A twelve-row census pinned to a file count is a
                          // number every round that adds a module must re-take, which is the cost of
                          // pinning it and is paid here rather than loosened.
    // v4478 -- RE-TAKEN, not adjusted: physics/render/wgslArc.mjs and its gate are two more ES modules that
    // use closures and await, so three rows moved by exactly two each and the other nine did not move at all.
    // A census whose rows move together under a two-file addition would be measuring the tree's size rather
    // than its capabilities; three of twelve moving is the shape that says the patterns are discriminating.
    // v4526 MERGE -- RE-TAKEN on the merged tree, not adjusted: this branch's forty-six sidebar rounds (the device path,
    // Slug on the device, the sandbox on WebGPU, the racing city) are ES modules with closures and await, WebGL and WebGPU
    // consumers, and ONE more WebAssembly user (the racing pages load box3d's wasm in the browser) -- so ten of twelve rows
    // moved, raf and threads did not, and wasm passed threads by one: 23 against 22. The census is measuring capabilities
    // and this branch added capabilities, which is the shape the v4478 note above says a discriminating census should show.
    // v4527 -- RE-TAKEN: two files (physics/raceKnob.mjs and its gate) moved five rows by one to three each, the other seven not at all.
    // v4528 -- RE-TAKEN: three files (world/raceReplayBake.mjs, tools/ship/pngWrite.mjs, the gate) moved seven rows by one to three
    // each (the gate reads a WebGL2 canvas and times its runs; the encoder is typed arrays and a Promise-free node module).
    // v4529 -- RE-TAKEN: three files (world/ribbonRoad.mjs, race-terrain.html, the gate) moved eight rows by one or two (the page
    // fetches its listing and draws on WebGL2; the module is typed arrays and closures), the other four not at all.
    // v4530 -- RE-TAKEN: three files (world/crashDamage.mjs, race-crash.html, the gate) moved seven rows by one or two, fetch and
    // the other four not at all (the page fetches nothing: its city is built in the page).
    // v4533 -- RE-TAKEN: ONE file (ai-bridge/runBusy.js) moved ONE row by one, and none of the other eleven.
    // It is a table of five module paths and five small arrow predicates -- closures as values, and nothing
    // else: no fetch, no typed array, no timer. The narrowest re-take in this list, and it is here because
    // the census re-derives every row every run rather than trusting the twelve numbers below it.
    // v4536 -- RE-TAKEN: TWO files (physics/mesh/uvUnwrap.mjs and its gate) moved TWO rows by two, and none of
    // the other ten. Both are pure geometry -- imports, exports and arrow predicates over arrays, with no
    // fetch, no typed array, no timer and no GPU of any kind -- so ES modules and closures move together by
    // exactly the file count and nothing else does. Same shape as v4533's runBusy re-take, one file wider.
    // v4536 MERGE -- RE-TAKEN AGAIN after rebasing onto another line's v3904-v3906 and v4535: asyncAwait alone
    // moved, 1413 -> 1414, and the file total did not move at all. A census re-derived from the tree cannot be
    // merged; it has to be re-run on the merged tree, and the row that moved is the one that says which line's
    // work arrived rather than how much of it.
    // v4537 -- RE-TAKEN: TWO files (physics/mesh/uvLscm.mjs and its gate) moved THREE rows by two. ES modules
    // and closures again, and TYPED ARRAYS this time -- 788 -> 790 -- because a conformal solver carries
    // Float64Array coordinates and Int32Array index maps where the planar unwrapper carried plain arrays. The
    // row that moves says what the new code IS, which is the argument for re-deriving all twelve every run.
    // v4538 -- RE-TAKEN: typed arrays ALONE moved, 790 -> 792, and no other row. The two files are
    // physics/mesh/uvUnwrap.mjs and its gate, which gained Float32Array/Uint32Array when polysToMesh started
    // returning a mesh an exporter can take; nothing else about them changed shape. The row that moves says
    // what the new code IS, which is the argument for re-deriving all twelve every run.
    // v4539 -- RE-TAKEN: ES modules and closures by two (physics/render/splitSum.mjs and its gate) and NOTHING
    // else -- no typed arrays this time, because the split sum accumulates into plain numbers and returns plain
    // arrays; the LUT is a texture on a GPU and a pair of Arrays here. The row that does NOT move is as
    // informative as the one that does.
    // v4542 -- RE-TAKEN: asyncAwait 1414 -> 1415 and promises 343 -> 344, ONE file each and no other row --
    // tools/ship/shipRitual-selfcheck.mjs, which gained a single `await Promise.all(...)`. The round's other
    // three files (physics/mesh/meshCSG.mjs, its gate, and physics/mesh/uvUnwrap.mjs) moved NOTHING at all,
    // which is the informative half: an audit that adds a degenerate-triangle filter, eight boolean fixtures
    // and a ray-parity loop is arithmetic over arrays that were already there, so it changes no row of a
    // runtime-shape census. The two rows that DID move are the ones that say the ship gate started actually
    // LOADING the commands the handoff points at instead of matching their names -- the only genuinely new
    // runtime behaviour in the round, and the census found it without being told.
    // v4543 -- RE-TAKEN: ES modules and closures by two and TYPED ARRAYS by two (nav/navmesh.mjs and its
    // gate), and nothing else -- no async, no fetch, no timer, no GPU. Same shape as v4537's uvLscm re-take:
    // the typed-array row is what says the new code carries BUFFERS rather than plain arrays, which for a
    // distance transform over a quarter-million cells is the whole reason it finishes.
    // v4544 -- RE-TAKEN: ES modules and closures by two (physics/character/terrainWalk.mjs and its gate) and
    // typed arrays by ONE. *** THE NOTE HERE FIRST SAID TYPED ARRAYS DID NOT MOVE AT ALL, WRITTEN BEFORE THE
    // RE-RUN AND WRONG. *** The split is the interesting part and it took running to see: the MODULE
    // allocates none -- it reads a heightfield somebody else owns, takes a BVH somebody else built, and
    // returns plain triples -- and its GATE allocates them, for the fixtures it constructs. v4543's navmesh
    // moved this row by two because the algorithm itself carries a distance field. Two files either time,
    // and the row distinguishes code that OWNS buffers from code that is merely handed them.
    // v4545 -- RE-TAKEN, and the numbers below were WRITTEN AS A GUESS FIRST AND WERE WRONG ON THREE ROWS.
    // I predicted the wiring round's shape from the diff -- one new gate, four edited files -- and got ES
    // modules, typed arrays and Promises each off by one, in BOTH directions. The gate caught all three at
    // once. What actually moved: ES modules and closures by two (the new gate imports, and BotManager gained
    // an import it did not have), asyncAwait by one (the gate's top-level await on the worker), and typed
    // arrays and Promises NOT AT ALL -- BotManager already allocated neither, and the worker already
    // returned a Promise. This is the second consecutive round in which a census note written before the
    // re-run was wrong, which is the argument for re-running rather than reasoning about a diff.
    // v4552 -- RE-TAKEN: TWO files (nav/detourScale.mjs and its gate) moved ES modules and closures by two
    // and TYPED ARRAYS BY ONE, and nothing else -- no async, no fetch, no GPU. The typed-array row is the
    // informative one again and it splits the pair exactly the way v4544 recorded: the MODULE owns buffers
    // (Float64Array distances and an Int32Array predecessor map for a Dijkstra over 9,216 cells) and the
    // GATE does not -- it builds Int16Array fixtures, which is being HANDED buffers rather than owning them.
    // v4550 -- RE-TAKEN: TWO files (tools/export/glbConformance.mjs and its gate) moved FOUR rows by two --
    // ES modules, closures, async/await and TYPED ARRAYS -- and nothing else. The typed-array row is the
    // informative one and it is the shape v4537 and v4543 recorded: a module that OWNS buffers moves it, one
    // merely handed them does not. A glTF validator reads a BIN chunk through a DataView and reconstructs
    // accessor data, so it owns them. asyncAwait moves because the gate top-level-awaits its dynamic imports.
    // No Promises row, no fetch, no GPU: a file-format checker is arithmetic over bytes.
    // v4548 -- RE-TAKEN off the gate. FOUR files (treeRead.mjs, recordReach.mjs and their gates) moved TWO
    // rows by four and NOTHING ELSE -- no async, no typed arrays, no Promises, no GPU. That is the narrowest
    // shape a four-file round can have here, and it is the right one: this round is a filesystem walk, a
    // memo and a join over two tables, which is imports and closures and nothing more exotic. Compare
    // v4543's navmesh, four files that also moved typed arrays because the algorithm carries buffers.
    // v4547 -- RE-TAKEN off the gate, and THE ROW THAT MOVED MOST HAD NOTHING TO DO WITH THE ROUND. One new
    // file, tools/ship/engineSceneBot-selfcheck.mjs, moved four rows by one -- ES modules, closures,
    // async/await and Promises (it awaits a browser and wraps srv.listen in `new Promise`). It also moved
    // WebGL by one, and that is what made this re-take worth more than a re-type: THE ONLY WebGL TOKEN IN THE
    // FILE IS THE CHROMIUM LAUNCH FLAG `--enable-webgl`. Measured across the tree, 13 of the 155 files this
    // row scored matched on nothing else -- every one a gate that DRIVES a browser rather than code that
    // touches a context. The pattern gained a lookbehind and the row went 155 -> 141, an 8.4% correction to a
    // number that has been recorded and re-recorded for eighty-five rounds. *** THE CENSUS'S OWN HEADER HAS
    // SAID SINCE v4462 THAT COMMENT-STRIPPING MOVED THE HEADLINE ROW BY A THIRD; this is the same defect one
    // layer in, and it survived because every previous re-take checked whether the number CHANGED, never what
    // the number was counting. *** The 3.9% -> 3.5% shift does not touch the finding: threads still rank 12.
    // v4546 -- RE-TAKEN, and this time the numbers were READ OFF THE GATE rather than predicted, which is
    // what the note above says the previous two rounds should have done. ES modules and closures by one and
    // asyncAwait by one -- ONE new file, tools/ship/navWiringLive-selfcheck.mjs, which imports, closes over
    // its helpers and awaits a browser. The harness it drives is HTML and does not enter this census at all,
    // which is why the file count moves by one where a module-plus-gate round moves it by two.
    // v4560 -- RE-TAKEN: TWO files (tools/mesh/xatlasRef.mjs and its gate) moved ES modules and closures by two
    // and NOTHING else, and the row that DID NOT move is the finding. Both files allocate typed arrays and
    // little else -- the reference harness marshals vertices and indices across a process boundary -- and the
    // typed-array row sat still, because the pattern named seven of the eleven constructors and neither of the
    // two these use was among them. Widened above; the row goes 798 -> 1031 on the same tree, 233 files it had
    // never counted. THE OTHER ELEVEN ROWS ARE UNAFFECTED by that widening, which is what says it is this row's
    // definition rather than the census's population that moved, and threads still rank 12 of 12.
    // v4561 -- RE-TAKEN: no new files, ONE row moved by one. tools/mesh/xatlasRef-selfcheck.mjs gained a
    // fixture built on a 64-bit float array, and that row now counts the 64-bit float array because v4560
    // widened it. A census that had been re-taken for ninety rounds moving for a NEW reason one round after
    // the definition was corrected is the definition doing its job.
    // v4563 -- RE-TAKEN: ONE file (world/fluidSystem-selfcheck.mjs; the module it gates already existed)
    // moved two rows by one and nothing else. No typed arrays, no async, no GPU: a voxel fluid graded on a
    // hand-built chunk is arithmetic over a flat array somebody else owns.
    // v4564 -- RE-TAKEN, AND THE POPULATION GREW WITHOUT A FILE BEING WRITTEN: 4,044 -> 4,050. The walk's
    // extension rule was mjs and js, and ".cjs" matches NEITHER -- the dot is part of the pattern, so it is
    // not ".js" with a c in front. Six modules in ai-bridge/ are CommonJS, 1,471 lines, every one `require`d
    // by ai-bridge/server.js at startup, and no census in this tree had counted a line of them. THE ROW THAT
    // SAYS IT MATTERS IS TYPED ARRAYS, 1,032 -> 1,034: two of the six own buffers, which is the distinction
    // this census's own notes keep making between a module that carries data and one that is handed it.
    // ES modules does NOT move, which is the control -- CommonJS files do not import or export, so a census
    // that counted them as ES modules would be measuring its own walk rather than the tree.
    // v4564 -- RE-TAKEN a second time in the same round: TWO files (tools/ship/sourceKind.mjs and its gate)
    // moved ES modules and closures by two and nothing else. The .cjs correction above and these two files
    // are separate movements of the same row and are recorded as two, because folding them into one number
    // would lose which of them was the finding.
    // v4566 -- RE-TAKEN: four files, and FOUR rows move rather than the usual two. async/await and Promises
    // each gain one, from tools/ship/recordInputs.mjs's async worker pool over a promise-wrapped spawn --
    // the pass that probes what every gate reads. A round that adds concurrency to the ship tooling shows up
    // in the census of what this runtime uses, which is what the census is for.
    // v4567 -- RE-TAKEN: six files, three rows. async/await gains one from the loader hook's async resolve
    // and load hooks, which is the census noticing that this tree now has code running on a loader thread.
    // v4568 -- RE-TAKEN: Promises 348 -> 349 and nothing else. No new FILE, so files, ES modules and
    // closures do not move -- one existing module grew a promise, and it is sweepCoverage-selfcheck.mjs:
    // `await new Promise((r) => setTimeout(r, 400))`, waiting for a capped kill to land before counting the
    // survivors it leaves. The narrowest re-take this census has had, and it is still a re-take.
    //
    // MY FIRST DRAFT OF THIS LINE BLAMED redCensus-selfcheck, because that was the other file this round
    // made slower and the guess felt close enough to write down. The diff says zero `new Promise` were added
    // outside sweepCoverage-selfcheck. A one-row census drift is exactly where a plausible attribution goes
    // unchecked, which is what a census is for.
    // v4569 -- RE-TAKEN: one file, one row. render/exactHash.mjs is the shared home for the integer hash
    // that replaces fract(sin(dot(p,K))*43758.5453); closures does not move because the module exports named
    // functions rather than storing any, which is the distinction this census keeps making.
    // v4569 -- RE-TAKEN a second time in the round: tools/ship/exactHash-selfcheck.mjs joined, moving files
    // 4063 -> 4064 and three rows by one. async/await moves because the gate awaits a dynamic import of the
    // wormhole module -- it reads the EXPORTED shader strings rather than the file text, since codeOnly
    // deletes shader template literals and a scan through it would have passed on an empty string.
    // v4570 -- RE-TAKEN: closures 3644 -> 3645 and nothing else. No new FILE; fx/nebula/nebula.js's hash2
    // went from a function DECLARATION to a const arrow bound to exactHash2, and this census counts a
    // function stored as a value rather than declared. The narrowest kind of move it records, and it records
    // it -- a row that only moved on new files would miss every refactor.
    // v4572 -- RE-TAKEN: ES modules 3766 -> 3768 and closures-as-values 3645 -> 3647, for the two
    // files of the record-shape round (tools/ship/recordShape.mjs and its gate). Two files, two
    // modules, and two closures apiece is what a module-plus-gate round looks like here.
    // v4572b -- RE-TAKEN: ES modules 3768 -> 3769 and closures 3647 -> 3648, for the provenance gate.
    // ONE file rather than the usual two: it gates tools/ship/orphanScan.mjs, which already existed.
    // v4573 -- RE-TAKEN: ES modules 3769 -> 3771, closures 3648 -> 3650, async/await 1423 -> 1425,
    // for tools/ship/importClosure.mjs and its gate. async/await moves because both await a dynamic
    // import of the module under test -- which is the very construct the round is about.
    // v4575 -- RE-TAKEN: ES modules 3771 -> 3773 and closures 3650 -> 3652, for
    // physics/render/conductorFresnel.mjs and its gate. async/await does NOT move: neither file
    // awaits anything, which is unusual for a round here and is what a pure-arithmetic module is.
    // v4576 -- RE-TAKEN: ES modules 3773 -> 3775 and closures 3652 -> 3654, for
    // tools/ship/recordTier.mjs and its gate.
    // v4577 -- RE-TAKEN: ES modules 3775 -> 3776 and closures 3654 -> 3655, for
    // physics/raceKnob-selfcheck.mjs. ONE file rather than the usual two: the module it gates already
    // existed, which is the whole reason the round wrote a gate and not a module.
    // v4578 -- RE-TAKEN: typed arrays 1034 -> 1035 and WebGL 141 -> 142, and NO new file. Both are the
    // holofoil round, and both are the census reading real new usage rather than a file count moving:
    // tools/ship/holoFoil-selfcheck.mjs now walks float64 ulps with a DataView over an ArrayBuffer to probe
    // the cell-edge boundary, and render/holoFoilShader.js names WebGL2RenderingContext, because the shared
    // integer hash needs GLSL ES 3.00 and the module now says so instead of leaving a page to find out.
    // v4579 -- RE-TAKEN: ES modules 3776 -> 3778 and closures 3655 -> 3657, for render/starField.mjs and its
    // gate. The usual two-file shape of a module-plus-gate round.
    // v4580 -- RE-TAKEN: ES modules 3778 -> 3780 and closures 3657 -> 3659, for render/skyStars.mjs and its
    // gate. The usual module-plus-gate shape.
    // v4582 -- RE-TAKEN for commit c3f1fecb's tools/ship/zipWriter-selfcheck.mjs, which arrived on main
    // alongside this round: ES modules 3780 -> 3781, closures 3659 -> 3660, async/await 1425 -> 1426 and typed
    // arrays 1035 -> 1036. ONE file moving four rows is the shape of a gate that awaits and writes bytes.
    // origin/main MERGE -- RE-TAKEN for the 25-gate arrival: ES modules 3781 -> 3824, closures 3660 -> 3700,
    // async/await 1426 -> 1444, typed arrays 1036 -> 1057, Promises 349 -> 355, WebGL 142 -> 148,
    // requestAnimationFrame 116 -> 119, WebGPU 48 -> 49 -- eight of twelve rows, all read off census().
    //
    // FOLLOW-UP -- WebGPU 49 -> 50, AND THE 49 WAS WRONG THE MOMENT IT WAS WRITTEN, NOT A DRIFT SINCE. Checked
    // against the exact commit that recorded it (a worktree pinned to 5d3d8d83, census() re-run there
    // unmodified): the tree AT THAT COMMIT already reads WebGPU 50, not 49 -- a miscount in the merge's manual
    // retake, caught here because the gate re-derives every run rather than trusting the note beside the
    // number. No file arrived and no line changed between then and now to explain the extra one; it was always
    // there. files (4123) and the other ten of twelve rows in that same retake were correct and are unchanged.
    // v4622 -- RE-TAKEN: esModules 3824 -> 3835, closures 3700 -> 3713, asyncAwait 1444 -> 1454, typedArrays
    // 1057 -> 1065, promises 355 -> 361, fetchXhr 243 -> 244, performanceNow 220 -> 222, webgl 148 -> 150,
    // raf 119 -> 120, threads 22 -> 23, from the ordinary growth of concurrent rounds on this same unshipped
    // branch. webgpu and wasm held at 50 and 23 -- verified against a fresh census() run.
    // DIVERGED FROM origin/main MERGE'S OWN 3824/3700/1444/1057/355/148/119/49-then-50: origin/main went its
    // own way through v4584-v4592 (each round's own file-by-file deltas kept below for the record) while this
    // branch took the v4622 path above.
    // v4584 -- RE-TAKEN on the tree merged with main at v4583: two files (brain/fleetRouting.mjs and its gate) moved five rows by one
    // or two (ES modules, closures, async/await, typed arrays, Promises), the other seven not at all; no page, no GPU, no thread.
    // v4585 -- RE-TAKEN: three files (physics/labHome.mjs, lab-home.html, the gate) moved five rows by one or two (ES modules,
    // closures, async/await, Promises, performance.now: the page times its own load), the other seven not at all; the ratio 166 -> 167.
    // v4586 -- RE-TAKEN: four files (physics/apsidalKnob.mjs, impactKnob.mjs, hologramKnob.mjs, labKnobs-selfcheck.mjs) moved
    // exactly two rows by four (ES modules, closures) and the other ten not at all; the ratio holds at 167 (3668 / 22).
    // v4587 -- RE-TAKEN: three files (the sibling gates physics/apsidalKnob-, impactKnob- and hologramKnob-selfcheck.mjs) moved
    // files, ES modules and closures by three each and nothing else; 3671 / 22 is still 167 threads' worth.
    // v4588 -- RE-TAKEN: six files (the turret copilot's three modules and three gates) moved files, ES modules and closures by six,
    // async/await by three, typed arrays by four, Promises, fetch/XHR and WebGL by one, performance.now by two; 3677 / 22 is still 167.
    // v4589 -- RE-TAKEN: two files (render/carViews.mjs and its gate) moved files, ES modules and closures by two, async/await,
    // typed arrays, Promises and performance.now by one; 3679 / 22 is still 167.
    // v4590 -- RE-TAKEN: two files (physics/slick.mjs and its gate): files, ES modules and closures each by two; 3681 / 22 is still 167.
    // v4591 -- RE-TAKEN: two files (world/buildingTopple.mjs and its gate): files, ES modules, closures and typed arrays each by two,
    // async/await, Promises and performance.now each by one (the gate boots the page through the harness); 3683 / 22 is still 167.
    // v4592 -- RE-TAKEN: two files (physics/spellAmmo.mjs and its gate): files, ES modules and closures each by two, async/await by one;
    // 3685 / 22 = 167.5 rounds to 168, the ratio's first move since v4585.
    // v4622-merge -- RE-TAKEN on this branch's actual merge of origin/main: both histories above diverged from
    // the same point and are both real. The final reading is a fresh census() over the merged tree.
    // v4622-merge-b -- RE-TAKEN after the actual merge landed: esModules 3835 -> 3860, closures 3713 -> 3738,
    // asyncAwait 1454 -> 1462, typedArrays 1065 -> 1073, promises 361 -> 366, fetchXhr 244 -> 245,
    // performanceNow 222 -> 227, webgl 150 -> 151, wasm 23 -> 24. threads, raf and webgpu held.
    // v4622-merge-c -- RE-TAKEN: wasm 24 -> 23. The ffmpegWasmBridge-selfcheck.mjs fix (inlining the browser-
    // context import literal instead of holding its path in a `moduleImportPath` variable, for windowsImport's
    // recognized scanner idiom) removed one of the two lines the WebAssembly pattern had matched in that file.
    // v4627 -- RE-TAKEN: esModules 3864 -> 3865, closures 3742 -> 3743, both from the one new fixture file.
    // Everything else held, which is the expected shape for a round whose work landed in existing modules.
    // v4627-merge -- RE-TAKEN AGAIN: wasm 24 -> 23, on a merge of THIS branch's own bookkeeping edits (removing
    // repaired-gate prose from redCensus.mjs's WHY_V4622 map, which had mentioned "WebAssembly" enough times to
    // matter) into this same v4623-v4627 line. Same shape as merge-c before it, same root fragility v4623's own
    // note already named: a file-level census of one literal word, re-taken by hand every time either branch's
    // bookkeeping churns. Measured, not assumed: a fresh census() reads wasm 23 on the merged tree.
    //
    // *** v4628 -- PUT BACK TO 24, BECAUSE THAT RE-TAKE'S OWN MEASUREMENT DOES NOT REPRODUCE. *** The note
    // above says a fresh census() reads 23 on the merged tree. It reads 24, at BOTH ends of that merge --
    // counted directly, with the gate's own sources() and stripComments(): 24 at 434e2073 (the merge itself,
    // in a clean worktree) and 24 at 82ebd940 (the reconciliation commit that wrote 23). The row went red the
    // moment anything ran the gate, which is how this was found rather than by reading.
    //
    // THE TWENTY-FOUR ARE NAMED HERE, so the next re-take is a diff against a list instead of a number to be
    // trusted: ai-bridge/{bgServicesBridge,grdpwasmBridge,verifiedPolygonIntersectionBridge,wasmDemoBridge,
    // wasmSandboxWorker}.js, engine/wasmSupport.mjs, physics/box3d/{box3dConformance,wasmBuild}-selfcheck.mjs,
    // physics/jolt/joltLoader.js, render/ffmpegWasmExport.mjs, simulation/life/{paramecium3d,parameciumBox3d,
    // parameciumDrive}-selfcheck.mjs, tools/crossarch-box3d.mjs, tools/crossarchBox3d-selfcheck.mjs,
    // tools/render-qa/pageRequirements.mjs, tools/roundhouse/box3dBind.mjs, tools/ship/{box3dFilter,
    // erosionMeasure,runtimeGap,wasmSupport}-selfcheck.mjs, tools/ship/register-audit.mjs, ui/voxtralBrowser.js,
    // and vba/runtimeGap.mjs itself. redCensus.mjs is NOT among them -- its mention really was removed -- and
    // register-audit.mjs IS, at both commits, so the removal the note credits did not take the count down: the
    // 24th hit was somewhere the re-take did not look. A count is not a measurement anyone can check; a list is.
    //
    // THIS IS THE THIRD TIME THIS ONE ROW HAS MOVED AND BEEN MOVED BACK (v4622's prose-versus-census split,
    // merge-c's 24 -> 23, now this), which is the fragility the notes above keep naming and nobody has fixed.
    // The fix is not another careful re-take: it is for this row to be DERIVED from the list above rather than
    // typed. Left as it stands here because that is a change to how the record works, not to what it says.
    // v4630 -- RE-TAKEN: esModules 3865 -> 3867, closures 3743 -> 3745, asyncAwait 1464 -> 1466, all from
    // the two new files. Everything else held.
    // v4632 -- RE-TAKEN: esModules 3867 -> 3869, closures 3745 -> 3747, asyncAwait 1466 -> 1468, two files
    // each. Everything else held, INCLUDING webgpu at 50 -- which is the row a reader would expect two new
    // WebGPU gates to move, and it does not, because both drive the GPU through tools/ship/webgpuHarness.mjs
    // rather than naming an API this census greps for. That is the census being honest about what it counts:
    // a file that uses WebGPU through a harness is not a file that mentions WebGPU.
    // v4634 -- RE-TAKEN: esModules 3869 -> 3870, closures 3747 -> 3748, asyncAwait 1468 -> 1469, one file.
    // v4636 -- RE-TAKEN: esModules 3870 -> 3872, closures 3748 -> 3750, asyncAwait 1469 -> 1471, TWO files
    // (tools/ship/murmurSpecies6-selfcheck.mjs and …Species7, fathom and geode). The three rows that move
    // are the three a new ES-module gate moves by construction, and the other nine held -- including
    // webgpu, which stays at 50 for the reason the note above gives: both gates drive a real GPU through
    // tools/ship/webgpuHarness.mjs rather than naming an API this census greps for.
    // v4637 -- RE-TAKEN: esModules 3872 -> 3874, closures 3750 -> 3752, asyncAwait 1471 -> 1473, TWO files
    // (tools/ship/murmurSpecies8-selfcheck.mjs and …Species9, arc and sol). The same three rows a new
    // ES-module gate moves by construction, and the same nine held -- webgpu still 50, for the same reason:
    // both gates drive a real GPU through tools/ship/webgpuHarness.mjs and never name an API this greps for.
    // v4638 -- RE-TAKEN: esModules 3874 -> 3876, closures 3752 -> 3754, asyncAwait 1473 -> 1475, TWO files
    // (…murmurSpecies10-selfcheck.mjs and …Species11, aura and flux). Three rows move, nine hold, webgpu
    // stays 50 -- the fourth round running for the same reason: the GPU is reached through a harness.
    // v4639 -- RE-TAKEN: esModules 3876 -> 3878, closures 3754 -> 3756, asyncAwait 1475 -> 1477, TWO files
    // (…murmurSpecies12-selfcheck.mjs and …Species13, duet and chorus). Three rows move, nine hold.
    // v4640 -- RE-TAKEN: esModules 3878 -> 3880, closures 3756 -> 3758, asyncAwait 1477 -> 1479, TWO files
    // (…murmurSpecies14-selfcheck.mjs and …Species15, prism and helix -- the last two of the eighteen).
    // v4644 -- RE-TAKEN: esModules 3882 -> 3884, closures 3760 -> 3762, asyncAwait 1481 -> 1483, and the
    // typed-array and promise counts did NOT move. Two more gates that read pixels back as a Uint8Array and
    // never touch one directly: they take their frames from tools/ship/murmurSpeciesFrames.mjs, which is the
    // shape a shared helper has on this census -- the count follows the import graph and not the subject.
    // v4641 -- RE-TAKEN: esModules 3880 -> 3882, closures 3758 -> 3760, asyncAwait 1479 -> 1481, TWO files
    // (tools/ship/murmurLive-selfcheck.mjs and …Live2). Three rows move, nine hold, webgpu stays 50 for the
    // sixth round running -- and this pair is the sharpest case of WHY: both gates render on a real GPU
    // through tools/ship/webgpuHarness.mjs, so neither file names a WebGPU API and the census is right not to
    // count them. `files` was updated in the v4641 commit and these three were not, which is what left this
    // gate red on its own round: a census that moves together has to be re-taken together.
    // *** v4645 -- RE-DERIVED AT THE main MERGE, every row together, which is the only way this table is ever
    // right. *** Eleven of the thirteen moved: files 4263 -> 4275, ES modules 3884 -> 3975, closures 3762 ->
    // 3844, async/await 1483 -> 1519, typed arrays 1073 -> 1123, Promises 366 -> 368, performance.now 227 ->
    // 229, rAF 120 -> 121, WebGL 151 -> 156, WebGPU 50 -> 52. Two lines each re-took this census for a tree
    // holding its own new files and neither reading was correct for the tree holding both.
    //
    // *** AND ONE ROW WENT DOWN, WHICH A MERGE CANNOT DO BY ADDING FILES. WebAssembly 24 -> 23. *** v4628's
    // note is why that took a minute instead of a round: it had just been burned by this exact row and wrote
    // the answer down as A LIST RATHER THAN A COUNT -- "a count is not a measurement anyone can check; a list
    // is" -- naming all twenty-four files. Diffing that list against a fresh census pins the missing one
    // immediately: tools/ship/register-audit.mjs, which matched on a RECORDED FAIL LINE mentioning
    // WebAssembly, from windowsImport's offender report. main's v4642 repaired windowsImport and this line's
    // rounds re-froze the audit, so the recorded line is gone and the file stops matching. The count fell
    // because a defect was fixed. Verified at both ends rather than argued: main's register-audit.mjs matches
    // the pattern after stripComments and this tree's does not.
    // *** v4776 -- RE-DERIVED AT THE MERGE OF THE exported-functions-mesh LINE (its commits labelled v4646-v4775,
    // ENGINE_VERSION never bumped). Both lines re-took these rows over their own tree, so neither figure
    // describes the union. Both histories are kept below; the live figures are re-derived over the merged tree. ***
    // ---- this line (main, v4680-v4697) ----
    // *** v4647 -- RE-TAKEN AFTER THIS SESSION'S OWN ROUNDS, AND FIVE OF THIRTEEN MOVED. *** files
    // 4275 -> 4286 (eleven arrivals: six gates and five modules -- capsuleSettle, colliderFromGLB,
    // adapterRecord, ensureDxc, failLines and their gates, plus dxcResolve-selfcheck), ES modules
    // 3975 -> 3986, closures as values 3844 -> 3853, async/await 1519 -> 1521, typed arrays 1123 -> 1125,
    // WebGPU 52 -> 53. The other eight did not move, which is the shape that says the patterns discriminate
    // rather than tracking the tree's size -- this module's own v4478 note makes that argument and it holds
    // again here: eleven files arrived and Promises, fetch/XHR, performance.now, rAF, WebGL, threads and wasm
    // are all unchanged.
    //
    // *** AND NOTHING NOTICED FOR SIX ROUNDS. *** Its own comment above says this is "a number every round
    // that adds a module must re-take, which is the cost of pinning it". Six rounds added modules and none
    // re-took it. It went red on BOTH boxes, and Keith's verify named it in the drift pre-flight -- which is
    // precisely the instrument for this and only helps somebody who runs it.
    // *** v4667 -- RE-DERIVED AT THE MERGE: both lines re-took this over their own tree, so
    // neither figure describes the union. Both histories kept; the numbers are re-derived below.
    // ---- this branch's line ----
    // v4663 -- RE-DERIVED: three files arrived (tools/ship/wasmTeardown.mjs, its gate, and the CJS hook
    // tools/ship/wasmExitHook.cjs). SEVEN rows moved and five held -- files +3, ES modules +2 (the .cjs is
    // not one), closures +3, async/await +1, typed arrays +1, Promises +1, and WebAssembly 23 -> 24, which
    // is the row the round is about and the only one whose movement means anything beyond arithmetic.
    // v4664 -- RE-DERIVED: two files arrived (tools/ship/thrownRow.mjs and its gate). FIVE rows moved and
    // seven held -- files +2, ES modules +2, closures +2, async/await +1, Promises +1. typed arrays and
    // WebAssembly did NOT move, which is the shape that says these patterns discriminate: a round about
    // how a process DIES touches neither the memory nor the wasm rows.
    // v4664b -- asyncAwait 1525 -> 1526: physics/scoreDirection-selfcheck gained a top-level await when
    // the route was made to await ready() before adjudicating. ONE row moved and eleven did not.
    // v4666 -- RE-DERIVED: two files arrived (tools/ship/declaredCost.mjs and its gate). THREE rows
    // moved and nine held -- files +2, ES modules +2, closures +2. Neither async/await nor Promises
    // moved, which is right for a pair that reads headers off disk and does no I/O it can await.
    // (this branch's figure and its history, superseded by the merge re-derive below)
    // esModules: 3997, closures: 3864, asyncAwait: 1526, typedArrays: 1126, promises: 370,
    // (this branch's capability row, superseded by the merge re-derive below)
    // fetchXhr: 245, performanceNow: 229, raf: 121, webgl: 156, webgpu: 54, threads: 23, wasm: 24,
    // ---- the murmuration line, RE-DERIVED at v4667 over the merged tree ----
    // v4680 -- asyncAwait 1538 -> 1540 and Promises 374 -> 375, and NO FILE ARRIVED: shipVerdict's main() became
    // an exported async function so its gate can drive it under real signals, and that gate's live driver awaits
    // a child's close. Two rows moved and ten held; `files` did not move because the round added no module.
    // v4681 -- asyncAwait 1540 -> 1541, and again NO FILE ARRIVED: treeRead-selfcheck's new section 9 awaits two
    // imports at top level. One row moved and eleven held.
    // v4687 -- world/traderGraphGithub.mjs: esModules +1, closures +1, asyncAwait +2 (it and traderGraph-selfcheck; see `files` above).
    // v4690 -- typedArrays 1127 -> 1128, and NO FILE ARRIVED: murmurKit-selfcheck's noise row decodes the probe's packed f32
    // bits through a DataView over an ArrayBuffer. One row moved and eleven held.
    // v4691 -- tools/ship/textureInProbe.mjs: esModules +1, closures +1, asyncAwait +1 (see `files` above).
    // v4695 -- asyncAwait 1544 -> 1545, NO FILE ARRIVED: failLines' CLI moved into an async function (its --as-sweep imports quickSweep, which imports failLines, and a top-level await cannot finish that cycle).
    // v4696 -- asyncAwait 1545 -> 1546, NO FILE ARRIVED: exitBusy-selfcheck's steady fixture awaits its worker coming online (a timer-driven load is throttled in a windowless Windows process). threads held: the Worker is in a fixture string.
    // (superseded at the v4776 merge) esModules: 4015, closures: 3882, asyncAwait: 1546, typedArrays: 1128, promises: 375,
    // wasm 23 -> 24: this branch's tools/ship/wasmExitHook.cjs. A DUPLICATE KEY nearly hid it -- both
    // lines' capability rows survived the merge and the LATER one silently won, so the merged tree
    // would have carried main's 23 under a record claiming to describe the union. JS does not warn
    // on a repeated object key; the gate caught it because it re-derives every row rather than trusting.
    // (superseded at the v4776 merge) fetchXhr: 245, performanceNow: 229, raf: 121, webgl: 156, webgpu: 54, threads: 25, wasm: 24,
    // v4649r -- webgpu 53 -> 54: render/temporalResolve-selfcheck gained a navigator.gpu call when its
    // confidence bound was moved onto the per-adapter record. ONE row moved and eleven did not, which is
    // the shape that says the patterns discriminate rather than track the tree's size.
    // ---- the exported-functions-mesh line ----
    //
    // *** v4646 -- RE-TAKEN, AND THE FOUR NEW FILES ARE NAMED RATHER THAN COUNTED, which is v4628's rule and
    // the only reason its WebAssembly row took a minute instead of a round. *** Six of the thirteen moved:
    // files 4275 -> 4279, ES modules 3975 -> 3979, closures 3844 -> 3846, async/await 1519 -> 1521, typed
    // arrays 1123 -> 1126, WebGL 156 -> 157. The four, with what each one matches after stripComments:
    //     render/objectMotion.mjs               ES modules, typed arrays
    //     render/objectMotionWgsl.mjs           ES modules
    //     render/objectMotionGPU.mjs            ES modules, closures, async/await, typed arrays
    //     render/objectMotionGPU-selfcheck.mjs  ES modules, closures, async/await, typed arrays, WebGL
    // Every one of the six deltas is accounted for by that list exactly -- 4 + 4 + 2 + 2 + 3 + 1 -- so the
    // table is corroborated per file and not just re-typed from the pre-flight's diff.
    //
    // *** THE WebGL ROW IS THE INTERESTING ONE AND IT IS NOT AN ACCIDENT. *** Three of the four are WebGPU
    // modules and none of them moves the webgpu row, for the sixth-plus round running and for v4641's reason:
    // they reach the device through gfx/device.js and tools/ship/webgpuHarness.mjs, so no WebGPU API name
    // appears in their text. The gate moves the WEBGL row because its last claim is a REFUSAL -- it builds a
    // webgl2 device to prove objectMotionGPU throws on one, since there is no compute stage there -- and that
    // backend name is a live string in code rather than prose. A census that stripped strings as well as
    // comments would read this file as touching neither API, which is the sharpest illustration this table
    // has of what it actually measures: text in code, not capability.
    //
    // *** v4647 -- RE-TAKEN, the two new files NAMED as v4628's rule asks. *** Six rows moved again:
    // files 4279 -> 4281, ES modules 3979 -> 3981, closures 3846 -> 3848, async/await 1521 -> 1523, typed
    // arrays 1126 -> 1128, WebGL 157 -> 158.
    //     render/temporalLockGPU.mjs            ES modules, closures, async/await, typed arrays
    //     render/temporalLockGPU-selfcheck.mjs  ES modules, closures, async/await, typed arrays, WebGL
    // Every delta accounted for by that list exactly -- 2 + 2 + 2 + 2 + 2 + 1.
    //
    // AND IT IS THE SAME WebGL ROW AND THE SAME CAUSE AS v4646, which is the point of naming rather than
    // counting: the pattern is visible across rounds. Both gates drive SIX and FIVE WebGPU kernels
    // respectively and neither moves the webgpu row, because they reach the device through gfx/device.js and
    // tools/ship/webgpuHarness.mjs and name no WebGPU API. Both move the WEBGL row, because each ends on a
    // REFUSAL row that builds a webgl2 device to prove the runner throws on one -- a live string in code.
    // Twice now, so it is not a quirk of one file: this table measures TEXT IN CODE, not capability, and the
    // arc's WebGPU work registers here as WebGL every time it proves it is not WebGL.
    //
    // *** v4648 -- RE-TAKEN, four new files NAMED. *** files 4281 -> 4285, ES modules 3981 -> 3985, closures
    // 3848 -> 3851, async/await 1523 -> 1525, typed arrays 1128 -> 1131, WebGL 158 -> 159.
    //     render/visibility.mjs                 ES modules, closures, typed arrays
    //     render/visibilityWgsl.mjs             ES modules
    //     render/visibilityGPU.mjs              ES modules, closures, async/await, typed arrays
    //     render/visibilityGPU-selfcheck.mjs    ES modules, closures, async/await, typed arrays, WebGL
    // Every delta accounted for exactly -- 4 + 4 + 3 + 2 + 3 + 1.
    //
    // THIRD ROUND RUNNING THAT THE WebGL ROW MOVES AND THE WebGPU ROW DOES NOT, for the reason v4647 named:
    // these are WebGPU modules that reach the device through gfx/device.js and name no WebGPU API, and each
    // gate ends on a refusal row that builds a webgl2 device to prove the runner throws on one. Three rounds
    // is a pattern rather than a quirk, and it says plainly what this table measures: TEXT IN CODE. A reader
    // taking `webgpu: 52` as a count of this tree's WebGPU work would be wrong by the whole temporal arc.
    //
    // *** v4649 -- RE-TAKEN, ONE new file, and it BREAKS the pattern the last note called a pattern. ***
    // files 4285 -> 4286, ES modules 3985 -> 3986, closures 3851 -> 3852, async/await 1525 -> 1526, and
    // Promises 368 -> 369. WebGL does NOT move and neither does WebGPU.
    //     tools/ship/fsrPageObjects-selfcheck.mjs   ES modules, closures, async/await, Promises
    // Three rounds running the WebGL row moved, and v4648's note said that was a pattern rather than a quirk.
    // It was -- but the cause was NARROWER than the note implied: it is the REFUSAL ROW, which builds a
    // webgl2 device to prove a runner throws on one. This gate drives a PAGE and has no such row, so the
    // WebGL row holds. The reading stands and is now better bounded: this table measures text in code, and
    // the arc's WebGPU work registers as WebGL exactly when it proves it is not WebGL, not otherwise.
    //
    // *** v4650 -- RE-TAKEN, two new files, and only THREE rows move. *** files 4286 -> 4288, ES modules
    // 3986 -> 3988, closures 3852 -> 3853.
    //     render/edgeReveal.mjs             ES modules
    //     render/edgeReveal-selfcheck.mjs   ES modules, closures
    // The quietest round this table has recorded in a while, and the reason is worth a line: this pair is
    // ARITHMETIC. No device, no adapter, no typed arrays, no async -- the gate is 53 ms and touches nothing
    // but Math. The census reads that correctly, which is the one thing a text-matching table is good at.
    //
    // *** v4651 -- RE-TAKEN, two new files, three rows. *** files 4288 -> 4290, ES modules 3988 -> 3990,
    // closures 3853 -> 3855.
    //     tools/ship/constantRows.mjs             ES modules, closures
    //     tools/ship/constantRows-selfcheck.mjs   ES modules, closures
    // Second quiet round running, and for the same reason: this pair reads SOURCE TEXT. No device, no typed
    // arrays, no async. Two rounds of that in a row is a useful reminder of what the headline `files` number
    // is and is not -- it counts files, and the thirteen rows under it count which APIs their text names.
    //
    // *** v4652 -- ONE ROW MOVES AND NO FILE WAS ADDED: async/await 1526 -> 1527. *** The whole delta is
    // tools/ship/constantRows.mjs gaining the word `async`, because isParsable's wrapper became
    // `new Function("return (async () => (...))")` -- the repair that took that census's unresolved count
    // from 957 to 59. `files` holds at 4290. This is the narrowest this table has ever moved and it is a
    // useful demonstration of what it measures: not capability, not behaviour, but which API names a file's
    // text contains. One word in one string literal, and the census is right to see it.
    //
    // *** v4654 -- THREE ROWS, TWO NEW FILES: files 4290 -> 4292, ES modules 3990 -> 3992, closures 3855 ->
    // 3857. *** tools/ship/runnerCallers.mjs and its gate, both ES modules using closures as values and
    // nothing else -- no device, no typed arrays, no async, because they read source text. THIRD QUIET ROUND
    // RUNNING and the pattern is now worth naming: this session's instrument rounds move three rows and its
    // RENDER rounds move six. The table is reading the difference between a file that parses source and a
    // file that drives a GPU, which is exactly what a text census can see and the only thing it can.
    //
    // *** v4657 -- SIX ROWS, FOUR NEW FILES, and the WebGL row moves again for v4648's reason. *** files
    // v4674 -- 4309 -> 4311, ES modules 4009 -> 4011, closures 3869 -> 3870, async/await 1534 -> 1536,
    // typed arrays 1142 -> 1143, WebGL 162 -> 163, for render/opticalFlowWgsl.mjs and its runner.
    // v4673 -- 4307 -> 4309, ES modules 4007 -> 4009, closures 3867 -> 3869, typed arrays 1140 -> 1142,
    // for render/opticalFlow.mjs and its gate. async/await does NOT move: the matcher is synchronous and
    // has no device mirror yet, which its own closing line names.
    // v4672 -- 4305 -> 4307, ES modules 4005 -> 4007, closures 3865 -> 3867, for
    // tools/ship/fsr2Coverage.mjs and its gate. async/await does NOT move: both are synchronous, which is
    // unusual in this arc and is why the gate runs in 2 s rather than needing an adapter.
    // v4668 -- 4301 -> 4305, ES modules 4001 -> 4005, closures 3863 -> 3865, async/await 1532 -> 1534,
    // typed arrays 1137 -> 1140, WebGL 161 -> 162, for render/luminancePyramid.mjs, its kernel, its runner
    // and its gate. Promises do NOT move, for the same reason as v4664: the four files await and none
    // constructs one.
    // v4664 -- 4297 -> 4301, ES modules 3997 -> 4001, closures 3861 -> 3863, async/await 1530 -> 1532,
    // typed arrays 1134 -> 1137, WebGL 160 -> 161, for render/dilate.mjs, dilateWgsl, dilateGPU and its
    // gate. Promises do NOT move: the four new files await, and none of them constructs a Promise.
    // v4661 -- 4296 -> 4297, ES modules 3996 -> 3997, closures 3860 -> 3861, async/await 1529 -> 1530,
    // Promises 369 -> 370, for tools/ship/fsrPageClocks-selfcheck.mjs. Typed arrays do NOT move: that gate
    // reads strings off a page and counts integers, and never allocates one.
    // 4292 -> 4296, ES modules 3992 -> 3996, closures 3857 -> 3860, async/await 1527 -> 1529, typed arrays
    // 1131 -> 1134, WebGL 159 -> 160.
    //     render/reactive.mjs                ES modules, closures, typed arrays
    //     render/reactiveWgsl.mjs            ES modules
    //     render/reactiveGPU.mjs             ES modules, closures, async/await, typed arrays
    //     render/reactiveGPU-selfcheck.mjs   ES modules, closures, async/await, typed arrays, WebGL
    // Every delta accounted for exactly -- 4 + 4 + 3 + 2 + 3 + 1 -- and it is the SAME SHAPE as v4646's and
    // v4648's render rounds, to the row. Three WebGPU modules and a gate; webgpu holds at 52 because they
    // reach the device through gfx/device.js, and WebGL moves by one because the gate ends on a refusal row
    // that builds a webgl2 device to prove the runner throws on it. The table reads what a file's text
    // NAMES, and this arc names WebGL exactly when it proves it is not WebGL.
    // (superseded at the v4776 merge) esModules: 4153, closures: 4008, asyncAwait: 1639, typedArrays: 1216, promises: 385,
    // (superseded at the v4776 merge) fetchXhr: 245, performanceNow: 235, raf: 126, webgl: 195, webgpu: 53, threads: 23, wasm: 23,
    // v4776 -- the merged tree's own figures:
    // (superseded at the v4778 merge) esModules: 4194, closures: 4047, asyncAwait: 1666, typedArrays: 1221, promises: 392,
    // (superseded at the v4778 merge) fetchXhr: 245, performanceNow: 235, raf: 126, webgl: 195, webgpu: 55, threads: 25, wasm: 24,
    // v4778 -- the rtx merge's figures, re-derived: eight rows moved, five held (raf, WebGL, WebGPU, threads, WebAssembly).
    // v4778 -- closures 4121 -> 4125, typed arrays 1258 -> 1261 at the rtx merge: the reportLines() the six
    // BVH-CSG modules grew for their instruments rows. Closures from bvhPairOverlap, meshBoolean, triClip and
    // triTriIntersect; typed arrays from meshPointClassify, triClip and triTriIntersect. No new file.
    // (superseded in rig run 2) esModules: 4276, closures: 4125, asyncAwait: 1704, typedArrays: 1261, promises: 399,
    // (superseded in rig run 2) fetchXhr: 249, performanceNow: 240, raf: 126, webgl: 195, webgpu: 55, threads: 25, wasm: 24,
    // rig run 2 -- four rows, each traced to the file that moved it against HEAD: realGpuRun.mjs's software-GL probe
    // (async/await, Promises, WebGL, WebGPU: it awaits a launch, wraps a listen in a Promise, opens a webgl2 context
    // and asks navigator.gpu); realGpuRun-selfcheck awaiting it; and windowsImport-selfcheck, whose new fixture is
    // the string `"const M=await import(" + ...` -- the census reads string text, so a fixture that spells an await
    // counts as one. async/await 1704 -> 1707, Promises 399 -> 400, WebGL 195 -> 196, WebGPU 55 -> 56. No new file.
    // (superseded in rig run 4) esModules: 4276, closures: 4125, asyncAwait: 1707, typedArrays: 1261, promises: 400,
    // rig run 4 -- typed arrays 1261 -> 1262 alone: realGpuRun.mjs's probe now draws a triangle and reads the pixel
    // back into a Uint8Array, the first typed array in that file. No other row moved. No new file.
    // (superseded at the v4778 merge of the rig-fix line) esModules: 4276, closures: 4125, asyncAwait: 1707, typedArrays: 1262, promises: 400,
    // (superseded at the v4778 merge of the rig-fix line) fetchXhr: 249, performanceNow: 240, raf: 126, webgl: 196, webgpu: 56, threads: 25, wasm: 24,
    // v4778 merge -- the rig runs' rows above plus tools/ship/fsrCaches.mjs and its gate from the other line, re-derived
    // over the merged tree: ES modules 4276 -> 4278, closures 4125 -> 4127, async/await 1707 -> 1709, Promises 400 -> 402,
    // fetch/XHR 249 -> 251 (the install route downloads; its gate drives it over real HTTP). The other seven held.
    // v4814 -- RE-TAKEN, one module (tools/ship/deviceComputeDiag.mjs): ES modules 4278 -> 4279, closures 4127 -> 4128,
    // async/await 1709 -> 1710, typed arrays 1262 -> 1263; nothing else moved.
    // v4814 -- and one more (tools/ship/rtPipelineDiag.mjs): ES modules 4279 -> 4280, closures 4128 -> 4129, async/await
    // 1710 -> 1711, Promises 402 -> 403; nothing else moved.
    // v4814 -- and tools/ship/gateProfile.mjs: ES modules 4280 -> 4281, closures 4129 -> 4130; nothing else moved.
    // v4814 -- and headlessGpu-selfcheck's five children now overlap through a promise-wrapped spawn: Promises 403 -> 404.
    // Round A (the camera boom) -- camera/cameraBoom.js and its gate: ES modules 4281 -> 4283, closures 4130 -> 4132,
    // async/await 1711 -> 1712 (the gate awaits camera.js's import); nothing else moved.
    // the rtPipeline cache round -- physics/render/rtCpuCache.mjs: ES modules 4283 -> 4284, closures 4132 -> 4133, typed
    // arrays 1263 -> 1264 (the math print reads its doubles as bytes), performance.now 240 -> 241 (it times the means it
    // computes); nothing else moved.
    // the lock-sums round -- its two modules and two gates: ES modules 4284 -> 4288, closures 4133 -> 4137, async/await
    // 1712 -> 1714 (the TSL port's push and the device gate), typed arrays 1264 -> 1267 (the sums and both gates), WebGL
    // 196 -> 197 (the device gate's webgl2 backend); nothing else moved.
    // v4815 -- inputSets-selfcheck's live-owner row awaits a held child through a promise: async/await 1711 -> 1712,
    // Promises 404 -> 405; nothing else moved. (v4816 merge: the two lines' moves add -- async/await 1714 + 1 = 1715.)
    // the kinematic-wiring round -- physics/character/kinematic.js hands fallStep an empty surface oracle, `() => null`,
    // its first function value: closures 4137 -> 4138. Its import of fallBody.mjs and camera.js's of kinematic.js move no
    // row (both were ES modules already); nothing else moved.
    // the splat-collision round -- world/splatVoxelWorld.mjs and its gate: files 4593 -> 4595, ES modules 4288 -> 4290,
    // closures 4138 -> 4140, typed arrays 1267 -> 1269 (the fine shell and the walker grid; the gate's loader-shaped
    // clouds), async/await 1715 -> 1716 (the gate awaits its imports); nothing else moved. main.js's new demo moves none.
    // v4779 -- render/temporalTslCoverage-selfcheck.mjs: one ES module with closures, await, typed arrays, and forceWebGL -- five rows moved by one, seven held.
    // v4809 -- render/threeWorkarounds.mjs and its gate: two ES modules, two with await, two naming WebGL (isWebGLBackend, forceWebGL); the gate alone has closures and a typed array.
    // v4791 -- tools/ship/threeUpstream-selfcheck.mjs now asks navigator.gpu for an adapter itself (raw WebGPU, no three): webgpu 55 -> 56.
    // v4819 -- the merge's figures, re-derived: six rows moved, six held, each traced to the exported-functions line's own notes.
    // The three files above: ES modules +3, closures +2, async/await +3, typed arrays +2, WebGL +3 (forceWebGL, isWebGLBackend)
    // -- v4779's and v4809's rows. And two edits to existing files: async/await +1, tools/ship/threePatch.mjs running the dev
    // issues' pages (v4799); WebGPU +1, tools/ship/threeUpstream-selfcheck.mjs asking navigator.gpu for an adapter (v4791).
    // the editable-world round -- tools/ship/raceTurret-selfcheck.mjs stubs the page's requestAnimationFrame to stop its frame loop,
    // so the picture it reads back is a function of the world alone, and the file now names the word: requestAnimationFrame
    // 126 -> 127; nothing else moved.
    // the lockstep round (seven files): ES modules 4290 -> 4297, closures 4140 -> 4147, async/await 1716 -> 1721 (the peer runner, the CLI, the relay and two gates await),
    // Promises 405 -> 410 (miniWs.connect, the gate's peerProc and its staggered start and the --serve pair, the CLI's transport); typed arrays hold at 1269 (Buffers are not typed arrays here).
    // v4822 -- AT THE MERGE OF THIS ROUND ONTO main's v4821, re-derived over the merged tree: main's own figures plus this round's seven files (ES modules +7, closures +7,
    // async/await +5, Promises +5, and requestAnimationFrame 126 -> 127 for tools/ship/raceTurret-selfcheck.mjs stubbing the page's frame loop); typed arrays hold.
    // v4822 -- async/await 1725 -> 1726 at the ship's own re-take: the relay gate gained section 1b (wsTransport over the relay, the CLIs' refusals), whose awaits and
    // spawn-wrapping promise are one async/await beyond the figure taken before it; wsTransport itself MOVED from tools/ship/lockstepPeer.mjs to tools/ship/miniWs.mjs (no net change there).
    // v4824 -- ui/pick.mjs and its gate: ES modules +2, closures +1, async/await +2 -- the deltas runtimeGap-selfcheck's own drift
    // row reported for those two files; the other rows hold.
    // v4826 -- the probe round's five files: ES modules +5, closures as values +4, async/await +1 (the two gates' spawn wrappers; the probe's own runGate is spawnSync, so it
    // adds none), Promises +2 (the same two wrappers); the other rows hold.
    // v4827 -- ES modules 4307 -> 4311, closures 4154 -> 4158, async/await 1729 -> 1731, Promises 412 -> 414, performance.now 241 -> 243: the five new files and the panel's page code.
    // v4830 -- ES modules 4312 -> 4316, closures 4159 -> 4163, async/await 1731 -> 1733, typed arrays 1271 -> 1274, Promises 414 -> 416, performance.now 243 -> 245: the four new files and the two panels' page code, over v4829's murmurParity-selfcheck.mjs (4311 -> 4312, 4158 -> 4159).
    // v4831 -- ES modules 4316 -> 4320, closures 4163 -> 4166, async/await 1733 -> 1735, Promises 416 -> 417: the two modules and their
    // gates; the other rows hold. fetch/XHR holds at 251: brainAsk.mjs calls an injected fetchImpl, and the gate's own fetch went (see
    // tools/ship/brainStages-selfcheck.mjs on gateAxioms).
    // BVH-CSG round 9 (branch claude/shader-porting-swek-ozgvb0, at its merge onto main's v4831) -- physics/mesh/triArrangement.mjs and its
    // gate: ES modules 4320 -> 4322, closures 4166 -> 4168, typed arrays 1274 -> 1276 (Float64Array, Int32Array and Uint8Array in the
    // module, Float64Array in the gate); the other rows hold -- neither file awaits, fetches or times anything.
    // v4834 -- ES modules 4320 -> 4321, closures 4166 -> 4167: tools/ship/reportFresh-selfcheck.mjs; the other rows hold.
    // RE-DERIVED at this branch's merge of main's v4834: ES modules 4323, closures 4169, typed arrays 1276 -- main's v4834 rows plus round 9's two files.
    // v4835 -- ES modules 4321 -> 4323, closures 4167 -> 4169: tools/ship/afterVerdict.mjs and its gate (on main); the other rows hold.
    // v4837 -- ES modules 4323 -> 4331, closures 4169 -> 4177, async/await 1735 -> 1739, Promises 417 -> 419, fetch/XHR 251 -> 252: the five tools, their three gates and the 6DOF page's shipped-pilot fetch; sysLagReading.mjs calls fetch (251 -> 252).
    // the denoiser arc, round 1 -- brain/conv2d.mjs and its gate: files 4595 -> 4597, ES modules 4290 -> 4292, closures
    // 4140 -> 4142, typed arrays 1269 -> 1271 (the layer's buffers; the gate's fixtures), async/await 1716 -> 1717 (the
    // gate awaits its imports and the device); nothing else moved.
    // the denoiser arc, round 2 -- six modules, six gates and the study's CLI: files 4597 -> 4610, ES modules 4292 -> 4305,
    // closures 4142 -> 4154, async/await 1717 -> 1723 (the six gates await their imports), typed arrays 1271 -> 1280 (the
    // images, weights and moments); nothing else moved.
    // the denoiser arc, round 4 -- render/denoiseTemporal.mjs and its gate: files 4610 -> 4612, ES modules 4305 -> 4307,
    // closures 4154 -> 4156, async/await 1723 -> 1724 (the gate awaits its imports), typed arrays 1280 -> 1282 (the
    // frames, hits, taps and history); nothing else moved.
    // the denoiser arc, round 6 -- render/denoiseMask.mjs and its gate: files 4612 -> 4614, ES modules 4307 -> 4309,
    // closures 4156 -> 4158, async/await 1724 -> 1725 (the gate awaits its imports), typed arrays 1282 -> 1284 (the
    // coverage and the masked input); nothing else moved.
    // the denoiser arc, round 7 -- render/denoiseCache.mjs and its gate: files 4614 -> 4616, ES modules 4309 -> 4311,
    // closures 4158 -> 4160, async/await 1725 -> 1726 (the gate awaits its imports), typed arrays 1284 -> 1286 (the
    // records' arrays and the key's words); nothing else moved.
    // the denoiser arc, round 9 -- render/denoisePool.mjs and its gate: files 4616 -> 4618, ES modules 4311 -> 4313,
    // closures 4160 -> 4162, async/await 1726 -> 1727 (the gate awaits its imports), typed arrays 1286 -> 1288 (the
    // flags and the networks' weights), and THREADS 25 -> 26: the pool trains networks in worker_threads, a real use.
    // The gate's headline row held the claim (threads second from the bottom) and its closeness proxy did not; see there.
    // the denoiser arc, round 12 -- render/denoiseDevice.mjs, its gate and tools/denoiseDevice.mjs: files 4618 -> 4621, ES
    // modules 4313 -> 4316, closures 4162 -> 4165, async/await 1727 -> 1730, typed arrays 1288 -> 1291 (the weights, the
    // read-backs), Promises 405 -> 407 (the read-backs gathered; the page-session script's waits), performance.now 241 ->
    // 242 (a pass's time), and WebGPU 56 -> 58: the module drives a GPUDevice and its gate asks Dawn and Chromium for one.
    // and again, for the rig's timing: render/denoiseTiming-selfcheck.mjs -- files 4621 -> 4622, ES modules 4316 -> 4317,
    // closures 4165 -> 4166, async/await 1730 -> 1731, Promises 407 -> 408 (its page script's waits), WebGPU 58 -> 59 (it
    // asks Dawn and Chromium for adapters) -- and performance.now 242 -> 241: render/denoiseDevice-selfcheck.mjs's page
    // script now waits on Date, a deadline and not a measurement, so tools/ship/realGpuRun.mjs reads that gate as exact.
    // the denoiser arc, round 14 -- render/denoiseCompile.mjs and its gate: files 4622 -> 4624, ES modules 4317 -> 4319,
    // closures 4166 -> 4168, async/await 1731 -> 1733, typed arrays 1291 -> 1292 (the kernel apply's planar logits),
    // Promises 408 -> 409 (its page script's waits), performance.now 241 -> 243 (a pipeline's build and a pass, timed in
    // both), and WebGPU 59 -> 60 (each kernel asks for its own adapter and device).
    // the denoiser arc, section 56 -- tools/denoiseBuildProbe.mjs: files 4624 -> 4625, ES modules 4319 -> 4320, closures
    // 4168 -> 4169, async/await 1733 -> 1734, Promises 409 -> 410 (its Chrome half races each build against the cap), and
    // WebGPU 60 -> 61 (each shape asks for its own adapter and device); the other six rows held.
    // v4838 -- THE DENOISER ARC'S MERGE: RE-DERIVED over the merged tree: files 4636 -> 4666, ES modules
    // 4331 -> 4361, closures 4177 -> 4206, async/await 1739 -> 1757, typed arrays 1274 -> 1297, Promises 419 -> 424, performance.now
    // 245 -> 247, WebGPU 57 -> 62, threads 25 -> 26; fetch/XHR, rAF, WebGL and WebAssembly hold.
    // v4838 -- performance.now 245 -> 246: tools/ship/meshBVH-selfcheck.mjs times its speedup rows on it now (the fastest of
    // several runs, step 4b's repair); the other rows hold.
    // v4840 -- WebAssembly 24 -> 26: tools/ship/wasmTeardown.mjs (the census's compiler pattern) and wasmTeardown-selfcheck.mjs
    // (section 7's fixture glue) now name the API; neither compiles anything. The other rows hold.
    // v4840 -- and at step 4b, ES modules 4331 -> 4332, closures 4177 -> 4178, async/await 1739 -> 1740: tools/ship/wasmDoors-selfcheck.mjs.
    // v4842 -- MAIN'S v4838 (THE DENOISER ARC) MERGED WITH THIS LINE'S v4838-v4841: RE-DERIVED over the merged tree.
    // v4843 -- the Endless-Sky tactics roster (brain/tacticsRoster.mjs, ui/tacticsPanel.mjs, its gate), the aircraft pilot (brain/pilotAircraftPolicy.mjs, its gate, tools/ship/trainAircraftPilot.mjs, its gate, tools/ship/trainPilotAircraft.mjs)
    // and a merge that brought the rest: files 4667 -> 4675, ES modules 4362 -> 4370, closures 4207 -> 4215, async/await 1758 -> 1761, typed arrays 1297 -> 1299, Promises 424 -> 426, performance.now 248 -> 250. RE-DERIVED, not incremented.
    // v4845 -- no file added; typed arrays 1299 -> 1300 (render/denoiseCompile-selfcheck.mjs's stand-in device reads its timestamps
    // through a BigUint64Array) and WebAssembly 26 -> 27 (tools/ship/wasmTeardown-selfcheck.mjs's section 8 fixture names the API in
    // code; it named it only in a comment before). Neither compiles nor allocates on a GPU. The fixture's glue was first written with
    // a fetch() inside its string and moved fetch/XHR 252 -> 253 -- a gate that fetches nothing -- so the fixture was changed, not the row.
    // v4846 -- the 6DOF league (tools/ship/train6dofLeague.mjs, trainLeague6dof.mjs, its gate): files 4675 -> 4678, ES modules 4370 -> 4373, closures 4215 -> 4218, async/await 1761 -> 1762 (trainLeague6dof's Promise.all over its worker processes), typed arrays 1300 -> 1302, Promises 426 -> 427. RE-DERIVED, not incremented.
    // v4848 -- ship collisions for the 6DOF duel (brain/shipCollision6dof.mjs, its gate, tools/ship/ramBaseline6dof.mjs): files 4678 -> 4681, ES modules 4373 -> 4376, closures 4218 -> 4221, typed arrays 1302 -> 1303 (the spin-out fixture's Float32Array of weights); async/await and promises hold.
    // v4849 -- the tactics trainer (tools/ship/tacticsTrain.mjs, trainTactics.mjs, its gate): files 4681 -> 4684, ES modules 4376 -> 4379, closures 4221 -> 4224, async/await 1762 -> 1763 and Promises 427 -> 428 (trainTactics's Promise.all over its worker processes, as trainLeague6dof's); fetch/XHR holds at 252 because the roster gate's page script is HANDED the trained file and does not fetch it.
    // v4850 -- no file added; async/await 1763 -> 1764: tools/ship/afterVerdict-selfcheck.mjs awaits a dynamic import of
    // sourceScan for its section 3b (the tree-wide ratchets, merged in from this line's v4846 round).
    // v4854 -- tools/ship/threeTextureBarrier-selfcheck.mjs: files 4684 -> 4685, ES modules 4379 -> 4380, closures 4224 -> 4225,
    // async/await 1764 -> 1765, typed arrays 1303 -> 1304 (the read-back), Promises 428 -> 429 (the page waits for a late device
    // error), and WebGPU 62 -> 63: it asks the adapter for a device and dispatches the barrier kernel raw. The other rows hold.
    // v4857 -- tools/ship/strandCensus.mjs and its gate: files 4685 -> 4687, ES modules 4380 -> 4382, closures 4225 -> 4227,
    // async/await 1765 -> 1768 (the census awaits its workers; the gate awaits a live probe run), Promises 429 -> 430 (runOne
    // wraps a child's exit). The other seven rows hold, threads among them.
    // v4870 -- files 4702 -> 4707, ES modules 4397 -> 4402, closures 4241 -> 4246, async/await 1776 -> 1780, typed arrays 1311 -> 1316, Promises 432 -> 434, performance.now 251 -> 252: brain/pilotFlightMlp.mjs, brain/pilotFlightGpu.mjs and the three gates (brain/pilotFlightMlp-selfcheck.mjs, brain/pilotFlightGpu-selfcheck.mjs, tools/ship/trainFlightPilotGpu-selfcheck.mjs); the device runner awaits its dispatches and queues its calls on a Promise; the one new performance.now file is brain/pilotFlightGpu-selfcheck.mjs, which times its 1,200 dispatches (es-flight6dof.html and tools/ship/flightPage-selfcheck.mjs already read it).
    // v4872 -- no file added; typed arrays 1316 -> 1318: render/denoiseStudy.mjs and render/denoiseStudy-selfcheck.mjs read the emitter
    // mask out of an input into a Float64Array (round 30's maskOf and its gate's twin). The other eleven rows hold.
    // v4874 -- files 4707 -> 4748, ES modules 4402 -> 4443, closures 4246 -> 4285, async/await 1780 -> 1803, typed arrays 1318 -> 1337, Promises 434 -> 440, performance.now 252 -> 255: the unnumbered line (it added 44 source files over main -- the dogfight, bomber and battleship modules and pages, the seat
    // gunners' libraries and trainers, render/renderNow.mjs and the twenty-two gates -- and the census moved by 41, which is what its own file filter counts; the 44 is
    // git's and the 41 is the census's, not reconciled here). Main's v4871 to v4873 had moved typed arrays 1316 -> 1318 before them; the other rows hold.
    // v4875 -- the submarine line (40 source files and the 17 gates over main's v4874): files 4748 -> 4789 (the last file is tools/evalSubMission.mjs, which gave brain/missionTask.mjs a caller), ES modules 4443 -> 4482, closures 4285 -> 4325, async/await 1803 -> 1813, typed arrays 1337 -> 1346, Promises 440 -> 444,
    // fetch/XHR 252 -> 253, requestAnimationFrame 127 -> 128 (the aquarium page's frame loop); the other rows held.
    // v4877 -- the rotorcraft branch and the sub work since v4875 (files 4789 -> 4813): ES modules 4482 -> 4506, closures 4325 -> 4347, async/await 1813 -> 1826, typed arrays 1346 -> 1357, Promises 444 -> 449, performance.now 255 -> 259; the other rows held.
    // v4896 -- files 4930 -> 4946, ES modules 4622 -> 4637, closures 4456 -> 4471, async/await 1877 -> 1885, typed arrays 1404 -> 1407, Promises 466 -> 471, fetch/XHR 257 -> 258: the TV commands and gates, the snowGpu split gates, the truncation guard, SweK Home's Shelf check, read off the gate; the other rows hold.
    // v4897 -- files 4946 -> 4960, ES modules 4637 -> 4651, closures 4471 -> 4484, async/await 1885 -> 1895, typed arrays 1407 -> 1410, Promises 471 -> 478, performance.now 267 -> 274, WebGPU 71 -> 78: the beauty-pass round's nine gates and its five modules (deform texture, term ablation, auto scale, frame timing, the command), read off the gate; the other rows hold.
    // v4898 -- files 4960 -> 5036, ES modules 4651 -> 4727, closures 4484 -> 4551, async/await 1895 -> 1929, typed arrays 1410 -> 1428, Promises 478 -> 486, performance.now 274 -> 275, fetch/XHR 258 -> 259, WebGL 205 -> 207: the channel page, the map selector, the two merged lines' modules and gates, read off the gate; the other rows hold.
    // v4901 -- files 5036 -> 5090, ES modules 4727 -> 4781, closures 4551 -> 4603, async/await 1929 -> 1952 (the last three from this round's own naming rows, which import the module they name), typed arrays 1428 -> 1454, Promises 486 -> 493, performance.now 275 -> 277, fetch/XHR 259 -> 260, requestAnimationFrame 131 -> 134, WebGPU 78 -> 81, workers/threads 26 -> 27 (read off the module's own derivation).
    // v4923 -- tools/ship/playwrightResolve.mjs gains the shared frame hold (an async helper that names requestAnimationFrame): async/await 2182 -> 2183, requestAnimationFrame 136 -> 137; the other rows held.
    // v4922 -- the same fourteen files: ES modules 5251 -> 5265, closures 5036 -> 5049, async/await 2173 -> 2182, typed arrays 1583 -> 1591; Promises held.
    // v4926 -- the route solver, the route and conditional studies, FOLLOW-UP 10, the GPU switch and the eight export-free study commands (67 files): ES modules 5265 -> 5324, closures 5049 -> 5107, async/await 2183 -> 2203, typed arrays 1591 -> 1599, Promises 574 -> 580, read off the gate; the other rows held.
    // v4927 -- the same 46 files: ES modules 5324 -> 5370, closures 5107 -> 5153, async/await 2203 -> 2226; typed arrays and Promises held.
    // 2026-11-19 -- Needs Round 38's three files (tools/ship/circuitBias.mjs, circuitBiasCmd.mjs, circuitBias-selfcheck.mjs): ES modules 5324 -> 5327, closures 5107 -> 5110, async/await 2203 -> 2204, typed arrays 1599 -> 1601, Promises 580 -> 581, read off the gate; the other rows held.
    // 2026-11-19 -- Needs Rounds 39 and 40's six files (tools/ship/ruleMove*.mjs, circuitRetrain*.mjs): ES modules 5327 -> 5333, closures 5110 -> 5116, async/await 2204 -> 2207, typed arrays 1601 -> 1603, Promises 581 -> 583, read off the gate; the other rows held.
    // v4928 -- MERGED with v4927: main's rows plus this branch's nine files -- ES modules 5370 -> 5379, closures 5153 -> 5162, async/await 2243 -> 2247, typed arrays 1599 -> 1603, Promises 580 -> 583, read off the gate.
    // v4929 -- the thirteen files: ES modules 5379 -> 5392, closures 5162 -> 5175; the other rows held but one (below).
    // v4930 -- the merge's ten files of this line: ES modules 5392 -> 5402, closures 5175 -> 5185, async/await 2247 -> 2252, typed arrays 1603 -> 1609, Promises 583 -> 585, read off the gate; the other rows held.
    // v4931 -- the eight files: ES modules 5402 -> 5410, closures 5185 -> 5193, async/await 2252 -> 2255, Promises 585 -> 587 (the two trainers and the courier learner are async), and one worker (below).
    // v4932 -- the merge, rounds 13-15 and the stealthFigure4 command: ES modules 5410 -> 5468, closures 5193 -> 5246, async/await 2255 -> 2256, typed arrays 1609 -> 1620, read off the gate.
    // v4933 -- the round since v4932 (the PlayCanvas line, the duel studies, the fly pathways, the pair pool): ES modules 5468 -> 5704, closures 5246 -> 5466, async/await 2256 -> 2429, typed arrays 1620 -> 1714, Promises 587 -> 619, read off the gate.
    // v4933, later the same day -- async/await 2429 -> 2435: six gates that had no await now import their module for the export-list row the ship added (tools/ship/definitionGates-selfcheck.mjs's naming).
    // v4933, the verdict after the hold -- async/await 2435 -> 2436: the commit after the last census re-take (94aa76bad, Recent New Pages: pageSections and its gate) added one file that awaits; no other row moved.
    // v4934 -- the same merge: ES modules 5704 -> 5923, closures 5466 -> 5686, async/await 2436 -> 2500, typed arrays 1714 -> 1812, Promises 619 -> 683 (re-derived from the gate, not set).
    // v4935 -- the same two modules: ES modules 5923 -> 5925, closures 5686 -> 5688 (re-derived from the gate, not set).
    // 2026-11-27 -- the publish merge: ES modules 5925 -> 6158, closures 5688 -> 5908, async/await 2500 -> 2580, typed arrays 1812 -> 1895, Promises 683 -> 734 (re-derived from the gate, not set).
    // 2026-12-02 -- the same merge: ES modules 6207 -> 6334, closures 5957 -> 6079, async/await 2594 -> 2625, typed arrays 1906 -> 1917, Promises 743 -> 763 (re-derived from the gate, not set); then async/await 2625 -> 2633, the merge's definitionGates rows (await import, top-level awaits in the study gates).
    // 2026-12-04 -- the v4938 merge: ES modules 6334 -> 6408, closures 6079 -> 6151, async/await 2633 -> 2646, typed arrays 1917 -> 1931, Promises 763 -> 773 (re-derived from the gate, not set).
    // 2026-12-06 -- the v4939 merge: files 6759 -> 6890, ES modules 6408 -> 6539, closures 6151 -> 6281, async/await 2646 -> 2672, typed arrays 1931 -> 1943, Promises 773 -> 791 (read off recordDrift, not set).
    // 2026-12-08 -- the dock's cards (two modules and their gate): ES modules 6544 -> 6547, closures 6287 -> 6290, async/await 2675 -> 2678, Promises 792 -> 793 (read off recordDrift, not set).
    // 2026-12-08 -- the v4942 merge (the crab rounds 55-58): ES modules 6540 -> 6544, closures 6283 -> 6287 (read off recordDrift, not set).
    // 2026-12-08 -- the PDF Extract page (the bridge and its gate): ES modules 6539 -> 6540, closures 6281 -> 6283, async/await 2673 -> 2675, Promises 791 -> 792 (read off recordDrift, not set).
    // 2026-12-09 -- tools/ship/serverZoom-selfcheck.mjs: ES modules 6544 -> 6545, closures 6287 -> 6288, async/await 2675 -> 2676, Promises 792 -> 793 (read off recordDrift, not set).
    // 2026-12-08 -- the sleigh: ES modules 6547 -> 6550, closures 6290 -> 6293, async/await 2678 -> 2679, Promises 793 -> 794, fetch 273 -> 274, performance.now 298 -> 299 (read off runtimeGap, not set).
    // 2026-12-08 -- the Christmas models: ES modules 6550 -> 6552, closures 6293 -> 6295, async/await 2679 -> 2680, typed arrays 1943 -> 1944, Promises 794 -> 795, fetch 274 -> 275 (read off runtimeGap).
    // 2026-12-08 -- the second-pass tool: ES modules 6552 -> 6554, closures 6295 -> 6297 (read off runtimeGap).
    // 2026-12-08 -- the angle tool: ES modules 6554 -> 6556, closures 6297 -> 6299 (read off runtimeGap).
    // 2026-12-08 -- the phase tool: ES modules 6556 -> 6558, closures 6299 -> 6301 (read off runtimeGap).
    // 2026-12-09 -- the dive-shape tool: ES modules 6558 -> 6560, closures 6301 -> 6303 (read off runtimeGap).
    // 2026-12-09 -- the short-dive tool: ES modules 6560 -> 6562, closures 6303 -> 6305 (read off runtimeGap).
    // 2026-12-09 -- the gun-dive tool: ES modules 6562 -> 6564, closures 6305 -> 6307 (read off runtimeGap).
    // 2026-12-09 -- the boom-zoom tool: ES modules 6564 -> 6566, closures 6307 -> 6309 (read off runtimeGap).
    // 2026-12-09 -- sync dive and turret reach: ES modules 6566 -> 6570, closures 6309 -> 6313 (read off runtimeGap).
    // 2026-12-09 -- the jet-class tool: ES modules 6570 -> 6572, closures 6313 -> 6315 (read off runtimeGap).
    // 2026-12-09 -- the jet-break tool: ES modules 6572 -> 6574, closures 6315 -> 6317 (read off runtimeGap).
    // 2026-12-09 -- three tools: ES modules 6574 -> 6580, closures 6317 -> 6323 (read off runtimeGap).
    // 2026-12-09 -- the re-attack tool: ES modules 6580 -> 6582, closures 6323 -> 6325 (read off runtimeGap).
    // 2026-12-09 -- the recorder and the straight re-attack: ES modules 6582 -> 6586, closures 6325 -> 6329 (read off runtimeGap).
    // 2026-12-09 -- the approach diagnostic: ES modules 6586 -> 6588, closures 6329 -> 6331 (read off runtimeGap).
    // 2026-12-09 -- the heading diagnostic: ES modules 6588 -> 6590, closures 6331 -> 6333 (read off runtimeGap).
    // 2026-12-09 -- the line-up round: ES modules 6590 -> 6592, closures 6333 -> 6335 (read off runtimeGap).
    // v4943 -- the same merge: ES modules 6592 -> 6692, closures 6335 -> 6434, async/await 2680 -> 2703 (2706 with the session approval's peer-job rows and the profile fallback's awaited imports), typed arrays 1944 -> 1971, Promises 795 -> 814, performance.now 299 -> 300, WebGPU 102 -> 104 (read off recordDrift).
    // v4944 -- the same merge: ES modules 6708 -> 6749, closures 6450 -> 6489, async/await 2714 -> 2738, typed arrays 1985 -> 2001, promises 817 -> 825, fetch/XHR 275 -> 276, performance.now 301 -> 303, requestAnimationFrame 147 -> 148, WebGPU 105 -> 111; read off the gate, nothing hand-adjusted.
    // 2026-12-10 -- H103-H108 (their libraries, commands and gates, the self-contact module): ES modules 6692 -> 6708, closures 6434 -> 6450, async/await 2706 -> 2714, typed arrays 1971 -> 1985, promises 814 -> 817, performance.now 300 -> 301, WebGPU 104 -> 105 (H103's timing command). Read off the gate.
    // 2026-12-11 -- the peer runner's run-now jobs: promises 825 -> 826 (tools/ship/peerJobs-selfcheck.mjs's section 17 waits on its watch with a Promise, the gate's first). Committed at 21b73b2e
    // WITHOUT this line, so this gate was red there; found by the next round's census and fixed here. Read off the gate, nothing hand-adjusted.
    // v4945 -- the same: ES modules 6749 -> 6801, closures 6489 -> 6535, async/await 2738 -> 2776, typed arrays 2001 -> 2021, promises 826 -> 840, performance.now 303 -> 306, WebGPU 111 -> 115. Read off the gate, nothing hand-adjusted.
    // 2026-12-18 -- round 97 (section 215): promises 871 -> 872 (render/temporalLive-selfcheck.mjs's section 4 loads path-tracer.html in a frame and waits on
    // its load with a Promise, the gate's first). Read off the gate, nothing hand-adjusted.
    // v4950 -- the same 166 files: ES modules 6997 -> 7163, closures 6729 -> 6893, async/await 2913 -> 3011, typed arrays 2153 -> 2233, promises 872 -> 892, performance.now 368 -> 391, fetch/XHR 276 -> 278, WebGPU 124 -> 149; the other rows held. Read off the gate, nothing hand-adjusted.
    // 2026-12-19 (Round E) -- the same 16 files: ES modules 7163 -> 7179, closures 6893 -> 6908, async/await 3011 -> 3020, typed arrays 2233 -> 2243, promises 892 -> 894, performance.now 391 -> 398, WebGL 225 -> 226; the other rows held. Read off recordDrift, nothing hand-adjusted.
    // 2026-12-19 (Round F) -- the same 5 files: ES modules 7179 -> 7184, closures 6908 -> 6913, async/await 3020 -> 3022, typed arrays 2243 -> 2245, promises 894 -> 895, performance.now 398 -> 399, WebGL 226 -> 228; the other rows held. Read off recordDrift, nothing hand-adjusted.
    // 2026-12-19 (Round G) -- the same 3 files: ES modules 7184 -> 7187, closures 6913 -> 6916, async/await 3022 -> 3023, typed arrays 2245 -> 2246, promises 895 -> 896; the other rows held. Read off recordDrift, nothing hand-adjusted.
    // 2026-12-19 (Rounds H and J) -- the same 8 files: ES modules 7187 -> 7195, closures 6916 -> 6924, async/await 3023 -> 3027, typed arrays 2246 -> 2250, promises 896 -> 898, performance.now 399 -> 402, WebGL 228 -> 229, workers/threads 34 -> 36; the other rows held. Read off recordDrift, nothing hand-adjusted.
    // 2026-12-20 (Round I) -- the same 5 files: ES modules 7195 -> 7200, closures 6924 -> 6929, async/await 3027 -> 3030, typed arrays 2250 -> 2254, promises 898 -> 900, performance.now 402 -> 405; the other rows held. Read off recordDrift, nothing hand-adjusted.
    // 2026-12-20 (Round K) -- the same 11 files: ES modules 7200 -> 7211, closures 6929 -> 6939, async/await 3030 -> 3032, typed arrays 2254 -> 2261, promises 900 -> 902, performance.now 405 -> 408, WebGL 229 -> 231; the other rows held. Read off recordDrift, nothing hand-adjusted.
    // 2026-12-20 (Round L) -- the same 5 files: ES modules 7211 -> 7216, closures 6939 -> 6944, async/await 3032 -> 3035, typed arrays 2261 -> 2265, promises 902 -> 904, performance.now 408 -> 411, WebGL 231 -> 232; the other rows held. Read off the gate's own drifted line, nothing hand-adjusted.
    // 2026-12-20 (Round M) -- the same 4 files: ES modules 7216 -> 7220, closures 6944 -> 6948, async/await 3035 -> 3036, typed arrays 2265 -> 2268, promises 904 -> 905, performance.now 411 -> 412, WebGL 232 -> 233; the other rows held. Read off the gate's own drifted line, nothing hand-adjusted.
    // 2026-12-21 (Round P) -- the same 9 files: ES modules 7220 -> 7229, closures 6948 -> 6957, async/await 3036 -> 3039, typed arrays 2268 -> 2273, promises 905 -> 908, performance.now 412 -> 415, WebGL 233 -> 234; the other rows held. Read off the gate's own drifted line, nothing hand-adjusted; recorded by me, not on Keith's direction.
    // 2026-12-21 -- the OpenUltron drive and gate: ES modules 7163->7165, closures 6893->6895, async 3011->3012, typed arrays 2233->2234, Promises 892->893 (read off runtimeGap).
    // 2026-12-21 -- Afterstrike cues and gate: ES modules 7165->7167, closures 6895->6897, async 3012->3013, typed arrays 2234->2235, Promises 893->894 (read off runtimeGap).
    // 2026-12-21 -- the scale-4 ram round: ES modules 7167 -> 7169, closures 6897 -> 6899 (read off runtimeGap).
    // 2026-12-21 -- the vertical pass: ES modules 7169 -> 7171, closures 6899 -> 6901 (read off runtimeGap).
    // 2026-12-21 -- the pass-height diagnostic: ES modules 7171 -> 7173, closures 6901 -> 6903 (read off runtimeGap).
    // 2026-12-25 -- the battleship page's fruit fly gunner put right: ES modules 7367 -> 7368, closures as values 7097 -> 7098 (read off recordDrift).
    // 2026-12-24 -- the battleship's fly-aim round: ES modules 7365 -> 7367, closures as values 7095 -> 7097, async/await 3068 -> 3070, typed arrays 2281 -> 2283, Promises 946 -> 948, workers/threads 52 -> 53 (read off recordDrift).
    // 2026-12-24 -- the battleship's trained-gunners round: ES modules 7363 -> 7365, closures as values 7093 -> 7095, async/await 3066 -> 3068, typed arrays 2279 -> 2281, Promises 944 -> 946, workers/threads 51 -> 52 (read off recordDrift).
    // 2026-12-24 -- the battleship page's league-trained pilot trimmed: ES modules 7362 -> 7363, closures as values 7092 -> 7093 (read off recordDrift).
    // 2026-12-24 -- the battleship's league-trim round: ES modules 7360 -> 7362, closures as values 7090 -> 7092, async/await 3064 -> 3066, typed arrays 2277 -> 2279, Promises 942 -> 944, workers/threads 50 -> 51 (read off recordDrift).
    // 2026-12-24 -- the fight log under the bar: ES modules 7358 -> 7360, closures as values 7088 -> 7090, async/await 3063 -> 3064, Promises 941 -> 942, performance.now 391 -> 392 (read off recordDrift).
    // 2026-12-24 -- the battleship page's autopilot aims ahead: ES modules 7357 -> 7358, closures as values 7087 -> 7088 (read off recordDrift).
    // 2026-12-24 -- the battleship's autopilot-aim round: ES modules 7355 -> 7357, closures as values 7085 -> 7087, async/await 3061 -> 3063, typed arrays 2275 -> 2277, Promises 939 -> 941, workers/threads 49 -> 50 (read off recordDrift).
    // 2026-12-24 -- the battleship's middle-gunners round: ES modules 7353 -> 7355, closures as values 7083 -> 7085, async/await 3059 -> 3061, typed arrays 2273 -> 2275, Promises 937 -> 939, workers/threads 48 -> 49 (read off recordDrift).
    // 2026-12-24 -- the page's sharper turn and held speed: ES modules 7351 -> 7353, closures as values 7081 -> 7083 (read off recordDrift).
    // 2026-12-23 -- the sharp-pass round: ES modules 7349 -> 7351, closures as values 7079 -> 7081, async/await 3057 -> 3059, typed arrays 2271 -> 2273, Promises 935 -> 937, workers/threads 47 -> 48 (read off recordDrift).
    // 2026-12-23 -- the held-speed round: ES modules 7347 -> 7349, closures as values 7077 -> 7079, async/await 3055 -> 3057, typed arrays 2270 -> 2271, Promises 933 -> 935, workers/threads 46 -> 47 (read off recordDrift).
    // 2026-12-23 -- the narrow-passes round: ES modules 7345 -> 7347, closures as values 7075 -> 7077, async/await 3054 -> 3055, Promises 932 -> 933 (read off recordDrift).
    // 2026-12-23 -- the battleship-guns round: ES modules 7343 -> 7345, closures as values 7073 -> 7075, async/await 3052 -> 3054, typed arrays 2268 -> 2270, Promises 930 -> 932, workers/threads 45 -> 46 (read off recordDrift).
    // 2026-12-23 -- the own-pilots round: ES modules 7341 -> 7343, closures as values 7071 -> 7073, async/await 3050 -> 3052, typed arrays 2266 -> 2268, Promises 928 -> 930, workers/threads 44 -> 45 (read off recordDrift).
    // 2026-12-23 -- the five-trainers round: ES modules 7339 -> 7341, closures as values 7069 -> 7071, async/await 3048 -> 3050, typed arrays 2264 -> 2266, Promises 926 -> 928, workers/threads 43 -> 44 (read off recordDrift).
    // 2026-12-23 -- the battleship-hands round: ES modules 7337 -> 7339, closures as values 7067 -> 7069, async/await 3046 -> 3048, typed arrays 2262 -> 2264, Promises 924 -> 926, workers/threads 42 -> 43 (read off recordDrift).
    // 2026-12-23 -- the keep-apart-pilots round: ES modules 7335 -> 7337, closures as values 7065 -> 7067, async/await 3044 -> 3046, typed arrays 2260 -> 2262, Promises 922 -> 924, workers/threads 41 -> 42 (read off recordDrift).
    // 2026-12-23 -- the trainer-pilot round: ES modules 7333 -> 7335, closures as values 7063 -> 7065, async/await 3042 -> 3044, typed arrays 2258 -> 2260, Promises 920 -> 922, workers/threads 40 -> 41 (read off recordDrift).
    // 2026-12-23 -- the gunner-skill round: ES modules 7331 -> 7333, closures as values 7061 -> 7063, async/await 3041 -> 3042, Promises 919 -> 920 (read off recordDrift).
    // 2026-12-23 -- the jets-from-the-beam round: ES modules 7329 -> 7331, closures as values 7059 -> 7061, async/await 3039 -> 3041, typed arrays 2257 -> 2258, Promises 917 -> 919, workers/threads 39 -> 40 (read off recordDrift).
    // 2026-12-23 -- the watch-confirmation round: ES modules 7327 -> 7329, closures as values 7057 -> 7059, async/await 3038 -> 3039, Promises 916 -> 917 (read off recordDrift).
    // 2026-12-23 -- the jets-from-behind round: ES modules 7325 -> 7327, closures as values 7055 -> 7057, async/await 3036 -> 3038, typed arrays 2256 -> 2257, Promises 914 -> 916, workers/threads 38 -> 39 (read off recordDrift).
    // 2026-12-23 -- the page-fights round: ES modules 7323 -> 7325, closures as values 7053 -> 7055, async/await 3034 -> 3036, typed arrays 2254 -> 2256, Promises 912 -> 914, workers/threads 37 -> 38 (read off recordDrift).
    // 2026-12-23 -- the jets head-on round: ES modules 7321 -> 7323, closures as values 7051 -> 7053, async/await 3032 -> 3034, typed arrays 2252 -> 2254, Promises 910 -> 912, workers/threads 36 -> 37 (read off recordDrift).
    // 2026-12-23 -- the trained gunners confirmation: ES modules 7319 -> 7321, closures as values 7049 -> 7051, async/await 3031 -> 3032, typed arrays 2250 -> 2252, Promises 909 -> 910 (read off recordDrift).
    // 2026-12-22 -- the trained gunners round: ES modules 7317 -> 7319, closures as values 7047 -> 7049, async/await 3029 -> 3031, typed arrays 2248 -> 2250, Promises 907 -> 909, workers/threads 35 -> 36 (read off recordDrift).
    // 2026-12-22 -- bomberTrainer240-selfcheck's fights shared by four threads: async/await 3028 -> 3029, Promises 906 -> 907, workers/threads 34 -> 35 (read off runtimeGap).
    // 2026-12-22 -- the fair GPU Brain round: ES modules 7315 -> 7317, closures as values 7045 -> 7047, async/await 3027 -> 3028, typed arrays 2246 -> 2248, Promises 905 -> 906 (read off recordDrift).
    // 2026-12-22 -- the fair jet fight round: ES modules 7313 -> 7315, closures as values 7043 -> 7045, async/await 3026 -> 3027, typed arrays 2244 -> 2246, Promises 904 -> 905 (read off recordDrift).
    // 2026-12-22 -- the GPU Brain beam round: ES modules 7311 -> 7313, closures as values 7041 -> 7043, async/await 3025 -> 3026, typed arrays 2243 -> 2244, Promises 903 -> 904 (read off recordDrift).
    // 2026-12-22 -- brain/bomberKeepApart.mjs: ES modules 7310 -> 7311, closures as values 7040 -> 7041 (read off recordDrift).
    // 2026-12-22 -- the keep-apart and big-bomber rounds: ES modules 7306 -> 7310, closures as values 7036 -> 7040, async/await 3023 -> 3025, typed arrays 2241 -> 2243, Promises 901 -> 903 (read off recordDrift).
    // 2026-12-22 -- the small lead round: ES modules 7304 -> 7306, closures as values 7034 -> 7036, async/await 3022 -> 3023, typed arrays 2240 -> 2241, Promises 900 -> 901 (read off recordDrift).
    // 2026-12-22 -- the trim confirmation round: ES modules 7302 -> 7304, closures as values 7032 -> 7034, async/await 3021 -> 3022, typed arrays 2238 -> 2240, Promises 899 -> 900 (read off recordDrift).
    // 2026-12-22 -- the aim and gunners round: ES modules 7300 -> 7302, closures as values 7030 -> 7032, async/await 3020 -> 3021, typed arrays 2237 -> 2238, Promises 898 -> 899 (read off recordDrift).
    // 2026-12-22 -- the head-on aim round: ES modules 7298 -> 7300, closures as values 7028 -> 7030, async/await 3019 -> 3020, typed arrays 2235 -> 2237, Promises 897 -> 898 (read off recordDrift).
    // 2026-12-22 -- the 240 s trainer round: ES modules 7296 -> 7298, closures as values 7026 -> 7028, async/await 3018 -> 3019, Promises 896 -> 897 (read off recordDrift).
    // 2026-12-22 -- the trainers' head-on round: ES modules 7294 -> 7296, closures as values 7024 -> 7026, async/await 3017 -> 3018, Promises 895 -> 896 (read off recordDrift).
    // 2026-12-22 -- the trainer chance round: ES modules 7292 -> 7294, closures 7022 -> 7024, async/await 3016 -> 3017, Promises 894 -> 895 (its four parallel shares; read off recordDrift).
    // 2026-12-22 -- the five follow-up rounds: ES modules 7282 -> 7292, closures 7012 -> 7022, async/await 3014 -> 3016 (the trainers round's withPre and its gate; read off recordDrift).
    // 2026-12-22 -- the confirmation round: ES modules 7280 -> 7282, closures 7010 -> 7012 (read off recordDrift).
    // 2026-12-22 -- the beam fix round: ES modules 7278 -> 7280, closures 7008 -> 7010 (read off recordDrift).
    // 2026-12-22 -- the re-attack round: ES modules 7276 -> 7278, closures 7006 -> 7008 (read off recordDrift).
    // 2026-12-22 -- the page pair round: ES modules 7274 -> 7276, closures 7004 -> 7006 (read off recordDrift).
    // 2026-12-22 -- the no-slide round: ES modules 7272 -> 7274, closures 7002 -> 7004 (read off recordDrift).
    // 2026-12-22 -- the line-up path round: ES modules 7270 -> 7272, closures 7000 -> 7002 (read off recordDrift).
    // 2026-12-22 -- the line-up beam round: ES modules 7268 -> 7270, closures 6998 -> 7000 (read off recordDrift).
    // 2026-12-22 -- the radius page round: ES modules 7266 -> 7268, closures 6996 -> 6998 (read off recordDrift).
    // 2026-12-22 -- the radius sweep: ES modules 7264 -> 7266, closures 6994 -> 6996 (read off recordDrift).
    // 2026-12-22 -- the spheres reach round: ES modules 7262 -> 7264, closures 6992 -> 6994 (read off recordDrift).
    // 2026-12-22 -- the beam spheres round: ES modules 7260 -> 7262, closures 6990 -> 6992 (read off recordDrift).
    // 2026-12-22 -- the beam trigger round: ES modules 7258 -> 7260, closures 6988 -> 6990 (read off recordDrift).
    // 2026-12-22 -- the beam size round: ES modules 7256 -> 7258, closures 6986 -> 6988 (read off recordDrift).
    // 2026-12-22 -- the beam height round: ES modules 7254 -> 7256, closures 6984 -> 6986 (read off recordDrift).
    // 2026-12-22 -- the beam split round: ES modules 7252 -> 7254, closures 6982 -> 6984 (read off recordDrift).
    // 2026-12-22 -- the beam slow round: ES modules 7250 -> 7252, closures 6980 -> 6982 (read off recordDrift).
    // 2026-12-22 -- the beam closing round: ES modules 7248 -> 7250, closures 6978 -> 6980 (read off recordDrift).
    // 2026-12-22 -- the beam course round: ES modules 7246 -> 7248, closures 6976 -> 6978 (recordDrift green).
    // 2026-12-22 -- the beam loss round: ES modules 7244 -> 7246, closures 6974 -> 6976 (read off recordDrift).
    // 2026-12-22 -- the bank trim round: ES modules 7242 -> 7244, closures 6972 -> 6974 (read off recordDrift).
    // 2026-12-22 -- the floor check: ES modules 7240 -> 7242, closures 6970 -> 6972 (read off recordDrift). The floor default: async/await 3013 -> 3014 (bomberJetDefault-selfcheck's await import, read off runtimeGap).
    // v4951 (the ship) -- the same merge: ES modules 7229 -> 7283, closures 6957 -> 7011, async/await 3039 -> 3061, typed arrays 2273 -> 2285, promises 908 -> 916. Read off recordDrift.
    // 2026-12-23 -- the Visi drive and gate: ES modules 7283->7285, closures 7011->7013, async 3061->3062, Promises 916->917, requestAnimationFrame 148->149 (read off recordDrift).
    // 2026-12-23 -- ui/aiFeeling.mjs and its gate: ES modules 7285->7287, closures 7013->7015, async 3062->3064, Promises 917->918 (read off recordDrift).
    // 2026-12-23 -- ui/avatarFeelings.mjs: ES modules 7287->7288, closures 7015->7016 (read off recordDrift).
    // 2026-12-23 -- ui/avatarSignals.mjs, tools/stickFigures.mjs and the avatarBodies gate: ES modules 7288->7291, closures 7016->7019, async 3064->3065, typed arrays 2285->2286, Promises 918->919 (read off recordDrift).
    // 2026-12-23 -- the same ten files: ES modules 7291->7301, closures 7019->7028, async 3065->3070, typed arrays 2286->2291, Promises 919->922, fetch 280->281, performance.now 425->429.
    // 2026-12-22 -- the same 2 files: ES modules 7283 -> 7285, closures 7011 -> 7013, async/await 3061 -> 3062, promises 916 -> 917; the other rows held. Read off runtimeGap.
    // 2026-12-23 -- the same 2 files: ES modules 7285 -> 7287, closures 7013 -> 7015, async/await 3062 -> 3063, promises 917 -> 918; the other rows held. Read off runtimeGap.
    // 2026-12-23 -- the same 3 files: ES modules 7287 -> 7290, closures 7015 -> 7018, async/await 3063 -> 3064, promises 918 -> 919; the other rows held. Read off runtimeGap.
    // 2026-12-23 -- the same 10 files: ES modules 7290 -> 7300, closures 7018 -> 7028, async/await 3064 -> 3068, promises 919 -> 923; the other rows held. Read off runtimeGap.
    // 2026-12-22 (the same two files): ES modules 7283 -> 7285, closures 7011 -> 7013, async/await 3061 -> 3062, promises 916 -> 917. Read off recordDrift.
    // 2026-12-22 (the same two files): ES modules 7285 -> 7287, closures 7013 -> 7015, async/await 3062 -> 3064, promises 917 -> 918. Read off recordDrift.
    // 2026-12-22 (the same three files): ES modules 7287 -> 7290, closures 7015 -> 7018, async/await 3064 -> 3065, typed arrays 2285 -> 2288. Read off the gate.
    // 2026-12-23 (Round R, the same six files): ES modules 7297 -> 7303, closures 7024 -> 7030, async/await 3068 -> 3072, typed arrays 2291 -> 2292, promises 919 -> 922. Read off recordDrift. Recorded by me, not on Keith's direction.
    // 2026-12-23 (the same merge, the other chats' 11 files): ES modules 7303 -> 7314, closures 7030 -> 7041, async/await 3072 -> 3075, typed arrays 2292 -> 2301, promises 922 -> 925. Read off recordDrift.
    // 2026-12-23 (the second merge, the same 3 files): ES modules 7314 -> 7317, closures 7041 -> 7043; async/await, typed arrays and promises held. Read off recordDrift.
    // 2026-12-23 (the fly avatar's paint probe, the same one file): ES modules 7317 -> 7318, closures 7043 -> 7044, async/await 3075 -> 3076, Promises 925 -> 926; typed arrays held. Mine only, as above.
    // 2026-12-23 (the same seven branches): ES modules 7318 -> 7564, closures 7044 -> 7287, async/await 3076 -> 3218, typed arrays 2301 -> 2413, promises 926 -> 989. Read off recordDrift.
    // 2026-12-23 (the same): ES modules 7564 -> 7578, closures 7287 -> 7300, async/await 3218 -> 3225, typed arrays 2413 -> 2420, promises 989 -> 992. Read off recordDrift.
    // 2026-12-23 -- the same merge, every row read off recordDrift.
    // 2026-12-24 (what the rig's verify found): ES modules 7771 -> 7773, closures 7492 -> 7494, typed arrays 2462 -> 2464. Read off recordDrift.
    // 2026-12-25 (the same 95 files): ES modules 7773 -> 7868, closures 7494 -> 7589, async/await 3275 -> 3326, typed arrays 2464 -> 2533, promises 1032 -> 1052. Read off recordDrift.
    // 2026-12-24 (the second paint probe's gate, the same one file): ES modules 7771 -> 7772, closures 7492 -> 7493, async/await 3274 -> 3275, Promises 1032 -> 1033; typed arrays held. Read off recordDrift.
    // 2026-12-24 (the same seven files): ES modules 7772 -> 7779, closures 7493 -> 7500, async/await 3275 -> 3280, typed arrays 2462 -> 2467, Promises 1033 -> 1039. Read off recordDrift.
    // 2026-12-24 (the same thirteen files): ES modules 7779 -> 7792, closures 7500 -> 7513, async/await 3280 -> 3290, typed arrays 2467 -> 2471, Promises 1039 -> 1045. Read off recordDrift.
    // 2026-12-24 (the same eighteen files): ES modules 7792 -> 7808, closures 7513 -> 7531, async/await 3290 -> 3300, typed arrays 2471 -> 2474, Promises 1045 -> 1052, fetch 292 -> 295, performance.now 491 -> 496, raf 156 -> 157, WebGL 239 -> 240.
    // 2026-12-24 (the same two): ES modules 7808 -> 7809, closures 7531 -> 7533, async/await 3300 -> 3301, Promises 1052 -> 1053.
    // 2026-12-24 (the same three): ES modules 7809 -> 7812, closures 7533 -> 7536, async/await 3301 -> 3302, Promises 1053 -> 1054, performance.now 496 -> 497. Read off recordDrift.
    // 2026-12-24 (the car in Avatar Town, and the lab's experiments in a file of their own): ES modules 7812 -> 7820, closures as values 7536 -> 7544, async/await 3302 -> 3307, typed arrays 2474 -> 2479, Promises 1054 -> 1057, fetch/XHR 295 -> 297, WebGPU 182 -> 183. Read off recordDrift.
    // 2026-12-24 (the physics lab's yard in Avatar Town (world/labYard.mjs, world/labYardScene.mjs, world/townControls.mjs, ui/townLab.mjs, ui/labWorker.mjs), the lab's AI and the curriculum in threads of their own (ai-bridge/labRun.js, labRunWorker.mjs, curriculumWorker.mjs), and their gate): ES modules 7820 -> 7828, closures as values 7544 -> 7553, async/await 3307 -> 3312, typed arrays 2479 -> 2483, Promises 1057 -> 1059, fetch/XHR 297 -> 299, performance.now 497 -> 500, workers/threads 56 -> 60. Read off recordDrift.
    // 2026-12-24 (the pond and the fish of Avatar Town): ES modules 7828 -> 7835, closures as values 7553 -> 7560, async/await 3312 -> 3314, typed arrays 2483 -> 2488, Promises 1059 -> 1061, performance.now 500 -> 501. Read off recordDrift.
    // 2026-12-24 (the beach and the crab of Avatar Town): ES modules 7835 -> 7840, closures as values 7560 -> 7565, async/await 3314 -> 3315, typed arrays 2488 -> 2491, Promises 1061 -> 1062, performance.now 501 -> 502. Read off recordDrift.
    // 2026-12-24 (the pinball table made from Avatar Town, and main's last ten commits merged in): ES modules 7840 -> 7850, closures as values 7565 -> 7575, async/await 3315 -> 3319, typed arrays 2491 -> 2499, Promises 1062 -> 1064. Read off recordDrift.
    // 2026-12-24 (the owner's real lamps in Avatar Town): ES modules 7850 -> 7854, closures as values 7575 -> 7580, async/await 3319 -> 3323, Promises 1064 -> 1067, fetch/XHR 299 -> 300, performance.now 502 -> 504. Read off recordDrift.
    // 2026-12-24 (a camera to hold in Avatar Town and its film on a TV): ES modules 7854 -> 7858, closures as values 7580 -> 7585, async/await 3323 -> 3325, typed arrays 2499 -> 2501, Promises 1067 -> 1070, fetch/XHR 300 -> 301, performance.now 504 -> 506. Read off recordDrift.
    // 2026-12-24 (Avatar Town in a headset, with your own hands): ES modules 7858 -> 7866, closures as values 7585 -> 7593, async/await 3325 -> 3329, typed arrays 2501 -> 2506, Promises 1070 -> 1072, performance.now 506 -> 508, requestAnimationFrame 157 -> 159, WebGL 240 -> 241. Read off recordDrift.
    // 2026-12-25 (the big screen in Avatar Town, and films on a Roku without AirPlay): ES modules 7866 -> 7874, closures as values 7593 -> 7603, async/await 3329 -> 3337, typed arrays 2506 -> 2508, Promises 1072 -> 1080, fetch/XHR 301 -> 303, performance.now 508 -> 511, requestAnimationFrame 159 -> 160. Read off recordDrift.
    // 2026-12-25 (live on a Roku: ai-bridge/hlsLive.js, its gate and the pretend Roku): ES modules 7874 -> 7876, closures as values 7603 -> 7606, async/await 3337 -> 3340, typed arrays 2508 -> 2509, Promises 1080 -> 1083, performance.now 511 -> 512. Read off recordDrift.
    // 2026-12-25 (the test that a peer who checks in is seen by both pages): ES modules 7876 -> 7877, closures as values 7606 -> 7607, async/await 3340 -> 3341, Promises 1083 -> 1084, fetch/XHR 303 -> 304. Read off recordDrift.
    // 2026-12-25 (the town's fly decides with a trained escape circuit): ES modules 7877 -> 7878, closures as values 7607 -> 7608, typed arrays 2509 -> 2511. Read off recordDrift.
    // 2026-12-25 (a brain that plays the town's pinball table): ES modules 7878 -> 7889, closures as values 7608 -> 7616, async/await 3341 -> 3345, typed arrays 2511 -> 2518, Promises 1084 -> 1087, fetch/XHR 304 -> 305, performance.now 512 -> 514, requestAnimationFrame 160 -> 161, workers/threads 60 -> 61. Read off recordDrift.
    // 2026-12-25 (the bridge keeps its keys to itself): ES modules 7889 -> 7897, closures as values 7616 -> 7625, async/await 3345 -> 3348, typed arrays 2518 -> 2519, Promises 1087 -> 1090, performance.now 514 -> 515, requestAnimationFrame 161 -> 162. Read off recordDrift.
    // 2026-12-25 (the bridge's terminal and password only from its own pages): closures as values 7625 -> 7626. Read off recordDrift.
    // 2026-12-25 (webLive: YouTube and Twitch from Avatar Town): ES modules 7897 -> 7900, closures as values 7626 -> 7630, async/await 3348 -> 3352, typed arrays 2519 -> 2521, Promises 1090 -> 1094, fetch/XHR 305 -> 306, performance.now 515 -> 516, requestAnimationFrame 162 -> 163. Read off recordDrift.
    // 2026-12-24 (the ground out to the horizon, and the page check of a release: six files): ES modules 7771 -> 7777, closures 7492 -> 7498, async/await 3275 -> 3280, typed arrays 2462 -> 2465, promises 1032 -> 1036. Read off recordDrift.
    // 2026-12-24 (the evening's colors, the corner shading, place names and trees, the same nine files): ES modules 7777 -> 7786, closures 7498 -> 7507, async/await 3280 -> 3284, typed arrays 2465 -> 2468, promises 1036 -> 1040. Read off recordDrift.
    // 2026-12-25 (every demo shows its scene): closures 7509 -> 7510, typed arrays 2470 -> 2471, a demo file and the picture reader of pageOpen. Read off recordDrift.
    // 2026-12-24 (the same six files): ES modules 7771 -> 7777, closures 7492 -> 7498, async/await 3275 -> 3277, promises 1032 -> 1034; typed arrays held. Read off recordDrift.
    // 2026-12-25 (the same merge and round 37's three files): ES modules 7782, closures 7503, async/await 3278, typed arrays 2464 -> 2466, promises 1035. Read off recordDrift.
    // 2026-12-25 (the same five files): ES modules 7787, closures 7508, async/await 3280, typed arrays 2469, promises 1037. Read off recordDrift.
    // 2026-12-25 (the same three files): ES modules 7790, closures 7511, async/await 3281, promises 1038. Read off recordDrift.
    // 2026-12-25 (the same two files): ES modules 7792, closures 7513, async/await 3282, typed arrays 2470, promises 1039. Read off recordDrift.
    // 2026-12-25 (the same merge): ES modules 7773 -> 7798, closures 7494 -> 7519, async/await 3275 -> 3293, typed arrays 2464 -> 2479, promises 1032 -> 1050. Read off recordDrift.
    // 2026-12-25 (the same two files): ES modules 7798 -> 7800, closures 7519 -> 7521, async/await 3293 -> 3295, typed arrays 2479 -> 2481, promises 1050 -> 1052. Read off recordDrift.
    // 2026-12-25 (the same two files): ES modules 7800 -> 7802, closures 7521 -> 7523, async/await 3295 -> 3296, promises 1052 -> 1053. Read off recordDrift.
    // 2026-12-25 (the same two files): ES modules 7802 -> 7804, closures 7523 -> 7525, async/await 3296 -> 3298, typed arrays 2481 -> 2483, promises 1053 -> 1055. Read off recordDrift.
    // 2026-12-24 (the real fly, the same 12 files): ES modules 7774 -> 7786, closures 7495 -> 7507, async/await 3276 -> 3283, typed arrays 2464 -> 2473, Promises 1033 -> 1039. Read off recordDrift.
    // 2026-12-25 (the real fly, male, the same 2 files): ES modules 7786 -> 7788, closures 7507 -> 7509, typed arrays 2473 -> 2474; async/await and Promises held. Read off recordDrift.
    // 2026-12-25 (the city of blocks, the same two files): ES modules 7788 -> 7790, closures 7510 -> 7512, typed arrays 2471 -> 2472. Read off recordDrift.
    // 2026-12-25 (the models the right way out, the same file): ES modules 7790 -> 7791, closures 7512 -> 7513, async/await 3284 -> 3285, typed arrays 2472 -> 2473. Read off recordDrift.
    // 2026-12-25 (the engine page on a real card, one gate): every row here +1. Read off recordDrift.
    // 2026-12-26 (every open branch merged for one publish) [rows]: ES modules 7773 -> 8154, closures as values 7494 -> 7885, async/await 3275 -> 3484, typed arrays 2464 -> 2673, Promises 1032 -> 1171, fetch/XHR 288 -> 309, performance.now 480 -> 542, requestAnimationFrame 155 -> 169, WebGL 239 -> 252, WebGPU 182 -> 203, workers/threads 56 -> 78, against main's v4952. Read off recordDrift.
    // 2026-12-26 (the same day: slow paths written out, with their rows): async/await 3484 -> 3485, typed arrays 2673 -> 2676 (read off recordDrift, not set).
    // 2026-12-26 (verify asks about its number through checkLabel): async/await 3485 -> 3486, versionPreflight-selfcheck, whose row on that call holds the word (read off recordDrift, not set).
    // 2026-12-27 (the same two files): ES modules 8154 -> 8156, closures 7885 -> 7887, async/await 3486 -> 3487, typed arrays 2676 -> 2678, promises 1171 -> 1172. Read off recordDrift.
    // 2026-12-27 (the same two files): ES modules 8156 -> 8158, closures 7887 -> 7889, async/await 3487 -> 3488, typed arrays 2678 -> 2679, promises 1172 -> 1173. Read off recordDrift.
    // 2026-12-28 (the same three files): ES modules 8158 -> 8161, closures 7889 -> 7892, async/await 3488 -> 3489, typed arrays 2679 -> 2680, promises 1173 -> 1174. Read off recordDrift.
    // 2026-12-28 (the same two files): ES modules 8161 -> 8163, closures 7892 -> 7894, async/await 3489 -> 3490, typed arrays 2680 -> 2681, promises 1174 -> 1175. Read off the gate.
    // 2026-12-28 (the same two files): ES modules 8163 -> 8165, closures 7894 -> 7896, async/await 3490 -> 3491, typed arrays 2681 -> 2682, promises 1175 -> 1176. Read off the gate.
    // 2026-12-28 (the same two files): ES modules 8165 -> 8167, closures 7896 -> 7898, async/await 3491 -> 3492, typed arrays 2682 -> 2683, promises 1176 -> 1177. Read off the gate.
    // 2026-12-28 (the same two files): ES modules 8167 -> 8169, closures 7898 -> 7900, async/await 3492 -> 3493, typed arrays 2683 -> 2684, promises 1177 -> 1178. Read off the gate.
    // 2026-12-28 (the same two files): ES modules 8169 -> 8171, closures 7900 -> 7902, async/await 3493 -> 3494, typed arrays 2684 -> 2685, promises 1178 -> 1179. Read off the gate.
    // 2026-12-29 (the same two files): ES modules 8171 -> 8173, closures 7902 -> 7904, async/await 3494 -> 3495, typed arrays 2685 -> 2686, promises 1179 -> 1180. Read off the gate.
    // 2026-12-27 (the painted fly in a worker): ES modules 8154 -> 8156, closures as values 7885 -> 7887, async/await 3486 -> 3487, Promises 1171 -> 1172, performance.now 542 -> 544. Read off recordDrift.
    // 2026-12-27 (the engine page's slow frames): ES modules 8156 -> 8160, closures as values 7887 -> 7890, async/await 3487 -> 3488, typed arrays 2676 -> 2679, Promises 1172 -> 1173, performance.now 544 -> 545, requestAnimationFrame 169 -> 170. Read off recordDrift.
    // 2026-12-27 (the cave search): ES modules 8160 -> 8163, closures as values 7890 -> 7893, async/await 3488 -> 3490, typed arrays 2679 -> 2680, Promises 1173 -> 1175, performance.now 545 -> 546. Read off recordDrift.
    // 2026-12-27 (the stray slow frames): ES modules 8163 -> 8164, closures as values 7893 -> 7894, async/await 3490 -> 3491, Promises 1175 -> 1176, performance.now 546 -> 547, requestAnimationFrame 170 -> 171, WebGL 253 -> 254, and typed arrays 2680 -> 2681 with its second reading. Read off recordDrift.
    // 2026-12-27 (fly day stage 14a): ES modules 8164 -> 8168, closures as values 7894 -> 7898, async/await 3491 -> 3494, typed arrays 2681 -> 2684, Promises 1176 -> 1178. Read off recordDrift.
    // 2026-12-27 (the tiles' texts): ES modules 8168 -> 8170, closures as values 7898 -> 7900, typed arrays 2684 -> 2685. Read off recordDrift.
    // 2026-12-28 (what the page writes to itself: the gates of the tabs and of the page's writes): ES modules 8170 -> 8172, closures as values 7900 -> 7902, async/await 3494 -> 3497, Promises 1178 -> 1179, requestAnimationFrame 171 -> 172. Read off the gate.
    // 2026-12-28 (fly day stage 14b): ES modules 8170 -> 8174, closures as values 7900 -> 7904, async/await 3494 -> 3497, typed arrays 2685 -> 2687, Promises 1178 -> 1180. Read off recordDrift.
    // 2026-12-29 (bomber-city.html): ES modules 8174 -> 8176, closures as values 7904 -> 7906, async/await 3497 -> 3499, Promises 1180 -> 1182, performance.now 547 -> 549. Read off recordDrift.
    // 2026-12-29 (background training): ES modules 8176 -> 8180, closures as values 7906 -> 7911, async/await 3499 -> 3502, typed arrays 2687 -> 2688, Promises 1182 -> 1184, performance.now 549 -> 550, fetch/XHR 309 -> 310. Read off the gate.
    // 2026-12-29 (the chats' work put together: Avatar Town's room and flies, the fights, the page's writes, the rig runner's bundles, the fly garden): ES modules 8180 -> 8352, closures as values 7911 -> 8095, async/await 3502 -> 3599, typed arrays 2688 -> 2799, Promises 1184 -> 1266, fetch/XHR 310 -> 342, performance.now 550 -> 596, requestAnimationFrame 171 -> 197, WebGL 254 -> 259, WebGPU 203 -> 204, workers/threads 78 -> 85, WebAssembly 32 -> 39. Read off recordDrift.
    // 2026-12-29 (the same two files): ES modules 8173 -> 8175, closures 7904 -> 7906, async/await 3495 -> 3496, typed arrays 2686 -> 2687, promises 1180 -> 1181. Read off the gate.
    // 2026-12-29 (the rocks round joined to the combined version): ES modules 8352 -> 8354, closures as values 8095 -> 8097, async/await 3599 -> 3600, typed arrays 2799 -> 2800, Promises 1266 -> 1267. Read off recordDrift.
    // 2026-12-27 (six things asked for after v4953): ES modules 8163 -> 8176, closures as values 7893 -> 7907, async/await 3490 -> 3497, typed arrays 2680 -> 2687, Promises 1175 -> 1181. Read off recordDrift.
// 2026-12-27 (the rain garden at real speed): files 8554 -> 8559 and the rows that go with them. Read off recordDrift.
    // 2026-12-29 (the rain garden's last commits joined to the combined version): ES modules 8354 -> 8362, closures as values 8097 -> 8104, async/await 3600 -> 3602, typed arrays 2800 -> 2806, Promises 1267 -> 1271, fetch/XHR 342 -> 343, requestAnimationFrame 197 -> 196. Read off recordDrift.
    // 2026-12-29 (the voxel flies' life story, and their young to be seen): files 8751 -> 8757, ES modules 8362 -> 8368, closures as values 8104 -> 8110, async/await 3602 -> 3604, typed arrays 2806 -> 2809, Promises 1271 -> 1273, requestAnimationFrame 196 -> 197, WebGL 259 -> 260. Read off recordDrift.
    // 2026-12-29 (the fly families' challenge): files 8757 -> 8760, ES modules 8368 -> 8371, closures as values 8110 -> 8113, async/await 3604 -> 3605, typed arrays 2809 -> 2810, Promises 1273 -> 1274. Read off recordDrift.
    // 2026-12-30 (the fly families' visits): files 8760 -> 8763, ES modules 8371 -> 8373, closures as values 8113 -> 8116, async/await 3605 -> 3608, typed arrays 2810 -> 2811, Promises 1274 -> 1276, fetch/XHR 343 -> 345, performance.now 596 -> 597. Read off recordDrift.
    // 2026-12-29 (bots that walk over hills): async/await 3608 -> 3609, typed arrays 2811 -> 2812, performance.now 597 -> 598. Read off recordDrift.
    // 2026-12-30 (large scans round): files 8763 -> 8766, ES modules 8373 -> 8376, closures as values 8116 -> 8120, async/await 3609 -> 3610, typed arrays 2812 -> 2814, Promises 1276 -> 1277, WebGL 260 -> 261, workers/threads 85 -> 86. Read off recordDrift.
    // 2026-12-30 (bots with eyes, the town by night, the car, scans in one another): files 8766 -> 8776, ES modules 8376 -> 8386, closures as values 8120 -> 8130, async/await 3610 -> 3614, typed arrays 2814 -> 2818, Promises 1277 -> 1281, fetch/XHR 345 -> 346, performance.now 598 -> 601, WebGL 261 -> 262. Read off recordDrift.
    // 2026-12-29 (dory's rounds joined with the release): ES modules 8386 -> 8399, closures as values 8130 -> 8144, async/await 3614 -> 3621, typed arrays 2818 -> 2824, Promises 1281 -> 1286, fetch/XHR 346 -> 349, performance.now 601 -> 603, workers/threads 86 -> 87. Read off recordDrift.
    // 2026-12-30 (walk, drive and tour your own town): files 8790 -> 8794, ES modules 8399 -> 8403, closures as values 8144 -> 8148, async/await 3621 -> 3623, typed arrays 2824 -> 2827, Promises 1286 -> 1288, fetch/XHR 349 -> 350, performance.now 603 -> 604. Read off recordDrift.
    // 2026-12-30 (real weather, fire and ice in Avatar Town): files 8794 -> 8802, ES modules 8403 -> 8411, closures as values 8148 -> 8156, async/await 3623 -> 3627, typed arrays 2827 -> 2829, Promises 1288 -> 1291, performance.now 604 -> 607. Read off recordDrift.
    // 2026-12-29 (all rounds joined): ES modules 8399 -> 8410, closures as values 8144 -> 8155, async/await 3621 -> 3628, typed arrays 2824 -> 2829, Promises 1286 -> 1293, fetch/XHR 349 -> 350, performance.now 603 -> 607, requestAnimationFrame 197 -> 199, workers/threads 87 -> 88. Read off recordDrift.
    // 2026-12-29 (the last battleship rounds joined): ES modules 8410 -> 8414, closures as values 8155 -> 8159, async/await 3628 -> 3630, typed arrays 2829 -> 2831, Promises 1293 -> 1295. Read off recordDrift.
    // 2026-12-29 (v4954): Promises 1295 -> 1296. Read off recordDrift.
    // 2026-12-29 (the version notes out of main.js and brain.js, and the tool that keeps them out): ES modules 8414 -> 8416, closures as values 8159 -> 8161. Read off recordDrift.
    // 2026-12-29 (the bridge taken apart: 106 parts of 51 families in ai-bridge/routes): ES modules 8416 -> 8419, closures as values 8161 -> 8215, async/await 3630 -> 3666, Promises 1296 -> 1317, fetch/XHR 350 -> 365, requestAnimationFrame 199 -> 200. Read off recordDrift.
    // 2026-12-29 (main.js taken apart: 32 parts in main/, and the tests that read either file): ES modules 8419 -> 8432, closures as values 8215 -> 8229, async/await 3666 -> 3676, typed arrays 2831 -> 2835, Promises 1317 -> 1325, fetch/XHR 365 -> 373, performance.now 607 -> 612, requestAnimationFrame 200 -> 201. Read off recordDrift.
    // 2026-12-29 (Android apps in a window of this computer (TinyDroid), 2026-12-30): ES modules 8432 -> 8434, closures as values 8229 -> 8233, async/await 3676 -> 3679, Promises 1325 -> 1327, fetch/XHR 373 -> 374. Read off recordDrift.
    // 2026-12-29 (dory's town rounds and Nedo's repairs joined with the split files and TinyDroid, 2026-12-30): ES modules 8434 -> 8446, closures as values 8233 -> 8245, async/await 3679 -> 3685, typed arrays 2835 -> 2840, Promises 1327 -> 1332, fetch/XHR 374 -> 375, performance.now 612 -> 616. Read off recordDrift.
    // 2026-12-31 (the list of the land's tiles, its module and its gate): ES modules 8446 -> 8448, closures as values 8245 -> 8247, async/await 3685 -> 3686, Promises 1332 -> 1333, performance.now 616 -> 617. Read off recordDrift.
    // 2026-12-31 (the little robot's gate): ES modules 8448 -> 8449, closures as values 8247 -> 8248, async/await 3686 -> 3687, typed arrays 2840 -> 2841, Promises 1333 -> 1334, performance.now 617 -> 619, requestAnimationFrame 201 -> 202. Read off recordDrift.
    // 2026-12-31 (the fly on a wall, the garden's blind spots, the lighter lifelike fly): ES modules 8449 -> 8458, closures as values 8248 -> 8257, async/await 3687 -> 3689, typed arrays 2841 -> 2847, Promises 1334 -> 1336. Read off recordDrift, by me, not on Keith's direction.
    // 2027-01-01 (the wing layer, the garden fly's seat again, slow gates): ES modules 8458 -> 8464, closures as values 8257 -> 8263, async/await 3689 -> 3693, typed arrays 2847 -> 2852, Promises 1336 -> 1338. Read off recordDrift, by me, not on Keith's direction.
    // 2026-12-29 (the alien garden): ES modules 8446 -> 8456, closures as values 8245 -> 8255, async/await 3685 -> 3691, typed arrays 2840 -> 2843, Promises 1332 -> 1337, performance.now 616 -> 618, requestAnimationFrame 201 -> 202, workers/threads 88 -> 89. Read off recordDrift.
    // 2026-12-29 (the garden that lives, the houses of the computers, alien plants elsewhere): ES modules 8456 -> 8465, closures as values 8255 -> 8265, async/await 3691 -> 3696, typed arrays 2843 -> 2844, Promises 1337 -> 1341, fetch/XHR 375 -> 376, performance.now 618 -> 622, requestAnimationFrame 202 -> 203, WebGL 262 -> 263. Read off recordDrift.
    // 2026-12-29 (faster tests: waits that end on events, an RK4 step that keeps its arrays): async/await 3696 -> 3697, typed arrays 2844 -> 2845, Promises 1341 -> 1347, requestAnimationFrame 203 -> 211. Read off recordDrift.
    // 2026-12-30 (the town's things, the brain's map, joined with v4955): files 8892 -> 8924, ES modules 8446 -> 8473, closures as values 8245 -> 8277, async/await 3685 -> 3702, typed arrays 2840 -> 2854, Promises 1332 -> 1346, fetch/XHR 375 -> 385, performance.now 616 -> 627, requestAnimationFrame 201 -> 207. Read off recordDrift.
    // 2026-12-30 (the robot fire brigade): files 8924 -> 8926, ES modules 8473 -> 8475, closures as values 8277 -> 8279, async/await 3702 -> 3703, typed arrays 2854 -> 2855, Promises 1346 -> 1347, requestAnimationFrame 207 -> 208. Read off recordDrift.
    // 2026-12-30 (real time and weather in one's own town, a guest car on ice, flies on walls): files 8926 -> 8932, ES modules 8475 -> 8481, closures as values 8279 -> 8285, async/await 3703 -> 3705, typed arrays 2855 -> 2857, Promises 1347 -> 1349, fetch/XHR 385 -> 386, performance.now 628 -> 630, requestAnimationFrame 208 -> 209. Read off recordDrift.
    // 2026-12-30 (people and traffic in one's own town): files 8932 -> 8935, ES modules 8481 -> 8484, closures as values 8285 -> 8288, async/await 3705 -> 3706, typed arrays 2857 -> 2859, Promises 1349 -> 1350. Read off recordDrift.
    // 2026-12-31 (realistic streets and a headset in the own town): files 8935 -> 8939, ES modules 8484 -> 8488, closures as values 8288 -> 8292, async/await 3706 -> 3709, typed arrays 2859 -> 2861, Promises 1350 -> 1352, performance.now 630 -> 632. Read off recordDrift.
    // 2026-12-30 (own town: sound and buses): files 8939 -> 8945, ES modules 8488 -> 8494, closures as values 8292 -> 8298, async/await 3709 -> 3711, typed arrays 2861 -> 2864, Promises 1352 -> 1354, performance.now 632 -> 634. Read off recordDrift.
    // 2026-12-30 (your own front door): files 8945 -> 8949, ES modules 8494 -> 8498, closures as values 8298 -> 8302, async/await 3711 -> 3714, typed arrays 2864 -> 2867, Promises 1354 -> 1356, performance.now 634 -> 635. Read off recordDrift.
    // 2026-12-30 (upstairs, lamps and the fly at home): files 8949 -> 8950, ES modules 8498 -> 8499, closures as values 8302 -> 8303, typed arrays 2867 -> 2868. Read off recordDrift.
    // 2026-12-30 (your real lamps in your rooms): files 8950 -> 8952, ES modules 8499 -> 8501, closures as values 8303 -> 8305, async/await 3714 -> 3716, Promises 1356 -> 1357, fetch/XHR 386 -> 387, performance.now 635 -> 636. Read off recordDrift.
    // 2026-12-31 (H196, H197 and fly Part 155): ES modules 8446 -> 8455, closures as values 8245 -> 8254, async/await 3685 -> 3688, typed arrays 2840 -> 2846, Promises 1332 -> 1333, WebGPU 204 -> 205, workers/threads 88 -> 89. Read off recordDrift.
    // 2026-12-31 (fly Part 157): ES modules 8455 -> 8458, closures as values 8254 -> 8257, async/await 3688 -> 3691, typed arrays 2846 -> 2848, Promises 1333 -> 1334, workers/threads 89 -> 90. Read off recordDrift.
    // 2026-12-31 (fly Part 159): ES modules 8458 -> 8461, closures as values 8257 -> 8260, async/await 3691 -> 3692, typed arrays 2848 -> 2850, Promises 1334 -> 1335, workers/threads 90 -> 91. Read off recordDrift.
    // 2026-12-31 (fly Part 161): ES modules 8461 -> 8464, closures as values 8260 -> 8263, async/await 3692 -> 3693, typed arrays 2850 -> 2852, Promises 1335 -> 1336, workers/threads 91 -> 92. Read off recordDrift.
    // 2026-12-31 (fly Part 163): ES modules 8464 -> 8467, closures as values 8263 -> 8266, async/await 3693 -> 3694, typed arrays 2852 -> 2854, Promises 1336 -> 1337, workers/threads 92 -> 93. Read off recordDrift.
    // 2026-12-31 (fly Part 165): ES modules 8467 -> 8470, closures as values 8266 -> 8269, async/await 3694 -> 3695, typed arrays 2854 -> 2856, Promises 1337 -> 1338, workers/threads 93 -> 94. Read off recordDrift.
    // 2026-12-31 (fly Part 167): ES modules 8470 -> 8473, closures as values 8269 -> 8272, async/await 3695 -> 3696, typed arrays 2856 -> 2858, Promises 1338 -> 1339, workers/threads 94 -> 95. Read off recordDrift.
    // 2026-12-31 (fly Part 169): ES modules 8473 -> 8476, closures as values 8272 -> 8275, async/await 3696 -> 3697, typed arrays 2858 -> 2860, Promises 1339 -> 1340, workers/threads 95 -> 96. Read off recordDrift.
    // 2026-12-31 (fly Part 171): ES modules 8476 -> 8479, closures as values 8275 -> 8278, async/await 3697 -> 3698, typed arrays 2860 -> 2861, Promises 1340 -> 1341, workers/threads 96 -> 97. Read off recordDrift.
    // 2026-12-31 (fly Part 173): ES modules 8479 -> 8482, closures as values 8278 -> 8281, async/await 3698 -> 3699, typed arrays 2861 -> 2863, Promises 1341 -> 1342, workers/threads 97 -> 98. Read off recordDrift.
    // 2026-12-31 (fly Part 175): ES modules 8482 -> 8485, closures as values 8281 -> 8284, async/await 3699 -> 3700, typed arrays 2863 -> 2865, Promises 1342 -> 1343, workers/threads 98 -> 99. Read off recordDrift.
    // 2026-12-31 (fly Part 177): ES modules 8485 -> 8488, closures as values 8284 -> 8287, async/await 3700 -> 3701, typed arrays 2865 -> 2867, Promises 1343 -> 1344, workers/threads 99 -> 100. Read off recordDrift.
    // 2026-12-31 (fly Part 179): ES modules 8488 -> 8491, closures as values 8287 -> 8290, typed arrays 2867 -> 2868. Read off recordDrift.
    // 2026-12-31 (fly Part 181): ES modules 8491 -> 8494, closures as values 8290 -> 8293, async/await 3701 -> 3702, typed arrays 2868 -> 2869, Promises 1344 -> 1345. Read off recordDrift.
    // 2026-12-31 (fly Part 183): ES modules 8494 -> 8497, closures as values 8293 -> 8296, async/await 3702 -> 3703, typed arrays 2869 -> 2871, Promises 1345 -> 1346. Read off recordDrift.
    // 2026-12-31 (fly Part 185): ES modules 8497 -> 8500, closures as values 8296 -> 8299, async/await 3703 -> 3704, Promises 1346 -> 1347. Read off recordDrift.
    // 2026-12-31 (fly Part 187): ES modules 8500 -> 8503, closures as values 8299 -> 8302, async/await 3704 -> 3705, typed arrays 2871 -> 2873, Promises 1347 -> 1348. Read off recordDrift.
    // 2026-12-31 (fly Part 189): ES modules 8503 -> 8506, closures as values 8302 -> 8305, async/await 3705 -> 3706, typed arrays 2873 -> 2874, Promises 1348 -> 1349. Read off recordDrift.
    // 2026-12-31 (fly Part 191): ES modules 8506 -> 8509, closures as values 8305 -> 8308, async/await 3706 -> 3707, typed arrays 2874 -> 2876, Promises 1349 -> 1350. Read off recordDrift.
    // 2026-12-31 (fly Part 193): ES modules 8509 -> 8512, closures as values 8308 -> 8311, async/await 3707 -> 3708, typed arrays 2876 -> 2878, Promises 1350 -> 1351. Read off recordDrift.
    // 2026-12-31 (fly Part 195): ES modules 8512 -> 8515, closures as values 8311 -> 8314, async/await 3708 -> 3709, typed arrays 2878 -> 2881, Promises 1351 -> 1352. Read off recordDrift.
    // 2026-12-31 (fly Part 197): ES modules 8515 -> 8517, closures as values 8314 -> 8316, typed arrays 2881 -> 2883. Read off recordDrift.
    // 2026-12-31 (fly Part 199): ES modules 8517 -> 8520, closures as values 8316 -> 8319, async/await 3709 -> 3710, typed arrays 2883 -> 2884, promises 1352 -> 1353, threads 108 -> 109. Read off recordDrift.
    // 2026-12-31 (fly Part 201): ES modules 8520 -> 8522, closures as values 8319 -> 8321, typed arrays 2884 -> 2886. Read off recordDrift.
    // 2026-12-31 (fly Part 203): ES modules 8522 -> 8525, closures as values 8321 -> 8324, async/await 3710 -> 3711, typed arrays 2886 -> 2888, promises 1353 -> 1354, threads 109 -> 110. Read off recordDrift.
    // 2027-01-01 (fly Part 205): ES modules 8525 -> 8528, closures as values 8324 -> 8327, async/await 3711 -> 3712, typed arrays 2888 -> 2890, promises 1354 -> 1355, threads 110 -> 111. Read off recordDrift.
    // 2027-01-01 (fly Part 207): ES modules 8528 -> 8531, closures as values 8327 -> 8329. Read off recordDrift.
    // 2027-01-01 (fly Part 209): ES modules 8531 -> 8534, closures as values 8329 -> 8332, async/await 3712 -> 3713, typed arrays 2890 -> 2892, promises 1355 -> 1356, threads 111 -> 112. Read off recordDrift.
    // 2027-01-01 (escape round 42): the same again, +3, +3, +1, +1, +1.
    // 2027-01-01 (escape round 40): +3 ES modules, +3 closures as values, +1 each of async/await, typed arrays and promises. Read off recordDrift.
    // 2027-01-01 (escape round 41): ES modules 8534 -> 8537, closures as values 8332 -> 8335, typed arrays 2892 -> 2893 (the fourth fly of catch-the-fly.html), async/await 3713 -> 3714, promises 1356 -> 1357. Read off recordDrift.
    // 2026-12-31 (fly day stage 18, the male sings back): ES modules 8446 -> 8449, closures as values 8245 -> 8248, async/await 3685 -> 3686, typed arrays 2840 -> 2843, Promises 1332 -> 1333, workers/threads 88 -> 89. Read off recordDrift.
    // 2026-12-31 (fly day stage 18b, his song on the page): ES modules 8449 -> 8453, closures as values 8248 -> 8252, async/await 3686 -> 3690, typed arrays 2843 -> 2847, Promises 1333 -> 1335, workers/threads 89 -> 91. Read off recordDrift.
    // 2027-01-01 (the temperature, the 2D water, and the co-training tables side by side): closures as values 8254 -> 8255, async/await 3688 -> 3690, Promises 1335 -> 1336, workers/threads 88 -> 89. Read off recordDrift.
    // 2027-01-01 (the kept pairs, the multigrid's weights, the melting slabs): typed arrays 2847 -> 2850. Read off recordDrift.
    // 2027-01-01 (the grass and the clouds tell FSR 2 where they were: its gate flies the engine's own camera): closures as values 8255 -> 8256, requestAnimationFrame 202 -> 203. Read off recordDrift.
    esModules: 8725, closures: 8528, asyncAwait: 3810, typedArrays: 3005, promises: 1428,   // v4950: 6997->7163, 6729->6893, 2913->3011, 2153->2233, 872->892, read off the gate. Before that: 2026-12-16 (v4949): 6942->6997, 6675->6729, 2885->2913, 2129->2153, 857->871, read off the gate. Before that: 2026-12-15 (v4948): line B's files and the vpinball install page's, read off the gate. Before that: 2026-12-15 (v4947 merge): the merged lines' files, read off the gate. Before that: 2026-12-14 (3g): register 45's files, read off the gate. Before that: 2026-12-14 (3e): register 44's files, read off the gate. Before that: 2026-12-14 (3f): register 43's files, read off the gate. Before that: 2026-12-14 (3d): register 42's files, read off the gate. Before that: 2026-12-14 (3c): register 41's files, read off the gate. Before that: 2026-12-14 (3b): register 40's three files, three rows by three and typed arrays by two, read off the gate. Before that: 2026-12-14 (3a): register 39's three files, three rows by three and typed arrays by two, read off the gate. Before that: 2026-12-14 (2z): register 37's three files, three rows by three and typed arrays by two, read off the gate. Before that: 2026-12-14 (2y): register 36's three files, three rows by three and typed arrays by two (the timing module has none), read off the gate. Before that: 2026-12-14 (2x): register 35's three files, four rows by three, read off the gate. Before that: 2026-12-14 (2p): register 34's three files, four rows by three, read off the gate. Before that: 2026-12-14 (2w): register 32's three files, four rows by three, read off the gate. Before that: 2026-12-14 (2v): register 31's three files, four rows by three, read off the gate. Before that: 2026-12-14 (2u): register 30's three files, four rows by three, promises unmoved, read off the gate. Before that: 2026-12-14 (2t): register 29's five files (typed arrays +3, promises +3), read off the gate. Before that: 2026-12-14 (2s): register 28's three files, four rows by three and promises by two, read off the gate. Before that: 2026-12-14 (2r): register 27's three files, four rows by three and promises by one, read off the gate. Before that: 2026-12-14 (2q): register 26's three files, four rows by three and promises by one, read off the gate. Before that: 2026-12-14 (2o): the three files of register 25 moved four rows by three and promises by two (it watches onSubmittedWorkDone and the map), read off the gate. Before that: 2026-12-14 (2n): the three files of register 24 moved four rows by three each (was 6853, 6586, 2819, 2069), read off the gate. Before that: 2026-12-14 (the fly-eye branch): 6801, 6535, 2776, 2021, 840 -> these, with files   // 2026-11-30: 6158, 5908, 2580, 1895, 734 -> these, with files (see it)   // v4939 verdict fixes: asyncAwait 2672 -> 2673, webgpu 100 -> 102 (the rows added to the merged gates), read off recordDrift
    // v4920 -- tools/ship/orreryPost-selfcheck.mjs holds the orrery page's frame loop from an init script and so names requestAnimationFrame for the first time: 135 -> 136; the other rows held.
    // v4922 -- performance.now 282 -> 284 (the reservoir kernel's gate and its rig command time the device) and WebGPU 84 -> 86 (brain/reservoirGpu.mjs and its gate); the other rows held.
    // v4926 -- performance.now 284 -> 285 and WebGPU 86 -> 89 (brain/reservoirPilotGpu.mjs, render/subAquariumFlyCxGpu.mjs and the aquarium's GPU switch gate); the other rows held.
    // v4929 -- raf 137 -> 136, AND IT IS THE CENSUS, NOT THE TREE: render/subDropoutView-selfcheck.mjs still says requestAnimationFrame in code, but on a line whose string holds "// the compass-dropout view", which stripComments
    //   reads as a comment and cuts. Said rather than worked around; a census that strips by regex cannot see strings.
    // v4931 -- threads 31 -> 32: tools/ship/trainLearnedCourier.mjs evaluates the ES in worker_threads.
    // v4933 -- fetch/XHR 267 -> 268, performance.now 285 -> 290, requestAnimationFrame 136 -> 141, WebGL 210 -> 216, WebGPU 89 -> 98 (the PlayCanvas line's pages and passes and the GPU timers), threads 32 -> 33 (tools/ship/pairPool.mjs flies pairs on every core in worker_threads); WebAssembly held. Read off the gate.
    // 2026-11-27 -- the publish merge: performance.now 290 -> 291, requestAnimationFrame 141 -> 142, WebGL 216 -> 217, one file each over the merged tree (fetch/XHR, WebGPU, threads and WebAssembly held).
    // 2026-12-04 -- the v4938 merge: performance.now 295 -> 297, requestAnimationFrame 144 -> 145, WebGL 217 -> 218 (the coin pusher's page among them); the other rows held. Read off recordDrift.
    // 2026-12-06 -- the v4939 merge: fetch/XHR 270 -> 273, performance.now 297 -> 298, requestAnimationFrame 145 -> 147, WebGPU 99 -> 100, threads 33 -> 34; WebGL and WebAssembly held. Read off recordDrift.
    // v4951 (the ship) -- the five merged chat branches and Rounds Q to S: fetch/XHR 278 -> 279, performance.now 415 -> 422, WebGPU 149 -> 150; the other rows on this line held. Read off recordDrift.
    // 2026-12-23 -- the AI picks the avatar's feeling: performance.now 422 -> 423, the aiFeeling gate's; read off recordDrift.
    // 2026-12-23 -- the same: fetch/XHR 279 -> 280 (the gate), performance.now 423 -> 425 (the gate and the listener); read off recordDrift.
    // 2026-12-23 (the same merge): performance.now 424 -> 426 and WebGL 234 -> 235, read off recordDrift; the other rows on this line held.
    // 2026-12-23 (the fly avatar's paint probe, the same one file): fetch/XHR 280 -> 281, performance.now 426 -> 427, requestAnimationFrame 149 -> 150, WebGL 235 -> 236; WebGPU, threads and WebAssembly held. Mine only, as above.
    // 2026-12-23 (the same seven branches): fetch/XHR 281 -> 286, performance.now 427 -> 469, requestAnimationFrame 150 -> 154, WebGL 236 -> 238, WebGPU 150 -> 181, threads 36 -> 44; WebAssembly held. Read off recordDrift.
    // 2026-12-23 (the same): fetch/XHR 286 -> 288, performance.now 469 -> 476, WebGPU 181 -> 182. Read off recordDrift.
    // 2026-12-25 (the same): performance.now 480 -> 485, requestAnimationFrame 155 -> 157, WebGL 239 -> 242, WebGPU 182 -> 190, threads 56 -> 57; fetch/XHR and WebAssembly held. Read off recordDrift.
    // 2026-12-24 (the second paint probe's gate, the same one file): fetch/XHR 288 -> 289, performance.now 480 -> 481, requestAnimationFrame 155 -> 156; WebGL, WebGPU, threads and WebAssembly held. Read off recordDrift.
    // 2026-12-24 (the same seven files): fetch/XHR 289 -> 291, performance.now 481 -> 485. Read off recordDrift.
    // 2026-12-24 (the same thirteen files): fetch/XHR 291 -> 292, performance.now 485 -> 491. Read off recordDrift.
    // 2026-12-24 (the ground out to the horizon, and the page check of a release: six files): fetch/XHR 288 -> 290, performance.now 480 -> 481, WebGL 239 -> 240; the other rows held. Read off recordDrift.
    // 2026-12-24 (the same nine files): performance.now 481 -> 482, WebGL 240 -> 242; the other rows held. Read off recordDrift.
    // 2026-12-25 (the splats' true outline): the splat renderer's check now draws the two WebGL2 renderers in Chromium too: promises 1040 -> 1041, WebGL 242 -> 243.
    // 2026-12-25 (the same gate): performance.now 482 -> 483, requestAnimationFrame 155 -> 156, WebGL 243 -> 244. Read off recordDrift.
    // 2026-12-25 (the same merge): performance.now 480 -> 481, threads 56 -> 64. Read off recordDrift.
    // 2026-12-25 (the same): threads 64 -> 65, and 65 -> 66 with the battleship's gunners' round. Read off recordDrift.
    // 2026-12-24 (the real fly, the same 12 files): fetch/XHR 289 -> 290, performance.now 481 -> 487, requestAnimationFrame 156 -> 159, WebGL 239 -> 242, threads 56 -> 58 (the bristles are grown in a worker); WebGPU and WebAssembly held. Read off recordDrift.
    // 2026-12-25 (the real fly, male, the same 2 files): performance.now 487 -> 488 (the gate's own clock); the rest of the row held. Read off recordDrift.
    // 2026-12-27 (six things asked for after v4953): fetch/XHR 309 -> 312, performance.now 546 -> 547, requestAnimationFrame 170 -> 171, WebGPU 203 -> 204. Read off recordDrift.
    // 2026-12-31 (the fly on a wall, the garden's blind spots, the lighter lifelike fly): fetch/XHR 375 -> 376, performance.now 619 -> 623, requestAnimationFrame 202 -> 204, WebGL 262 -> 263. Read off recordDrift, by me, not on Keith's direction.
    // 2027-01-01 (the wing layer, the garden fly's seat again, slow gates): performance.now 623 -> 626, requestAnimationFrame 204 -> 206, WebGL 263 -> 265. Read off recordDrift, by me, not on Keith's direction.
    // 2027-01-01 (the engine in a headset): performance.now 616 -> 617. Read off recordDrift.
    // 2026-12-31 (fly Part 181): workers/threads 100 -> 101. Read off recordDrift.
    // 2026-12-31 (fly Part 183): workers/threads 101 -> 102. Read off recordDrift.
    // 2026-12-31 (fly Part 185): workers/threads 102 -> 103. Read off recordDrift.
    // 2026-12-31 (fly Part 187): workers/threads 103 -> 104. Read off recordDrift.
    // 2026-12-31 (fly Part 189): workers/threads 104 -> 105. Read off recordDrift.
    // 2026-12-31 (fly Part 191): workers/threads 105 -> 106. Read off recordDrift.
    // 2026-12-31 (fly Part 193): workers/threads 106 -> 107. Read off recordDrift.
    // 2026-12-31 (fly Part 195): workers/threads 107 -> 108. Read off recordDrift.
    fetchXhr: 392, performanceNow: 667,   /* 2026-12-19 (Round E): 391 -> 398 and WebGL 225 -> 226, read off recordDrift. Before that: */ /* v4950: 276 -> 278 and 368 -> 391, read off the gate. Before that: 2026-12-16 (v4949): 365 -> 368, read off the gate. Before that: 2026-12-14 (3g): 364 -> 365, read off the gate. Before that: 2026-12-14 (3e): 361 -> 364, read off the gate. Before that: 2026-12-14 (3f): 359 -> 361, read off the gate. Before that: 2026-12-14 (3d): 358 -> 359, read off the gate. Before that: 2026-12-14 (3c): 357 -> 358, read off the gate. Before that: 2026-12-14 (3b): 356 -> 357 (the gate only), read off the gate. Before that: 2026-12-14 (3a): 355 -> 356 (the gate only), read off the gate. Before that: 2026-12-14 (2z): 354 -> 355 (the gate only), read off the gate. Before that: 2026-12-14 (2y): 353 -> 354 (the gate only), read off the gate. Before that: 2026-12-14 (2x): 352 -> 353 (the gate only; the timing module takes its clock from 2p's), read off the gate. Before that: 2026-12-14 (2p): 350 -> 352, read off the gate. Before that: 2026-12-14 (2w): 348 -> 350, read off the gate. Before that: 2026-12-14 (2v): 346 -> 348, read off the gate. Before that: 2026-12-14 (2u): 344 -> 346, read off the gate. Before that: 2026-12-14 (2t): 342 -> 344, read off the gate. Before that: 2026-12-14 (2s): 340 -> 342, read off the gate. Before that: 2026-12-14 (2r): 338 -> 340, read off the gate. Before that: 2026-12-14 (2q): 336 -> 338, read off the gate. Before that: 2026-12-14 (2o): 334 -> 336, read off the gate. Before that: 2026-12-14 (2n): 332 -> 334, flyTurnTiming and flyTurn read the clock, read off the gate. Before that: 2026-12-14 (the fly-eye branch): 306 -> 332, the fly-eye timing modules */   /* 2026-11-30: 268 and 291 -> 295, with files */ raf: 219, webgl: 272, webgpu: 205,   /* v4950: 124 -> 149, the fly-brain line's WGSL pages and gates, read off the gate. Before that: 2026-12-16 (v4949): 119 -> 124, the resident and whole-card NeDO kernels and their gates, read off the gate. Before that: 2026-12-15 (3e, register 44): 118 -> 119, tools/ship/flyTrace-selfcheck.mjs's tiny traced page asks navigator.gpu; read off the gate */   /* 2026-12-14 (2v): webgl 223 -> 225, brain/flyAtlasTiming.mjs and tools/ship/flyAtlas-selfcheck.mjs name WebGL2 (the viewport is refused there), read off the gate */ threads: 128, wasm: 48,   /* 2026-12-16 (v4949): 30 -> 32, the SIMD network and its gate, read off the gate. Before that: 2026-12-15 (v4948): 28 -> 30, the vpinball install page and its helper name the WebAssembly build; read off the gate */   /* 2026-12-14 (the fly-eye branch): webgl 218 -> 223, webgpu 115 -> 118 */   /* 2026-12-02, the same merge: requestAnimationFrame 142 -> 144, WebGPU 98 -> 99, re-derived from the gate */
    // *** ALL TWELVE ARE CHECKED, NOT THREE. *** The gate's first draft re-derived the census and then
    // compared only files/threads/closures against it, so nine of these were decoration -- and asyncAwait was
    // already stale by one when this round's own note strings landed. Every row below is now a red if it drifts.
    // v4622 -- RE-TAKEN: 12 -> 11. threads (23) and WebAssembly (23) are now tied on the live census, and the
    // stable sort places WebAssembly (earlier in PATTERNS) at 12 and threads at 11 -- still the bottom two,
    // which is what the check actually requires (idx >= rows.length - 2).
    // v4622-merge-b -- RE-TAKEN after the actual merge landed: 11 -> 12. WebAssembly moved to 24 (one file
    // from origin/main's own history) while threads held at 23, so the tie breaks and threads is smallest
    // outright again -- still the bottom two either way.
    // v4622-merge-c -- RE-TAKEN: 12 -> 11. WebAssembly dropped back to 23 (the ffmpegWasmBridge-selfcheck.mjs
    // fix removed one of its two matched lines), re-tying threads and WebAssembly at 23 -- the stable sort
    // places WebAssembly (earlier in PATTERNS) at rank 12 and threads at rank 11, still the bottom two.
    // v4623: 11 -> 12. This is the DERIVED half of the same half-finished re-take noted on `files` above --
    // the v4622 merge corrected the prose to say WebAssembly had moved to 24 and left BOTH the census row
    // (wasm: 23) and this rank at their pre-merge values. With wasm: 24 the tie at 23 breaks and threads
    // is the smallest of the twelve outright, which is the direction the row's own headline already argued.
    // v4627-merge -- RE-TAKEN: 12 -> 11. wasm dropped back to 23 (see the note on `wasm` above), re-tying
    // threads and WebAssembly at 23; the stable sort places WebAssembly (earlier in PATTERNS) at rank 12 and
    // threads at rank 11, still the bottom two either way.
    // v4628 -- RE-TAKEN BACK: 11 -> 12, because that re-take's premise did not hold. wasm is 24 and threads
    // 23, so they are NOT tied and no stable-sort tiebreak is involved: threads is the smallest of the twelve
    // outright. Measured from ranked(census(sources())), not reasoned from the row above.
    threadsRank: 12,                // of 12, biggest first -- the SMALLEST gap on the merged tree, untied
    // *** THE MODULE THAT DEFINES THE CENSUS MATCHES EVERY SINGLE ONE OF ITS OWN TWELVE PATTERNS. ***
    // Not five rows -- all twelve. *** AND THAT SENTENCE WAS FALSE OF THE MODULE FROM THE ROUND THE WebGL
    // LOOKBEHIND LANDED UNTIL v4551, WHICH IS THE FINDING. *** This table is derived over TWO files --
    // runtimeGap.mjs and its gate -- so a row the GATE alone inflates still shows a 1, and WebGL was exactly
    // that: 1, from the gate, while the module missed its own pattern. The row's headline names one file and
    // its arithmetic covers two, and nothing noticed because the number it compares against was recorded
    // from the same two files. v4551's CENSUS_FIELDS made the module match as well, so WebGL is now 2 and
    // the sentence is true for the first time -- by accident, while writing something else.
    // *** WHAT WOULD HAVE CAUGHT IT: *** a row asserting the count PER FILE rather than for the pair. Not
    // added here, because it is a different round's work and this one already grew past its rung; recorded
    // so it is not rediscovered. runtimeGap.mjs holds the PATTERNS table, so the literal text of every
    // regex sits in it (`Float32Array`, `new Promise`, `fetch(`, `WebAssembly`, ...), and a regex source is a
    // string, which is prose the comment strip cannot reach. Its gate imports it and adds the names again.
    // So the census's own instrument is a maximal false positive for itself, and the counts above include it:
    selfCount: Object.freeze({
        "ES modules": 2, "closures as values": 2, "async/await": 1, "typed arrays": 1, "Promises": 1,
        "fetch/XHR": 1, "performance.now": 2, "requestAnimationFrame": 2, "WebGL": 2, "WebGPU": 1,
        "workers/threads": 1, "WebAssembly": 2,
    }),
    // The finding is unharmed -- it is a two-file distortion in rows of 22 to 3,506 -- but it must be stated,
    // not discovered later. Without this round's files WebAssembly is 20 and threads 21, so threads are
    // second-smallest outright; WITH them the two tie at 22 and threads hold rank 11 on the stable sort only.
    // DIVERGED FROM the origin/main MERGE'S 20/21 base: this branch took the v4622 path (168 -> 161, 3713/23)
    // while origin/main took its own v4584-v4592 path (167.5 rounding to 168, 3685/22 -- kept below).
    // v4592 (origin/main): 3685 / 22 at v4592 (167 at v4591: 3683 / 22 (167 at v4590: 3681 / 22 (167 at v4589:
    // 3679 / 22 (167 at v4588: 3677 / 22 (167 at v4587: 3671 / 22 (167 at v4586: 3668 / 22 (167 at v4585:
    // 3664 / 22 (166 at v4584: 3662 / 22 (166 at v4567: 3643 / 22 (165 at v4552: 3619 / 22 (164 at v4530:
    // 3597 / 22; 163 at v4527: 3588 / 22; 158 at v4462: 3465 / 22).
    // v4622-merge -- RE-TAKEN on this branch's actual merge of origin/main: the final reading is a fresh
    // derivation over the merged tree, not either branch's own divergent path.
    // v4622-merge-b -- RE-TAKEN after the actual merge landed: wasmWithoutSelf 21 -> 22 (wasm 24 with this
    // round's own +2 self-inflation); threadsWithoutSelf held at 22 (threads 23 with +1, unchanged).
    // v4622-merge-c -- RE-TAKEN: wasmWithoutSelf 22 -> 21 (wasm 23 with this round's own +2 self-inflation).
    // *** v4623: BACK TO 22, AND THE FLIP-FLOP IS THE FINDING. *** This field went 21 -> 22 at merge-b and
    // 22 -> 21 at merge-c, inside one round, in opposite directions. Neither move was wrong arithmetic: both
    // were derived correctly FROM `wasm`, which was itself left at the pre-merge 23 while the prose beside it
    // already said 24. A derived number fitted to a stale measurement will track the staleness exactly and
    // never look inconsistent on its own -- which is why it took a gate run on a clean checkout, not a
    // reading of the file, to see that the whole chain was one row behind. Re-measured, not re-derived: the
    // live census reads wasm 24 with this module's own +2, and 22 without it.
    // v4627-merge -- RE-TAKEN: 22 -> 21 (wasm 23 with this module's own +2 self-inflation, see the note on
    // `wasm` above).
    // v4628 -- RE-TAKEN BACK: 21 -> 22, and MEASURED rather than derived by subtracting 2 from the row above.
    // Re-running census() over sources() with vba/runtimeGap.mjs and tools/ship/runtimeGap-selfcheck.mjs
    // filtered out reads 22 directly. Both previous moves of this field were arithmetic on a number that was
    // itself wrong, which is how it flip-flopped 21 -> 22 -> 21 inside one round at v4622.
    wasmWithoutSelf: 22,
    threadsWithoutSelf: 22,       // v4622 -- RE-TAKEN: 21 -> 22 (threads 23 with this round's own +1 self-inflation)
    closuresOverThreads: 167,     // v4644 -- RE-TAKEN: 163 -> 164 (3762 / 23), the first move in twenty-two rounds, because 3760/23 rounded to 163 and 3762/23 rounds to 164. A DERIVED ratio crossing a rounding boundary is exactly why this one is re-taken rather than pinned.  // v4622-merge-b -- RE-TAKEN: 161 -> 163 (3738 / 23). A DERIVED ratio, so it moves whenever either row does, which is why it is re-taken rather than pinned once
    // *** ONE, NOT TWO. *** The first draft filed fetch/XHR as an archive claim too; pointing the rows at
    // bytes found the HTTP client sitting in this tree's own VBA, so only WebGL still needs the archive.
    archiveRows: 1,
    hasRows: 3,                   // performance.now, fetch/XHR, WebGL -- and every one names a corroborator
    // Also wrong in the first draft, at 8, and unchecked -- exactly the frozen-number-nobody-re-takes shape
    // this file's own header complains about. Nine of the twelve rows are language facts of absence.
    languageRowsAbsent: 9,
});
