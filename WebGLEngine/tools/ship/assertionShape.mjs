// tools/ship/assertionShape.mjs -- v4480
//
// *** THE TREE'S MOST-USED ASSERTION HAS 1,489 INDEPENDENT COPIES, 38 DISTINCT DEFINITIONS, TWO INCOMPATIBLE
// SIGNATURES AND NO OWNER. *** 1,497 of 1,518 gates call `ok(...)`. 1,489 of them DEFINE it, in their own file,
// a few lines from the top. ZERO import one. So when v4479 said its repair -- a signature that refuses a
// function -- "belongs to whichever round owns the helper", that sentence had no referent. Nothing owns it,
// and a defect in it cannot be fixed once.
//
// ---- *** WHY THAT MATTERS, AND IT IS NOT TIDINESS *** --------------------------------------------------------
//
// `ok(name, condition)` takes ANY value in the condition slot. A function is a value. A promise is a value. A
// non-empty string is a value, and every one of them is truthy, so a check written in any of those shapes
// prints PASS with the code under it completely broken. This session wrote it THREE TIMES in three rounds --
// `ok(name, async () => true)` at v4478, and at v4479 both `ok(name, (() => true)())` and
// `ok(name, async () => {...}())`, the last handing `ok` a promise. All three were caught by reading, not by
// running, which is the part worth being uncomfortable about: nothing in a tree of fifteen hundred gates
// would have said a word.
//
// And the two signatures make a fourth shape possible. 1,439 gates spell it `ok(name, cond, detail)`; 78
// spell it `ok(cond, message)`, condition FIRST. A line pasted from a majority gate into one of those 78
// reads `ok("some message", cond)` -- and the message is a non-empty string, so it ALWAYS PASSES.
// (16 more gates spell it in a shape this classifier will not guess at, and are reported `unknown`
// rather than folded into either camp -- a census that resolves its own ambiguity by picking is
// a census with a thumb on it.)
//
// ---- *** WHAT THE SWEEP FOUND TODAY, WHICH IS NOTHING, AND WHY THAT IS REPORTED RATHER THAN BURIED *** -------
//
//     gates                                              1518
//     calling ok()                                       1497
//     defining their own ok()                            1489   (importing one: 0)
//     distinct definitions                                 38
//     condition-first signatures                           78
//     call sites with a function in the condition slot       0
//     call sites with an un-awaited async IIFE               0
//     condition-first calls passing a string first           0
//
// Every hazard this file describes is currently un-fired. That is a real result and it is the reason the
// positive controls in the gate are not optional: a detector that has only ever returned zero is
// indistinguishable from a detector that cannot return anything else, and this tree has caught that shape five
// times this session alone. Each of the three finders is therefore driven against a fixture built to trip it,
// and the zero above means something only because of that.
//
// ---- *** WHAT THIS DOES NOT CLAIM *** ---------------------------------------------------------------------
//
// That it finds every way a non-boolean reaches the condition slot. It reads SOURCE TEXT and finds three
// shapes it can name: an arrow that is never invoked, an async IIFE that is never awaited, and a string
// literal where a condition-first signature expects the condition. `ok(name, someHelper())` returning a
// promise from a named function is INVISIBLE to it, and so is anything computed into a variable first. The
// three it finds are the three this session actually wrote, which is a reason to trust the shapes and not the
// coverage.
//
// That consolidating the 1,489 copies is proposed here. It is not: rewriting the assertion in every gate in
// the tree is a change to fifteen hundred files whose only test is the gates themselves, and the census is
// what an argument for doing it would have to start from. This round measures and detects; it does not
// consolidate, and the number is left on the page for the round that wants to.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "node:url";

import * as TR from "./treeRead.mjs";

export const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// (the old walker's SKIP set retired with it at v4548 -- see gateFiles below)

/** Every gate in the tree, by the same rule gateSweep uses: `-selfcheck.mjs`, and never a `__` fixture. */
// v4548 -- filtered out of tools/ship/treeRead.mjs's single cached walk instead of walking again. VERIFIED
// BEFORE SWITCHING, not assumed: the old walker's 1,602 gates and the filtered tree's 1,602 are the same set
// AND THE SAME ORDER, zero either way -- which matters because recordDrift-selfcheck picks gateFiles()[0] as
// its sample gate, so a reordering would have silently changed what that fixture tests. treeRead-selfcheck
// keeps asserting it. The old rule skipped .git and dot-directories and did NOT skip dist/; the new one is
// the other way round, and the two agree because no gate lives in either place.
export function gateFiles(root = ENG) {
    return TR.treePaths(root).filter((p) => {
        const n = p.split(/[\\/]/).pop();
        return n.endsWith("-selfcheck.mjs") && !n.startsWith("__");
    });
}

export const SIG = Object.freeze({ nameFirst: "nameFirst", condFirst: "condFirst", unknown: "unknown", none: "none" });

/**
 * How one file spells `ok`. The classification reads the BODY rather than the parameter names, because a
 * parameter called `c` proves nothing -- what settles it is whether the first parameter is the one branched on.
 */
export function signatureOf(src) {
    // *** v4647e -- THE `function ok(...)` FORM WAS NEVER RECOGNISED, AND IT IS NOT RARE. *** This matched
    // only `const|let ok = (a, b`, so ev/esFlight3dMath-selfcheck.mjs -- which writes
    // `function ok(cond, msg) { ... }` and is perfectly ordinary condition-first code -- classified as
    // UNKNOWN. Harmless while the only shapes needed a string literal first; the moment boolAsName arrived it
    // meant every correct call in such a file was scanned under the WRONG ORDER and reported as a swap. Found
    // by the gate on the first live run of the new shape, which is what the gate is for.
    const m = src.match(/^[ \t]*(?:const|let)\s+ok\s*=\s*(?:async\s*)?\(\s*([A-Za-z_$][\w$]*)\s*,\s*([A-Za-z_$][\w$]*)/m)
           || src.match(/^[ \t]*(?:async\s+)?function\s+ok\s*\(\s*([A-Za-z_$][\w$]*)\s*,\s*([A-Za-z_$][\w$]*)/m);
    if (!m) return /^import\s*\{[^}]*\bok\b[^}]*\}\s*from/m.test(src) ? SIG.unknown
         : /\bok\s*\(/.test(src) ? SIG.unknown : SIG.none;
    const body = src.slice(src.indexOf(m[0]), src.indexOf(m[0]) + 300);
    const firstIsCond = new RegExp(`(if\\s*\\(\\s*!?${m[1]}\\b)|(\\b${m[1]}\\s*\\?)`).test(body);
    const secondIsCond = new RegExp(`(if\\s*\\(\\s*!?${m[2]}\\b)|(\\b${m[2]}\\s*\\?)`).test(body);
    return firstIsCond ? SIG.condFirst : secondIsCond ? SIG.nameFirst : SIG.unknown;
}

/**
 * String and template BODIES replaced by filler of the same length, so offsets are preserved and nothing
 * inside a literal can be mistaken for code. Quotes are kept, which is what lets looksLikeCondition go on
 * recognising "this argument is a name" by its opening character.
 */
export function maskStrings(src) {
    // v4781 -- the output is built in parts and the last significant character is CARRIED, not re-found: the first
    // version asked prevSignificant(out) at every "/", scanning a growing string backwards, and the census spent a
    // third of recordDrift-selfcheck's time here. Byte-identical output over every .mjs and .js in the tree.
    const parts = [];
    let i = 0, last = "";
    const emit = (t) => { parts.push(t); for (let k = t.length - 1; k >= 0; k--) if (!/\s/.test(t[k])) { last = t[k]; break; } };
    while (i < src.length) {
        const ch = src[i];
        if (ch === '"' || ch === "'" || ch === "`") {
            const q = ch; let body = q; i++;
            while (i < src.length && src[i] !== q) {
                if (src[i] === "\\") { body += "xx"; i += 2; continue; }
                body += src[i] === "\n" ? "\n" : "x";     // newlines kept so line offsets survive
                i++;
            }
            if (i < src.length) { body += q; i++; }
            emit(body);
            continue;
        }
        // *** AND REGEX LITERALS, BECAUSE ONE OF THEM BROKE THE BALANCER ON THE FIRST REAL TEST. ***
        // ok(!/scaled\(/.test(q), "name") was MISSED: the `\(` inside the pattern counted as an open paren,
        // so firstArgOf never found the top-level comma. Two of my own three swaps were caught and this was
        // the third. A `/` starting a literal is told from division by what precedes it -- after an operator
        // or an opening bracket a regex can start and a division cannot.
        if (ch === "/" && /[([{,;=!&|?:+\-*%~^<>]|^$/.test(last)) {
            let body = "/", inClass = false; i++;
            while (i < src.length && (inClass || src[i] !== "/")) {
                if (src[i] === "\\") { body += "xx"; i += 2; continue; }
                if (src[i] === "[") inClass = true; else if (src[i] === "]") inClass = false;
                if (src[i] === "\n") break;                 // an unterminated literal is not one
                body += "x"; i++;
            }
            if (i < src.length && src[i] === "/") { body += "/"; i++; }
            emit(body);
            continue;
        }
        // a run of plain characters at once: everything up to the next quote or slash
        let j = i + 1;
        while (j < src.length && src[j] !== '"' && src[j] !== "'" && src[j] !== "`" && src[j] !== "/") j++;
        emit(src.slice(i, j)); i = j;
    }
    return parts.join("");
}

const stripComments = (s) => s
    .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, "")
    .replace(/^\s*\/\/.*$/gm, "");

/** The three shapes, each named. A finder that cannot say WHICH shape it found is a finder nobody can act on. */
export const SHAPE = Object.freeze({
    arrowNotInvoked: "arrowNotInvoked",     // ok(msg, () => ...)          -- a function object, always truthy
    asyncIife: "asyncIife",                 // ok(msg, async () => {...}()) -- a promise, always truthy
    stringAsCondition: "stringAsCondition", // ok("msg", cond) under condFirst -- a string, always truthy
    // *** v4647e -- THE MIRROR, WHICH WAS MISSING FOR THE 1,629 FILES THAT ARE nameFirst. ***
    // stringAsCondition catches the swap under condFirst -- 91 files. Under nameFirst, suspectCalls only ever
    // looked for the two ARROW shapes and ASSUMED the first argument was a name; a call written
    // ok(cond, "name") sailed through, printing "PASS true" forever. The census read suspects: 0 while THREE
    // shipped in one session, all in nameFirst files, all mine. The detector covered the smaller population
    // by a factor of eighteen and its zero was read as an all-clear.
    boolAsName: "boolAsName",               // ok(cond, "msg") under nameFirst -- the name slot holds a boolean
});

/**
 * The first argument of a call, by BALANCING to the top-level comma rather than by a regex guess -- the same
 * discipline the arrow walk below uses and for the same reason: layout must not decide a verdict.
 * Returns null when the call does not close.
 */
export function firstArgOf(code, openParenIndex) {
    let depth = 0, i = openParenIndex;
    const start = openParenIndex + 1;
    for (; i < code.length; i++) {
        const ch = code[i];
        if (ch === "\"" || ch === "'" || ch === "`") {          // skip a string whole
            const q = ch; i++;
            while (i < code.length && code[i] !== q) { if (code[i] === "\\") i++; i++; }
            continue;
        }
        if (ch === "(" || ch === "[" || ch === "{") depth++;
        else if (ch === ")" || ch === "]" || ch === "}") { if (--depth === 0) return code.slice(start, i); }
        else if (ch === "," && depth === 1) return code.slice(start, i);
    }
    return null;
}

/** Does this argument text look like a CONDITION rather than a name? Conservative on purpose: a name in this
 *  tree is a string or template literal, sometimes concatenated, and never a comparison. */
export function looksLikeCondition(arg) {
    const t = String(arg || "").trim();
    if (!t) return false;
    if (/^["'`]/.test(t)) return false;                       // a literal name, concatenated or not
    // *** A NAME CAN BE BUILT, AND THE TREE BUILDS ONE. *** glbConformance-selfcheck writes
    // ok((code.startsWith(...) ? "!! " : "   ") + code + " -- " + what, hit, ...) -- a ternary CHOOSING A
    // PREFIX, concatenated into a name. It was the only survivor of the first tree-wide run and it is not a
    // defect. Anything joined to a string literal is a name being assembled, whatever decided its parts.
    if (/\+\s*["'`]|["'`]\s*\+/.test(t)) return false;
    return /===|!==|==|!=|<=|>=|&&|\|\||\.test\(|\.includes\(|\.every\(|\.some\(|^!/.test(t);
}

// *** v4951 (the ship) -- A HELPER THAT CALLS A FUNCTION CONDITION IS READ, NOT ASSUMED AWAY. ***
// The merge of claude/swek-engine-upgrade-ugijhw brought four gates (vpxLoop, vpxLoopR, vpxLoopS and
// vpxLoopSRun -selfcheck) whose own ok() starts `if (typeof cond === "function") cond = cond();`: the helper
// calls the arrow itself, so `ok(name, () => ...)` in those files IS evaluated, and is not a function object
// standing in for true. The arrow scan below reads call sites only and assumed every helper is the plain one,
// so the census came back with 79 arrowNotInvoked suspects, every one in those four files and none of them
// async. A file's own definition decides now. When its helper calls whatever arrives in the condition slot, a
// plain arrow there is not a suspect. An ASYNC arrow still is, as asyncIife: the helper is handed a promise,
// which is always truthy. A helper written over several lines, or one that calls a different parameter, is
// not recognised, and its arrows are still flagged: the reader errs toward reporting.
//
// 2026-12-25 -- AND A HELPER THAT CALLS IT EVERY TIME. The rain garden's gates came with main merged in, and twenty-seven of
// them write one line: `let failed = 0; const ok = (what, f) => { let r = false, ...; try { r = f(); } catch ... if (r === true)`.
// Nothing is tested with typeof, because nothing but a function is ever handed over: a row passes only on the value true, and
// a throw is a FAIL. The census read 732 suspects, all of them in those files. alwaysCalls reads that one shape, wherever on
// its line the helper starts, and asks for all three parts of it: the result starts as false, it is the CONDITION SLOT that
// is called, straight after `try {`, and that result is held against true. One of the twenty-seven (flyRainLife) awaits the
// call, and there an async arrow is evaluated as well, but only where the row itself is awaited: a gate can end before a row that
// nobody waits for has said FAIL, so such a row is an asyncIife whatever its arrow. Under a helper that does not await, an async
// arrow is still asyncIife.
function alwaysCalls(code) {
    const def = code.match(/^[ \t]*(?:let\s+\w+\s*=\s*\d+\s*;\s*)?(?:const|let)\s+ok\s*=\s*(?:async\s*)?\(\s*\w+\s*,\s*([A-Za-z_]\w*)\s*\)\s*=>[^\n]*/m);
    if (!def) return null;
    const m = def[0].match(new RegExp(`\\blet\\s+(\\w+)\\s*=\\s*false\\b[^\\n]*?\\btry\\s*\\{\\s*\\1\\s*=\\s*(await\\s+)?${def[1]}\\s*\\(\\s*\\)\\s*;\\s*\\}[^\\n]*?\\bif\\s*\\(\\s*\\1\\s*===\\s*true\\s*\\)`));
    return m && { awaits: !!m[2] };
}
/** Does this file's own helper wait for what the condition returns? Only then is an async arrow a condition. */
export function helperAwaits(src, signature = SIG.nameFirst) {
    return signature !== SIG.condFirst && !!(alwaysCalls(stripComments(src)) || {}).awaits;
}
export function helperInvokes(src, signature = SIG.nameFirst) {
    if (signature !== SIG.condFirst && alwaysCalls(stripComments(src))) return true;
    if (signature !== SIG.nameFirst) return false;
    const code = stripComments(src);
    const def = code.match(/^[ \t]*(?:const|let)\s+ok\s*=\s*\(([^)]*)\)\s*=>[^\n]*|^[ \t]*function\s+ok\s*\(([^)]*)\)[^\n]*/m);
    if (!def) return false;
    const params = (def[1] ?? def[2]).split(",").map((p) => p.trim().replace(/\s*=[\s\S]*$/, ""));
    const cond = params[1];
    if (!cond || !/^[A-Za-z_]\w*$/.test(cond)) return false;
    return new RegExp(`typeof\\s+${cond}\\s*===?\\s*["']function["'][^\\n]*?\\b${cond}\\s*=\\s*${cond}\\s*\\(\\s*\\)`).test(def[0]);
}

/**
 * Call sites where a non-boolean provably reaches the condition slot. `src` is passed in rather than read, so
 * the gate can hand this a fixture -- the whole point, given the tree's own answer today is zero.
 */
export function suspectCalls(src, signature = SIG.nameFirst) {
    const code = stripComments(src);
    const viaHelper = helperInvokes(src, signature), waits = viaHelper && helperAwaits(src, signature);
    const found = [];
    if (signature === SIG.condFirst) {
        const re = /\bok\(\s*(["'`])(?:[^\\]|\\.)*?\1\s*,/g;
        let m;
        while ((m = re.exec(code))) found.push({ shape: SHAPE.stringAsCondition, at: m.index, text: m[0].replace(/\s+/g, " ") });
        return found;
    }
    // *** THE MIRROR OF stringAsCondition, FOR THE 1,629 nameFirst FILES. *** Everything below assumes the
    // first argument is a string literal, because the regex requires one -- so a call written the other way
    // round was never examined at all. Balanced rather than pattern-matched, and conservative: a name here is
    // a string or template literal, never a comparison.
    // *** MASKED FIRST, BECAUSE THE FIRST RUN OVER THE TREE FOUND SIX AND FOUR WERE TEXT IN A STRING. ***
    // gateQuality-selfcheck PINS example calls as data -- pinned("ok(\\"five knobs...\\", ... === 5)") -- and a
    // scan that reads source as one flat string counts those as calls. Same species as a census matching its
    // own prose, which this tree has now met three rounds running. String bodies are replaced with filler of
    // the SAME LENGTH so every offset below still points at the real source.
    // *** AND IT DOES NOT RUN ON AN UNKNOWN SIGNATURE, WHICH IS THE WHOLE SAFETY. *** This shape is entirely
    // a claim about WHICH SLOT the condition is in. A file whose order could not be read is one where that
    // claim cannot be made, and guessing nameFirst there turns every correct condition-first call into a
    // reported swap -- a flood, in a detector running over sixteen hundred files. The arrow shapes below are
    // safe under a guess because they require a string literal first; this one is not.
    const masked = signature === SIG.nameFirst ? maskStrings(code) : "";
    for (const m0 of masked.matchAll(/\bok\(/g)) {
        const open = m0.index + m0[0].length - 1;
        const arg = firstArgOf(masked, open);
        if (arg !== null && looksLikeCondition(arg)) {
            found.push({ shape: SHAPE.boolAsName, at: m0.index,
                         text: ("ok(" + arg.replace(/\s+/g, " ")).slice(0, 80) });
        }
    }
    // *** WHETHER THE ARROW IS INVOKED IS DECIDED BY BALANCING, NOT BY A REGEX GUESS. *** The first version
    // tested the tail against two hopeful patterns and got `}()` wrong -- it read an async IIFE as an
    // un-invoked arrow, which is the right verdict for the wrong reason and would have been the wrong verdict
    // the moment the body changed shape. The record check in the gate caught it: a probe for `asyncIife` came
    // back classified `arrowNotInvoked`. Walking the body is a few more lines and cannot be fooled by layout.
    const re = /\bok\(\s*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)\s*,\s*(await\s+)?(async\s+)?\(\s*\)\s*=>/g;
    let m;
    while ((m = re.exec(code))) {
        const isAwait = !!m[1], isAsync = !!m[2];
        let i = re.lastIndex;
        while (i < code.length && /\s/.test(code[i])) i++;
        if (code[i] === "{") {                       // block body: balance the braces
            let depth = 0;
            for (; i < code.length; i++) {
                if (code[i] === "{") depth++;
                else if (code[i] === "}") { depth--; if (depth === 0) { i++; break; } }
            }
        } else {                                     // expression body: balance to the arg's comma or ok's close
            let depth = 0;
            for (; i < code.length; i++) {
                if ("([".includes(code[i])) depth++;
                else if (")]".includes(code[i])) { if (depth === 0) break; depth--; }
                else if (code[i] === "," && depth === 0) break;
            }
        }
        while (i < code.length && /\s/.test(code[i])) i++;
        const invoked = code[i] === "(";
        if (!invoked && viaHelper) {                 // v4951: the file's own helper calls it (see helperInvokes)
            if (waits ? !/\bawait\s+$/.test(code.slice(Math.max(0, m.index - 12), m.index)) : isAsync) found.push({ shape: SHAPE.asyncIife, at: m.index, text: m[0].replace(/\s+/g, " ") });
        }
        else if (!invoked) found.push({ shape: SHAPE.arrowNotInvoked, at: m.index, text: m[0].replace(/\s+/g, " ") });
        else if (isAsync && !isAwait) found.push({ shape: SHAPE.asyncIife, at: m.index, text: m[0].replace(/\s+/g, " ") });
    }
    return found;
}

/** The tree-wide census. Members where it matters, counts where the members are the whole tree. */
// *** v4647q -- `shapes: false` EXISTS BECAUSE ONE CALLER WAS PAYING FOR A DERIVATION IT NEVER READ. ***
//
// The swap scan below (suspectCalls, per gate) is the expensive half of this census: it masks every string
// and regex literal in all 1,631 nameFirst files character by character. recordDrift.mjs's "assertionShape
// census" check calls census() and reads exactly TWO fields off it, `definesOk` and `gates` -- neither of
// which the scan contributes to. It paid for the whole walk and threw the result away.
//
// MEASURED: the census costs 648 ms with the scan and 269 ms without, and recordDrift-selfcheck is a SWEPT
// gate, so that 379 ms comes straight off the 3,000 ms budget it has to finish inside. It had gone 1803 ms
// on main to 2711 ms here and taken recordReach-selfcheck's 800 ms margin row red with it.
//
// *** AND THIS IS THE SAME SHAPE THE ROUND BEFORE LAST FOUND IN quickSweep's reconcile, *** where `kind` and
// `name` were stored on every row and read by nothing -- established by deleting them and watching two gates
// stay green. A derivation nobody reads is not free here; it is 379 ms on a clock somebody else is spending.
//
// null RATHER THAN []: `suspects: []` means "the scan ran and found nothing", which is this file's whole
// headline result and must stay distinguishable from "the scan did not run". Same distinction world/orrery.mjs
// draws between UNPAPERED and unchecked, and reachedLicences draws with licenceExists. A caller that reads
// .suspects off a shapes:false census gets null and cannot mistake it for a clean bill.
export function census({ root = ENG, files = null, shapes = true } = {}) {
    const gates = files || gateFiles(root);
    const bySig = { [SIG.nameFirst]: 0, [SIG.condFirst]: 0, [SIG.unknown]: 0, [SIG.none]: 0 };
    const definitions = new Map();
    const suspects = [];
    let usesOk = 0, definesOk = 0, importsOk = 0;
    // *** COUNTED INSIDE THE LOOP, BECAUSE TWO SABOTAGES PROVED A FLAG CANNOT REPORT ON ITSELF. ***
    // The first draft returned `shapesScanned: shapes` -- the ARGUMENT, echoed back. Sabotaging census to
    // accept shapes:false and scan anyway went ZERO RED, because nulling `suspects` on the way out preserves
    // the output contract while paying the whole 379 ms; and sabotaging it to skip the scan ALWAYS also went
    // zero, because an empty array is still an array. A flag that reports the flag measures nothing. This
    // counts the files the scan actually walked, so "was the work done" is answered by the work.
    let filesScanned = 0;
    for (const g of gates) {
        const src = TR.textOf(g);   // v4548: out of the shared memo, not a fourth read of the same file
        if (/\bok\s*\(/.test(src)) usesOk++;
        const def = src.match(/^[ \t]*(?:const|let|function)\s+ok\b[^\n]*/m);
        if (def) { definesOk++; const k = def[0].trim().replace(/\s+/g, " "); definitions.set(k, (definitions.get(k) || 0) + 1); }
        else if (/^import\s*\{[^}]*\bok\b[^}]*\}\s*from/m.test(src)) importsOk++;
        const sig = signatureOf(src);
        bySig[sig] = (bySig[sig] || 0) + 1;
        if (shapes) {
            filesScanned++;
            for (const s of suspectCalls(src, sig)) suspects.push({ file: path.relative(root, g).replace(/\\/g, "/"), ...s });
        }
    }
    return {
        gates: gates.length, usesOk, definesOk, importsOk,
        distinctDefinitions: definitions.size,
        bySignature: bySig,
        filesScanned,
        suspects: shapes ? suspects : null,
        byShape: shapes
            ? Object.fromEntries(Object.values(SHAPE).map((s) => [s, suspects.filter((x) => x.shape === s).length]))
            : null,
    };
}

export function reportLines() {
    const c = census();
    const L = [];
    L.push("the assertion helper -- who defines it, how, and whether anything non-boolean reaches its condition");
    L.push(`  gates ${c.gates}; calling ok() ${c.usesOk}; DEFINING their own ${c.definesOk}; importing one ${c.importsOk}`);
    L.push(`  ${c.distinctDefinitions} distinct definitions; signatures: ` +
           Object.entries(c.bySignature).map(([k, v]) => `${k} ${v}`).join(", "));
    L.push("  non-boolean conditions found: " + (c.suspects.length
        ? c.suspects.map((s) => s.file + " (" + s.shape + ")").join("; ")
        : "none -- and the gate's positive controls are what make that a result"));
    return L;
}

export const SHAPE_AT_V4480 = Object.freeze({
    // Counted WITH this round's own gate in the population, because it is one: 1518 -> 1519 gates, and the
    // helper it defines is the 1,490th copy. A census that excused its own instrument would be measuring a
    // tree that does not exist.
    // v4526 MERGE -- RE-TAKEN on the merged tree: this branch's sixty-five gates joined the population (1525 -> 1590) and
    // five rows moved with them; distinctDefinitions, unknownSignature and suspects did not, which is the discriminating shape.
    // v4527 -- RE-TAKEN: one gate (raceKnob) joined, and exactly the four rows a gate that uses ok(name, cond) moves, moved by one.
    // v4528 -- RE-TAKEN: one gate (raceReplayBake) joined, and the same four rows moved by one again.
    // v4529 -- RE-TAKEN: one gate (ribbonRoad) joined, the same four rows by one.
    // v4530 -- RE-TAKEN: one gate (crashDamage) joined, the same four rows by one.
    // v4536 -- RE-TAKEN: one gate (uvUnwrap) joined, and the same four rows moved by one. Fifth round running
    // in which a single new gate moves gates/usesOk/definesOk/nameFirst by exactly one and moves nothing else,
    // which is what makes the other five rows worth keeping: they are the ones that would say a gate arrived
    // with a DIFFERENT shape, and they have now stayed still across six arrivals.
    // v4537 -- RE-TAKEN: one gate (uvLscm) joined, the same four rows by one, seventh arrival running.
    // v4539 -- RE-TAKEN: one gate (splitSum) joined, the same four rows by one, eighth arrival running.
    // v4543 -- RE-TAKEN: one gate (navmesh) joined, the same four rows by one, NINTH arrival running. The
    // five rows that have now stayed still across nine consecutive arrivals are the ones carrying the
    // information: distinctDefinitions, condFirst, unknownSignature, importsOk and suspects would each move
    // if a gate turned up written in a different shape, and none of them has.
    // v4544 -- RE-TAKEN: one gate (terrainWalk) joined, the same four rows by one, TENTH arrival running.
    // v4545 -- RE-TAKEN: one gate (navWiring) joined, the same four rows by one, ELEVENTH arrival running.
    // v4546 -- RE-TAKEN: one gate (navWiringLive) joined, the same four rows by one, TWELFTH arrival running.
    // v4547 -- RE-TAKEN: one gate (engineSceneBot) joined, the same four rows by one, THIRTEENTH arrival
    // running -- and this one is the arrival most likely to have moved the OTHER five, because it is the
    // first gate in the tree that boots index.html and reads its assertions out of a page rather than out of
    // a fixture. It did not: it is written in the same shape as the other 1,473.
    // v4548 -- RE-TAKEN: TWO gates (treeRead, recordReach) joined, the same four rows by TWO, FOURTEENTH
    // arrival. The round's third new file is tools/ship/recordReach.mjs, a module rather than a gate, and it
    // moves none of these -- which is the distinction these nine rows exist to make.
    // v4550 -- RE-TAKEN: one gate (glbConformance) joined, the same four rows by one, FIFTEENTH arrival.
    // v4551 -- RE-TAKEN, AND FIVE ARRIVALS LATE. *** THE RECORD WAS RED FOR FIVE CONSECUTIVE ROUNDS AND
    // NOTHING RAN IT. *** The FSR arc (fsr, motionVectors, jitter, temporalAccumulate, temporalResolve) added
    // one gate per round; each round ran gateSweep, instruments and sweepCoverage and called that the ritual,
    // and this record is not in that set. So the drift did not announce itself once -- it accumulated to
    // gates 1605 -> 1610 and was found only because v4551 went looking. That is the SAME fault v4548 recorded
    // under the title "the ship ritual does not check half its own records"; finding it once did not stop it
    // recurring, because the repair there was to re-take the records and not to make the ritual reach them.
    // The four rows moved by FIVE, one per arrival, and the other five rows did not move at all -- across five
    // gates in five different subsystems (a CPU upscaler, a matrix reprojection, a Halton sequence, a history
    // blend, a resampling kernel), TWENTIETH arrival running with no gate written in a different shape.
    // v4552 -- RE-TAKEN: one gate (temporalReject) joined, the same four rows by one, TWENTY-FIRST arrival --
    // and the first re-taken because a CHECK SAID SO rather than because a round went looking. v4551 added the
    // sixth row to recordDrift's pre-flight after this record drifted five rounds unnoticed; this round ran it
    // before the verify and it named all four obligations at once. The other five rows have still never moved.
    // v4553 -- RE-TAKEN: one gate (temporalLock) joined, the same four rows by one, TWENTY-SECOND arrival,
    // and the second round running that the pre-flight prompted rather than a search. The other five rows have
    // still never moved.
    // v4554 -- RE-TAKEN: one gate (temporalDepthLock) joined, the same four rows by one, TWENTY-THIRD
    // arrival, third round running that the pre-flight prompted. The other five rows have still never moved.
    // v4555 -- RE-TAKEN: one gate (temporalCoherentLock) joined, the same four rows by one, TWENTY-FOURTH
    // arrival, fourth round running that the pre-flight prompted. The other five rows have still never moved.
    // v4556 -- RE-TAKEN: one gate (temporalRidgePhase) joined, the same four rows by one, TWENTY-FIFTH
    // arrival, fifth round running that the pre-flight prompted. The other five rows have still never moved.
    // v4557 -- RE-TAKEN: one gate (temporalRidgeMargin) joined, the same four rows by one, TWENTY-SIXTH
    // arrival, sixth round running that the pre-flight prompted. The other five rows have still never moved.
    // v4558 -- RE-TAKEN: one gate (temporalRingFloor) joined, the same four rows by one, TWENTY-SEVENTH
    // arrival, seventh round running that the pre-flight prompted. The other five rows have still never moved.
    // v4559 -- RE-TAKEN: one gate (temporalRingContent) joined, the same four rows by one, TWENTY-EIGHTH
    // arrival, eighth round running that the pre-flight prompted. The other five rows have still never moved.
    // v4560 -- RE-TAKEN: one gate (ringFloor) joined, the same four rows by one, TWENTY-NINTH arrival, ninth
    // round running that the pre-flight prompted. The other five rows have still never moved.
    // v4561 -- RE-TAKEN: one gate (ringFloorCost) joined, the same four rows by one, THIRTIETH arrival, tenth
    // round running that the pre-flight prompted. The other five rows have still never moved.
    // v4562 -- RE-TAKEN: one gate (ringFloorPerspective) joined, the same four rows by one, THIRTY-FIRST
    // arrival, eleventh round running that the pre-flight prompted. The other five rows have never moved.
    // v4563 -- RE-TAKEN: one gate (ringFloorMargin) joined, the same four rows by one, THIRTY-SECOND
    // arrival, twelfth round running that the pre-flight prompted. The other five rows have never moved.
    // v4564 -- RE-TAKEN: one gate (ringFloorControl) joined, the same four rows by one, THIRTY-THIRD
    // arrival, thirteenth round running that the pre-flight prompted. The other five rows have never moved.
    // v4565 -- RE-TAKEN: one gate (ringFloorStep) joined, the same four rows by one, THIRTY-FOURTH arrival,
    // fourteenth round running that the pre-flight prompted. The other five rows have never moved.
    // v4566 -- RE-TAKEN: one gate (ringFloorLight) joined, the same four rows by one, THIRTY-FIFTH arrival,
    // fifteenth round running that the pre-flight prompted. The other five rows have never moved.
    // v4567 -- RE-TAKEN: one gate (ringFloorYaw) joined, the same four rows by one, THIRTY-SIXTH arrival,
    // sixteenth round running that the pre-flight prompted. The other five rows have never moved.
    // v4568 -- RE-TAKEN: one gate (ringFloorStat) joined, the same four rows by one, THIRTY-SEVENTH arrival,
    // seventeenth round running that the pre-flight prompted. The other five rows have never moved.
    // v4569 -- RE-TAKEN: one gate (ringFloorDevice) joined, the same four rows by one, THIRTY-EIGHTH arrival,
    // eighteenth round running that the pre-flight prompted. The other five rows have never moved.
    // v4570 -- RE-TAKEN: one gate (kernelAudit) joined, the same four rows by one, THIRTY-NINTH arrival,
    // nineteenth round running that the pre-flight prompted. The other five rows have never moved.
    // v4580 -- RE-TAKEN: one gate (timingProvenance) joined, the same four rows by one, FORTIETH arrival,
    // twentieth round running that the pre-flight prompted. The other five rows have never moved.
    // v4581 -- RE-TAKEN: one gate (budgetProvenance) joined, the same four rows by one, FORTY-FIRST arrival,
    // twenty-first round running that the pre-flight prompted. The other five rows have never moved.
    // v4582 -- RE-TAKEN: one gate (skipReading) joined, the same four rows by one, FORTY-SECOND arrival,
    // twenty-second round running that the pre-flight prompted. The other five rows have never moved.
    // v4583 -- RE-TAKEN: one gate (runnerReach) joined, the same four rows by one, FORTY-THIRD arrival,
    // twenty-third round running that the pre-flight prompted. The other five rows have never moved.
    // v4584 -- RE-TAKEN: one gate (walkerParity) joined, the same four rows by one, FORTY-FOURTH arrival,
    // twenty-fourth round running that the pre-flight prompted. The other five rows have never moved.
    // v4585 -- RE-TAKEN: one gate (redAction) joined, the same four rows by one, FORTY-FIFTH arrival,
    // twenty-fifth round running that the pre-flight prompted. The other five rows have never moved.
    // v4588 -- RE-TAKEN: one gate (fsrGPU) joined, and FIVE rows moved rather than four, because nameFirst is
    // the fifth. *** THE PRE-FLIGHT PROMPTED THREE OF THEM AND THE GATE FOUND THE FOURTH. *** recordDrift's
    // assertionShape row compares `gates` and `definesOk` and reports "1644 vs 1644, copies 1615 vs 1615"; this
    // file's own gate compares ALL NINE and went red with "DRIFTED: nameFirst 1515 -> 1516". The label on that
    // row already says "not the four this compared", so the narrowness is recorded rather than discovered -- but
    // it is the same shape v4587 found in the knowledge-index check one round earlier: a cheap pre-view that
    // answers a smaller question than the gate it previews, read as though it answered the same one.
    // v4589 -- RE-TAKEN: one gate (kernelReach) joined, the same five rows by one, and the pre-flight named three
    // while the gate names all nine, the same split recorded a round ago.
    // v4590 -- RE-TAKEN: one gate (temporalGPU) joined, the same five rows by one.
    // v4592 -- RE-TAKEN: one gate (motionVectorsGPU) joined, the same five rows by one again.
    // v4593 -- RE-TAKEN: one gate (temporalRejectGPU) joined. Five rounds running, five rows by one each time.
    // v4552 -- RE-TAKEN: one gate (detourScale) joined, the same four rows by one, SIXTEENTH arrival.
    // v4554 -- RE-TAKEN: one gate (surfaceProbe) joined, the same four rows by one, SEVENTEENTH arrival.
    // v4555 -- RE-TAKEN: one gate (chunk) joined, the same four rows by one, EIGHTEENTH arrival.
    // v4556 -- RE-TAKEN: one gate (versionMarker) joined, the same four rows by one, NINETEENTH arrival.
    // v4557 -- RE-TAKEN: one gate (ritualCoherence) joined, the same four rows by one, TWENTIETH arrival.
    // v4559 -- RE-TAKEN: one gate (pipboyItems) joined, the same four rows by one, TWENTY-FIRST arrival.
    // v4560 -- RE-TAKEN: one gate (xatlasRef) joined, the same four rows by one, TWENTY-SECOND arrival.
    // v4563 -- RE-TAKEN: one gate (fluidSystem) joined, the same four rows by one, TWENTY-THIRD arrival.
    // v4564 -- RE-TAKEN: one gate (sourceExtensions) joined, the same four rows by one, TWENTY-FOURTH.
    // v4566 -- RE-TAKEN: one gate (inputSets) joined, the same four rows by one, TWENTY-FIFTH -- AND
    // distinctDefinitions MOVED for the first time in ten arrivals, 38 -> 39. The new gate spells its own
    // ok() with a default argument (`(name, cond, detail = "")`) that no existing gate uses verbatim, so it
    // is a thirty-ninth distinct text rather than a thirty-eighth copy. Worth a line: this row is the one
    // that would notice a tree drifting toward everybody inventing their own assertion helper, and every
    // previous arrival had reused one.
    // v4569 -- RE-TAKEN: one gate (exactHash) joined, the same four rows by one, TWENTY-SIXTH arrival --
    // and distinctDefinitions moved AGAIN, 39 -> 40, for the second round running after ten that did not.
    // The new gate spells `ok(n, c, d = "")` where v4566's spelled `(name, cond, detail = "")`: same shape,
    // different parameter names, so it is a fortieth distinct text. Two in a row is worth watching -- this
    // row exists to notice a tree drifting toward everybody inventing their own assertion helper.
    // v4572 -- RE-TAKEN for one new gate, tools/ship/recordShape-selfcheck.mjs: gates 1616 -> 1617,
    // usesOk 1595 -> 1596, definesOk 1587 -> 1588, nameFirst 1488 -> 1489. distinctDefinitions holds
    // at 40 -- the new gate uses the ok(name, cond, detail) shape already counted, which is the
    // point of that row: a gate adding a FORTY-FIRST spelling of the same idea is the thing worth
    // noticing, and this one does not.
    // v4572b -- RE-TAKEN for tools/ship/recordProvenance-selfcheck.mjs: 1617 -> 1618 and the three
    // rows that follow a gate by one. distinctDefinitions holds at 40 for the second round running.
    // v4573 -- RE-TAKEN for tools/ship/importClosure-selfcheck.mjs: 1618 -> 1619 and the three rows
    // that follow a gate by one. distinctDefinitions holds at 40 for the THIRD round running.
    // v4575 -- RE-TAKEN for physics/render/conductorFresnel-selfcheck.mjs: 1619 -> 1620 and the three
    // rows that follow a gate by one. distinctDefinitions holds at 40 for the FOURTH round running,
    // and this one is a render gate rather than a tools/ship one, which is the harder case for it.
    // v4576 -- RE-TAKEN for tools/ship/recordTier-selfcheck.mjs: 1620 -> 1621 and the three rows that
    // follow a gate by one. distinctDefinitions holds at 40 for the FIFTH round running.
    // v4577 -- RE-TAKEN for physics/raceKnob-selfcheck.mjs: 1621 -> 1622 and the three rows that follow a
    // gate by one. distinctDefinitions holds at 40 for the SIXTH round running, and this gate is in physics/
    // rather than tools/ship/ -- it lives beside its module on purpose, because registryOrphans derives an
    // instrument's module from its gate path.
    // v4577 -- RE-TAKEN for physics/raceKnob-selfcheck.mjs: 1621 -> 1622.
    // v4579 -- RE-TAKEN for tools/ship/starField-selfcheck.mjs: 1622 -> 1623 and the three rows that follow a
    // gate by one. distinctDefinitions holds at 40 for the SEVENTH round running.
    // v4580 -- RE-TAKEN for tools/ship/skyStars-selfcheck.mjs: 1623 -> 1624 and the three rows that follow a
    // gate by one. distinctDefinitions holds at 40 for the EIGHTH round running.
    // v4582 -- RE-TAKEN for tools/ship/zipWriter-selfcheck.mjs: 1624 -> 1625 and the three rows that follow a
    // gate by one. NOT THIS ROUND'S GATE -- it arrived on main in commit c3f1fecb (the release zip's pure-Node
    // writer) and is re-taken here because that commit and this one merged, and the tree has to be green for
    // whichever lands second. distinctDefinitions holds at 40 for the NINTH round running.
    // 2026-09-14 -- RE-TAKEN after a prior session fixed dozens of gates across the tree, adding 25 gates
    // (1625 -> 1650) between this record and the tree: usesOk 1604 -> 1629, definesOk 1596 -> 1621,
    // nameFirst 1497 -> 1522 -- the same three-rows-move-together pattern every earlier arrival showed, now
    // scaled up because many gates landed instead of one. distinctDefinitions ALSO moved, 40 -> 41: one of
    // the new definitions is not verbatim-identical to an existing one, so it is a forty-first distinct text
    // rather than reuse. importsOk, condFirst, unknownSignature and suspects held at 0, 91, 16 and 0 --
    // verified against a fresh `census()` run (node -e importing tools/ship/assertionShape.mjs) before this
    // edit, independent of the failing gate's own printed numbers.
    // v4622 -- RE-TAKEN: 1650 -> 1656 (usesOk 1629 -> 1635, definesOk 1621 -> 1627, nameFirst 1522 -> 1528),
    // the same three-rows-move-together pattern, six gates landing across this branch's own unshipped rounds
    // since the record above was taken -- tools/ship/ffmpegWasmBridge-selfcheck.mjs is this round's own; the
    // other five arrived in earlier rounds on the same branch. condFirst, unknownSignature, suspects and
    // distinctDefinitions held at 91, 16, 0 and 41 -- verified against a fresh census() run, independent of
    // the failing gate's own printed numbers.
    // v4584 -- RE-TAKEN on the tree merged with main at v4583 (this history diverged from the branch above at
    // 1625): one gate (fleetRouting) joined, the same four rows by one.
    // v4585 -- RE-TAKEN: one gate (labHome) joined, the same four rows by one.
    // v4586 -- RE-TAKEN: one gate (labKnobs) joined, the same four rows by one.
    // v4587 -- RE-TAKEN with the three sibling gates of the v4586 knob modules (physics/apsidalKnob-, impactKnob-,
    // hologramKnob-selfcheck.mjs): 1628 -> 1631 gates, and usesOk, definesOk and nameFirst each by three; nothing else moved.
    // v4588 -- RE-TAKEN with the turret copilot's three gates (physics/turret-, brain/gunnerPolicy-, tools/ship/raceTurret-selfcheck.mjs):
    // 1631 -> 1634 gates, and usesOk, definesOk and nameFirst each by three; nothing else moved.
    // v4589 -- RE-TAKEN: one gate (tools/ship/carViews-selfcheck.mjs) joined, the same four rows by one.
    // v4590 -- RE-TAKEN: one gate (physics/slick-selfcheck.mjs) joined, the same four rows by one.
    // v4591 -- RE-TAKEN: one gate (world/buildingTopple-selfcheck.mjs) joined, the same four rows by one.
    // v4592 -- RE-TAKEN: one gate (physics/spellAmmo-selfcheck.mjs) joined, the same four rows by one.
    // v4622-merge -- RE-TAKEN on this branch's actual merge of origin/main: the two histories above are BOTH
    // real, diverged at 1625, and this round's own merge joins them -- so the final reading is neither one
    // alone but a fresh census() over the merged tree: 1656 -> 1669, usesOk 1635 -> 1648, definesOk 1627 ->
    // 1640, nameFirst 1528 -> 1541 -- the same three-rows-move-together pattern. importsOk, condFirst,
    // unknownSignature, suspects and distinctDefinitions held at 0, 91, 16, 0 and 41.
    // v4623 -- RE-TAKEN 1669 -> 1670 for tools/ship/murmurKit-selfcheck.mjs, the kit's gate. usesOk,
    // definesOk and nameFirst move with it, which is the same three-rows-together pattern the note above
    // records: one new gate that names its subject first is counted by all four.
    // v4626 -- RE-TAKEN 1670 -> 1671 for tools/ship/murmurSpecies-selfcheck.mjs.
    // v4630 -- RE-TAKEN 1671 -> 1672 for tools/ship/murmurSpecies2-selfcheck.mjs, the species gate split
    // off BEFORE the fifth species would have crossed the budget. tools/ship/murmurSpeciesFrames.mjs is a
    // MODULE and not a gate, so it moves runtimeGap's file count by two and this one by one.
    // v4632 -- RE-TAKEN 1672 -> 1674 for TWO gates: tools/ship/murmurSpecies3-selfcheck.mjs (opal and abyss)
    // and tools/ship/murmurSpecies4-selfcheck.mjs (droplet, split out of gate two in the same round because
    // its swell pair cost a paired 206-287 ms against a 3,000 ms ceiling). The second was NOT a new subject:
    // its five rows moved out of tools/ship/murmurSpecies2-selfcheck.mjs, so the tree gained one gate FILE
    // and no new rows -- which is exactly the kind of move that makes a count of gates and a count of claims
    // disagree, and is why this record carries both.
    // v4634 -- RE-TAKEN 1674 -> 1675 for tools/ship/murmurSpecies5-selfcheck.mjs, carrying nebula and
    // tempest. ONE gate for TWO species, which is the shape murmur's own pairing makes possible: the two
    // files call a byte-identical kit set and every row in the gate is a comparison between them.
    // v4636 -- RE-TAKEN 1675 -> 1677 for TWO gates: tools/ship/murmurSpecies6-selfcheck.mjs (fathom) and
    // tools/ship/murmurSpecies7-selfcheck.mjs (geode). TWO gates for TWO species where the round before
    // managed one for two, and the difference is arithmetic rather than temperament: nebula and tempest
    // share a compiled shader's worth of subject matter, while fathom's rows need a three-species ridge
    // control and geode's need a travelling foil, so the pair written as one gate came in at 5,064 ms
    // against a 3,000 ms budget. Trimming the control from ten species to five landed at 3,499 and to four
    // at 3,161 -- still over. THE COUNT OF GATES AND THE COUNT OF SUBJECTS DISAGREE HERE FOR A REASON THE
    // BUDGET DECIDED, which is the same reason v4632's droplet split made them disagree the other way.
    // v4637 -- RE-TAKEN 1677 -> 1679 for TWO gates: tools/ship/murmurSpecies8-selfcheck.mjs (arc) and
    // tools/ship/murmurSpecies9-selfcheck.mjs (sol). TWO GATES FOR TWO SPECIES AGAIN, and again the split is
    // arithmetic: written as one, the pair's first draft of the arc half alone already ran 3,030 ms against a
    // 3,000 ms ceiling. THE TWO SHARE MORE MACHINERY THAN ANY PAIR YET -- sol.ts says its prominences are
    // "solved the way arc's filament is", and the closed-form tube they both call moved into the kit as
    // mhTube this round -- and they still could not share a gate, because what a gate costs is COMPILES and
    // FRAMES, not source lines. The count of gates and the count of shared code disagree here in the
    // opposite direction from v4632's droplet split, which is the third distinct way this record has watched
    // those two numbers come apart.
    // v4638 -- RE-TAKEN 1679 -> 1681 for tools/ship/murmurSpecies10-selfcheck.mjs (aura) and …Species11
    // (flux). A FOURTH consecutive round of two gates for two species -- and the FIRST where the pair was
    // never going to fit in one for a reason other than the budget: the two gates measure along DIFFERENT
    // AXES. aura's rows integrate over the whole interior (a sum and two percentiles); flux's read the frame
    // ROW BY ROW, because its whole claim is vertical. Sharing a file would have meant sharing frames, and
    // frames chosen for one axis are the wrong frames for the other -- which is the same lesson the
    // not-graded note in …Species11 records from the other side.
    // v4639 -- RE-TAKEN 1681 -> 1683 for tools/ship/murmurSpecies12-selfcheck.mjs (duet) and …Species13
    // (chorus). SIXTEEN of murmur's eighteen species are now ported and graded, across THIRTEEN species
    // gates -- and the count of gates has exceeded the count of PAIRS for five rounds running, because since
    // v4636 no two species have shared one. The reason has changed each time (compiles, then frames, then
    // measurement axes) and the record keeps both numbers for that reason.
    // v4641 -- RE-TAKEN 1685 -> 1687 for tools/ship/murmurLive-selfcheck.mjs and …Live2-selfcheck.mjs. The
    // PAIR count does not move with them and that is the point of keeping both numbers: these two gates have
    // one subject between them -- mh_live arriving in the picture -- and they are two files only because four
    // species in one gate measured 2,772 ms against a 3,000 ms ceiling. A count of gates has never been a
    // count of claims, and here it is not a count of subjects either, in the opposite direction to v4640's.
    // v4640 -- RE-TAKEN 1683 -> 1685 for tools/ship/murmurSpecies14-selfcheck.mjs (prism) and …Species15
    // (helix). *** WITH THESE TWO ALL EIGHTEEN OF murmur-web's SPECIES ARE PORTED AND GATED, across fifteen
    // species gates and one kit gate. *** And the last pair is the one where this record's two counts finally
    // say something uncomfortable: FOUR of that pair's rows are not four claims about shaders. Two grade the
    // CONSTANT TABLES and say so in their own titles, because sabotaging the shaders left them green. A count
    // of gates has never been a count of claims; this is the first round where it is not even a count of
    // SUBJECTS, and the gates carry that in their text rather than in this note alone.
    // v4644 -- RE-TAKEN 1687 -> 1689 for tools/ship/murmurIgnite-selfcheck.mjs and …Ignite2-selfcheck.mjs.
    // The SAME shape as v4641's two: one subject -- the SUCCESS flash arriving in pixels -- split across two
    // files because a species costs about 195 ms and four of them would have crossed the 3,000 ms ceiling.
    // What is different this round is that the split carries a claim rather than only a cost: the sibling
    // holds the two heroes whose SUCCESS is NOT the common case, so the pair is "the rule and the
    // exceptions" and reads as two subjects even though it is gating one term.
    // *** v4645 -- RE-DERIVED AT THE main MERGE, which is the only honest way to take this table. *** The two
    // lines re-took it independently: main's rounds through v4644 and the fsr line's five unshipped rounds,
    // each note correct for a tree holding its own new gates and NEITHER correct for the tree holding both.
    // 1689 -> 1751, and the same four rows move together by exactly 62 -- gates, usesOk, definesOk, nameFirst
    // -- because 62 gates arrived and every one of them uses the tree's own assertion shape. THE FOUR THAT DID
    // NOT MOVE ARE THE READING: distinctDefinitions holds at 41, condFirst at 91, unknownSignature at 16 and
    // suspects at 0, so not one of the 62 invented a forty-second spelling of ok(). That is what this census
    // is for, and it is why the row compares all nine rather than the headline.
    // *** RE-TAKEN AT THE MERGE OF origin/claude/exported-functions-mesh-render-exui0d INTO v4697, AND AGAIN
    // NEITHER SIDE'S NUMBER WAS RIGHT -- the v4645 and v4667 lesson a third time. *** This line carried 1775;
    // that branch carried 1856; the merged tree is the union and is neither. Both re-take histories are kept
    // below because each records which gates moved which rows. READ THE LABELS WITH CARE: that branch never
    // bumped ENGINE_VERSION, so its v4646-v4773 labels COLLIDE with this line's v4647-v4679 -- two different
    // "v4647" notes about two different gates. They are that branch's round names, not this tree's versions.
    // ---- this line (main, through v4697) ----
    // *** v4647 -- RE-DERIVED AFTER THIS SESSION'S OWN SIX GATES, AND THE SIGNATURE IS THE ONE ABOVE AGAIN. ***
    // adapterRecord, capsuleSettle, colliderFromGLB, dxcResolve, ensureDxc and failLines arrived across the
    // v4646-v4647 rounds. The same four rows move together by exactly 6 -- gates, usesOk, definesOk,
    // nameFirst -- and THE FOUR READING ROWS DO NOT MOVE AT ALL: distinctDefinitions holds at 41, condFirst
    // at 91, unknownSignature at 16, suspects at 0. So not one of the six invented a forty-second spelling
    // of ok(), which is the thing this census is actually for.
    //
    // *** AND THE ROUNDS THAT ADDED THEM NEVER LOOKED. *** This row was red on BOTH boxes when a full verify
    // was finally run: red here, and red in Keith's gen-9 sweep, where the drift pre-flight named it in so
    // many words -- "assertionShape census: gates 1751 vs 1756". The gates were added one round at a time,
    // each round running the gates it touched, and nothing ran the census that counts them. That is what a
    // pre-flight is for and it only helps somebody who runs it.
    // *** v4647e -- FIVE FILES STOPPED BEING UNREADABLE, WHICH IS THE REPAIR'S WHOLE MEASURABLE EFFECT. ***
    // signatureOf matched only `const|let ok = (a, b` and never the `function ok(a, b)` declaration, so five
    // files carrying perfectly ordinary helpers classified as UNKNOWN. unknownSignature 16 -> 11, of which
    // four are condFirst (91 -> 95) and one nameFirst (1629 -> 1630).
    //
    // IT WAS HARMLESS UNTIL THIS ROUND AND THEN IT WAS NOT. While every shape needed a string literal in the
    // first slot, scanning an unknown file under the wrong order found nothing. boolAsName is a claim about
    // WHICH SLOT holds the condition, so on ev/esFlight3dMath-selfcheck.mjs -- `function ok(cond, msg)`, read
    // as nameFirst -- it reported every CORRECT call as a swap. Found by this gate on the new shape's first
    // live run, and the shape now refuses to run at all on an unknown signature.
    // *** v4647g -- RE-TAKEN, AND FOR THE FIRST TIME IN FIFTEEN ARRIVALS IT IS condFirst THAT MOVED. ***
    // tools/ship/cliArgs-selfcheck.mjs joined: gates 1757 -> 1758, usesOk 1736 -> 1737, definesOk 1728 ->
    // 1729 as usual -- but nameFirst HELD at 1630 and condFirst went 95 -> 96, because the new gate defines
    // `const ok = (c, name, detail)`. Every note above this one says "the same four rows by one" and names
    // nameFirst as the fourth; this arrival is the counter-example those notes were waiting for, and the
    // census reported it without being asked. That is exactly what the five steady rows exist to do: say
    // that a gate turned up written in a DIFFERENT shape. distinctDefinitions, unknownSignature, importsOk
    // and suspects did not move, so the new file is the minority shape and not a new shape.
    //
    // It is left in that shape deliberately. 96 files is a live population, SHAPE.stringAsCondition covers
    // the swap under condFirst, and rewriting a file to make a census duller is the wrong direction.
    // v4647p -- RE-TAKEN: tools/ship/sweepRotation-selfcheck.mjs joined. gates/usesOk/definesOk by one and
    // nameFirst by one -- the ordinary shape, and the counter-example to v4647g's condFirst arrival two
    // rounds ago. The other five rows did not move.
    // *** v4667 -- RE-TAKEN AT THE MERGE, AND NEITHER SIDE'S NUMBER WAS RIGHT. *** Both lines re-took this
    // census over their own tree while the other was adding gates, so HEAD carried 1762 and origin/main
    // carried its own figure, and the merged tree is neither -- it is the union. A merge that picked a side
    // here would ship a census of half a tree under a whole tree's name. Re-derived below over the merged
    // tree; both re-take histories are kept because each one records which gates moved which rows.
    // ---- this branch's line ----
    // v4663 -- RE-TAKEN: tools/ship/wasmTeardown-selfcheck.mjs joined. gates/usesOk/definesOk by one and
    // nameFirst by one -- the ordinary shape again, and the round that added it converted 48 OTHER gates'
    // last line from process.exit() to process.exitCode without moving a single row here, which is the
    // reassuring half: this census is about how a gate ASSERTS, and how it leaves is not that.
    // v4664 -- RE-TAKEN: tools/ship/thrownRow-selfcheck.mjs joined. The ordinary four by one again.
    // v4666 -- RE-TAKEN: tools/ship/declaredCost-selfcheck.mjs joined. The ordinary four by one, again.
    // ---- the murmuration line ----
    // v4650 -- RE-TAKEN 1759 -> 1760 for tools/ship/murmurTempo-selfcheck.mjs. ONE gate, not the pairs the
    // last three orb rounds added, and the reason is the shape of what it grades: mh_live, mh_state and the
    // SUCCESS shell each needed species RENDERED to be graded, and a species is one WGSL compile, which is
    // what forced those rounds into two files apiece. This one's subject is a NUMBER the host computes, so
    // three of its four sections are pure CPU and the fourth renders two species to turn seconds into light.
    // v4653 -- RE-TAKEN 1760 -> 1762 for tools/ship/murmurDrive-selfcheck.mjs and …Drive2-selfcheck.mjs.
    // A PAIR AGAIN, and for the third time in the orb arc the split was forced by the clock rather than by
    // the subject: five species measured 4,307 ms against a 3,000 ms ceiling, three measured 2,772 -- the
    // exact figure at which tools/ship/murmurLive-selfcheck.mjs was split, for the recorded reason that 8%
    // of margin is over once a contended sweep's 10% is allowed for -- and two measure about 2,300. What is
    // different this time is that the pair carries a real division of subject as well: one gate holds a
    // GEOMETRY claim graded in f64 and the other holds the half a frame can actually show.
    // v4654 -- RE-TAKEN 1762 -> 1763 for tools/ship/murmurClock-selfcheck.mjs. ONE gate, not the pairs the
    // last three orb rounds needed, and the reason is the same one murmurTempo had: the subject is a NUMBER
    // the host computes, so three of its four sections are pure CPU and the fourth renders a single species.
    // A round whose claim is arithmetic does not pay a WGSL compile per species to make it.
    // v4655 -- RE-TAKEN 1763 -> 1764 for tools/ship/murmurClock2-selfcheck.mjs. A PAIR after all, and the
    // clock forced it exactly as it forced the last three: the subject needs THREE species rendered (nebula
    // and tempest share a builder, flux, helix) because the three clocks this round repaired do not live on
    // one body, and three WGSL compiles measure 3,056-3,242 ms on this box against a murmurKit that measures
    // 2,705 here and is RECORDED at 2,035 -- a box drift of 1.33, so about 2,300-2,440 recorded, under the
    // 2,772 at which this tree splits. Putting them in murmurClock instead would have added those three
    // compiles to its existing one and gone over the 3,000 ms ceiling, which does not make a gate slow, it
    // makes it not run.
    // v4656 -- RE-TAKEN 1764 -> 1765 for tools/ship/murmurGesture-selfcheck.mjs. ONE gate again, and the
    // clock allowed it: three species RENDERED is the same three compiles murmurClock2 pays, and the CPU
    // half was brought under the line by MEMOISING the state walks two sections both wanted -- 3,519 ms to
    // 3,135 on this box, which against a murmurKit measuring 2,861 here and RECORDED at 2,035 (drift 1.41)
    // is about 2,230 recorded. Computing the same 21 walks twice was a tenth of the budget spent on
    // arithmetic already done, which is a cheaper thing to find than a second gate file.
    // v4658 -- RE-TAKEN 1765 -> 1766 for tools/ship/murmurComplete-selfcheck.mjs. ONE gate, and it renders
    // FOUR species of the seven the round touched: each is a WGSL compile, seven measured 4,373 ms against a
    // 3,000 ms ceiling and four measure 2,969. The three left out are not dropped -- arc and aura are carried
    // by the source census in section 3, and opal was already moving before this round because it has an
    // ignition shell. What the four are chosen FOR is stated where they are listed: the two largest gains,
    // the one overshoot, and the species carrying both shapes at once.
    // v4659 -- RE-TAKEN 1766 -> 1767 for tools/ship/murmurIgniteAxis-selfcheck.mjs. A SECOND gate for the
    // same signal rather than more rows in murmurComplete's, and the clock decided it: that gate renders
    // four species at 2,969 ms and these are four more, which is four more WGSL compiles and would have put
    // one file over the 3,000 ms ceiling. The split is also the subject's: one gate holds the flash's effect
    // on light that is ALREADY THERE and the other holds the figure it sends TRAVELLING.
    // v4660 -- RE-TAKEN 1767 -> 1768 for tools/ship/murmurIgniteFour-selfcheck.mjs. A THIRD ignition gate,
    // and the reason is the subject rather than the clock this time: v4659's four figures are ONE shape on
    // four axes and share a table, while these four are four different shapes -- a von Mises going round
    // aura, a sequence of windows down fathom's shells, a flat lift on geode with no sweep in it, and a
    // trail decay on comet that adds no light at all. Four shapes in one gate is four sets of rows that
    // share nothing; putting them in the axis gate would also have been four more WGSL compiles on a file
    // already measuring 2,736 ms. This one measures 2,690 with its four species.
    // v4667 -- RE-TAKEN OVER THE MERGED TREE: gates 1768 -> 1771, usesOk 1747 -> 1750, definesOk 1739 ->
    // 1742, nameFirst 1640 -> 1643. The union of two lines that had each re-taken over their own tree --
    // +3 gates from this branch (wasmTeardown, thrownRow, declaredCost) on top of the murmuration line's
    // count, and the ordinary four-by-one shape three times over. condFirst and unknownSignature held.
    // v4677 -- RE-TAKEN 1771 -> 1773. TWO gates, and THE RECORD CAUGHT ITS OWN ROUND'S OMISSION: v4676 added
    // tools/ship/cloneProvision-selfcheck.mjs and did NOT re-take this, so the tree shipped one gate ahead of
    // the record and this line was already red at b826aea8 before v4677 touched anything. v4677 adds
    // tools/ship/exitBusy-selfcheck.mjs. Both move gates/usesOk/definesOk/nameFirst by one each and move
    // nothing else -- the same four rows, for the twenty-somethingth consecutive arrival, which is what keeps
    // the other five rows worth comparing. THE DRIFT WAS NOT A FOREIGN BRANCH'S: both gates are this session's,
    // and the honest reading is that the previous round forgot the step, not that someone else moved the tree.
    // v4678 -- RE-TAKEN 1773 -> 1774 for tools/ship/deadlineLeak-selfcheck.mjs. ONE gate, and the same four rows
    // by one each: gates, usesOk, definesOk, nameFirst. The other five held, as they have through every arrival.
    // v4679 -- RE-TAKEN 1774 -> 1775 for tools/ship/boxTimings-selfcheck.mjs. ONE gate, the same four rows by
    // one each, the other five unmoved -- the shape that says the patterns discriminate rather than track size.
    // ---- the exported-functions-mesh-render branch (labels are that branch's, see above) ----
    // ITS FOUR "HELD" ROWS ARE THE PRE-v4647e FIGURES (condFirst 91, unknownSignature 16) because that branch
    // never had this line's `function ok(...)` repair to signatureOf; over the merged tree the repair applies
    // to its gates too, and none of its 105 arrivals changed signature under it -- all read nameFirst either way.
    // v4646 -- 1751 -> 1752 for render/objectMotionGPU-selfcheck.mjs, the arc's object-aware motion vectors.
    // One gate, and the four rows that move together move by exactly one again -- gates, usesOk, definesOk,
    // nameFirst -- while distinctDefinitions holds at 41, condFirst at 91, unknownSignature at 16 and suspects
    // at 0. It is a gate under render/ rather than tools/ship/, which is where this census's walk has found
    // most of its population, and it spells ok() the same way anyway: the shape is the tree's, not a folder's.
    // v4647 -- 1752 -> 1753 for render/temporalLockGPU-selfcheck.mjs, the runner for the temporal arc's last
    // six kernels. One gate, the same four rows moving by one, and the other four holding: distinctDefinitions
    // 41, condFirst 91, unknownSignature 16, suspects 0. Two rounds running under render/ rather than
    // tools/ship/ and no forty-second spelling of ok() either time.
    // v4648 -- 1753 -> 1754 for render/visibilityGPU-selfcheck.mjs, the id buffer's producer. Third round
    // running under render/ and the same four rows move by one while the other four hold, which is now the
    // shape this census reports rather than a coincidence: distinctDefinitions 41, condFirst 91,
    // unknownSignature 16, suspects 0.
    // v4649 -- 1754 -> 1755 for tools/ship/fsrPageObjects-selfcheck.mjs, fsr.html's object-motion camera,
    // split out of fsrPageDevice-selfcheck for the sweep budget. Same four rows by one; the other four hold.
    // v4650 -- 1755 -> 1756 for render/edgeReveal-selfcheck.mjs, the explanation of v4649's alternation.
    // Four rows by one, four hold. Fourth round running with that shape.
    // v4651 -- 1756 -> 1757 for tools/ship/constantRows-selfcheck.mjs, the census of rows that cannot fail.
    // Fifth round running with the same four rows moving by one. THIS ONE IS A SIBLING OF THIS FILE: both
    // walk every gate and read its ok() calls -- this census asks what SHAPE the call has, that one asks
    // whether its condition can be influenced by anything in the tree.
    // v4654 -- 1757 -> 1758 for tools/ship/runnerCallers-selfcheck.mjs, the census of compute runners that
    // only a gate imports. Sixth round running with the same four rows moving by one and the other four held.
    // v4657 -- 1758 -> 1759 for render/reactiveGPU-selfcheck.mjs, the factor pass's third input.
    // v4661 -- 1759 -> 1760 for tools/ship/fsrPageClocks-selfcheck.mjs, the scene clock and the history's age.
    // v4664 -- 1760 -> 1761 for render/dilateGPU-selfcheck.mjs, FSR2's dilated depth and motion.
    // v4673 -- 1763 -> 1764 for render/opticalFlow-selfcheck.mjs, FSR3's first pass.
    // v4672 -- 1762 -> 1763 for tools/ship/fsr2Coverage-selfcheck.mjs, the FSR2 pass census.
    // v4668 -- 1761 -> 1762 for render/luminancePyramid-selfcheck.mjs, FSR2's luminance pyramid. nameFirst
    // bumped in the SAME edit this time, which it was not at v4661 or v4664.
    // Seventh round running with the same four rows by one and the other four held -- and this round bumped
    // THREE of the four on its first pass and shipped the fourth only because the gate went red on it.
    // nameFirst is the one a hand-edit forgets: it is the shape count, not a gate count, so nothing about
    // "I added one gate" reminds you of it. *** AND v4664 FORGOT IT AGAIN, THREE ROUNDS AFTER THIS
    // SENTENCE WAS WRITTEN. *** Same field, same verify, same repair. Twice now the pre-flight passed and
    // this row caught it, which is the division of labour working and is also the reason the sentence is
    // not enough on its own. The pre-flight cannot see it either -- recordDrift compares four
    // fields and this row compares all nine, which is exactly why that row says so in its own text.
    // v4676 -- 1764 -> 1765 for render/flowReconcile-selfcheck.mjs, FSR3's reconciliation of the two motion
    // fields. Eighth consecutive round with the same four rows moving by exactly one and the other four
    // held. nameFirst bumped in the same edit, unprompted, which is the third round in a row it has been --
    // so the note above has stopped describing the failure and started describing the habit that replaced it.
    // v4677 -- 1765 -> 1766 for render/frameInterp-selfcheck.mjs, the first generated frame in this tree.
    // Ninth round running with the same four rows by one and the other four held.
    // v4678 -- 1766 -> 1767 for render/holeFill-selfcheck.mjs. Tenth round running with the same four rows
    // by one and the other four held.
    // v4681 -- 1767 -> 1768 for tools/ship/fsrPageGen-selfcheck.mjs, FSR3's frame generation on the page.
    // Eleventh round running with the same four rows by one and the other four held.
    // v4683 -- 1768 -> 1769 for tools/ship/fsrPageField-selfcheck.mjs, the fifth page gate. Twelfth round
    // running with the same four rows by one and the other four held.
    // v4684 -- 1769 -> 1771 for tools/ship/pairedStats-selfcheck.mjs and tools/ship/fsrPageConfirm-selfcheck.mjs.
    // TWO gates in one round, so the four rows move by TWO and not by one -- the first time in thirteen rounds
    // that the step is not exactly one, and it is stated here so the pattern's break is not read as a slip.
    // v4685 -- 1771 -> 1772 for render/flowReconcileGPU-selfcheck.mjs, FSR3's reconciliation on the device.
    // v4686 -- 1772 -> 1773 for render/frameInterpGPU-selfcheck.mjs, frame generation on the device.
    // v4687 -- 1773 -> 1774 for render/holeFillGPU-selfcheck.mjs, the hole filler on the device. Fifteenth
    // round running with the same four rows moving together; the only round that broke the pattern was v4684,
    // which added two gates and moved them by two, and said so here rather than letting the step look like a slip.
    // v4690 -- 1774 -> 1775 for render/genGate-selfcheck.mjs, the learned gate's apparatus. Sixteenth round
    // running with the same four rows moving together.
    // v4691 -- 1775 -> 1776 for tools/ship/genGateMeasure-selfcheck.mjs, the pre-registered held-out test.
    // v4693 -- 1776 -> 1777 for tools/ship/genGateCalibrate-selfcheck.mjs, the operating-point test.
    // v4696 -- 1777 -> 1778 for tools/ship/genGateTransfer-selfcheck.mjs, the round where a control fired.
    // v4697 -- 1778 -> 1779 for tools/ship/fsrContent-selfcheck.mjs, the census of what fsr.html's seven scenes
    // actually contain. Seventeenth round running with the same four rows moving together by one.
    // v4698 -- 1779 -> 1780 for tools/ship/foldStats-selfcheck.mjs, the seven-fold statistic gated on synthetic
    // data in its pre-registration's round. Eighteenth round running with the four rows moving together by one.
    // v4699 -- 1780 -> 1781 for tools/ship/genGateFoldsMeasure-selfcheck.mjs, H4's measurement re-derived from its
    // committed data. Nineteenth round running with the four rows moving together by one.
    // v4701 -- 1781 -> 1782 for tools/ship/genGateAbsoluteMeasure-selfcheck.mjs, H5 re-derived from its committed
    // data. (v4700 added no gate and held the four rows, so this is the twentieth round of the pattern, not the
    // twenty-first.)
    // v4702 -- 1782 -> 1783 for tools/ship/genGateRule-selfcheck.mjs, the parameter-free rule gated on synthetic frames.
    // v4703 -- 1783 -> 1784 for tools/ship/genGateRuleMeasure-selfcheck.mjs, H6 re-derived from the two caches.
    // v4704 -- 1784 -> 1785 for tools/ship/genGateVerdicts-selfcheck.mjs, the page's verdict table graded and driven.
    // v4705 -- 1785 -> 1786 for tools/ship/frameGate-selfcheck.mjs, the frame-level question's statistic and harvest.
    // v4706 -- 1786 -> 1787 for tools/ship/frameGateMeasure-selfcheck.mjs, H7 re-derived and C12 re-harvested.
    // v4707 -- 1787 -> 1788 for tools/ship/frameHoles-selfcheck.mjs, H8's statistic on synthetic frames.
    // v4708 -- 1788 -> 1789 for tools/ship/frameHolesMeasure-selfcheck.mjs, H8 re-derived and C12 re-harvested.
    // v4709 -- 1789 -> 1790 for tools/ship/frameHoled-selfcheck.mjs, H9's statistic and C21, the ratio proven honoured.
    // v4710 -- 1790 -> 1791 for tools/ship/frameHoledMeasure-selfcheck.mjs, H9 re-derived with C12 and C21 on its cells.
    // v4711 -- 1791 -> 1792 for tools/ship/frameVertical-selfcheck.mjs, the slab's new direction proven and H10 declared.
    // v4712 -- 1792 -> 1793 for tools/ship/frameVerticalMeasure-selfcheck.mjs, H10 re-derived with C12 and C22 on its cell.
    // v4713 -- 1793 -> 1794 for tools/ship/frameVerdicts-selfcheck.mjs, H7-H10 as the page states them, graded and driven.
    // v4714 -- 1794 -> 1795 for tools/ship/frameGain-selfcheck.mjs, H11's document, score and statistic, no declared data.
    // v4715 -- 1795 -> 1796 for tools/ship/frameGainMeasure-selfcheck.mjs, H11 re-derived with C12 and C23 on both cells.
    // v4716 -- 1796 -> 1797 for tools/ship/frameReverse-selfcheck.mjs, H12's and H13's document and statistic, no declared data.
    // v4717 -- 1797 -> 1798 for tools/ship/frameReverseMeasure-selfcheck.mjs, H12 and H13 re-derived with C12 and C24.
    // v4718 -- 1798 -> 1799 for tools/ship/frameSway-selfcheck.mjs, the page's new slab path proven and H14 declared on it.
    // v4719 -- 1799 -> 1800 for tools/ship/frameSwayMeasure-selfcheck.mjs, H14 re-derived with C25, C26 and C12.
    // v4720 -- 1800 -> 1801 for tools/ship/frameSwayRep-selfcheck.mjs, H15's document, statistic and C26, no declared data.
    // v4721 -- 1801 -> 1802 for tools/ship/frameSwayRepMeasure-selfcheck.mjs, H15 re-derived with C25, C26 and C12.
    // v4722 -- 1802 -> 1803 for tools/ship/frameDisagree-selfcheck.mjs, H16's document, signal and qualifier, no declared data.
    // v4723 -- 1803 -> 1804 for tools/ship/frameDisagreeMeasure-selfcheck.mjs, H16 re-derived with C25, C26 and C12.
    // v4726 -- 1804 -> 1805 for fx/fsr/fsrTsl-selfcheck.mjs, FSR1 as TSL nodes held to fx/fsr/fsr.js on both of three's backends.
    // v4727 -- 1805 -> 1806 for render/temporalTsl-selfcheck.mjs, the temporal chain's inputs for a three.js scene held to motionVectorsCPU and objectMotionCPU.
    // v4730 -- 1806 -> 1808 for render/temporalClipTsl-selfcheck.mjs and render/temporalLockTsl-selfcheck.mjs, the depth clip and the lock ring split out of render/temporalTsl-selfcheck.mjs when it passed the 20 s cap.
    // v4731 -- 1808 -> 1811 for render/reactiveTsl-selfcheck.mjs, fx/fsr/fsrTemporalTsl-selfcheck.mjs and fx/fsr/fsrTemporalQuality-selfcheck.mjs -- the reactive mask, FSR2's composition over three.js, and what it buys.
    // v4732 -- 1811 -> 1812 for fx/fsr/fsrTemporalLocks-selfcheck.mjs -- what FSR2's lock life and clamp relaxation buy a three.js scene, measured through the driver on both backends.
    // v4733 -- 1812 -> 1814 for fx/fsr/fsrTemporalHalf-selfcheck.mjs and fx/fsr/fsrTemporalHalfQuality-selfcheck.mjs -- FSR2's chain at the half precision it ships with: the stall derived, the composition at half, and what half costs.
    // v4734 -- 1814 -> 1815 for render/shaderRound-selfcheck.mjs -- every round() in a shipped shader, each with a verdict, after the fourth tie-to-even divergence.
    // v4735 -- 1815 -> 1816 for fx/fsr/fsrTemporalLockGhost-selfcheck.mjs -- FSR2's default locks on a pixel-scale texture under a moving occluder: the ghost is real with the clamp alone, and both masks remove it.
    // v4736 -- 1816 -> 1817 for render/frameInterpTsl-selfcheck.mjs -- FSR3's frame generation for a three.js scene begins: the splat as a depth-tested draw and the warp, held to interpolateFrameCPU exactly.
    // v4737 -- 1817 -> 1818 for render/holeFillTsl-selfcheck.mjs -- the holes of a generated frame filled as TSL, fillHolesCPU exactly, and the whole splat-fill-warp against interpolateFrameCPU({ fill }).
    // v4738 -- 1818 -> 1819 for fx/fsr/fsrFrameGen-selfcheck.mjs -- FSR3's frame generation driver on a three.js scene against a frame rendered at the midpoint, a cross-fade and a repeated frame.
    // v4739 -- 1819 -> 1820 for tools/ship/pageShot-selfcheck.mjs -- a three.js page shot presented on WebGPU on this box, against the flags that lose the device.
    // v4740 -- 1820 -> 1821 for render/opticalFlowTsl-selfcheck.mjs -- FSR3's optical flow for a three.js scene: the luma pyramid and the block matcher as TSL, the same vector as opticalFlowCPU at every graded block.
    // v4741 -- 1821 -> 1823 for render/flowReconcileTsl-selfcheck.mjs and fx/fsr/fsrFrameGenFlow-selfcheck.mjs -- the reconciliation as TSL, per block and per pixel, and what it buys a generated frame.
    // v4742 -- 1823 -> 1824 for fx/fsr/fsr3Tsl-selfcheck.mjs -- FSR3's frame generation on FSR2's upscaled frames, against a frame rendered at the midpoint.
    // v4743 -- 1824 -> 1826 for render/framePacer-selfcheck.mjs and fx/fsr/fsr3Pacing-selfcheck.mjs -- when each frame is shown: FSR3's half-way frame against timed generation, in ms and in dB.
    // v4744 -- 1826 -> 1827 for fx/fsr/fsrFrameGenArc-selfcheck.mjs -- motion on the arc for frame generation, and the chord-vs-arc error measured before it was built.
    // v4745 -- 1827 -> 1828 for fx/fsr/fsrFrameGenScene-selfcheck.mjs -- shadows, a reflection and a HUD drawn by three.js, between two frames: the still-surface margin and FSR3's UI composition.
    // v4746 -- 1828 -> 1830 for render/flicker-selfcheck.mjs and fx/fsr/fsrFlicker-selfcheck.mjs -- flicker between real and generated frames: the measure, and FSR3 against native frames.
    // v4747 -- 1830 -> 1831 for fx/fsr/fsr3Late-selfcheck.mjs -- a late real frame through FSR3 and the pacer on the device.
    // v4748 -- 1831 -> 1833 for render/flowCost-selfcheck.mjs and fx/fsr/fsrFlowCost-selfcheck.mjs -- what the optical flow reads, and the device's time held to it.
    // v4750 -- 1833 -> 1834 for fx/fsr/fsrFrameGenWorld-selfcheck.mjs -- a still surface judged in the world, under a panning camera.
    // v4751 -- 1834 -> 1835 for fx/fsr/fsr3Hold-selfcheck.mjs -- FSR3 holding the two newest pairs through a late frame.
    // v4752 -- 1835 -> 1836 for fx/fsr/fsrFrameGenParticles-selfcheck.mjs -- particles through the generator, instanced and in one buffer.
    // v4753 -- 1836 -> 1837 for fx/fsr/fsrFlowGrid-selfcheck.mjs -- the optical flow with each level on its own block grid, in the generator.
    // v4755 -- 1837 -> 1838 for fx/fsr/fsrFrameGenUi-selfcheck.mjs -- a translucent, moving UI over a generated frame.
    // v4756 -- 1838 -> 1839 for fx/fsr/fsr3LiveClock-selfcheck.mjs -- FSR3 paced on requestAnimationFrame's own timestamps.
    // v4757 -- 1839 -> 1840 for render/temporalTslMeshes-selfcheck.mjs -- skinned and morphed meshes and an orthographic camera through the motion stage.
    // v4758 -- 1840 -> 1841 for fx/fsr/fsrFlowSeed-selfcheck.mjs -- the optical flow seeded with the application's vectors, in the generator.
    // v4759 -- 1841 -> 1842 for fx/fsr/fsrFlowStill-selfcheck.mjs -- standing still as a flow guess, in the generator.
    // v4760 -- 1842 -> 1844 for render/translucentLayer-selfcheck.mjs and fx/fsr/fsrFrameGenTranslucent-selfcheck.mjs -- translucent things as a layer drawn at t.
    // v4761 -- 1844 -> 1845 for render/temporalTslZoo-selfcheck.mjs -- BatchedMesh, sprites, and meshes sharing one program through the motion stage.
    // v4762 -- 1845 -> 1846 for render/temporalTslCompute-selfcheck.mjs -- particles a compute pass moves, through the motion stage.
    // v4763 -- 1846 -> 1847 for tools/ship/threeUpstream-selfcheck.mjs -- the three.js bug-report drafts, held to their reproductions.
    // v4764 -- 1847 -> 1848 for tools/ship/realGpuRun-selfcheck.mjs -- the FSR gates on a real GPU, and a report that names it.
    // v4765 -- 1848 -> 1849 for fx/fsr/fsrFrameGenBackdrop-selfcheck.mjs -- what reads the frame behind it, drawn over the generated frame.
    // v4766 -- 1849 -> 1850 for tools/ship/fsrThreeWorld-selfcheck.mjs -- the demo page showing what the recent rounds took, wired and presented.
    // v4767 -- 1850 -> 1851 for fx/fsr/fsrFrameGenLayerCost-selfcheck.mjs -- what the translucent layer costs, and one quad in place of a geometry pass.
    // v4768 -- 1851 -> 1852 for fx/fsr/fsrFlowRetry-selfcheck.mjs -- the flow's blocks the window did not explain, searched again wider.
    // v4769 -- 1852 -> 1853 for fx/fsr/fsrFrameGenReach-selfcheck.mjs -- where the flow lost to the vectors on pans: holes left black, and a fill that reaches 16.
    // v4770 -- 1853 -> 1854 for render/temporalTslNodes-selfcheck.mjs -- sprites turned by a node, sized points on a sprite, and a position node over skins and morphs.
    // v4772 -- 1854 -> 1855 for render/temporalTslMany-selfcheck.mjs -- the motion stage past 1024 instances: the previous matrices a texture.
    // v4773 -- 1855 -> 1856 for tools/ship/threeUpstreamPaths-selfcheck.mjs -- the three.js patches on the paths their drafts' reproductions skip.
    // AT THE MERGE -- RE-DERIVED BY RUNNING census() OVER THE MERGED TREE, not by adding the two notes up,
    // and the two agree exactly, which is the check: gates 1775 -> 1880, usesOk 1754 -> 1859, definesOk
    // 1746 -> 1851, nameFirst 1647 -> 1752 -- this line's figures plus that branch's 105 gates (all new files,
    // none overlapping this line's 24 since the merge base, every one nameFirst under the repaired
    // signatureOf). The rows that did not move are this line's: distinctDefinitions 41, condFirst 96,
    // unknownSignature 11, suspects 0. So that branch's 91/16 were the old classifier's reading, not a
    // disagreement about the tree, and none of its hundred and five invented a forty-second spelling of ok().
    // v4778 -- AT THE RTX MERGE, RE-DERIVED BY RUNNING census() OVER THE MERGED TREE: gates 1880 -> 1925, usesOk
    // 1859 -> 1904, definesOk 1851 -> 1896 -- that line's 45 gates, all new files. nameFirst 1752 -> 1796 (+44) and
    // condFirst 96 -> 97 (+1): tools/ship/gltfConformance-selfcheck.mjs defines `ok = (c, m)` and calls it that way
    // throughout, so it is the forty-second distinct spelling (41 -> 42) and it is self-consistent, which is what the
    // suspects row (still 0) asks. unknownSignature holds at 11.
    // v4778 -- 1925 -> 1926 for tools/ship/fsrCaches-selfcheck.mjs -- the FSR caches in their own folder, out of the
    // release zip, installable on request. usesOk 1904 -> 1905, definesOk 1896 -> 1897, nameFirst 1796 -> 1797; the
    // rest hold (measured with census()).
    // Round A (the camera boom) -- 1926 -> 1927 for camera/cameraBoom-selfcheck.mjs. usesOk 1905 -> 1906, definesOk
    // 1897 -> 1898, nameFirst 1797 -> 1798, the same four rows by one; the rest hold (measured with census(), and the
    // gate's own drift row named exactly these four).
    // the lock-sums round -- 1927 -> 1929 for render/temporalLockSums-selfcheck.mjs and render/temporalLockSumsTsl-selfcheck.mjs.
    // usesOk, definesOk and nameFirst each by two; the rest hold (the gate's own drift row named exactly these four).
    // the splat-collision round -- 1929 -> 1930 for tools/ship/splatVoxelWorld-selfcheck.mjs. usesOk, definesOk and
    // nameFirst each by one; the rest hold (the gate's own drift row named exactly these four).
    // v4779 -- 1880 -> 1881 for render/temporalTslCoverage-selfcheck.mjs -- the motion field where three draws: cut-outs, back faces, hidden, culled, grown.
    // v4809 -- 1881 -> 1882 for render/threeWorkarounds-selfcheck.mjs -- the engine's two ways around r186's issues 17 and 18, held on both backends.
    // v4819 -- AT THE MERGE OF THE TWO LINES, RE-DERIVED BY RUNNING census() OVER THE MERGED TREE: main's 1930 plus the
    // exported-functions line's two gates since the v4777 split (render/temporalTslCoverage-selfcheck.mjs, render/threeWorkarounds-
    // selfcheck.mjs) -- gates, usesOk, definesOk and nameFirst each by two; the other five rows hold (the gate's drift row named these four).
    // the lockstep round (v4822) -- main's 1932 -> 1934 for brain/raceLockstep-selfcheck.mjs and tools/ship/lockstepRelay-selfcheck.mjs. usesOk, definesOk and
    // nameFirst each by two; the rest hold (the gate's own drift row named exactly these four).
    // v4824 -- 1934 -> 1935 for ui/pick-selfcheck.mjs, the npc audit's target-scoring utility held to the hand-written loop. usesOk,
    // definesOk and nameFirst each by one; the rest hold (the gate's own drift row named exactly these four).
    // v4826 -- 1935 -> 1937 for tools/ship/flakeProbe-selfcheck.mjs and tools/ship/stableWrite-selfcheck.mjs. usesOk, definesOk and nameFirst each by two; the rest hold
    // (the gate's own drift row named exactly these four).
    // v4827 -- 1937 -> 1939 for brain/roster-selfcheck.mjs and brain/racePlay-selfcheck.mjs. usesOk, definesOk and nameFirst each by two; the rest hold (the drift row named exactly these four).
    // v4830 -- 1940 -> 1942 for brain/pilotRoster-selfcheck.mjs and brain/pilot6dofPolicy-selfcheck.mjs, over v4829's murmurParity-selfcheck.mjs (1939 -> 1940). usesOk, definesOk and nameFirst each by two; the rest hold (the drift row named exactly these four).
    // v4831 -- 1942 -> 1944 for tools/ship/publishHygiene-selfcheck.mjs and tools/ship/brainStages-selfcheck.mjs. usesOk, definesOk and nameFirst each by two; the rest hold (the drift row named exactly these four).
    // v4834 -- 1944 -> 1945 for tools/ship/reportFresh-selfcheck.mjs. usesOk, definesOk and nameFirst each by one; the rest hold (the drift row named exactly these four).
    // BVH-CSG round 9 (branch claude/shader-porting-swek-ozgvb0, at its merge onto main's v4831) -- 1944 -> 1945 for
    // physics/mesh/triArrangement-selfcheck.mjs. usesOk, definesOk and nameFirst each by one; the rest hold (census() over the merged tree).
    // RE-DERIVED at this branch's merge of main's v4834 -- 1946: both lines' 1945 counted one new gate each (reportFresh on main,
    // triArrangement here), so census() over the merged tree reads 1946; usesOk, definesOk and nameFirst likewise one above either side.
    // v4835 -- 1945 -> 1946 for tools/ship/afterVerdict-selfcheck.mjs, on main. usesOk, definesOk and nameFirst each by one.
    // v4837 -- 1946 -> 1949 for this round's tools/ship/poolWatch-selfcheck.mjs, tools/ship/sysLagReading-selfcheck.mjs and tools/ship/train6dofPilot-selfcheck.mjs (v4836 added no gate file). usesOk, definesOk and nameFirst each by three more; the rest hold (the drift row named exactly these four).
    // the denoiser arc, round 1 -- 1930 -> 1931 for brain/conv2d-selfcheck.mjs. usesOk, definesOk and nameFirst each by
    // one; the rest hold (the gate's own drift row named exactly these four).
    // the denoiser arc, round 2 -- 1931 -> 1937 for the six gates of render/denoiseScenes, denoiseFilter, denoiseStats,
    // denoiseNet, denoiseStudy and brain/convNet. usesOk, definesOk and nameFirst each by six; the rest hold.
    // the denoiser arc, round 4 -- 1937 -> 1938 for render/denoiseTemporal-selfcheck.mjs. usesOk, definesOk and nameFirst
    // each by one; the rest hold (the gate's own drift row named exactly these four).
    // the denoiser arc, round 6 -- 1938 -> 1939 for render/denoiseMask-selfcheck.mjs. usesOk, definesOk and nameFirst each
    // by one; the rest hold (the gate's own drift row named exactly these four).
    // the denoiser arc, round 7 -- 1939 -> 1940 for render/denoiseCache-selfcheck.mjs. usesOk, definesOk and nameFirst each
    // by one; the rest hold (the gate's own drift row named exactly these four).
    // the denoiser arc, round 9 -- 1940 -> 1941 for render/denoisePool-selfcheck.mjs. usesOk, definesOk and nameFirst each
    // by one; the rest hold (the gate's own drift row named exactly these four).
    // the denoiser arc, round 12 -- 1941 -> 1942 for render/denoiseDevice-selfcheck.mjs. usesOk, definesOk and nameFirst
    // each by one; the rest hold (the gate's own drift row named exactly these four).
    // the denoiser arc, round 12 again -- 1942 -> 1943 for render/denoiseTiming-selfcheck.mjs, the rig's timing; the same four.
    // the denoiser arc, round 14 -- 1943 -> 1944 for render/denoiseCompile-selfcheck.mjs, where the native time goes; the same four.
    // v4838 -- THE DENOISER ARC'S MERGE: main's 1949 plus the arc's fourteen gates since the v4818 split, RE-DERIVED BY RUNNING census() OVER THE MERGED TREE:
    // gates, usesOk, definesOk and nameFirst each by fourteen (1949 -> 1963, 1928 -> 1942, 1920 -> 1934, 1820 -> 1834); the other rows hold.
    // v4840 -- and this line's wasmDoors-selfcheck.mjs (the computed-door census, split out of wasmTeardown-selfcheck at step 4b):
    // gates, usesOk, definesOk and nameFirst each by one more.
    // v4842 -- MAIN'S v4838 (THE DENOISER ARC) MERGED WITH THIS LINE'S v4838-v4841: RE-DERIVED by census() over the merged tree.
    // v4848 -- brain/shipCollision6dof-selfcheck.mjs: gates, usesOk, definesOk and nameFirst each by one more (1968 -> 1969, 1947 -> 1948, 1939 -> 1940, 1839 -> 1840); nothing else moved.
    // v4849 -- tools/ship/tacticsTrain-selfcheck.mjs: gates, usesOk, definesOk and nameFirst each by one more (1969 -> 1970, 1948 -> 1949, 1940 -> 1941, 1840 -> 1841); nothing else moved.
    // v4851 -- render/denoiseDevice-selfcheck.mjs's ok() now RETURNS its verdict (round 19 collects each set's K0 rows to say
    // whether every one was green, section 66's condition 1), a new spelling of the same definition: distinctDefinitions 42 -> 43;
    // nothing else moved.
    // v4854 -- tools/ship/threeTextureBarrier-selfcheck.mjs: gates, usesOk, definesOk and nameFirst each by one more (1970 -> 1971,
    // 1949 -> 1950, 1941 -> 1942, 1841 -> 1842); the rest hold.
    // v4857 -- tools/ship/strandCensus-selfcheck.mjs: gates, usesOk, definesOk and condFirst each by one (1971 -> 1972, 1950 -> 1951,
    // 1942 -> 1943, 97 -> 98), and distinctDefinitions 43 -> 44: its ok(c, msg, detail = "") prints the PASS rows with their detail,
    // which the tree's one (c, m, d) spelling does not. The rest hold.
    // v4866 -- physics/mechanics/flightModel6dof-selfcheck.mjs: gates, usesOk, definesOk and nameFirst each by one (1972 -> 1973, 1951 -> 1952, 1943 -> 1944, 1842 -> 1843); it spells ok(name, cond, detail) like the tree's majority.
    // v4867 -- four new gates (brain/autopilotFlight-selfcheck.mjs, brain/flightTask-selfcheck.mjs, brain/pilotFlightPolicy-selfcheck.mjs, tools/ship/flightPage-selfcheck.mjs), each spelling ok(name, cond, detail) like the tree's majority: gates, usesOk, definesOk and nameFirst each by four (1973 -> 1977, 1952 -> 1956, 1944 -> 1948, 1843 -> 1847).
    // v4868 -- one new gate (render/denoiseUpscale-selfcheck.mjs, the denoiser arc's round 26), spelling ok(name, cond, detail) like the tree's majority: gates, usesOk, definesOk and nameFirst each +1.
    // v4869 -- two new gates (tools/ship/trainFlightPilot-selfcheck.mjs and brain/pilotFlightTrain-selfcheck.mjs), each spelling ok(name, cond, detail): gates, usesOk, definesOk and nameFirst each by two (1978 -> 1980, 1957 -> 1959, 1949 -> 1951, 1848 -> 1850, on top of the denoiser's v4868); nothing else moved.
    // v4870 -- three new gates (brain/pilotFlightMlp-selfcheck.mjs, brain/pilotFlightGpu-selfcheck.mjs, tools/ship/trainFlightPilotGpu-selfcheck.mjs), each spelling ok(name, cond, detail): gates, usesOk, definesOk and nameFirst each by three (1980 -> 1983, 1959 -> 1962, 1951 -> 1954, 1850 -> 1853); nothing else moved.
    // v4874 -- twenty-two new gates, each spelling ok(name, cond, detail) like the tree's majority, so gates, usesOk, definesOk and nameFirst each move by twenty-two (1983 -> 2005, 1962 -> 1984, 1954 -> 1976, 1853 -> 1875); nothing else moved. They are the unnumbered line's: ai-bridge/tools/roundhouseRoutes-selfcheck.mjs, brain/{battleshipFight,bomberFight,dogfightArena,dogfightTask,dogfightTrain,seatGunnerMlp,seatGunnerPolicy,spaceArena}-selfcheck.mjs, physics/mechanics/{bomber,capitalShip,flightGuns,froudeScale,gunSeats}-selfcheck.mjs, render/{flightViews,renderNow}-selfcheck.mjs and tools/ship/{battleshipPage,bomberPage,dogfightPage,trainDogfightPilot,trainDogfightPilotShipped,trainSeatGunner}-selfcheck.mjs.
    // v4875 -- seventeen new gates (the submarine line), each spelling ok(name, cond, detail) like the tree's majority: gates, usesOk, definesOk and nameFirst each move by seventeen (2005 -> 2022, 1984 -> 2001, 1976 -> 1993, 1875 -> 1892).
    // v4877 -- twelve gates (the rotorcraft branch), eleven of them spelling ok(name, cond, detail) like the tree's majority and one condFirst: gates 2022 -> 2034, usesOk 2001 -> 2013, definesOk 1993 -> 2005, nameFirst 1892 -> 1903, condFirst 98 -> 99.
    // v4878 -- one new gate (physics/mesh/triArrangement-selfcheck.mjs, the BVH-CSG round 9 branch), spelling ok(name, cond, detail): gates 2034 -> 2035, usesOk 2013 -> 2014, definesOk 2005 -> 2006, nameFirst 1903 -> 1904.
    // v4879 -- six new gates (the BVH-CSG arc: blastEngine, exactArrangement, exactPredicates, implicitPoints, manifoldAudit, triContact), each spelling ok(name, cond, detail): gates 2035 -> 2041, usesOk 2014 -> 2020, definesOk 2006 -> 2012, nameFirst 1904 -> 1910; distinctDefinitions 44 -> 45 (one of the six defines its own ok()).
    // v4880 -- one new gate (tools/ship/oceanSpikePage-selfcheck.mjs, the ocean spike), spelling ok(label, cond, note) like the tree's majority: gates 2041 -> 2042, usesOk 2020 -> 2021, definesOk 2012 -> 2013, nameFirst 1910 -> 1911.
    // v4880 -- the orrery-seeded merge: twelve gates, each spelling ok(name, cond, detail): gates 2042 -> 2054, usesOk 2021 -> 2033, definesOk 2013 -> 2025, nameFirst 1911 -> 1923 (read off the code, not typed).
    // v4881 -- one new gate (physics/ocean/oceanSurface-selfcheck.mjs, the CPU sea), spelling ok(name, cond, detail): gates 2054 -> 2055, usesOk 2033 -> 2034, definesOk 2025 -> 2026, nameFirst 1923 -> 1924 (read off the code).
    // v4883 -- two new gates (world/oceanWater-selfcheck.mjs and tools/ship/oceanDefaultPage-selfcheck.mjs, the default water), each spelling ok(name, cond, detail) or ok(label, cond, note): gates 2055 -> 2057, usesOk 2034 -> 2036, definesOk 2026 -> 2028, nameFirst 1924 -> 1926 (read off the code).
    // v4884 -- five new gates from the long-silence branch (corroborationSubmit, deviceReport, sensitivitySweep, deferralCensus, zoomBlurExact), each spelling ok(name, cond, detail): gates 2057 -> 2062, usesOk 2036 -> 2041, definesOk 2028 -> 2033, nameFirst 1926 -> 1931 (read off the code).
    // v4891 -- two new gates (render/denoiseUpscaleGPU-selfcheck.mjs and render/denoiseTemporalUpscale-selfcheck.mjs, the denoiser arc), each spelling ok(label, cond, note): gates 2070 -> 2072, usesOk 2049 -> 2051, definesOk 2041 -> 2043, nameFirst 1939 -> 1941; the reading rows held.
    // v4895 -- 20 net new gates from the snow/sea round (21 added, triArrangement-selfcheck removed with the snapped arrangement): gates 2074 -> 2094, usesOk 2053 -> 2073, definesOk 2045 -> 2065, nameFirst 1943 -> 1963 (read off the code).
    // v4896 -- ten new gates (the five snowGpu split gates, snowReadings, truncationGuard, tvPackages, tvDebloat, swekTvLauncher), each spelling ok(name, cond, detail): gates 2094 -> 2104, usesOk 2073 -> 2083, definesOk 2065 -> 2075, nameFirst 1963 -> 1973 (read off the code). THE RECORD CAUGHT ONE OF MY OWN: tools/ship/headlessGpu-selfcheck.mjs, whose ok() takes the condition first, got the v4896 reading() row written label-first -- a string in the condition slot, true always, so the row passed whatever reading() did; the arguments are swapped and the row now tests (suspects stays 0).
    // v4897 -- nine new gates (autoScale, deformTexture, presentScale, snowAblate, snowCoarse, snowFrameTiming, snowGpuScale, snowHoist, flightCamera), each spelling ok(name, cond, detail): gates 2104 -> 2113, usesOk 2083 -> 2092, definesOk 2075 -> 2084, distinctDefinitions 45 -> 46 (one of them spells its own ok), nameFirst 1973 -> 1982 (read off the code).
    // The unnumbered line (the version is chosen at ship time) -- twenty new gates, each spelling ok(name, cond, detail): gates 2104 -> 2124, usesOk 2083 -> 2103, definesOk 2075 -> 2095, nameFirst 1973 -> 1993 (read off the code); nothing else moved. They are brain/{autopilotDrone,autopilotJet,dogfightTournament,droneTask,jetFight,jetLeagueSets,pilotDroneMlp,pilotDronePolicy,pilotJetMlp,pilotJetPolicy,pilotSubFish}-selfcheck.mjs, physics/mechanics/{atmosphereISA,multirotorModel6dof}-selfcheck.mjs, tools/{fishCaveExport,fishCircuit}-selfcheck.mjs and tools/ship/{tournamentDogfight,tournamentDogfightShipped,trainDogfightLeague,trainDronePilot,trainSubPilot}-selfcheck.mjs.
    // SABOTAGED, restored: each of the four numbers moved by one in turn (gates 2123, usesOk 2102, definesOk 2095, nameFirst 1991 at the nineteen-gate reading) -> RED every time, naming the row (DRIFTED: gates 2122 -> 2123, and the same for the other three).
    // And one more gate on the same line, tools/fishInputSide-selfcheck.mjs (the input side of the fish cells), spelling ok(name, cond, detail): gates 2124 -> 2125, usesOk 2103 -> 2104, definesOk 2095 -> 2096, nameFirst 1993 -> 1994 (read off the code, the four rows of the gate named them all).
    // And one more, tools/fishHmi-selfcheck.mjs (the hindbrain-circuit extraction), spelling ok(name, cond, detail): gates 2125 -> 2126, usesOk 2104 -> 2105, definesOk 2096 -> 2097, nameFirst 1994 -> 1995 (read off the code: the gate defines ok(n, c, d) once and every row names first).
    // And two more, brain/pilotSubCircuit-selfcheck.mjs (the circuit-only submarine pilot and its controls) and tools/ship/trainSubCircuits-selfcheck.mjs (the family trainer and the pre-registered verdict), each defining ok(n, c, d) once and naming first: gates 2126 -> 2128, usesOk 2105 -> 2107, definesOk 2097 -> 2099, nameFirst 1995 -> 1997 (read off the code).
    // And one more, tools/subDropout-selfcheck.mjs (the compass dropout), defining ok(n, c, d) once and naming first: gates 2128 -> 2129, usesOk 2107 -> 2108, definesOk 2099 -> 2100, nameFirst 1997 -> 1998 (read off the code).
    // And one more, tools/flyCx-selfcheck.mjs (the fly heading loop from the hemibrain export), defining ok(n, c, d) once and naming first: gates 2129 -> 2130, usesOk 2108 -> 2109, definesOk 2100 -> 2101, nameFirst 1998 -> 1999 (read off the code).
    // And two more, brain/pilotSubCircuitState-selfcheck.mjs (the stateful reservoir pilot) and tools/ship/trainSubState-selfcheck.mjs (the rung 4a study library and its command), each defining ok(n, c, d) once and naming first: gates 2130 -> 2132, usesOk 2109 -> 2111, definesOk 2101 -> 2103, nameFirst 1999 -> 2001 (read off the code: the gate reported exactly these four drifting).
    // And one more, tools/subNavigator-selfcheck.mjs (the dead-reckoning navigator and the rung 4a reference arm), defining ok(n, c, d) once and naming first: gates 2132 -> 2133, usesOk 2111 -> 2112, definesOk 2103 -> 2104, nameFirst 2001 -> 2002 (read off the code: the gate reported exactly these four drifting).
    // v4898 -- the merged tree: the beauty-pass round's nine gates (v4897 -- 2104 -> 2113, counted on the branch before the merges), this round's four (flightMap, channelFeed, channelPage, bridgeBase) and the fish and submarine lines' gates, each spelling ok(name, cond, detail): gates 2133 -> 2146, usesOk 2112 -> 2125, definesOk 2104 -> 2117, distinctDefinitions 45 -> 46 (one of the nine spells its own ok), nameFirst 2002 -> 2015 (read off the code).
    // v4901 -- the Sea OGRE round on the merged tree (the FSR4 branch and the rung 4a line included): gates 2146 -> 2170, usesOk 2125 -> 2149, definesOk 2117 -> 2141, distinctDefinitions 46 -> 47, nameFirst 2015 -> 2039, read off the code's own report.
    // v4904 -- one more, physics/mechanics/subNeeds-selfcheck.mjs (the submarine's needs and limits), defining ok(l, c, n) once and naming first: gates 2170 -> 2171, usesOk 2149 -> 2150, definesOk 2141 -> 2142, nameFirst 2039 -> 2040, read off the code's own report.
    // v4905 -- seven more, the survey run, the piece 4 pilot, the rung 4a v4 and v5 libraries and the piece 4 trainer, each defining ok(name, cond, detail) once and naming first: gates 2171 -> 2178, usesOk 2150 -> 2157, definesOk 2142 -> 2149, nameFirst 2040 -> 2047, read off the code's own report.
    // v4906 -- ten more, the advisor chip, its study, the recorded-decision seat, the live adapter, the local-model tool, the browser-gates installer, the language-model audit, the vestibular extraction, pilot and trainer, each defining ok(name, cond, detail) once and naming first: gates 2178 -> 2188, usesOk 2157 -> 2167, definesOk 2149 -> 2159, nameFirst 2047 -> 2057, read off the code's own report.
    // the FSR4 branch's rounds 70-76 merged over v4908 -- three gates main did not have (render/learnedUpscaleTemporal-selfcheck.mjs, render/denoiseLearnedUpscaleGPU-selfcheck.mjs, render/temporalLive-selfcheck.mjs), each ok(n, c, d) or ok(label, cond, detail): gates 2188 -> 2191, usesOk 2167 -> 2170, definesOk 2159 -> 2162, nameFirst 2057 -> 2060, read off the code.
    // v4910 -- twelve gates (the sub-model swap's three, the capability map, the Round 6-10 pair each: residualAdvisor, trainResidual, constShift, tunedRule, tuneRule, tuneWide, stationResidual, stationRound), each defining ok(n, c, d) or ok(name, cond, detail) once: gates 2191 -> 2203, usesOk 2170 -> 2182, definesOk 2162 -> 2174, distinctDefinitions 47 -> 49, nameFirst 2060 -> 2064, unknownSignature 11 -> 19, read off the code's own report. ELEVEN rows of render/subModelsCore-selfcheck.mjs and one of subModels3d-selfcheck.mjs had passed ok(name, () => ...) (a function in the condition slot, which the tool reads as always truthy even though that file's ok() invoked it): written as invoked IIFEs now, suspects held at 0.
    // v4911 -- five more, the planner seat, its audit library, the replication, the perturbed twin and the tolerance sweep, each defining ok(n, c, d) once and naming first: gates 2203 -> 2208, usesOk 2182 -> 2187, definesOk 2174 -> 2179, nameFirst 2064 -> 2069.
    // rounds 77-78 (sections 176-179) merged over v4911 -- one gate main did not have, render/movingScenes-selfcheck.mjs, defining ok(n, c, d) once and naming first: gates 2208 -> 2209, usesOk 2187 -> 2188, definesOk 2179 -> 2180, nameFirst 2069 -> 2070, read off the code's own report.
    // backlog denoise-framegen-page-chain -- one more, render/frameGenChainLive-selfcheck.mjs, defining ok(n, c, d) once and naming first: gates 2209 -> 2210, usesOk 2188 -> 2189, definesOk 2180 -> 2181, nameFirst 2070 -> 2071, read off the code's own report.
    // the render upscaler switch -- one more, ui/upscalerSwitch-selfcheck.mjs, defining ok(n, c, d) once and naming first: gates 2210 -> 2211, usesOk 2189 -> 2190, definesOk 2181 -> 2182, nameFirst 2071 -> 2072, read off the code's own report.
    // 2026-11-05 -- THE MERGE OF FOUR LINES AND THIS ROUND'S OWN GATES: 72 gates more than the last recorded tree (the 75 added since v4911 less three renamed or removed by the merges), each defining ok(n, c, d) once and naming first, read off the code's own report: gates 2211 -> 2283, usesOk 2190 -> 2262, definesOk 2182 -> 2254, nameFirst 2072 -> 2144; condFirst, distinctDefinitions and unknownSignature did not move.
    // 2026-11-08 -- THE MERGE OF TWO CHATS' BRANCHES (v4913): 62 gates more, each defining ok(n, c, d) once and naming first: gates 2283 -> 2345, usesOk 2262 -> 2324, definesOk 2254 -> 2316, nameFirst 2144 -> 2206, read off the code's own report (condFirst 99 and unknownSignature 19 did not move).
    // v4922 -- five gates of this round (brain/lesion, brain/lesionFlyCx, brain/reservoirGpu, tools/ship/lesionLeftSide, tools/subReservoirV6), each defining ok(n, c, d) once and naming first: gates 2345 -> 2350, usesOk 2324 -> 2329, definesOk 2316 -> 2321, nameFirst 2206 -> 2211, read off the code's own census (condFirst 99, distinctDefinitions 49 and unknownSignature 19 did not move).
    // v4926 -- 28 gates of this round (the route solver and studies, FOLLOW-UP 10, the GPU switch, the space and backlog items), each defining ok(n, c, d) once and naming first: gates 2350 -> 2378, usesOk 2329 -> 2357, definesOk 2321 -> 2349, nameFirst 2211 -> 2239, read off the code's own census (condFirst 99, distinctDefinitions 49 and unknownSignature 19 did not move).
    // v4927 -- the submarine duel series of claude/fish-vestibular-helper: 23 gates, each defining ok(n, c, d) once and naming first: gates 2378 -> 2401, usesOk 2357 -> 2380, definesOk 2349 -> 2372, nameFirst 2239 -> 2262, read off the code's own census (condFirst 99, distinctDefinitions 49 and unknownSignature 19 did not move).
    // 2026-11-19 -- one gate, tools/ship/circuitBias-selfcheck.mjs (Needs Round 38), defining ok(n, c, d) once and naming first: gates 2378 -> 2379, usesOk 2357 -> 2358, definesOk 2349 -> 2350, nameFirst 2239 -> 2240 on this branch before the v4927 merge, read off the code's own census (nothing else moved).
    // 2026-11-19 -- two gates, tools/ship/ruleMove-selfcheck.mjs and circuitRetrain-selfcheck.mjs (Needs Rounds 39 and 40), each defining ok(n, c, d) once and naming first: gates 2379 -> 2381, usesOk 2358 -> 2360, definesOk 2350 -> 2352, nameFirst 2240 -> 2242, read off the code's own census (nothing else moved).
    // v4928 -- MERGED with v4927 (23 gates): main's 2401 plus this branch's three (circuitBias, ruleMove, circuitRetrain) = 2404, usesOk 2383, definesOk 2375, nameFirst 2265, read off the code's own census.
    // v4929 -- seven gates (tools/flyCx-selfcheck's neighbours unchanged; new: render/advisorTrace, render/subAquariumCaptain, brain/subStations, brain/stationsTask, brain/subStationsNavSonar, brain/duelStationsTask, brain/courierTask), each defining ok(n, c, d) once and naming first: gates 2404 -> 2411, usesOk 2383 -> 2390, definesOk 2375 -> 2382, nameFirst 2265 -> 2272, read off the code's own census.
    // v4930 -- the merge of v4929 into this line: three gates of this line beside v4929's seven (tools/ship/circuitRetrain2-selfcheck.mjs, spaceDoctrineStudy-selfcheck.mjs, plannerCircuit-selfcheck.mjs), each defining ok(n, c, d) once and naming first: gates 2411 -> 2414, usesOk 2390 -> 2393, definesOk 2382 -> 2385, nameFirst 2272 -> 2275, read off the gate.
    // v4931 -- three gates (brain/breachCourierTask, brain/learnedCaptain, brain/learnedCourier: stations rounds 7, 8 and 11), each defining ok(n, c, d) once and naming first: gates 2414 -> 2417, usesOk 2393 -> 2396, definesOk 2385 -> 2388, nameFirst 2275 -> 2278, read off the code's own census.
    // v4932 -- nine gates in (the branch claude/inspiring-mayer-9mdcut's seven: brain/crabMlg1, flyEmdLplc2Gf, flyGfLoomModel, gfGain, oppLoom, stealthLoomStimuli, stealthMotion; and render/subAquarium3dDark, render/subAquariumKinds) and two out (render/subAquarium3dNav and render/subAquariumLabel, whose code the merge replaced), each defining ok(n, c, d) once and naming first: gates 2417 -> 2424, usesOk 2396 -> 2403, definesOk 2388 -> 2395, nameFirst 2278 -> 2285, read off the code's own census.
    // v4933 -- +106 gates, the round since v4932 (the PlayCanvas line's, the duel studies', the fly pathways') plus main's two restored at the ship (tools/ship/takeEvadeSeat-selfcheck.mjs and
    // tools/ship/gpuTimer-selfcheck.mjs, which this round's same-named gates had replaced and which were given back their names): every one defines and uses ok() name-first, so usesOk,
    // definesOk and nameFirst each rose by the same 106; distinctDefinitions, condFirst and unknownSignature held. Read off the gate.
    // v4934 -- +79 gates, this branch's navigation and head-to-head rounds meeting main at the merge: every one defines and uses ok() name-first, so usesOk, definesOk and nameFirst each rose by the same 79; distinctDefinitions, condFirst and unknownSignature held. Read off the gate.
    // round 86 (section 192) on the merged tree -- one more, render/countDenoiser-selfcheck.mjs, defining ok(n, c, d) once and naming first: gates 2345 -> 2346, usesOk 2324 -> 2325, definesOk 2316 -> 2317, nameFirst 2206 -> 2207, read off the code's own report.
    // 2026-11-27 -- +72 gates, the publish merge of the open branches (the fly rounds, the space doctrine and rock nav rounds, series B's follow-ups 13-15, the
    // denoiser's rounds 84-88, the sea lighting and USDZ export): usesOk +66, definesOk +68, nameFirst +66, and distinctDefinitions 49 -> 52 (three ok() bodies
    // the tree had not written before); condFirst and unknownSignature held. Read off the gate's own census over the merged tree.
    // 2026-11-30 -- +21 gates, this line's rounds since the publish merge (the model swaps, the space battleship's parts map and shot origins, the glb inspector, series B's follow-ups 18-19, the LPLC2 checks
    // and population, the bomber's classes and trained gunners, stations round 23): usesOk +17, definesOk +18, nameFirst +17, and distinctDefinitions 52 -> 55 (three ok() bodies the tree had not written: the
    // ones that call a function given as the condition -- whose 81 arrow conditions were then wrapped in holds(...) so every row's condition is evaluated where it is written; suspects back to 0); condFirst and
    // unknownSignature held. Read off the gate's own census.
    // 2026-12-01 -- +1 gate, brain/flyLatticeCalibration-selfcheck.mjs (the fly's Part 46, committed at fffa29bc3 after the census above was read): it defines ok() once and names first, so usesOk,
    // definesOk and nameFirst each rose by 1; distinctDefinitions, condFirst and unknownSignature held. Left unrecorded for a day: that round's pre-filter never reached this gate; found by running it. Read off the gate.
    // 2026-12-02 -- +56 gates, the publish merge (v4937) of code-review, epic-cori, the denoiser's rounds 87-89, series B's follow-up 15 and the fly rounds:
    // usesOk +56, definesOk +40, nameFirst +40; unknownSignature 19 -> 35, and the 16 are named: epic-cori's sub-vs-ship study gates (takeSubShipArmsRace
    // 1-6, Attacker, ConvoyAttacker, ConvoySub, Hider, Kgun, Mate, Pair, PoolShip, Round6Ship, ScreenRaid) take ok from tools/ship/studyCheck.mjs's
    // checker() by destructuring (`const { ok, done } = SC.checker(...)`), a spelling signatureOf does not read; checker's ok is name-first. That branch
    // never re-took this census, so it arrived red. distinctDefinitions and condFirst held. Read off the gate's own census over the merged tree.
    // 2026-12-04 -- +29 gates, the publish merge (v4938) of ccr-ca830954 (H87, H88, the coin pusher), epic-cori's mate studies, the denoiser's rounds 89-91
    // and the fly escape and gain rounds: usesOk +29; nameFirst +12; unknownSignature 35 -> 51, the 16 being epic-cori's new takeSubShip study gates
    // (AgreeMate, FaintMate 1-2, FireHide 1-2, HardMate 1-2, HhSub 1-2, MateAbeam, MateFar, MateNear, MateStation, PairAbeam, PairMate, PairStation), which
    // take ok from studyCheck's checker() by destructuring, as the v4937 sixteen did, so definesOk is +13 not +29; condFirst 99 -> 100 and
    // distinctDefinitions 55 -> 56 are render/coinPusherSim-selfcheck.mjs, whose ok(cond, name) is a new condition-first definition. Read off the gate's own census.
    // 2026-12-06 -- +40 gates, the publish merge (v4939) of seven lines (this line's fly, stations, bomber, nav and garden rounds; code-review's fly Parts
    // 110-116; wizardly's series B 21-24; exported-functions' evade rounds and mutation harness; inspiring-mayer's von Reyn port; the denoiser's 92-93):
    // usesOk +40; definesOk +28; nameFirst +28; unknownSignature 51 -> 63 and distinctDefinitions 56 -> 57; condFirst held. Read off the gate's own census.
    // 2026-12-08 -- +1 gate, ai-bridge/pdfExtractBridge-selfcheck.mjs (the PDF Extract page), which defines its own name-first ok():
    // usesOk, definesOk and nameFirst +1 each; the rest held. Read off the gate's own census.
    // 2026-12-09 -- +1 gate, tools/ship/serverZoom-selfcheck.mjs, which defines its own name-first ok(): usesOk, definesOk and
    // nameFirst +1 each; the rest held. Read off the gate's own census.
    // 2026-12-08 -- +1 gate, ui/dockNotify-selfcheck.mjs (the dock's cards and the peer job request waiting for approval), which defines its own name-first ok():
    // usesOk, definesOk and nameFirst +1 each; the rest held. Read off the gate's own census.
    // 2026-12-09 -- +23 gates, another chat's rounds on this branch since the dock card (b59287ad0..d65592334): the bomber series' 20 gates under
    // tools/ship/ (bomberBoomZoom, DiveShape, GunDive, JetBreak, JetClass, JetReattack, JetSecondPass, JetSlide, ReattackApproach, ReattackHeading,
    // ReattackLineup, ReattackRecord, ReattackStraight, ScaleToday, SecondPass, SecondPassAngle, SecondPassPhase, ShortDive, SyncDive, TurretReach),
    // brain/sleighRun, render/xmasPack and tools/ship/sleighPage; each defines its own name-first function ok(name, ...), so usesOk, definesOk and
    // nameFirst rose by 23 each; distinctDefinitions, condFirst and unknownSignature held. Those rounds never re-took this census, so the branch was
    // red here since the first of them landed; found by running it before Part 131's registration. Read off the gate's own census.
    // v4943 -- the merge of six chat branches and H96-H102: +61 gates, usesOk/definesOk/nameFirst +61 each, one new
    // distinct definition (57 -> 58). Read off the gate's own census, not set.
    // 2026-12-09 -- +1 gate, render/timingRule-selfcheck.mjs (section 209's timing rule), which defines its own name-first ok(name, cond, detail):
    // usesOk, definesOk and nameFirst +1 each, and that ok() is a new distinct definition (58 -> 59). Read off the gate's own census.
    // v4944 -- the merge of six chat branches with the NeDO/three/TailRemote line: +17 gates past the v4943 reading (2892 -> 2909), each defining
    // its own name-first ok(): usesOk, definesOk and nameFirst +17 each; two new distinct definitions (59 -> 61). Read off the gate's own census.
    // v4945 -- Rounds 12 to 15's gates and the merge of six more chat branches: +16 gates past the v4944 reading (2909 -> 2925), usesOk +16
    // (2878 -> 2894), definesOk +13 (2829 -> 2842), nameFirst +13 (2715 -> 2728), unknownSignature +3 (63 -> 66; I did not trace which three
    // gates they are), distinctDefinitions and condFirst unmoved (61, 100). Read off the gate's own census, not set.
    // 2026-12-14 (the fly-eye branch, claude/sweet-lovelace-8leivh, before its ship): RE-TAKEN, read off the census, not set -- the branch's 19 new gates (the fly-eye stages 2a to 2m), each using and
    // defining ok() in the name-first shape, so gates, usesOk, definesOk and nameFirst each move by exactly 19 and the other five rows not at all: 2925/2894/2842/2728 -> 2944/2913/2861/2747.
    // 2026-12-14 (2n, register 24): +1 gate, tools/ship/flyTurn-selfcheck.mjs, using and defining ok() name-first: 2944/2913/2861/2747 -> 2945/2914/2862/2748, the other five rows unmoved. Read off the census.
    // 2026-12-14 (2o, register 25): +1 gate, tools/ship/flyDelivery-selfcheck.mjs, the same shape: 2945/2914/2862/2748 -> 2946/2915/2863/2749. Read off the census.
    // 2026-12-14 (2q, register 26): +1 gate, tools/ship/flyApart-selfcheck.mjs, the same shape: 2946/2915/2863/2749 -> 2947/2916/2864/2750. Read off the census.
    // 2026-12-14 (2r, register 27): +1 gate, tools/ship/flyCadence-selfcheck.mjs, the same shape: 2947/2916/2864/2750 -> 2948/2917/2865/2751. Read off the census.
    // 2026-12-14 (2s, register 28): +1 gate, tools/ship/flyHear-selfcheck.mjs, the same shape: 2948/2917/2865/2751 -> 2949/2918/2866/2752. Read off the census.
    // 2026-12-14 (2t, register 29): +2 gates, gfx/hearSooner-selfcheck.mjs and tools/ship/flyHearEngine-selfcheck.mjs, the same shape: 2949/2918/2866/2752 -> 2951/2920/2868/2754. Read off the census.
    // 2026-12-14 (2u, register 30): +1 gate, tools/ship/flyGap-selfcheck.mjs, the same shape: 2951/2920/2868/2754 -> 2952/2921/2869/2755. Read off the census.
    // 2026-12-14 (2v, register 31): +1 gate, tools/ship/flyAtlas-selfcheck.mjs, the same shape: 2952/2921/2869/2755 -> 2953/2922/2870/2756. Read off the census.
    // 2026-12-14 (2w, register 32): +1 gate, tools/ship/flyTail-selfcheck.mjs, the same shape: 2953/2922/2870/2756 -> 2954/2923/2871/2757. Read off the census.
    // 2026-12-14 (2p, register 34): +1 gate, tools/ship/flyMany-selfcheck.mjs, the same shape: 2954/2923/2871/2757 -> 2955/2924/2872/2758. Read off the census.
    // 2026-12-14 (2x, register 35): +1 gate, tools/ship/flyLod-selfcheck.mjs, the same shape: 2955/2924/2872/2758 -> 2956/2925/2873/2759. Read off the census.
    // 2026-12-14 (2y, register 36): +1 gate, tools/ship/flySpread-selfcheck.mjs, the same shape: 2956/2925/2873/2759 -> 2957/2926/2874/2760. Read off the census.
    // 2026-12-14 (2z, register 37): +1 gate, tools/ship/flyPair-selfcheck.mjs, the same shape: 2957/2926/2874/2760 -> 2958/2927/2875/2761. Read off the census.
    // 2026-12-14 (3a, register 39): +1 gate, tools/ship/flyCard-selfcheck.mjs, the same shape: 2958/2927/2875/2761 -> 2959/2928/2876/2762. Read off the census.
    // 2026-12-14 (3b, register 40): +1 gate, tools/ship/flySched-selfcheck.mjs, the same shape: 2959/2928/2876/2762 -> 2960/2929/2877/2763. Read off the census.
    // 2026-12-14 (3c, register 41): +1 gate, tools/ship/flyHearLoop-selfcheck.mjs, the same shape: 2960/2929/2877/2763 -> 2961/2930/2878/2764. Read off the census.
    // 2026-12-14 (3d, register 42): +1 gate, tools/ship/flyDepth-selfcheck.mjs, the same shape: 2961/2930/2878/2764 -> 2962/2931/2879/2765. Read off the census.
    // 2026-12-14 (3f, register 43): +1 gate, tools/ship/flyEyeFrame-selfcheck.mjs, the same shape: 2962/2931/2879/2765 -> 2963/2932/2880/2766. Read off the census.
    // 2026-12-14 (3e, register 44): +1 gate, tools/ship/flyTrace-selfcheck.mjs, the same shape: 2963/2932/2880/2766 -> 2964/2933/2881/2767. Read off the census.
    // 2026-12-14 (3g, register 45): +1 gate, tools/ship/flySweep-selfcheck.mjs, the same shape: 2964/2933/2881/2767 -> 2965/2934/2882/2768. Read off the census.
    // 2026-12-15 (v4947, the publish merge of five chat branches): +6 gates from the merged lines, the same shape: 2965/2934/2882/2768 -> 2971/2940/2888/2774. Read off the census after the merge.
    // 2026-12-15 (v4948): +3 gates, brain/lplc2PopulationB-selfcheck.mjs, tools/ship/headToHead117-selfcheck.mjs (line B, from epic-cori) and ui/vpinballInstall-selfcheck.mjs, the same shape: 2971/2940/2888/2774 -> 2974/2943/2891/2777. Read off the census.
    // 2026-12-16 (v4949): +16 gates, three fly-escape gates (merged), headToHead125-132 and pinball 1-5, the same shape: 2974/2943/2891/2777 -> 2990/2958/2906/2792; distinctDefinitions 61 -> 62 (one new gate spells its own ok). Read off the census.
    // v4950 (the merge of origin/main and four chat branches into the fly-eye line, and its round 49 to 51 gates): +58 gates, 2990/2958/2906/2792 -> 3048/3014/2963/2848; distinctDefinitions 62 -> 65 (three new gates spell their own ok). Read off the census.
    // 2026-12-19 (Round E): +7 gates, flyBridgeSpread, flyBridgeSpreadRun, flyChainDelta, flyChainDeltaRun, pinball11, spriteStack and spriteStackRun (Rounds B to D), the same shape: 3048/3014/2963/2848 -> 3055/3021/2970/2855; distinctDefinitions 65 held. Read off recordDrift's census (gates 3055, copies 2970) and off the gate's own DRIFTED line (nameFirst 2848 -> 2855, which my first edit had not moved).
    // 2026-12-19 (Round F): +2 gates, spriteStackPersp and spriteStackScaleRun, the same shape: 3055/3021/2970/2855 -> 3057/3023/2972/2857; distinctDefinitions 65 held. Read off the gate's own DRIFTED line (gates 3055 -> 3057, usesOk 3021 -> 3023, definesOk 2970 -> 2972, nameFirst 2855 -> 2857).
    // 2026-12-19 (Round G): +1 gate, pinball12, the same shape: 3057/3023/2972/2857 -> 3058/3024/2973/2858; distinctDefinitions 65 held. Read off the gate's own DRIFTED line (gates 3057 -> 3058, usesOk 3023 -> 3024, definesOk 2972 -> 2973, nameFirst 2857 -> 2858).
    // 2026-12-19 (Rounds H and J): +4 gates, flyBridgeCold, flyBridgeColdRun, spriteStackJ and spriteStackJRun, the same shape: 3058/3024/2973/2858 -> 3062/3028/2977/2862; distinctDefinitions 65 held. Read off the gate's own DRIFTED line (gates 3058 -> 3062, usesOk 3024 -> 3028, definesOk 2973 -> 2977, nameFirst 2858 -> 2862), nothing hand-adjusted.
    // 2026-12-20 (Round I): +2 gates, vpxProbe and vpxProbeRun, the same shape: 3062/3028/2977/2862 -> 3064/3030/2979/2864; distinctDefinitions 65 held. Read off the gate's own DRIFTED line (gates 3062 -> 3064, usesOk 3028 -> 3030, definesOk 2977 -> 2979, nameFirst 2862 -> 2864), nothing hand-adjusted.
    // 2026-12-20 (Round K): +3 gates, spriteStackK, spriteStackKVRun and spriteStackKSRun, the same shape: 3064/3030/2979/2864 -> 3067/3033/2982/2867; distinctDefinitions 65 held. Read off the gate's own DRIFTED line (gates 3064 -> 3067, usesOk 3030 -> 3033, definesOk 2979 -> 2982, nameFirst 2864 -> 2867), nothing hand-adjusted.
    // 2026-12-20 (Round L): +3 gates, spriteStackL, spriteStackOvRun and spriteStackLRun, the same shape: 3067/3033/2982/2867 -> 3070/3036/2985/2870; distinctDefinitions 65 held. Read off the gate's own DRIFTED line (gates 3067 -> 3070, usesOk 3033 -> 3036, definesOk 2982 -> 2985, nameFirst 2867 -> 2870), nothing hand-adjusted.
    // 2026-12-20 (Round M): +2 gates, spriteStackM and spriteStackMRun, the same shape: 3070/3036/2985/2870 -> 3072/3038/2987/2872; distinctDefinitions 65 held. Read off the gate's own DRIFTED line (gates 3070 -> 3072, usesOk 3036 -> 3038, definesOk 2985 -> 2987, nameFirst 2870 -> 2872), nothing hand-adjusted
    // 2026-12-21 (Round P): +2 gates, spriteStackP and spriteStackPRun: 3072/3038/2987/2872 -> 3074/3040/2989/2874, and distinctDefinitions 65 -> 66. The new definition is spriteStackP-selfcheck's own spelling of ok, `(label, cond, detail) => { if (cond) passes++; else fails++; ... }`, which no other gate uses (the Run gate uses the shared `(name, cond, detail) => { n++; ... }` spelling); it is name-first like the rest. Read off the gate's own DRIFTED line (gates 3072 -> 3074, usesOk 3038 -> 3040, definesOk 2987 -> 2989, distinctDefinitions 65 -> 66, nameFirst 2872 -> 2874), nothing hand-adjusted; recorded by me, not on Keith's direction.
    // v4951 (the ship, 2026-12-21): +22 gates, five chat branches merged plus nothing of this branch's own: 3074/3040/2989/2874 -> 3096/3061/3010/2895 (one of the 22 calls no ok()), distinctDefinitions 66 -> 67 (the VPX gates' helper, which calls a function condition). The first census on the merged tree also said suspects 0 -> 79: every one an arrow in vpxLoop, vpxLoopR, vpxLoopS or vpxLoopSRun -selfcheck, whose own helper calls it, none async. That was the scan's mistake, not the gates': helperInvokes now reads the file's helper, gated by four rows and four sabotages, and suspects is 0 again. Read off the gate's own DRIFTED line, nothing hand-adjusted.
    // 2026-12-23: +1 gate, aiFeeling, the same shape: 3097/3062/3011/2896 -> 3098/3063/3012/2897; distinctDefinitions 67 held. Read off the census.
    // 2026-12-23: +1 gate, visiAvatar, the same shape: 3096/3061/3010/2895 -> 3097/3062/3011/2896; distinctDefinitions 67 held. Read off the census.
    // 2026-12-23: +1 gate, avatarBodies, the same shape: 3098/3063/3012/2897 -> 3099/3064/3013/2898; distinctDefinitions 67 held. Read off the census.
    // 2026-12-23: +3 gates, avatarVoice, avatarDuet and humanoidRig, the same shape: read off the census.
    // 2026-12-22: +1 gate, tools/ship/fingerLayer-selfcheck.mjs, the shared `(name, cond, detail)` spelling: 3096/3061/3010/2895 -> 3097/3062/3011/2896. Read off the gate's own DRIFTED line.
    // 2026-12-23: +1 gate, tools/ship/handPose-selfcheck.mjs, the shared `(name, cond, detail)` spelling: 3097/3062/3011/2896 -> 3098/3063/3012/2897. Read off the gate's own DRIFTED line.
    // 2026-12-23: +1 gate, tools/ship/fingerspell-selfcheck.mjs, the same spelling: 3098/3063/3012/2897 -> 3099/3064/3013/2898. Read off the gate's own DRIFTED line.
    // 2026-12-23: +4 gates, flyEscapeLateJump, flyGainEvenCut, letterReader and handGrab -selfcheck, the same spelling: 3099/3064/3013/2898 -> 3103/3068/3017/2902. Read off the gate's own DRIFTED line.
    // 2026-12-22 (the native Windows path shim): +1 gate, winPathNative, the shared spelling: 3096/3061/3010/2895 -> 3097/3062/3011/2896; distinctDefinitions 67 held. Read off the gate's own DRIFTED line (gates 3096 -> 3097, usesOk 3061 -> 3062, definesOk 3010 -> 3011, nameFirst 2895 -> 2896).
    // 2026-12-22 (the card's state at GPU timing runs): +1 gate, cardState, the shared spelling: 3097/3062/3011/2896 -> 3098/3063/3012/2897. Read off the gate's own DRIFTED line (gates 3097 -> 3098, usesOk 3062 -> 3063, definesOk 3011 -> 3012, nameFirst 2896 -> 2897).
    // 2026-12-22 (LPLC2's onset term): +1 gate, lplc2FlashOnset, the shared spelling: 3098/3063/3012/2897 -> 3099/3064/3013/2898; distinctDefinitions 67 held. Read off the gate's own DRIFTED line.
    // 2026-12-23 (Round Q, the fly avatar): +2 gates, flyAvatar and flyAvatarRun, the shared spelling: 3099/3064/3013/2898 -> 3101/3066/3015/2900; distinctDefinitions 67 held. Read off the gate's own DRIFTED line (gates 3099 -> 3101, usesOk 3064 -> 3066, definesOk 3013 -> 3015, nameFirst 2898 -> 2900).
    // 2026-12-23 (Round R, the fly avatar's second round): +2 gates, flyAvatarR and flyAvatarRRun, the shared spelling: 3101/3066/3015/2900 -> 3103/3068/3017/2902; distinctDefinitions 67 held. Read off the gate's own DRIFTED line (gates 3101 -> 3103, usesOk 3066 -> 3068, definesOk 3015 -> 3017, nameFirst 2900 -> 2902).
    // 2026-12-23 (the merge of the other chats' branch into Round R's): +5 gates that are the other chats' (brain/lplc2Sudden-selfcheck.mjs, tools/ship/rainbow-selfcheck.mjs, tools/ship/rainbowRun-selfcheck.mjs, tools/ship/spriteStackT-selfcheck.mjs, tools/ship/spriteStackTRun-selfcheck.mjs): 3103/3068/3017/2902/66 -> 3108/3073/3021/2906/67 (unknownSignature one more). Read off the gate's own DRIFTED line (gates 3103 -> 3108, usesOk 3068 -> 3073, definesOk 3017 -> 3021, nameFirst 2902 -> 2906, unknownSignature 66 -> 67); caught up to the merge, not mine.
    // 2026-12-23 (the second merge of the other chats' branch): +1 gate that is theirs (tools/ship/subGoalRuleStudy-selfcheck.mjs, navigation FOLLOW-UP 44): 3108/3073/3021/2906, distinctDefinitions 67 -> 68. Read off the gate's own DRIFTED line (gates 3108 -> 3109, usesOk 3073 -> 3074, definesOk 3021 -> 3022, distinctDefinitions 67 -> 68, nameFirst 2906 -> 2907); caught up to the merge, not mine.
    // 2026-12-23 (the fly avatar's paint probe): +1 gate, flyAvatarPaintProbe, the shared spelling: 3109/3074/3022/2907 -> 3110/3075/3023/2908; distinctDefinitions 68 held. THE OTHER CHATS' NEWER GATES ARE NOT IN THESE FIGURES (the gate reads five more on the tree that are theirs); this line is mine only.
    // 2026-12-23 (seven chat branches merged into the work branch): +72 gates, 3110/3075/3023/2908 -> 3182/3147/3088/2973 (sixty-five define their own ok() with the name first); distinctDefinitions 68 -> 74 and
    // unknownSignature 67 -> 74 are the merged gates' own spellings, counted and not judged. Read off the gate, not typed.
    // 2026-12-23 (the four chats' newer work): +3 gates, avatarBodies, avatarVoice and flyDaySong, the shared spelling: 3182/3147/3088/2973 -> 3185/3150/3091/2976. Read off the gate.
    // 2026-12-23 (the ship's last merge: the bomber line's 88 gates, two avatars', the plants' and six of rounds 2 to 4): +97 gates, 3185/3150/3091/2976 -> 3282/3247/3188/3073; distinctDefinitions 74 -> 77. Read off the gate.
    // 2026-12-24 (what the rig's verify found): +1 gate, recordedPow, the shared spelling: 3282/3247/3188/3073 -> 3283/3248/3189/3074. Read off the gate.
    // 2026-12-25 (main merged into the rain garden's branch): +37 gates, 3283/3248/3189/3074 -> 3320/3285/3196/3080 and condFirst 100 -> 101. Thirty of them start their helper after `let failed = 0;` on the same
    // line, which definesOk and signatureOf do not read: unknownSignature 74 -> 104, counted and not judged. Their arrows ARE judged now (alwaysCalls above). Read off the gate, not typed.
    // 2026-12-24 (the fly avatar's second paint probe): +1 gate, flyAvatarPaintLong, the shared spelling: 3282/3247/3188/3073 -> 3283/3248/3189/3074; distinctDefinitions 77 held. Read off recordDrift, which on the tree at this commit names only this gate.
    // 2026-12-24 (the avatar line's rounds 3 to 7): +3 gates, talkAloud, avatarTouch and paintGlb: 3283/3248/3189/3074 -> 3286/3251/3192/3077; distinctDefinitions 77 -> 78. Read off the gate.
    // 2026-12-24 (the avatar line's second rounds 3 to 8): +5 gates, avatarMind, avatarSees, solidMaterials, makeAvatar and avatarTown, the shared spelling: 3286/3251/3192/3077 -> 3291/3256/3197/3082; distinctDefinitions 78 held. Read off the gate.
    // 2026-12-24 (the ten improvement rounds): +6 gates, frontDoor, changed, hardwareSession, bridgeRoutes, townWorld and townFriends: 3291/3256/3197/3082 -> 3297/3262/3198/3083, unknownSignature 74 -> 79 (five define ok mid-line, which this reader does not follow). Read off the gate.
    // 2026-12-24 (tunnel visitors log in): +1 gate, tunnelLogin: 3297/3262/3198/3083 -> 3298/3263/3199/3084, distinctDefinitions 78 -> 79. Read off the gate.
    // 2026-12-24 (the fly in Avatar Town): +1 gate, townBrain, which defines ok after another const on its line: 3298/3263 -> 3299/3264, unknownSignature 79 -> 80. Read off the gate.
    // 2026-12-24 (the car in Avatar Town, and the lab's experiments in a file of their own): gates 3299 -> 3300, usesOk 3264 -> 3265, unknownSignature 80 -> 81. Read off the gate.
    // 2026-12-24 (the physics lab's yard in Avatar Town (world/labYard.mjs, world/labYardScene.mjs, world/townControls.mjs, ui/townLab.mjs, ui/labWorker.mjs), the lab's AI and the curriculum in threads of their own (ai-bridge/labRun.js, labRunWorker.mjs, curriculumWorker.mjs), and their gate): gates 3300 -> 3301, usesOk 3265 -> 3266, unknownSignature 81 -> 82. Read off the gate.
    // 2026-12-24 (the pond and the fish of Avatar Town): gates 3301 -> 3302, usesOk 3266 -> 3267, unknownSignature 82 -> 83. Read off the gate.
    // 2026-12-24 (the beach and the crab of Avatar Town): gates 3302 -> 3303, usesOk 3267 -> 3268, unknownSignature 83 -> 84. Read off the gate.
    // 2026-12-24 (the pinball table made from Avatar Town, and main's last ten commits merged in): gates 3303 -> 3305, usesOk 3268 -> 3270, definesOk 3199 -> 3200, nameFirst 3084 -> 3085, unknownSignature 84 -> 85. Read off the gate.
    // 2026-12-24 (the owner's real lamps in Avatar Town): gates 3305 -> 3306, usesOk 3270 -> 3271, definesOk 3200 -> 3201, nameFirst 3085 -> 3086. Read off the gate.
    // 2026-12-24 (a camera to hold in Avatar Town and its film on a TV): gates 3306 -> 3307, usesOk 3271 -> 3272, unknownSignature 85 -> 86. Read off the gate.
    // 2026-12-24 (Avatar Town in a headset, with your own hands): gates 3307 -> 3309, usesOk 3272 -> 3274, unknownSignature 86 -> 88. Read off the gate.
    // 2026-12-25 (the big screen in Avatar Town, and films on a Roku without AirPlay): gates 3309 -> 3312, usesOk 3274 -> 3277, unknownSignature 88 -> 91. Read off the gate.
    // 2026-12-25 (live on a Roku: ai-bridge/hlsLive.js, its gate and the pretend Roku): gates 3312 -> 3313, usesOk 3277 -> 3278, unknownSignature 91 -> 92. Read off the gate.
    // 2026-12-25 (the test that a peer who checks in is seen by both pages): gates 3313 -> 3314, usesOk 3278 -> 3279, unknownSignature 92 -> 93. Read off the gate.
    // 2026-12-25 (a brain that plays the town's pinball table): gates 3314 -> 3315, usesOk 3279 -> 3280, unknownSignature 93 -> 94. Read off the gate.
    // 2026-12-25 (the bridge keeps its keys to itself): gates 3315 -> 3317, usesOk 3280 -> 3282, definesOk 3201 -> 3202, distinctDefinitions 79 -> 80, nameFirst 3086 -> 3087, unknownSignature 94 -> 95. Read off the gate.
    // 2026-12-25 (webLive: YouTube and Twitch from Avatar Town): gates 3317 -> 3318, usesOk 3282 -> 3283, unknownSignature 95 -> 96. Read off the gate.
    // 2026-12-24 (the ground out to the horizon, and the page check of a release): +3 gates, farGround, groundLight and pageOpen, the shared spelling: 3282/3247/3188/3073 -> 3285/3250/3191/3076. Read off the gate.
    // 2026-12-24 (the evening's colors, the corner shading, place names and trees): +4 gates, pictureTint, cornerShade, placeNames and landTrees, the shared spelling: 3285/3250/3191/3076 -> 3289/3254/3195/3080. Read off the gate.
    // 2026-12-25 (the two joined): 3290/3255/3196/3081. Read off the gate.
    // 2026-12-24 (v4952 merged into the escape-and-tally branch): +2 gates, flyGainWhereToCorrect and flyEscapeOn -selfcheck, the shared spelling: 3282/3247/3188/3073 -> 3284/3249/3190/3075. Read off the gate's own DRIFTED line.
    // 2026-12-25 (main's v4952 release merged into the escape-and-tally branch, with escape round 37): recordedPow beside the two above, and flyEscapeCopy -selfcheck, the shared spelling: 3282/3247/3188/3073 -> 3286/3251/3192/3077. Read off the gate's own DRIFTED line.
    // 2026-12-25 (escape round 38 and the page of the jump): +2 gates, flyEscapeOpenEye and flyEscapeJump -selfcheck, the shared spelling: 3286/3251/3192/3077 -> 3288/3253/3194/3079. Read off the gate's own DRIFTED line.
    // 2026-12-25 (escape round 39): +1 gate, flyEscapeSpeeds -selfcheck, the shared spelling: 3288/3253/3194/3079 -> 3289/3254/3195/3080. Read off the gate's own DRIFTED line.
    // 2026-12-25 (the catch-the-fly page): +1 gate, flyCatchGame -selfcheck, the shared spelling: 3289/3254/3195/3080 -> 3290/3255/3196/3081. Read off the gate's own DRIFTED line.
    // round 102 (section 226, 2026-12-24): +1 gate, render/relightHistory-selfcheck.mjs, defining ok(name, pass, detail) once and naming first: 3282/3247/3188/3073 -> 3283/3248/3189/3074. Read off the gate.
    // 2026-12-24 (the two joined): both gates, 3284/3249/3190/3075.
    // 2026-12-24 (the real fly, docs/fly-real.md): +3 gates, flyReal and flyRealCost in the shared spelling and flyRealRun, whose parts run side by side and each get an ok() of their own (unknownSignature one more): 3284/3249/3190/3075/74 -> 3287/3252/3192/3077/75;
    // distinctDefinitions 77 held. Read off the gate's own DRIFTED line.
    // 2026-12-25 (the real fly, male, docs/fly-real-male.md): +1 gate, flyRealMale, the shared spelling: 3287/3252/3192/3077 -> 3288/3253/3193/3078. Read off the gate's own DRIFTED line.
    // 2026-12-25 (the city of blocks): +1 gate, cityBlocks, the shared spelling: 3290/3255/3196/3081 -> 3291/3256/3197/3082. Read off the gate.
    // 2026-12-25 (the models the right way out): +1 gate, builtinModels, the shared spelling: 3291/3256/3197/3082 -> 3292/3257/3198/3083. Read off the gate.
    // 2026-12-25 (the engine page on a real card): +1 gate, engineCardRun, the shared spelling: 3292/3257/3198/3083 -> 3293/3258/3199/3084. Read off the gate.
    // 2026-12-26 (every open branch merged for one publish) [census]: gates 3283 -> 3405, usesOk 3248 -> 3370, definesOk 3189 -> 3257, distinctDefinitions 77 -> 83, nameFirst 3074 -> 3141, condFirst 100 -> 101, unknownSignature 74 -> 128, against main's v4952. Read off the gate's own DRIFTED line.
    // 2026-12-27 (the painted fly in a worker): +1 gate, flyAvatarWorker, the shared spelling: 3405/3370/3257 -> 3406/3371/3258, nameFirst 3141 -> 3142. Read off recordDrift and the gate.
    // 2026-12-27 (the engine page's slow frames): +2 gates, waterTiles and frameHitchRun, the shared spelling: 3406/3371/3258 -> 3408/3373/3260, nameFirst 3142 -> 3144. Read off recordDrift and the gate.
    // 2026-12-27 (the cave search): +2 gates, caveSearch and caveSearchRun, the shared spelling: 3408/3373/3260 -> 3410/3375/3262, nameFirst 3144 -> 3146. Read off recordDrift and the gate.
    // 2026-12-27 (the stray slow frames): +1 gate, strayFramesRun, the shared spelling: 3410/3375/3262 -> 3411/3376/3263, nameFirst 3146 -> 3147. Read off recordDrift and the gate.
    // 2026-12-27 (fly day stage 14a): +1 gate, flyFlight, its ok() through a helper: 3411/3376 -> 3412/3377, unknownSignature 128 -> 129. Read off recordDrift and the gate.
    // 2026-12-27 (the tiles' texts): +1 gate, tileKey, the shared spelling: 3412/3377/3263 -> 3413/3378/3264, nameFirst 3147 -> 3148. Read off the gate.
    // 2026-12-28 (what the page writes to itself: the gates of the tabs and of the page's writes): gates 3413 -> 3415, usesOk 3378 -> 3380, definesOk 3264 -> 3266, nameFirst 3148 -> 3150. Read off the gate.
    // 2026-12-28 (fly day stage 14b): +1 gate, flySurge, its ok() through a helper: 3413/3378 -> 3414/3379, unknownSignature 129 -> 130. Read off recordDrift and the gate.
    // 2026-12-29 (bomber-city.html): +1 gate, bomberCity, its ok() another const on its line: 3414/3379 -> 3415/3380, unknownSignature 130 -> 131. Read off recordDrift and the gate.
    // 2026-12-29 (background training): +1 gate, idleTraining, its ok() another const on its line: 3415/3380 -> 3416/3381, unknownSignature 131 -> 132. Read off the gate.
    // 2026-12-29 (the chats' work put together): +68 gates since 3416: 3416/3381/3264 -> 3484/3449/3297, four new spellings of ok() 83 -> 87, nameFirst 3148 -> 3181, unknownSignature 132 -> 167. Read off the gate.
    // 2026-12-29 (the rocks round joined to the combined version): gates 3484 -> 3485, usesOk 3449 -> 3450, definesOk 3297 -> 3298, nameFirst 3181 -> 3182. Read off the gate.
    // 2026-12-27 (six things asked for after v4953): +8 gates, since719's, two of them with a helper that waits: 3410/3375/3262 -> 3418/3383/3268, distinctDefinitions 83 -> 86, nameFirst 3146 -> 3152, unknownSignature 128 -> 130. Read off the gate.
    // 2026-12-27 (the rain garden at real speed): +2 gates, since720's, one of them with a helper that waits. Read off recordDrift and the gate.
    // 2026-12-29 (the rain garden's last commits joined to the combined version): gates 3485 -> 3488, usesOk 3450 -> 3453, definesOk 3298 -> 3301, distinctDefinitions 87 -> 89, nameFirst 3182 -> 3184, unknownSignature 167 -> 168. Read off the gate.
    // 2026-12-29 (the voxel flies' life story, and their young to be seen): +2 gates, flyLife and flyYoung: 3488/3453 -> 3490/3455, unknownSignature 168 -> 170. Read off the gate.
    // 2026-12-30 (their challenge): +1 gate, flyChallenge: 3490/3455 -> 3491/3456, unknownSignature 170 -> 171. Read off the gate.
    // 2026-12-30 (their visits): +1 gate, flyVisit: 3491/3456 -> 3492/3457, unknownSignature 171 -> 172. Read off the gate.
    // 2026-12-30 (large scans sorted off the main thread): +1 gate, splatOrder. Read off the gate.
    // 2026-12-30 (bots with eyes: +1 gate, botSight). Read off the gate.
    // 2026-12-30 (Avatar Town by day and night). Read off the gate.
    // 2026-12-30 (the car you drive in Avatar Town). Read off the gate.
    // 2026-12-30 (scans in one another). Read off the gate.
    // 2026-12-30 (the store of real places and its gate). Read off the gate.
    // 2026-12-30 (your own town and its gate). Read off the gate.
    // 2026-12-30 (solid buildings and their gate). Read off the gate.
    // 2026-12-30 (tag in Avatar Town and its gate). Read off the gate.
    // 2026-12-29 (dory's rounds joined with the release): gates 3501 -> 3503, usesOk 3466 -> 3468, unknownSignature 172 -> 174. Read off the gate.
    // 2026-12-30 (townVisit). Read off the gate.
    // 2026-12-30 (the real weather in Avatar Town). Read off the gate.
    // 2026-12-30 (raining fire, and cars on ice). Read off the gate.
    // 2026-12-30 (Ada and Bo in the weather). Read off the gate.
    // 2026-12-29 (all rounds joined): gates 3503 -> 3507, usesOk 3468 -> 3472, definesOk 3310 -> 3312, nameFirst 3193 -> 3195, unknownSignature 174 -> 176. Read off the gate.
    // 2026-12-29 (the last battleship rounds joined): gates 3507 -> 3509, usesOk 3472 -> 3474, definesOk 3312 -> 3314, nameFirst 3195 -> 3197. Read off the gate.
    // 2026-12-29 (the version notes out of main.js and brain.js, and the tool that keeps them out): gates 3509 -> 3510, usesOk 3474 -> 3475, definesOk 3314 -> 3315, distinctDefinitions 92 -> 93, nameFirst 3197 -> 3198. Read off the gate.
    // 2026-12-29 (the bridge taken apart: 106 parts of 51 families in ai-bridge/routes): gates 3510 -> 3512, usesOk 3475 -> 3477, definesOk 3315 -> 3317, distinctDefinitions 93 -> 95, nameFirst 3198 -> 3200. Read off the gate.
    // 2026-12-29 (main.js taken apart: 32 parts in main/, and the tests that read either file): gates 3512 -> 3513, usesOk 3477 -> 3478, definesOk 3317 -> 3318, nameFirst 3200 -> 3201. Read off the gate.
    // 2026-12-29 (Android apps in a window of this computer (TinyDroid), 2026-12-30): gates 3513 -> 3514, usesOk 3478 -> 3479, unknownSignature 176 -> 177. Read off the gate.
    // 2026-12-29 (Android apps in a window of this computer (TinyDroid), 2026-12-30): definesOk 3318 -> 3319, nameFirst 3201 -> 3202, unknownSignature 177 -> 176. Read off the gate.
    // 2026-12-29 (dory's town rounds and Nedo's repairs joined with the split files and TinyDroid, 2026-12-30): gates 3514 -> 3518, usesOk 3479 -> 3483, definesOk 3319 -> 3323, distinctDefinitions 95 -> 98, nameFirst 3202 -> 3206. Read off the gate.
    // 2026-12-31 (the list of the land's tiles): +1 gate, tileList, the shared spelling: gates 3518 -> 3519, usesOk 3483 -> 3484, definesOk 3323 -> 3324, nameFirst 3206 -> 3207. Read off the gate.
    // 2026-12-31 (the little robot in layers of its own): +1 gate, robotLayers, the shared spelling: gates 3519 -> 3520, usesOk 3484 -> 3485, definesOk 3324 -> 3325, nameFirst 3207 -> 3208. Read off the gate.
    // 2026-12-31 (the fly on a wall, the garden's blind spots, where the lifelike fly's time goes, the lighter fly): +4 gates: gates 3520 -> 3524, usesOk 3485 -> 3489, definesOk 3325 -> 3327, nameFirst 3208 -> 3210, unknownSignature 176 -> 178. Read off the gate. Recorded by me, not on Keith's direction.
    // 2027-01-01 (the flying lifelike fly's wing layer, the garden fly's seat again, slow gates): +4 gates: gates 3524 -> 3528, usesOk 3489 -> 3492, definesOk 3327 -> 3330, distinctDefinitions 98 -> 100, nameFirst 3210 -> 3213. Read off the gate. Recorded by me, not on Keith's direction.
    // 2026-12-29 (the alien garden): gates 3518 -> 3520, usesOk 3483 -> 3485, definesOk 3323 -> 3325, distinctDefinitions 98 -> 99, nameFirst 3206 -> 3208. Read off the gate.
    // 2026-12-29 (the garden that lives, the houses of the computers, alien plants elsewhere): gates 3520 -> 3522, usesOk 3485 -> 3487, definesOk 3325 -> 3327, nameFirst 3208 -> 3210. Read off the gate.
    // 2026-12-31 (the town's things, the brain's statue and its map, lamps, a New Vegas model, joined with v4955): gates 3518 -> 3525, usesOk 3483 -> 3490, definesOk 3323 -> 3328, distinctDefinitions 98 -> 101, nameFirst 3206 -> 3211, unknownSignature 176 -> 178. Read off the gate.
    // 2026-12-30 (the robots of Avatar Town put out fires). Read off the gate.
    // 2026-12-30 (the gate to your own town). Read off the gate.
    // 2026-12-30 (the real time and weather in the owner's own town). Read off the gate.
    // 2026-12-30 (people and traffic in the owner's own town). Read off the gate.
    // 2026-12-30 (the owner's own town: lights, one-way streets, parked cars, bicycles). Read off the gate.
    // 2026-12-30 (the owner's own town in a headset). Read off the gate.
    // 2026-12-30 (own town: sound). Read off the gate.
    // 2026-12-30 (own town: a bus). Read off the gate.
    // 2026-12-30 (your own front door, with the scanned rooms behind it). Read off the gate.
    // 2026-12-30 (). Read off the gate.
    // 2027-01-01 (FSR 1 in the main engine): gates 3518 -> 3519, usesOk 3483 -> 3484, definesOk 3323 -> 3324, nameFirst 3206 -> 3207. Read off the gate.
    // 2026-12-31 (H196 and H197, NeDO's rigid step at equal time, and fly Part 155's decay): gates 3518 -> 3521, usesOk 3483 -> 3486, definesOk 3323 -> 3326, nameFirst 3206 -> 3209. Read off the gate.
    // 2026-12-31 (fly Part 157's calcium): gates 3521 -> 3522, usesOk 3486 -> 3487, definesOk 3326 -> 3327, nameFirst 3209 -> 3210. Read off the gate.
    // 2026-12-31 (fly Part 159's limit): gates 3522 -> 3523, usesOk 3487 -> 3488, definesOk 3327 -> 3328, nameFirst 3210 -> 3211. Read off the gate.
    // 2026-12-31 (fly Part 161's weights): gates 3523 -> 3524, usesOk 3488 -> 3489, definesOk 3328 -> 3329, nameFirst 3211 -> 3212. Read off the gate.
    // 2026-12-31 (fly Part 163's eye): gates 3524 -> 3525, usesOk 3489 -> 3490, definesOk 3329 -> 3330, nameFirst 3212 -> 3213. Read off the gate.
    // 2026-12-31 (fly Part 165's output by size): gates 3525 -> 3526, usesOk 3490 -> 3491, definesOk 3330 -> 3331, nameFirst 3213 -> 3214. Read off the gate.
    // 2026-12-31 (fly Part 167's lingering output): gates 3526 -> 3527, usesOk 3491 -> 3492, definesOk 3331 -> 3332, nameFirst 3214 -> 3215. Read off the gate.
    // 2026-12-31 (fly Part 169's bend and store): gates 3527 -> 3528, usesOk 3492 -> 3493, definesOk 3332 -> 3333, nameFirst 3215 -> 3216. Read off the gate.
    // 2026-12-31 (fly Part 171's release and speeds): gates 3528 -> 3529, usesOk 3493 -> 3494, definesOk 3333 -> 3334, nameFirst 3216 -> 3217. Read off the gate.
    // 2026-12-31 (fly Part 173's speeds and detectors): gates 3529 -> 3530, usesOk 3494 -> 3495, definesOk 3334 -> 3335, nameFirst 3217 -> 3218. Read off the gate.
    // 2026-12-31 (fly Part 175's measured inputs): gates 3530 -> 3531, usesOk 3495 -> 3496, definesOk 3335 -> 3336, nameFirst 3218 -> 3219. Read off the gate.
    // 2026-12-31 (fly Part 177's slow filter): gates 3531 -> 3532, usesOk 3496 -> 3497, definesOk 3336 -> 3337, nameFirst 3219 -> 3220. Read off the gate.
    // 2026-12-31 (fly Part 179's output by speed): gates 3532 -> 3533, usesOk 3497 -> 3498, definesOk 3337 -> 3338, nameFirst 3220 -> 3221. Read off the gate.
    // 2026-12-31 (fly Part 181's two experiments at once): gates 3533 -> 3534, usesOk 3498 -> 3499, definesOk 3338 -> 3339, nameFirst 3221 -> 3222. Read off the gate.
    // 2026-12-31 (fly Part 183's detectors beside the target): gates 3534 -> 3535, usesOk 3499 -> 3500, definesOk 3339 -> 3340, nameFirst 3222 -> 3223. Read off the gate.
    // 2026-12-31 (fly Part 185's two candidates): gates 3535 -> 3536, usesOk 3500 -> 3501, definesOk 3340 -> 3341, nameFirst 3223 -> 3224. Read off the gate.
    // 2026-12-31 (fly Part 187): +1 gate, brain/lplc2Layout-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly Part 189): +1 gate, brain/lplc2Appearance-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly Part 191): +1 gate, brain/lplc2Flash-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly Part 193): +1 gate, brain/t5Voltage-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly Part 195): +1 gate, brain/lplc2OnT5-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly Part 197): +1 gate, brain/t5LetsGo-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly Part 199): +1 gate, brain/t5Patched-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly Part 201): +1 gate, brain/lplc2Ways-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly Part 203): +1 gate, brain/t5Standing-selfcheck.mjs. Read off recordDrift.
    // 2027-01-01 (fly Part 205): +1 gate, brain/lplc2SideBySide-selfcheck.mjs. Read off recordDrift.
    // 2027-01-01 (fly Part 207): +1 gate, brain/lplc2Drives-selfcheck.mjs. Read off recordDrift.
    // 2027-01-01 (fly Part 209): +1 gate, brain/lplc2Li17-selfcheck.mjs. Read off recordDrift.
    // 2027-01-01 (escape round 41): +1 gate, tools/ship/flyEscapePounce-selfcheck.mjs. Read off recordDrift.
    // 2027-01-01 (escape round 40): +1 gate, tools/ship/flyEscapeEvery-selfcheck.mjs. Read off recordDrift.
    // 2027-01-01 (escape round 42): +1 gate, tools/ship/flyEscapeStalk-selfcheck.mjs. Read off recordDrift.
    // 2026-12-31 (fly day stage 18, the male sings back): gates 3518 -> 3519, usesOk 3483 -> 3484, unknownSignature 176 -> 177. Read off the gate.
    // 2026-12-31 (fly day stage 18b, his song on the page): gates 3519 -> 3520, usesOk 3484 -> 3485, unknownSignature 177 -> 178. Read off the gate.
    // 2027-01-01 (FSR 2 in the main engine): one more of each of the four, tools/ship/fsr2Pass-selfcheck.mjs. Read off the gate.
    // 2027-01-01 (every chat's open work joined for v4956): gates 3528 -> 3593, usesOk 3492 -> 3557, definesOk 3330 -> 3387, distinctDefinitions 100 -> 107, nameFirst 3213 -> 3270, unknownSignature 178 -> 186. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (every chat's open work joined for v4956, the rounds since): gates 3593 -> 3594, usesOk 3557 -> 3558, unknownSignature 186 -> 187. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (FSR 2's second step, escape round 43, fly stage 20e, a gate brought back): gates 3594 -> 3595, usesOk 3558 -> 3559, definesOk 3387 -> 3388, nameFirst 3270 -> 3271. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (v4956: fly stage 20f and FSR 2's locks): gates 3595 -> 3596, usesOk 3559 -> 3560, unknownSignature 187 -> 188. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (alien plants in the rain garden, and every page's buttons read): +2 gates, gardenAliens and pageHandlers: gates 3596 -> 3598, usesOk 3560 -> 3562, definesOk 3388 -> 3390, distinctDefinitions 107 -> 108, nameFirst 3271 -> 3272, unknownSignature 188 -> 189. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (the rain garden's fly holds its head steady): gates 3598 -> 3599, usesOk 3562 -> 3563, unknownSignature 189 -> 190. Read off the gate, by me, not on Keith's direction.
    // 2027-01-02, lightning in three dimensions and the towns' real clouds: gates 3599 -> 3601, usesOk 3563 -> 3565, unknownSignature 190 -> 192. Read off the gate, by me, not on Keith's direction.
    // a second fly in the rain garden: gates 3601 -> 3602, usesOk 3565 -> 3566, unknownSignature 192 -> 193. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (the roundhouse's three dearest solvers): one more of each of the four, tools/ship/sameSolvers-selfcheck.mjs. Read off the gate.
    // 2027-01-02 (a limb that is cut off is off): gates 3521 -> 3522, usesOk 3486 -> 3487, definesOk 3326 -> 3327, nameFirst 3209 -> 3210, tools/ship/limbCut-selfcheck.mjs.
    // 2027-01-02 (the outlines after the upscale): one more of each of the four, tools/ship/outlineLate-selfcheck.mjs.
    // 2027-01-01 (C++ where it pays: circuitBatch's gate): gates 3596 -> 3597, usesOk 3560 -> 3561, definesOk 3388 -> 3389, nameFirst 3271 -> 3272. Read off the gate, by me, not on Keith's direction.
    // 2027-01-01 (the other flies' trainings: quickLives' gate): gates 3597 -> 3598, usesOk 3561 -> 3562, definesOk 3389 -> 3390, nameFirst 3272 -> 3273. Read off the gate, by me, not on Keith's direction.
    // every open branch joined for v4957: gates 3602 -> 3612, usesOk 3566 -> 3576, definesOk 3390 -> 3395, nameFirst 3272 -> 3277, unknownSignature 193 -> 198. Read off the gate, by me, not on Keith's direction.
    // 2027-01-02 (FSR 1 in the two towns): one more of each of the four, tools/ship/fsr1Three-selfcheck.mjs.
    // 2027-01-02 (FSR 4's round 104, and a headset trial): two more of each of the four, render/metalMovers-selfcheck.mjs and tools/ship/vrTrial-selfcheck.mjs.
    gates: 3615, usesOk: 3579, definesOk: 3398, importsOk: 0,
    distinctDefinitions: 108, nameFirst: 3280, condFirst: 101, unknownSignature: 198,
    suspects: 0,
    // Written three times in three rounds by this session, all caught by reading and none by running.
    writtenThisSession: Object.freeze([
        Object.freeze({ round: "v4478", shape: "arrowNotInvoked", text: "ok(name, async () => true)" }),
        Object.freeze({ round: "v4479", shape: "arrowNotInvoked", text: "ok(name, (() => true)())" }),
        Object.freeze({ round: "v4479", shape: "asyncIife", text: "ok(name, async () => {...}())" }),
    ]),
});
