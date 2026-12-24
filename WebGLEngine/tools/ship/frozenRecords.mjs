// tools/ship/frozenRecords.mjs -- v4487
//
// *** THIS TREE FREEZES NUMBERS INTO VERSION-STAMPED RECORDS SO A ROUND'S CLAIMS STAY CHECKABLE. NOBODY HAD
// EVER ASKED WHICH OF THOSE NUMBERS ANYTHING ACTUALLY CHECKS. ***
//
// v4482 built a pre-flight over FIVE hand-maintained records -- the five this session had been bitten by --
// and said so in its own header: "`known` is a LIST rather than a DISCOVERY". A merge at v4486 then produced
// a sixth and a seventh (rootLayout's justified-root list, zeroControl's coercion census), both found by the
// verify rather than by the pre-flight. So the list was short, and the way to stop it being short is to stop
// listing.
//
// ---- *** THE MEASUREMENT: CORRUPT A FIELD AND SEE WHETHER ANYTHING NOTICES *** ---------------------------------
//
// A record is load-bearing exactly when changing it turns something red. That is not a regex question and no
// static rule can answer it, so it was RUN: every numeric field of every version-stamped frozen record was
// bumped by 7, in place, and every gate that names that record was executed. 135 fields, restored after each.
//
//     74 records, 36 of them carrying numeric fields, 135 fields probed
//     83 NOTICED          52 UNNOTICED -- 38.5%
//     14 records no gate names at all      9 records where nothing notices any field
//
// *** v4536 -- AND THAT ENUMERATION WAS TAKEN WITH A BROKEN RULER, SO THE SWEEP WAS RUN AGAIN. *** The census
// read a record's body as `src.slice(i, i + 6000)`, capped at twelve fields. Replayed at the sweep's own
// commit with a balanced extraction, the v4487 tree held 138 fields where that record says 135. The re-run,
// over today's tree, with a BASELINE taken first because a +7 bump cannot redden a gate that is already red:
//
//     91 records, 38 carrying numeric fields, 152 fields
//     83 NOTICED   61 UNNOTICED   0 UNMEASURABLE   8 NO GUARDIAN AT ALL
//     20 records no gate names at all     10 records where nothing notices any field
//
// The first pass read 72 / 55 / 17 / 8. Seventeen fields had only RED guardian gates, so nothing could be
// learned from bumping them; both blockers were repaired while this round ran -- one of them BY it -- and the
// seventeen were re-probed rather than left filed under a condition that had stopped being true.
//
// See PROBE_AT_V4536. The v4487 record below is kept exactly as taken -- what was wrong with it is a fact
// about the enumerator, not about the run, and a discarded reading is evidence about the method.
//
// *** AND THE FIRST SWEEP MEASURED THE WRONG THING, WHICH IS WHY THE GUARDIAN SET IS DERIVED AND NOT ASSUMED.
// *** It probed each record against its SIBLING gate -- the file next to it with -selfcheck on the end -- and
// that is a guess. TWENTY-NINE OF THE SEVENTY-FOUR ARE NOT NAMED BY THEIR SIBLING: 15 are named by some other
// gate and 14 by nothing at all. 31 of the 83 catches come from a gate somewhere else in the tree. THE
// HEADLINE BARELY MOVED, 37.0% to 38.5%, AND THE ATTRIBUTION MOVED ENORMOUSLY, which is the reason a number
// is not a finding: the first run was nearly right for the wrong reason, on a guess about who guards what.
// (An earlier draft of this paragraph said "nineteen", counting under a third rule again. One rule is stated
// and used: does any -selfcheck file NAME the record.)
//
// ---- *** AND THIS FILE IS ITSELF A FROZEN RECORD, SO IT MOVED THE COUNT IT MEASURES *** -------------------------
//
// PROBE_AT_V4487 below is version-stamped, frozen and exported, so the live census reads 75 where the sweep
// measured 74. v3453's observer effect, in a file built to count the things it is an instance of. The census
// takes an `exclude` and the gate drives both readings, because "the number changed when I wrote it down" is
// only a curiosity if somebody checks that it changed by exactly one.
//
// ---- *** WHAT "UNNOTICED" DOES AND DOES NOT MEAN *** ------------------------------------------------------------
//
// A +7 bump is a corruption a gate MIGHT reasonably survive, so the 52 are three different things and the
// round does not pretend otherwise. Hand-read, four at random:
//
//   SHAPE_AT_V4480.gates      A REAL GAP. The gate compares definesOk, importsOk, condFirst and suspects and
//                             not gates -- a number re-taken by hand every round with nothing checking it.
//   TAINT_AT_V4479.builds     A REAL GAP, and mine: the record is imported and its fields never compared.
//   MARGIN_AT_V4481.cap       AN INPUT, not an output: the gate passes it to spread() rather than checking it.
//   COVERAGE_AT_V4456.duplicates  DECORATION BESIDE A LIVE CHECK: the gate asserts the LIVE duplicates are
//                             zero, so the property is guarded and the record's copy of it is not.
//
// So 52 is an UPPER BOUND on the debt and a LOWER BOUND on nothing. It is reported as the population it is.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as TR from "./treeRead.mjs";
import { stripComments, strippedOnce } from "../../vba/runtimeGap.mjs";
import { resolveSpec } from "./importClosure.mjs";

export const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SKIP = /node_modules|[\\/]vendor[\\/]|[\\/]dist[\\/]/;

/** A record is a version-stamped, frozen, exported constant -- this tree's idiom for "measured at vNNNN". */
export const RECORD_RE = /export const ([A-Z][A-Z0-9_]*V\d{3,4}[A-Z0-9_]*) = Object\.freeze\(/g;

// v4548 -- the walk moved to tools/ship/treeRead.mjs; see its header. This gate was reading the tree FOUR
// times over (16,769 readFileSync for 4,025 files) and measured 3,446 ms against a 3,000 ms ship-time
// budget, which is how a stale census survived nine ALL GREEN rounds. The default `read` below now comes
// out of the same memo rather than off the disk, so census() costs one walk however many times it is called.
export function sources(dir = ENG) { return TR.treePaths(dir); }

// v4778: memoised. It is a pure function of the path (ENG is fixed), and census() asks it of all 4,581 files per call
// for the exclude filter alone -- path.relative resolves both sides every time, ~15 ms a census on the merged tree.
const _rel = new Map();
const rel = (p) => { let r = _rel.get(p); if (r === undefined) { r = path.relative(ENG, p).split(path.sep).join("/"); _rel.set(p, r); } return r; };

/**
 * *** v4536 -- A RECORD'S BODY IS THE RECORD, NOT THE NEXT 6,000 CHARACTERS OF THE FILE. ***
 *
 * Until now this module read `src.slice(i, i + 6000)` and took the first twelve `name: <digits>,` lines in it.
 * A fixed window is not a body, and it was wrong in BOTH directions at once. Measured over this tree, the
 * window and this function disagree about which fields belong to which record on FOURTEEN records:
 *
 *   LEAKED IN   ROTATION_BOUNDARY_V4533 is `Object.freeze([])`, 56 bytes, and the window credited it with NINE
 *               fields belonging to the record below it. Five more empty records were credited with 7-10 each.
 *   TRUNCATED   MEASURED_AT_V4462 is 11.4 KB and the window saw 1 of its 10 fields; KEY_DRIFT_V4460 is 8 KB
 *               and it saw 1 of 4.
 *   CAPPED      MEASURED_AT_V4429 has 15 numeric fields and MEASURED_AT_V4432 has 16; `.slice(0, 12)` hid
 *               three and four of them, silently, with nothing saying a cap had been reached.
 *   DOUBLED     RECHECK_V4314 was credited with `checked` and `regressedAmongChecked` twice, from the record
 *               after it; COMMIT_BELT_V4329 with `krbn` twice.
 *
 * Net: 44 records with fields and 188 fields under the window, 38 and 152 here. THE INSTRUMENT OVER-COUNTED BY
 * 36 FIELDS AND SIX RECORDS AND HAD THE COMPOSITION WRONG IN BOTH DIRECTIONS SIMULTANEOUSLY, which is why the
 * +7 probe was re-run rather than the old headline carried forward -- see PROBE_AT_V4536.
 *
 * It is a small lexer rather than a regex because the thing it must not do is stop at a `)` inside a string, a
 * comment or a regex literal -- and these records are full of prose. `balanced` is returned rather than
 * assumed, so a body this cannot close is a finding rather than a silent truncation at end-of-file.
 */
export function recordBody(src, start) {
    const open = src.indexOf("(", src.indexOf("Object.freeze", start));
    let i = open + 1, depth = 1, prev = "";
    while (i < src.length && depth > 0) {
        const c = src[i];
        if (c === '"' || c === "'" || c === "`") {                      // a string; template literals included
            const q = c; i++;
            while (i < src.length) {
                if (src[i] === "\\") { i += 2; continue; }
                if (q === "`" && src[i] === "$" && src[i + 1] === "{") { // ${ ... } can nest anything
                    let d = 1; i += 2;
                    while (i < src.length && d > 0) { if (src[i] === "{") d++; else if (src[i] === "}") d--; i++; }
                    continue;
                }
                if (src[i] === q) { i++; break; }
                i++;
            }
            prev = q; continue;
        }
        if (c === "/" && src[i + 1] === "/") { const n = src.indexOf("\n", i); i = n < 0 ? src.length : n; continue; }
        if (c === "/" && src[i + 1] === "*") { const n = src.indexOf("*/", i); i = n < 0 ? src.length : n + 2; continue; }
        if (c === "/" && /[=(,:[!&|?{;]/.test(prev)) {                  // a regex literal, not a division
            i++;
            while (i < src.length) {
                if (src[i] === "\\") { i += 2; continue; }
                if (src[i] === "[") { while (i < src.length && src[i] !== "]") { if (src[i] === "\\") i++; i++; } }
                if (src[i] === "/") { i++; break; }
                i++;
            }
            continue;
        }
        if (c === "(") depth++;
        else if (c === ")") depth--;
        // v4778: ASCII answered by char code, anything wider still asked of /\s/ -- the same set, without a regex
        // call per character of 1.9 MB of record bodies.
        const k = src.charCodeAt(i);
        if (!(k < 128 ? k === 32 || (k >= 9 && k <= 13) : /\s/.test(c))) prev = c;
        i++;
    }
    return { body: src.slice(start, i), end: i, balanced: depth === 0 };
}

/** A numeric field of a record: `name: <digits>,` on its own line. One rule, used everywhere. */
export const FIELD_RE = /\n\s+([A-Za-z_][A-Za-z0-9_]*):\s*\d+\s*,/g;

/**
 * Every record, with the gates that NAME it. The guardian set is derived rather than assumed: the sibling
 * gate is a guess, and it is wrong for nineteen of them.
 */
// *** v4548 -- WHAT MADE THIS GATE COST 3.4 SECONDS WAS NOT THE READING, IT WAS THE GUARDIAN SEARCH. ***
// `guardians` asks, for every record, which gates NAME it -- and did so by testing each of ~95 names against
// each of 1,602 gate sources: about 152,000 substring searches over tens of megabytes. The gate calls
// census() SIX times, so it paid for that product six times over, ~500 ms each. Nothing was wrong with the
// answer; the shape was quadratic and recomputed.
//
// Both halves are memoised below, and the memo key is the EXCLUDE PATTERN rather than nothing: `exclude`
// changes which files are in the population AND which gates can be guardians, so a cache that ignored it
// would answer a different question than the one asked. A caller passing its own `files` or `read` -- which
// is how the gate injects fixtures -- bypasses the memo entirely and gets the old path.
const _scanCache = new Map();      // String(exclude) -> frozen census
// *** v4647r -- THE COMMENT STRIP WAS THE COST, AND IT WAS RE-TAKEN THREE TIMES OVER. ***
// MEASURED on this tree: stripComments over the 1,759 gates is ~150 ms and over all 4,289 .mjs files is
// ~424 ms, and census() does BOTH -- once for the guardian search and once for the derivation walk below --
// so every gate file was stripped twice inside a single census. frozenRecords-selfcheck then takes TWO
// censuses with different `exclude` keys, which do not share the _scanCache, so the whole thing happened
// again: ~1,100 ms of a ~2,200 ms gate, spent re-deriving a pure function of a file that had not changed.
//
// That cost took recordReach-selfcheck's margin row red at v4647q (768 ms of headroom against the 800 it
// requires) and the row was RIGHT -- "a swept gate is O(tree) and the tree grows every round". The threshold
// was not touched; the work was.
const _stripCache = new Map();     // absolute path -> comment-stripped source
/**
 * The stripped source of one file. CACHED ONLY WHEN THE READ IS THE REAL ONE: a census handed an injected
 * `read` is looking at a fixture, and a fixture's content is not a property of its path -- serving it from a
 * path-keyed cache is how a gate comes to grade a copy of something else.
 */
function strippedOf(f, read, cacheable) {
    if (cacheable) { const hit = _stripCache.get(f); if (hit !== undefined) return hit; }
    // v4934 -- through runtimeGap's shared memo when the read is the real one, so the census recordDrift runs beside this one strips each file once
    const out = cacheable ? strippedOnce(f, read(f)) : stripComments(read(f));
    if (cacheable) _stripCache.set(f, out);
    return out;
}
// round 22: the guardian search reads RAW text (see census) -- cached on the same terms as the stripped text, so one
// clearScanCache() still makes a whole census cold, and a fixture's injected read never reaches a path-keyed entry
const _rawCache = new Map();       // absolute path -> { raw, mask } (mask filled on first use)
function rawOf(f, read, cacheable) {
    if (cacheable) { const hit = _rawCache.get(f); if (hit !== undefined) return hit; }
    const out = { raw: read(f), mask: null };
    if (cacheable) _rawCache.set(f, out);
    return out;
}
const _recCache = new Map();       // path -> the record rows in it, guardians not yet attached

// *** v4647r -- `cacheable` IS NEW, AND THE BYPASS IT REPLACES DID NOT BYPASS. *** census() called this as
// `memoable ? recordsIn(f, rd) : recordsIn.call(null, f, rd)`, which is the SAME CALL written two ways --
// `.call(null, ...)` changes nothing about which cache the body reaches. So a census handed an injected
// `read` was served, and could populate, a path-keyed cache of REAL file contents. Nothing has caught it
// because the fixtures use __fx_ paths that no real file occupies; the hazard is a fixture, or a written
// file, REUSING a path with new content and being answered from the old one -- which is exactly the
// staleness clearScanCache() exists to let the gate disprove.
function recordsIn(f, read, cacheable = true) {
    if (cacheable) { const hit = _recCache.get(f); if (hit) return hit; }
    const src = read(f);
    const out = [];
    RECORD_RE.lastIndex = 0;
    let m;
    // v4778: RECORD_RE cannot match without the literal below, and 388 of the merged tree's 4,581 files hold it, so the
    // rest skip the regex: 56 ms of RECORD_RE over 70 MB became a 29 ms substring test plus the regex over 388 files.
    if (src.includes(" = Object.freeze("))
    while ((m = RECORD_RE.exec(src))) {
        // v4536: m.index, not a fresh indexOf from the top of the file -- the match already knows where it
        // is, and searching again for a name that appears earlier in prose would find the prose.
        const { body, balanced } = recordBody(src, m.index);
        FIELD_RE.lastIndex = 0;
        out.push({ name: m[1], fields: [...body.matchAll(FIELD_RE)].map((x) => x[1]), bytes: body.length, balanced });
    }
    if (cacheable) _recCache.set(f, out);
    return out;
}

/** Drop both memos. The gate needs a cold scan to prove the warm one is not simply answering from a stale copy. */
export function clearScanCache() { _scanCache.clear(); _recCache.clear(); _importCache.clear(); _stripCache.clear(); _rawCache.clear(); }

/**
 * *** WHICH LOCAL NAMES A GATE COULD CALL `fn` BY, IF IT IMPORTS IT FROM `target` -- AND [] IF IT DOES NOT. ***
 *
 * A bare `\bfn\s*\(` search is not enough and was measured not to be: `agreement` is declared in THREE
 * modules in this tree, and the first cut of the default-argument edge credited ERASED_AT_V4394 to
 * physics/render/samplerCheck-selfcheck.mjs and tools/ship/videoFrames-selfcheck.mjs -- each of which calls
 * its OWN `agreement` -- and to tools/ship/shipBridge-selfcheck.mjs, where the word is English inside a test
 * label. Three false guardians out of four, which is the same over-permissive matcher this round already threw
 * an identifier probe away for.
 *
 * So the binding is followed instead of the spelling: the gate must import from the defining file, and the
 * name it calls must be the one that import gave it -- `{ fn }`, `{ fn as other }`, or `* as NS` then `NS.fn`.
 */
// One resolved import table per gate, built on first need. *** THIS IS NOT A TIDY-UP, IT IS 800 ms. ***
// The first cut called resolveSpec for every (gate, function, record) triple, and resolveSpec probes the disk
// with up to four existsSync per specifier -- about 195,000 of them across 1,621 gates, on the gate whose
// crossing of the 3,000 ms budget at v4536 is the reason this whole file has a header. Measured: 1,470 ->
// 2,275 ms with the table, 1,470 -> 1,545 ms with it.
const _importCache = new Map();     // gate rel -> Map(target rel -> [clause text])
function importTable(gateRel, gateSrc) {
    let t = _importCache.get(gateRel);
    if (t) return t;
    t = new Map();
    for (const m of gateSrc.matchAll(/import\s+([^;]*?)\s+from\s+["']([^"']+)["']/g)) {
        const to = resolveSpec(gateRel, m[2], ENG);
        if (!to || to === " outside") continue;
        if (!t.has(to)) t.set(to, []);
        t.get(to).push(m[1]);
    }
    _importCache.set(gateRel, t);
    return t;
}

export function importedAs(gateRel, gateSrc, target, fn) {
    const out = [];
    for (const clause of importTable(gateRel, gateSrc).get(target) || []) {
        const ns = clause.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/);
        if (ns) out.push(ns[1] + "." + fn);
        const braces = clause.match(/\{([\s\S]*)\}/);
        if (!braces) continue;
        for (const part of braces[1].split(",")) {
            const b = part.trim().match(/^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/);
            if (b && b[1] === fn) out.push(b[2] || b[1]);
        }
    }
    return out;
}

/**
 * *** ROUND 22 -- A GUARDIAN IS A GATE THAT USES THE NAME IN CODE, AND A NAME IN A STRING IS NOT A USE. ***
 *
 * census() credited a gate with guarding a record when its comment-stripped text CONTAINED the name, and v4675's
 * probe left the consequence on the record (PROBE_AT_V4675.proseGuardianship): a gate that writes a record's name
 * into a message or a sentence is its guardian. Measured on 146 records and 187 credited pairs, before this rule:
 *
 *   TWO PAIRS WERE NOT EVEN THE NAME. `includes` has no word boundary, so UNMEASURED_AT_V4424 credited slowCensus
 *     with MEASURED_AT_V4424 -- one of v4675's ten blind pairs -- and MEASURED_AT_V4424 credited colourReach with
 *     RED_AT_V4424 (M-E-A-S-U-RED_AT_V4424).
 *   TEN PAIRS NAME THE RECORD ONLY IN STRING TEXT. ADDED_AT_V4403's ONLY guardian was one of them: the record the
 *     probe found nobody noticing is the record nobody reads -- playerGround-selfcheck writes its name in a
 *     sentence about it.
 *
 * And the first measurement was wrong the other way, which is why this is a lexer of its own rather than
 * recordProbe.isCodeOffset: that answers "is a DECLARATION here", where text inside `${...}` is correctly not a
 * place a declaration can be. For a USE it is the opposite -- `${RC.FIXED_SINCE_V4279.length}` reads the record --
 * and isCodeOffset called five real reads string-only.
 *
 * codeMask(src) marks every character that is CODE: outside comments, outside string and template TEXT, outside
 * regex literals, and INSIDE template interpolations, to any depth. The regex rule is recordBody's and
 * isCodeOffset's (a `/` after one of `=(,:[!&|?{;` opens one), so the three agree about what a division is.
 */
export function codeMask(src) {
    const n = src.length, m = new Uint8Array(n);
    let prev = "";
    // lex CODE from i; inside an interpolation, stop after the `}` that closes it
    const code = (i, inInterp) => {
        let depth = 0;
        while (i < n) {
            const c = src[i];
            if (c === '"' || c === "'") {
                i++;
                while (i < n && src[i] !== c) { if (src[i] === "\\") i++; i++; }
                i++; prev = c; continue;
            }
            if (c === "`") { i = text(i + 1); prev = "`"; continue; }
            if (c === "/" && src[i + 1] === "/") { const e = src.indexOf("\n", i); i = e < 0 ? n : e; continue; }
            if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; continue; }
            if (c === "/" && /[=(,:[!&|?{;]/.test(prev)) {
                i++;
                while (i < n) {
                    if (src[i] === "\\") { i += 2; continue; }
                    if (src[i] === "[") { while (i < n && src[i] !== "]") { if (src[i] === "\\") i++; i++; } }
                    if (src[i] === "/") { i++; break; }
                    i++;
                }
                prev = "/"; continue;
            }
            if (inInterp) {
                if (c === "{") depth++;
                else if (c === "}") { if (depth === 0) return i + 1; depth--; }
            }
            m[i] = 1;
            if (!/\s/.test(c)) prev = c;
            i++;
        }
        return i;
    };
    // template TEXT from i (just past the backtick); returns the index past the closing backtick
    const text = (i) => {
        while (i < n) {
            if (src[i] === "\\") { i += 2; continue; }
            if (src[i] === "`") return i + 1;
            if (src[i] === "$" && src[i + 1] === "{") { prev = "{"; i = code(i + 2, true); continue; }
            i++;
        }
        return i;
    };
    code(0, false);
    return m;
}

/** Does `src` use `name` as a whole word, at least once, in CODE (codeMask)? `mask` may be passed in, cached. */
const _useRe = new Map();   // v4934 -- one RegExp per name, not one per name per file (it is a global one, so lastIndex is reset below)
export function usesInCode(src, name, mask = null) {
    if (!src.includes(name)) return false;
    let re = _useRe.get(name);
    if (!re) { re = new RegExp("(?<![\\w$])" + name + "(?![\\w$])", "g"); _useRe.set(name, re); }
    re.lastIndex = 0;
    let mk = mask, r;
    while ((r = re.exec(src))) { mk = mk || codeMask(src); if (mk[r.index]) return true; }
    return false;
}

/**
 * *** WHICH FILES NAME THESE RECORDS IN CODE -- WITH EVERY RECORD DECLARATION BLANKED FIRST. ***
 *
 * census() answers "which GATES name it", which is the guardian question. This answers the one underneath it:
 * does ANYTHING read it at all? A record that no code names is DOCUMENTARY -- it is prose in object form, and
 * asking which gate guards it is asking the wrong question. Eleven of this tree's 104 records are in that
 * position and were being reported as a coverage hole somebody forgot to close.
 *
 * Two exclusions, and both are the difference between a real answer and a flattering one:
 *   COMMENTS, for v4548's reason -- a gate that MENTIONS a record in its header was being credited with it.
 *   EVERY RECORD'S OWN DECLARATION AND BODY, which is new here and is what makes the count mean anything. A
 *   declaration is not a read, and neither is a mention inside ANOTHER record's body: recordReach.mjs's
 *   REACH_AT_V4548 lists "MEASURED_V4527" in `demotedByCommentStrip`, which is a string of data ABOUT the
 *   record, not code that reads it. Without the blanking, every one of the eleven scored a hit on its own
 *   declaration line and the whole population read as "named somewhere".
 *
 * *** IT IS ASKED ONLY OF THE NAMES HANDED IN, AND THAT IS A COST DECISION SAID OUT LOUD. *** Over all 104
 * records this is a 104 x 1,600 search, the same quadratic shape v4548 spent 500 ms per call on. The caller
 * asks it about the unguarded eleven, so it is 11 x 1,600. It is therefore NOT a general census and must not
 * be read as one.
 */
/** Lookup tables of record NAMES, blanked by readSites like a record body: naming a record is not reading it. */
export const NAME_TABLES = Object.freeze(["SWEEP_COMMIT_RECORD_NAMES"]);
export function readSites(names, { root = ENG } = {}) {
    const want = [...names];
    const out = new Map(want.map((n) => [n, []]));
    if (!want.length) return out;
    // *** v4778 -- THE CHEAP REJECT WAS THE EXPENSIVE PART. *** It read `want.some((n) => src.includes(n))`: 77 names
    // (frozenRecords-selfcheck hands in SWEEP_COMMIT_RECORD_NAMES) times 4,581 files and 70 MB, and a file that names
    // none of them -- nearly all of them -- paid all 77 scans. MEASURED on the merged tree: 1,018 ms, the largest
    // self-time in frozenRecords-selfcheck, which read 2,424 ms against the 2,200 recordReach's margin row allows.
    // ONE regex alternating the same literals asks the same question in one pass -- it matches exactly when some
    // name is a substring -- and took 64 ms over the same files, admitting the same 126. And an ANCHOR goes first: each
    // name's first `V<digit>`, or the whole name if it has none, so every name contains its anchor and a file holding
    // no anchor holds no name. The 77 share one anchor, `V4`; checking it first took the reject to 20 ms.
    const anyName = new RegExp(want.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"));
    const anchors = [...new Set(want.map((n) => (/V\d/.exec(n) || [n])[0]))];
    for (const f of sources(root)) {
        if (!/\.(mjs|js|cjs)$/.test(f)) continue;
        let src = TR.textOf(f);
        if (!anchors.some((a) => src.includes(a)) || !anyName.test(src)) continue;   // cheap reject before the expensive work
        // round 22: the blanking and the search run on the RAW text and the search asks for a use in CODE
        // (usesInCode skips comments itself, and the comment stripper mangles a string holding `//`)
        RECORD_RE.lastIndex = 0;
        let m;
        const spans = [], declMask = codeMask(src);
        while ((m = RECORD_RE.exec(src))) {
            if (!declMask[m.index]) continue;                      // a declaration written out in prose is not one
            const { body } = recordBody(src, m.index);
            spans.push([m.index, m.index + (body ? src.slice(m.index).indexOf(body) + body.length : m[0].length)]);
        }
        // v4776: a NAME TABLE is blanked for the same reason a record body is -- SWEEP_COMMIT_RECORD_NAMES lists the
        // records declared at v4487's commit as strings, and a list naming a record does not read it. Without this,
        // freezing that list moved seven documentary records to "read by code" in recordReach's split.
        for (const t of NAME_TABLES) {
            const at = src.indexOf("export const " + t + " = Object.freeze([");
            if (at < 0) continue;
            const end = src.indexOf("]);", at);
            if (end > at) spans.push([at, end + 3]);
        }
        for (const [a, b] of spans) src = src.slice(0, a) + " ".repeat(b - a) + src.slice(b);
        // v4934 -- NOTHING BLANKED MEANS THE SAME TEXT, SO THE SAME MASK. This lexed every matching file twice, and most
        // matching files hold no record declaration and no name table (spans is empty): the second lex was the first
        // one over again. Reused only when no span was blanked, so a file that did blank something is lexed afresh.
        // MEASURED (v4934): readSites 1,030 -> 920 ms with this and the per-name RegExp below; the output over the 77
        // names and census() hashes identical before and after (sha1 0139c0ca...). NOT SABOTAGE-PROVEN for the blanked
        // branch: a mask reused there goes 0 red too, because a blanked span no longer holds the name, so usesInCode
        // returns before it reads the mask -- the blanked branch is kept for the cases where the lexer state could differ.
        const mask = spans.length ? codeMask(src) : declMask;
        for (const n of want) if (usesInCode(src, n, mask)) out.get(n).push(rel(f));
    }
    return out;
}

/** Which gates name which records: `src.includes(name)` for every pair, computed through the runs a name can live in. */
export function guardianSearch(gateSrc, named) {
    const names = [...named.keys()], memo = new Map();
    const namesIn = (tok) => { let hit = memo.get(tok); if (!hit) { hit = names.filter((n) => tok.includes(n)); memo.set(tok, hit); } return hit; };
    for (const [g, src] of gateSrc) {
        const found = new Set();
        for (const run of vRuns(src)) for (const n of namesIn(run)) found.add(n);
        for (const n of names) if (found.has(n)) named.get(n).push(g);
    }
}

// *** v4778 -- THE RUNS ARE FOUND FROM THE V, NOT BY LISTING EVERY RUN AND KEEPING THE FEW WITH A V IN THEM. ***
// guardianSearch read `src.matchAll(/[A-Z0-9_]+/g)` and tested each match for V\d{3}. MEASURED on the merged tree:
// 874,489 matches over the 1,925 gate sources -- every capital, every digit, every underscore run, each one a match
// array for the collector -- to keep 275 distinct runs. That was ~180 ms a census, and frozenRecords-selfcheck takes
// two. So the search seeks V\d{3} and widens each hit to the edges of the [A-Z0-9_]+ run it sits in: the same
// maximal runs, the same set (a run holding two hits is taken once, the scan resuming at its end), and only the
// runs that can hold a name are ever built. Section 5 of the gate holds this against the pairwise search.
const V3 = /V\d{3}/g;
const inRun = (c) => (c >= 65 && c <= 90) || (c >= 48 && c <= 57) || c === 95;     // [A-Z0-9_]
function vRuns(src) {
    const out = [];
    V3.lastIndex = 0;
    let m;
    while ((m = V3.exec(src))) {
        let a = m.index, b = m.index + 4;
        while (a > 0 && inRun(src.charCodeAt(a - 1))) a--;
        while (b < src.length && inRun(src.charCodeAt(b))) b++;
        out.push(src.slice(a, b));
        V3.lastIndex = b;
    }
    return out;
}

/** The pairwise search guardianSearch replaces, kept so the gate can hold the two equal. */
export function guardianSearchNaive(gateSrc, named) {
    for (const [g, src] of gateSrc) for (const [name, list_] of named) if (src.includes(name)) list_.push(g);
}

/**
 * *** `guardians: false` SKIPS THE GATE SCAN, AND IT IS THE SAME MOVE assertionShape MADE AT v4645. ***
 * The record COUNT costs a walk and a regex. WHO GUARDS each record costs the comment strip over every gate
 * source plus a name search across all of them, and that is the bulk of the 738 ms this function takes on
 * this box. tools/ship/recordDrift.mjs's pre-flight asks only "how many records does the tree hold", so it
 * was paying for an answer it never reads -- on a gate inside the 3,000 ms sweep budget.
 *
 * The memo key CARRIES THE FLAG, because a cheap census served to a caller that asked for guardians is the
 * exact defect this file's own v4647r round found one level down, and `guardians` comes back NULL rather
 * than EMPTY: an empty list means the scan ran and found nothing, and null means it did not run.
 */
export function census({ files = null, read = null, exclude = null, guardians: withGuardians = true } = {}) {
    const memoable = files === null && read === null;
    // A REAL read is what makes a path-keyed cache sound; an injected one is a fixture and must not touch it.
    // This is deliberately NOT `memoable`: a census over an explicit `files` list of real paths (section 9's
    // written fixtures go through one) still reads real bytes, and still may not be served the whole-census
    // memo. The two questions are different and were one flag before.
    const cacheable = read === null;
    const key = String(exclude) + "|guardians:" + (withGuardians ? "1" : "0");
    if (memoable && _scanCache.has(key)) return _scanCache.get(key);
    const rd = read || ((f) => TR.textOf(f));
    const list = (files || sources()).filter((f) => !exclude || !exclude.test(rel(f)));
    const gates = list.filter((f) => /-selfcheck\.mjs$/.test(f));
    // *** v4548 -- COMMENTS OUT BEFORE THE GUARDIAN SEARCH, AND IT CHANGED ELEVEN ROWS. *** `guardians` asks
    // which gates NAME a record, and it asked with a raw substring test -- so a gate that MENTIONS a record
    // in its header, narrating why it exists, was credited with guarding it. Found the moment this round's
    // own tools/ship/recordReach-selfcheck.mjs told the story of BUDGET_DRIFT_V4536 in prose and the census
    // promoted that record from unguarded to guarded WITHOUT ANYTHING CHECKING IT. Measured across the tree:
    // 11 records lose a guardian once comments are stripped, and TWO of them lose their only one --
    // MEASURED_V4527 and BUDGET_DRIFT_V4536, which is the record whose staleness started this whole round.
    // Same defect vba/runtimeGap.mjs's own header records at v4462 ("eleven of the thirty-two threaded files
    // were prose ABOUT threads"), in the column that decides whether a record is protected at all.
    // Record DETECTION is left on the raw text and that is deliberate: a declaration only appears in code,
    // and stripping first was measured to find the same 94 records, so it would be cost without effect.
    const gateSrc = withGuardians ? gates.map((g) => [rel(g), strippedOf(g, rd, cacheable)]) : [];
    // *** v4555 -- THIS LINE READ `/\.mjs$/` AND THE WALK ABOVE ALREADY ACCEPTS .mjs, .cjs AND .js. ***
    // Every frozen record in a .js file was therefore invisible to this census AND to recordReach, which
    // derives its whole population from here -- so both under-reported, and not randomly: what they missed
    // was exactly the records written BESIDE the code they describe, which is where this session has been
    // putting them. tools/ship/playerGround-selfcheck.mjs section 10 pinned the hole and the pin was raised
    // five times waiting for this: four records at v4546, five at v4548, six at v4549, seven at v4550,
    // eight at v4552, NINE at v4554. It grew by one every round that did good work.
    // Widening is +9 records, +8 carrying fields, +68 FIELDS -- 118/57/279 becomes 127/65/347.
    const mjs = list.filter((f) => /\.(mjs|cjs|js)$/.test(f));
    // ONE pass over the gates per census instead of one per record: collect every name first, then ask each
    // gate source which of them it contains. Same answer, and the 152,000 searches happen once rather than
    // once per record's turn through the loop.
    const named = new Map();       // name -> [gate rel]
    const all = [];
    for (const f of mjs) for (const r of recordsIn(f, rd, cacheable))
        { all.push({ r, f }); if (!named.has(r.name)) named.set(r.name, []); }
    // v4715 -- THE SAME ANSWER WITHOUT ~270,000 SUBSTRING SEARCHES. Every gate source was searched for every record name,
    // and that loop was the largest self-time in this census while recordReach demands 800 ms of headroom from it. A
    // name is RECORD_RE's capture -- only [A-Z0-9_], and always holding V and three or four digits -- so wherever it
    // occurs it sits inside one maximal [A-Z0-9_]+ run that also holds V\d{3}. Those runs are collected per gate and
    // each distinct run is matched against the names once, tree-wide: `src.includes(name)` is true exactly when some
    // collected run includes it. Measured once over the whole tree, census() came back byte-identical, 1,124 -> 899 ms;
    // tools/ship/frozenRecords-selfcheck.mjs section 5 holds the two ways equal on every tenth live gate and on the
    // edge cases, since the full pairwise pass would spend the headroom it bought.
    // round 22 x v4715 -- BOTH ANSWERS AT ONCE. The v4715 run collection finds the CANDIDATE gates (a gate whose RAW text holds a V-run
    // that includes the name -- raw, not stripped, because the stripper reads a `//` inside a string as a comment and a slash-star
    // inside a string as a block that swallows real code), and only a candidate is lexed: a guardian USES the name in code, not in a
    // message and not as a substring of another identifier (UNMEASURED_AT_V4424 "guarded" MEASURED_AT_V4424). Candidates are a
    // superset of the users, so the lexing narrows and never widens, and the ~270,000 substring searches stay gone.
    {
        const cand = new Map([...named.keys()].map((nm) => [nm, []]));
        const rawBy = new Map();
        const gateRaw = withGuardians ? gates.map((g) => { const R = rawOf(g, rd, cacheable); rawBy.set(rel(g), R); return [rel(g), R.raw]; }) : [];
        guardianSearch(gateRaw, cand);
        for (const [name, list_] of named) {
            for (const g of cand.get(name)) {
                const R = rawBy.get(g);
                R.mask = R.mask || codeMask(R.raw);
                if (usesInCode(R.raw, name, R.mask)) list_.push(g);
            }
        }
    }
    // *** v4576 -- ONE LEVEL OF DERIVATION, BECAUSE A RECORD READ ONLY THROUGH ANOTHER ONE READ AS UNGUARDED. ***
    // The search above asks which gates NAME a record. Seven records failed it for a reason that is not a gap
    // in the tree: redCensus.mjs defines `RED_AT_V4531 = Object.freeze(RED_AT_V4531_GATES.map(...))`, so the
    // ARRAY is consumed only through the derived constant, and gates name the derived one. Corrupting the array
    // -- filing a green gate as a known red -- does redden registerDrift-selfcheck, measured, so it is guarded;
    // the search simply could not see through the derivation.
    //
    // SO A RECORD IS ALSO GUARDED BY WHATEVER GUARDS A RECORD DEFINED FROM IT IN THE SAME FILE. One level and
    // one file: a transitive closure over the whole tree would start crediting a record with guardians that
    // never touch its value, which is how a coverage number becomes a story. The edge has to be visible in the
    // defining module's own text, which is the same standard the NAME search uses.
    // v4718 -- WHICH FILES HOLD RECORDS IS KNOWN BEFORE ANY FILE IS STRIPPED. Both loops below stripped the comments out of all
    // ~4,000 source files and only then asked whether the file defined a record -- a handful do -- so nearly every strip was
    // thrown away, and on a slower host that alone took frozenRecords-selfcheck under recordReach's 800 ms of headroom. The
    // question now comes first. The stripped text is read only for files with records, so the census is unchanged by
    // construction, and it was measured byte-identical over the whole tree when this landed.
    const byFile = new Map();
    for (const x of all) { if (!byFile.has(x.f)) byFile.set(x.f, []); byFile.get(x.f).push(x.r.name); }
    for (const f of withGuardians ? mjs : []) {
        // *** THE STRIP MOVED BELOW THE TEST, AND THAT IS MOST OF THIS ROUND'S SAVING. *** It used to run
        // FIRST, on every one of the 4,289 files, and the very next line discards all but the handful that
        // declare two or more records -- so the comment strip was paid in full for files this loop then
        // refused to look at. Pure reordering: stripComments has no effect but its return value.
        // (v4664 and v4718 made this same move independently; the merge keeps v4718's byFile lookup, which
        // also drops the per-file `all.filter` scan, and v4664's cached strip and `guardians: false` skip.)
        const here = byFile.get(f) || [];
        if (here.length < 2) continue;
        const src = strippedOf(f, rd, cacheable);
        for (const r of here) {
            const at = src.indexOf("export const " + r + " = Object.freeze(");
            if (at < 0) continue;
            const { body } = recordBody(src, at);
            if (!body) continue;
            for (const other of here) {
                if (other === r || !body.includes(other)) continue;
                // r is DEFINED FROM other, so r's guardians also stand over other
                const from = named.get(r) || [], to = named.get(other);
                if (!to) continue;
                for (const g of from) if (!to.includes(g)) to.push(g);
            }
        }
    }
    // *** v4577 -- AND A SECOND EDGE, FOR A RECORD THAT REACHES ITS GATE AS A DEFAULT ARGUMENT. ***
    // tools/mutate/shadowedDefaults.mjs declares `agreement(rows, frozen = ERASED_AT_V4394)`, and its gate
    // calls `agreement(S.rows)` with one argument. The record is exercised on every run and the gate never
    // types its name, so the NAME search called it unguarded. MEASURED, not argued: changing one frozen value
    // in that record takes the gate from 0 FAIL lines and exit 0 to THREE and exit 1.
    //
    // So a record used as the DEFAULT VALUE of an exported function's parameter is guarded by whatever gates
    // CALL that function. Narrow on purpose -- the general rule, "a record named anywhere in its module's code
    // is reached by whatever reaches the module", would credit every record in redCensus.mjs with every gate
    // that imports it, which is how a coverage number stops meaning anything.
    const DEFAULT_ARG = /(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/g;
    for (const f of withGuardians ? mjs : []) {
        // Same reordering as the loop above, same reason: the strip was paid for every file in the tree and
        // this line throws away everything that declares no record at all.
        const here = new Set(byFile.get(f) || []);
        if (!here.size) continue;
        const src = strippedOf(f, rd, cacheable);
        const target = rel(f);
        for (const m of src.matchAll(DEFAULT_ARG)) {
            const fn = m[1];
            for (const rec of here) {
                // `,` OR END OF STRING: the capture above stops before the closing paren, so a record that is
                // the LAST parameter has nothing after it. Requiring `[,)]` here matched only records with a
                // parameter following them, which is why the first cut of this edge fired twice and missed the
                // one case it was written for.
                if (!new RegExp("=\\s*" + rec + "\\s*(?:,|$)").test(m[2].trim())) continue;
                const to = named.get(rec);
                if (!to) continue;
                // any gate that CALLS THIS MODULE'S function exercises the record through the default
                for (const [g, gsrc] of gateSrc) {
                    const names = importedAs(g, gsrc, target, fn);
                    if (!names.length) continue;
                    if (!names.some((n) => new RegExp("\\b" + n.replace(".", "\\.") + "\\s*\\(").test(gsrc))) continue;
                    if (!to.includes(g)) to.push(g);
                }
            }
        }
    }
    const rows = all.map(({ r, f }) => {
        const guardians = named.get(r.name);
        // *** v4563 -- THE SIBLING RULE WAS WRONG IN TWO MECHANICAL WAYS AND THE NUMBER IT PRODUCED WAS
        // MOSTLY ABOUT THIS TREE'S LAYOUT. ***
        //
        // (1) It built the sibling with `.replace(/\.mjs$/, "-selfcheck.mjs")`, WHICH IS A NO-OP ON A .js
        //     FILE -- so since v4555 widened this census to .js and .cjs, every record in a .js file had its
        //     sibling computed as THE FILE ITSELF, which no gate can ever be. Nine records, wrong by
        //     construction, counted as a finding.
        // (2) It compared FULL PATHS, so it looked for the gate BESIDE the module -- and this tree keeps its
        //     gates in tools/ship/. MEASURED: 17 of the 45 it flagged are guarded by a gate with exactly the
        //     right name, every one of them in tools/ship/. The heuristic was looking in the wrong place and
        //     reporting the answer as a defect.
        //
        // So the question is now "does the gate NAMED FOR THIS MODULE name this record, wherever it lives",
        // which is what the field always claimed. 45 -> 28. AND THE 28 ARE NOT A DEBT EITHER: they are
        // records in files that hold several subjects -- camera/camera.js holds seven, each guarded by its
        // own topic gate -- so a `camera-selfcheck.mjs` neither exists nor should. The count is REPORTED
        // beside the reason, because v4487 settled the principle already: "a sibling file is not the
        // criterion, the import graph is".
        const want = rel(f).split("/").pop().replace(/\.(mjs|cjs|js)$/, "-selfcheck.mjs");
        const sibling = withGuardians ? (guardians.find((g) => g.split("/").pop() === want) || null) : null;
        return Object.freeze({
            name: r.name, file: rel(f), fields: Object.freeze(r.fields.slice()), bytes: r.bytes, balanced: r.balanced,
            // NULL, not [], when the scan did not run: an empty list means the search happened and found
            // nothing, which is a finding, and a caller cannot tell the two apart from the same value.
            guardians: withGuardians ? Object.freeze(guardians.slice()) : null,
            siblingNamesIt: withGuardians ? sibling !== null : null,
            // Where that gate actually lives, when it is not beside the module. The layout fact, kept.
            siblingElsewhere: sibling && sibling !== rel(f).replace(/\.(mjs|cjs|js)$/, "-selfcheck.mjs")
                ? sibling : null,
        });
    });
    const out = Object.freeze({
        records: Object.freeze(rows),
        withFields: rows.filter((r) => r.fields.length).length,
        fields: rows.reduce((a, r) => a + r.fields.length, 0),
        // *** THE GUARDIAN-DERIVED FIELDS ARE NULL WHEN THE SCAN DID NOT RUN, for the reason the row above
        // gives: an empty list is a finding and a missing one is not, and returning [] here would tell a
        // caller that every record in the tree is unguarded. A caller asking these questions must ask for
        // the guardians; a caller asking only how many records exist need not pay 750 ms for them.
        unguarded: withGuardians ? Object.freeze(rows.filter((r) => !r.guardians.length).map((r) => r.name)) : null,
        unbalanced: Object.freeze(rows.filter((r) => !r.balanced).map((r) => r.name)),
        siblingWrong: withGuardians ? rows.filter((r) => r.guardians.length && !r.siblingNamesIt).length : null,
        // The 17: a gate named for the module, living in tools/ship/ rather than beside it. Not a defect --
        // it is where this tree keeps gates -- and counted so the next reader meets it as a number rather
        // than as part of siblingWrong.
        siblingElsewhere: withGuardians ? rows.filter((r) => r.siblingElsewhere).length : null,
        guardiansScanned: withGuardians,
    });
    if (memoable) _scanCache.set(key, out);
    return out;
}

/**
 * *** THE SWEEP, FROZEN, BECAUSE IT COSTS AN HOUR AND A GATE MAY NOT. *** Each row is a field that was really
 * bumped and a gate that was really run. corroborationCensus freezes a 4.79-hour sweep for the same reason;
 * what a gate can afford is the cheap half -- the enumeration above -- plus a ratchet on this number.
 */
/**
 * *** v4536 -- THE SWEEP RE-RUN, BECAUSE THE INSTRUMENT THAT ENUMERATED IT WAS WRONG. ***
 *
 * PROBE_AT_V4487 below is kept exactly as it was taken. It is not corrected in place, because it is an honest
 * record of a real sweep and what is wrong with it is a fact about the ENUMERATOR, not about the run. Read the
 * two together: this one supersedes it, and the pair is the evidence about the method.
 *
 * WHAT WAS WRONG. The census read a record's body as `src.slice(i, i + 6000)` and took the first twelve
 * `name: <digits>,` lines in it -- see recordBody above for the fourteen records the window and a balanced
 * extraction disagree about today. REPLAYED AGAINST THE SWEEP'S OWN COMMIT, 75f0c033, excluding this module
 * exactly as the gate does: the population was 74 records, 35 carrying fields, 138 FIELDS. The record says
 * 74 / 36 / 135. *** SO THREE FIELDS IN THE v4487 TREE WERE NEVER PROBED, AND ONE RECORD WAS CREDITED WITH
 * FIELDS IT DOES NOT HAVE. *** The 83/52 headline describes 135 fields that are not quite the 138 there were.
 *
 * AND THE SPLIT WAS TWO CLASSES WHERE THERE ARE FOUR. A +7 bump cannot redden a gate that is ALREADY RED, and
 * the v4487 sweep took no baseline, so every field whose only guardians were red scored as UNNOTICED. This run
 * takes the baseline first: 3 of the 31 guardian gates were red before a single field was touched
 * (frozenRecords-selfcheck, redCensus-selfcheck, runtimeGap-selfcheck). 'Never observed' and 'observed green'
 * are the two things v4408 proved are different, and one bucket for both is how the second becomes the first.
 *
 *     152 fields          83 NOTICED     61 UNNOTICED     0 UNMEASURABLE     8 NO GUARDIAN AT ALL
 *
 * 83 + 61 + 0 + 8 = 152, and the gate checks that addition. The unnoticed rate is 61 of the 144 that could be
 * measured -- 42.4% -- against the old headline's 52 of 135, 38.5%. *** AND 83 NOTICED IS THE NUMBER v4487
 * PRINTED, *** over a population nine fields larger and differently composed, reached by a different route:
 * the headline sat still while everything under it moved, which is the fourth time this file has caught that
 * happening to itself. The first pass read 72 / 55 / 17 / 8 -- see unmeasurableFirstPass.
 */
/**
 * v4776 -- THE RECORD NAMES DECLARED AT v4487's COMMIT (75f0c033), FROZEN, BECAUSE THE ROUTE THAT PUBLISHES CANNOT ASK.
 *
 * frozenRecords-selfcheck asks git which records existed at the sweep's commit, and on a shallow clone git cannot
 * answer -- so the gate went red, by design, on EVERY clone the publish route makes (`git clone --depth 1`), and
 * Keith's v4776 clone-verify came back DO NOT SHIP on it alone. The question has one answer forever: a commit does
 * not change. So the answer is written down here, derived from git in the round that wrote it, and the gate uses
 * git's live answer where git has the commit and CHECKS THIS LIST AGAINST IT, and uses the list where it does not.
 * Named without a version stamp on purpose: this is a lookup table, not a record, and the census must not count it.
 */
export const SWEEP_COMMIT_RECORD_NAMES = Object.freeze([
    "ADDED_AT_V4385", "ADDED_AT_V4395", "ADDED_AT_V4398", "ADDED_AT_V4403", "ADDED_AT_V4405", "ADDED_AT_V4407",
    "ARC_AT_V4478", "BTDF_AT_V4447", "BTDF_VERDICT_V4458", "BVH_AT_V4435", "CALL_COST_V4459", "CLOSED_AT_V4407",
    "COERCION_CENSUS_V4477", "COMMIT_BELT_V4329", "COMMIT_BELT_V4418", "COMMIT_BELT_V4472", "COMMIT_BELT_V4475",
    "COVERAGE_AT_V4456", "CROSSOVER_AT_V4441", "DEPENDANTS_AT_V4410", "DRIFT_AT_V4482", "ERASED_AT_V4394",
    "FIXED_AT_V4279", "FIXED_SINCE_V4279", "FIXED_SINCE_V4408", "FOUND_AT_V4472", "GRID_FAILS_AT_V4437",
    "KC_ERROR_AT_V4446", "KEY_DRIFT_V4460", "LEDGER_AT_V4472", "MARGIN_AT_V4481", "MEASURED_AT_V4412",
    "MEASURED_AT_V4415", "MEASURED_AT_V4418", "MEASURED_AT_V4419", "MEASURED_AT_V4421", "MEASURED_AT_V4422",
    "MEASURED_AT_V4424", "MEASURED_AT_V4425", "MEASURED_AT_V4427", "MEASURED_AT_V4429", "MEASURED_AT_V4430",
    "MEASURED_AT_V4432", "MEASURED_AT_V4462", "MEASURED_AT_V4463", "MEASURED_V4424", "MEASURED_V4425",
    "MEASURED_V4470", "NOISE_FLOOR_V4304", "NO_GATE_V4458", "OVERCOUNT_AT_V4455", "POSIX_AT_V4485", "PROBE_AT_V4487",
    "RECHECK_V4313", "RECHECK_V4314", "RECOVERED_SINCE_V4279", "RED_AT_V4279", "RED_AT_V4408", "RED_AT_V4408_GATES",
    "RED_AT_V4424", "RED_AT_V4424_GATES", "RED_AT_V4476", "RED_AT_V4476_GATES", "RED_AT_V4484", "RED_AT_V4484_GATES",
    "REFUSAL_ATTRIBUTION_V4481", "RETURNED_AT_V4476", "RISK_AT_V4438", "ROTATION_LOST_V4461", "SHAPE_AT_V4480",
    "STACK_AT_V4483", "STALE_EXILE_V4473", "STALE_GREENS_V4460", "SWEEP_SINCE_V4297", "SWEEP_V4297",
    "TAINT_AT_V4479", "VACUITY_AT_V4459"
]);

export const PROBE_AT_V4536 = Object.freeze({
    at: "v4536",
    probedAt: "207b74d0",          // the tree the +7 run was taken over, before this record was added to it
    commit: "75f0c033",            // v4487's commit -- what "was this record in the sweep?" is asked against
    method: "bump one integer field by 7 in place, run every gate that NAMES the record, restore and verify by " +
            "md5; a gate that was ALREADY RED at baseline cannot answer, and its fields are UNMEASURABLE " +
            "rather than unnoticed",
    // The population as probed, INCLUDING this module. `excluding` is what the gate compares, because this
    // module's own record count moves whenever a round like this one writes another.
    records: 91, withFields: 38, fields: 152,
    // *** v4548 -- THE THREE NUMBERS ABOVE ARE HISTORY AND THE `excluding` BLOCK BELOW IS RE-TAKEN EVERY
    // ROUND, AND THE GATE WAS COMPARING THEM TO EACH OTHER. *** Its subset row asserted
    // `excluding.records <= records`, which held only while the tree had not grown past this module's own
    // two records; at v4548 excluding reached 92 against a frozen 91 and the row went red on ARITHMETIC
    // rather than on anything being wrong. A frozen historical reading and a live one are not comparable and
    // the invariant was never about that. `currentIncludingModule` is the live counterpart of `excluding` --
    // both re-taken, both from the same census -- so the subset check compares like with like and the v4536
    // probe's own numbers stay exactly as they were taken.
    // v4562 -- RE-TAKEN with `excluding` below: 96/43/176 -> 97/44/180. The two move together by
    // construction, and the gate asserts the difference is exactly this module's own two records, so
    // updating one and not the other reddens a row that is about the exclude pattern rather than the count.
    // v4565/v4566 -- RE-TAKEN with `excluding` below: 97/44/180 -> 101/45/186, the same four records and the
    // same six fields, plus this module's own two records and their twenty fields.
    // v4568 -- RE-TAKEN with `excluding`: 101/45/186 -> 104/46/189, the same three records and three fields
    // plus this module's own two and their twenty.
    // v4577 -- RE-TAKEN with `excluding` below: 104/46/189 -> 105/47/192, the one record and its three fields.
    // v4578 -- RE-TAKEN with `excluding` below: 105/47/192 -> 106/47/192, the one record and none of its
    // values being a bare integer.
    // v4622 -- RE-TAKEN with `excluding` below: the ordinary growth of concurrent rounds took excluding to
    // 109/48/184; this module's own two records and their twenty fields are unchanged, so 111/50/204.
    // v4622b -- RE-TAKEN AGAIN, WITHIN THE SAME ROUND, WITH `excluding` above: 109 -> 111 records (this
    // round's own two-record redCensus.mjs registration), so 113/50/204.
    // v4584 -- RE-TAKEN with `excluding` below on origin/main, diverged from the branch above at 104/45/172:
    // 106/47/192 -> 107/48/198. *** AND THE FIRST NOTE HERE WAS WRONG ABOUT WHY. *** It blamed gateSweep's
    // since230, which the census does not count at all (RECORD_RE wants a version-stamped name).
    // v4585 measured main's own tree at 4f89c470 in a worktree: 105/46/178 against its recorded 104/45/172 --
    // the row had gone stale ON MAIN, where the quick sweep skips a gate whose inputs did not change, and the
    // merged tree's full run was the first to say so. Right numbers, wrong attribution, corrected here rather
    // than left.
    // v4587 -- RE-TAKEN with `excluding` below: 107/48/198 -> 108/48/198, the one record (NO_GATE_V4587) and
    // no field.
    // v4622-merge -- RE-TAKEN on this branch's actual merge of origin/main: the two histories above both
    // diverged from 104/45/172 and are both real. The final reading is a fresh census() over the merged tree.
    // v4622-merge-b -- RE-TAKEN with `excluding` below, after the actual merge landed and NO_GATE_V4587 and
    // COMMIT_BELT_DRIFT_V4621 arrived with it: 113 -> 114.
    // v4623 -- RE-TAKEN 114/50/204 -> 115/51/208 alongside the `excluding` pair below, for KIT_AT_V4623
    // and its four numeric fields. The two readings must stay exactly this module's own two records apart.
    // v4584 -- RE-TAKEN with `excluding` below: 106/47/192 -> 107/48/198, the one record (gateSweep's since230) and its
    // six fields, on the tree merged with main at v4583.
    // v4536 -- RE-TAKEN with `excluding`: 104/46/189 -> 105/47/199, the one new record PARTITION_AT_V4536 and
    // its ten fields, plus this module's own two and their twenty. The two readings move together by
    // construction and the row below asserts the gap is exactly this module's own pair.
    // v4537 -- RE-TAKEN with `excluding`: 105/47/199 -> 106/48/206, the one new record and its seven
    // fields, plus this module's own two and their twenty.
    // v4537 -- RE-TAKEN with `excluding`: 106/47/192 -> 108/49/209, the same two records and their
    // seventeen fields, plus this module's own two and their twenty.
    // v4538 -- RE-TAKEN with `excluding`: 108/49/209 -> 109/50/212, the one new record and its three
    // counted fields, plus this module's own two and their twenty.
    // v4538 -- RE-TAKEN with `excluding`: 109/50/212 -> 110/51/218.
    // v4539 -- RE-TAKEN with `excluding`: 110/51/218 -> 111/52/226.
    // v4539 -- RE-TAKEN with `excluding`: 111/52/226 -> 112/52/226.
    // v4540 -- RE-TAKEN with `excluding`: 107/48/198 -> 112/52/226.
    // v4540 -- RE-TAKEN AGAIN with `excluding`: 112/52/226 -> 112/52/228. NO RECORD ARRIVED. The two fields
    // are `standingTeleportWas` and `standingTeleportNow`, added to PROBE_AT_V4539 by this round's repair --
    // a record that already had fields gaining two more, which moves `fields` and neither of the other two.
    // The third field written beside them, `settlingKept: 0.3`, is NOT counted: FIELD_RE matches
    // `name: <digits>,` and a decimal is not that. Stated here rather than left for the next re-take.
    // v4540 -- RE-TAKEN A THIRD TIME: 112/52/228 -> 113/52/228. The arrival is this round's OWN
    // NO_GATE_V4540 in tools/ship/reportDoors.mjs -- a frozen list of module paths, so it is a record by
    // every rule here and carries not one numeric field. A ROUND THAT REGISTERS A NAME IN A DATED LIST HAS
    // ADDED A RECORD, which is the shape the pre-flight missed twice in one round.
    // v4541 -- RE-TAKEN with `excluding`: 113/52/228 -> 114/53/235. One record, CAPSULE_AT_V4541 in
    // physics/character/capsuleMove.mjs, carrying seven counted fields of the seventeen it holds -- the rest
    // are decimals, booleans or an array, none of which FIELD_RE's `name: <digits>,` matches.
    // v4542 -- RE-TAKEN with `excluding`: 114/53/235 -> 115/54/244. One record, BODY_AWARE_AT_V4542 in
    // world/surfaceProbe.mjs, carrying nine counted fields of its seventeen -- the rest are decimals or a
    // string, which FIELD_RE's `name: <digits>,` does not match.
    // v4543 -- RE-TAKEN with `excluding`: 115/54/244 -> 116/55/252. One record, GROUND_AT_V4543 in
    // physics/character/capsuleGround.mjs, carrying eight counted fields of its twenty-eight.
    // v4544 -- RE-TAKEN with `excluding`: 116/55/252 -> 117/56/267. One record, FALL_AT_V4544 in
    // physics/character/fallBody.mjs, carrying fifteen counted integer fields.
    // v4547 -- RE-TAKEN with `excluding` below: 117/56/273 -> 118/57/278, for AGREEMENT_AT_V4547 in
    // tools/ship/controllerAgreement.mjs and its five numeric fields. The two rounds between wrote their
    // records into camera/camera.js and this census cannot see a .js file at all -- which is why v4545 and
    // v4546 moved neither number and is pinned as a defect by playerGround-selfcheck section 10.
    // v4548 -- RE-TAKEN with `excluding` below: 118/57/278 -> 118/57/279. NO RECORD ARRIVED: this round's
    // own record went into camera/camera.js, which this census cannot see. The single field is
    // REACH_AT_V4548's cap-straddler entry in tools/ship/recordReach.mjs -- a round that edits an existing
    // record moves the field count without moving the record count, which is v4540's lesson arriving again
    // and the reason this is re-taken on EDITS and not only on arrivals.
    // v4555 -- RE-TAKEN under the wide rule: 118 / 57 / 279 becomes 127 / 65 / 347.
    // v4561 -- RE-TAKEN with `excluding`: 347 -> 376. THE TWO MOVE TOGETHER BY CONSTRUCTION and the gate
    // asserts the difference is exactly this module's own two records, so moving one and not the other
    // reddens the subset row -- which is what it did when I bumped `excluding` alone and had to come back.
    // v4562 -- AND THE RECORD COUNT MOVED FOR A REASON THAT IS ITSELF v4540'S LESSON: 125 -> 127 and
    // 127 -> 129, because REGISTERING A RED ADDED TWO RECORDS. RED_AT_V4562_GATES and RED_AT_V4562 are
    // version-stamped frozen exports, so naming a standing red in a dated list is an arrival as surely as
    // a measurement is. The FIELD counts did not move with them -- neither carries a numeric field -- which
    // is the exact mirror of v4540's NO_GATE_V4540.
    // *** RE-DERIVED AT THE main MERGE. *** Both lines re-took this against a tree the other could not see,
    // and the readings overlap on everything predating the split, so they are run over the merged tree rather
    // than added. Both prior readings are kept in the chain above; a discarded one is evidence about the method.
    // v4647f -- RE-TAKEN alongside `excluding`: 144 / 68 / 390 -> 146 / 69 / 392. The two halves are one
    // census run twice and they have to move together -- the row below asserts the difference between
    // them is EXACTLY this module's own two records, so re-taking one and not the other turns a stale
    // number into a contradiction. Read off census() and census({exclude:/frozenRecords/}), not adjusted.
    // v4647g -- RE-TAKEN alongside `excluding`: 146 / 69 / 392 -> 147 / 70 / 393. The two halves are one
    // census run twice and must move together, because the row below asserts their difference is EXACTLY
    // this module's own two records.
    // v4663 -- RE-TAKEN alongside `excluding`: 147 / 70 / 393 -> 148 / 71 / 398. The two halves are one
    // census run twice and must move together, because the row below asserts their difference is EXACTLY
    // this module's own two records.
    // v4664 -- RE-TAKEN alongside `excluding`: 148 / 71 / 398 -> 149 / 72 / 399. The two halves are one
    // census run twice and must move together, because the row below asserts their difference is EXACTLY
    // this module's own two records.
    // v4776 -- RE-TAKEN 149 -> 150 with `excluding` below, for COMMIT_BELT_DRIFT_V4776 (no field on its own lines).
    // v4778 -- RE-TAKEN 150 -> 151 with `excluding` below, at the rtx merge, for NO_GATE_V4778 (no field at all).
    // v4778 -- RE-TAKEN 151 / 72 / 399 -> 152 / 73 / 400 with `excluding` below, for COMMIT_BELT_DRIFT_V4778 (one field).
    // v4813 -- 152 -> 153 records, fields unmoved: STILL_OVER_AT_V4813 in tools/ship/sweepCoverage.mjs (see `excluding`).
    // v4815 -- 153 -> 154 records, fields unmoved: STILL_OVER_AT_V4815 in tools/ship/sweepCoverage.mjs (see `excluding`).
    // v4818 -- 154 -> 155 records, fields unmoved: STILL_OVER_AT_V4818 in tools/ship/sweepCoverage.mjs (see `excluding`).
    // v4800 -- RE-TAKEN 150 -> 151 with `excluding`, for RETURNED_AT_V4800 (no field on its own lines).
    // v4819 -- 155 -> 156 at the merge, fields unmoved: RETURNED_AT_V4800 (the exported-functions line, no field on its own lines).
    // v4819 -- 156 / 73 / 400 -> 157 / 74 / 401: COMMIT_BELT_DRIFT_V4819 in world/orreryFleet.mjs (one field on its own line, bodiesNow).
    // v4840 -- 157 / 74 / 401 -> 158 / 75 / 402: DOORS_AT_V4840 in tools/ship/wasmTeardown.mjs (one field on its own line, reach).
    // v4886 -- RE-TAKEN 178/93/515 -> 180/94/521 at the merge of the v4661-v4675 chain: PROBE_AT_V4675 (recordProbe's run) and one record from the tooling it brought, read off the live census.
    // round 22 -- 180/94/521 -> 181/95/530: PROBE_AT_V4675_R22 (one record, 9 fields); `excluding` does not move.
    // v4894 -- 181 -> 182: READINGS_AT_V4892 in ui/oceanReadings.mjs (nested lines, so no counted field); excluding below moves with it.
    // v4895 -- 182 / 95 / 530 -> 183 / 96 / 531: COMMIT_BELT_DRIFT_V4895 in world/orreryFleet.mjs (one field on its own line, bodiesNow); excluding moves with it (178/91/495 -> 179/92/496).
    // v4898 -- 183 / 96 / 531 -> 184 / 96 / 531: one record with no field on its own line, from the merged branches or this round's reportDoors list (excluding moves with it: 179 -> 180).
    // v4898 -- 184 / 96 / 531 -> 185 / 97 / 532: COMMIT_BELT_DRIFT_V4898 in world/orreryFleet.mjs (one field on its own line, bodiesNow); excluding moves with it (180/92/496 -> 181/93/497).
    // v4899 -- 185 / 97 / 532 -> 186 / 98 / 533: COMMIT_BELT_DRIFT_V4899 in world/orreryFleet.mjs (one field on its own line, bodiesNow); excluding moves with it (181/93/497 -> 182/94/498).
    // v4905 (excluding) -- 183 -> 184 with it.
    // v4905 (later) -- 188 / 98 / 533 -> 189 / 98 / 533 and excluding 184 -> 185: COMMIT_BELT_DRIFT_V4905 in world/orreryFleet.mjs (one field on its own line, bodiesNow), the belt record that names the workbook commit.
    // v4905 -- 187 / 98 / 533 -> 188 / 98 / 533: one more frozen record, NO_GATE_V4905 in tools/ship/reportDoors.mjs (the v4 and v5 study libraries gated from other names; read by code in the same file and named by reportDoors-selfcheck, no field of its own).
    // v4901 -- 186 / 98 / 533 -> 187 / 98 / 533: one more frozen record in the tree (a documentary table of the merged branches or this round's, no field of its own); excluding moves with it (182 -> 183).
    // v4922 -- 190 / 99 / 534 -> 191 / 99 / 534: one more frozen record, NO_GATE_V4922 in tools/ship/reportDoors.mjs (the rung 4a v6 study library gated from tools/subReservoirV6-selfcheck.mjs; read by code in the same file and named by reportDoors-selfcheck, no field of its own -- v4905's shape).
    // v4929 -- 191 / 99 / 534 -> 192 / 99 / 534: one more frozen record, COMMIT_BELT_DRIFT_V4929 in world/orreryFleet.mjs (hemibrain's second commit), built by spreading v4912's, no field of its own the census counts.
    // v4930 -- 192 / 99 / 534 -> 193 / 99 / 534: one more frozen record, SETTLED_TRANCHE_AFTER_V4928 in tools/ship/deferralCensus.mjs (the thirteen settled deferrals, each held against a declaration; read and guarded by deferralCensus-selfcheck section 6), no numeric field the census counts.
    // v4932 -- 193 / 99 / 534 -> 194 / 99 / 534: one more frozen record, COMMIT_BELT_DRIFT_V4932 in world/orreryFleet.mjs (male-cns's and zebrafish's merged commits), built by spreading v4929's, no field of its own the census counts.
    // v4933 -- 194 / 99 / 534 -> 194 / 100 / 535 and excluding 190 / 95 / 499 -> 190 / 96 / 500: NO new record; COMMIT_BELT_DRIFT_V4932 in world/orreryFleet.mjs was taken again IN PLACE (smaa arrived, male-cns carries the fly pathways line) and now names `bodiesNow: 29` itself instead of inheriting it by spread, so the census counts one field it did not before.
    // v4936 -- 194 / 100 / 535 -> 195 / 101 / 536 and excluding 190 / 96 / 500 -> 191 / 97 / 501: one more frozen record, COMMIT_BELT_DRIFT_V4936 in world/orreryFleet.mjs (male-cns, smaa and santon2025, read off git on a full clone), built by spreading v4932's, with one own field, bodiesNow; read off the gate.
    // v4939 -- 195 / 101 / 536 -> 196 / 102 / 537 and excluding 191 / 97 / 501 -> 192 / 98 / 502: one more frozen record, COMMIT_BELT_DRIFT_V4939 in world/orreryFleet.mjs (male-cns's 7d6f2c85, atlantis and abyssal-garden, read off git on a full clone), built by spreading 2026-12-01's, with one own field, bodiesNow; read off the gate.
    // 2026-12-08 -- 196 / 102 / 537 -> 197 / 102 / 537 and excluding 192 / 98 / 502 -> 193 / 98 / 502: one more frozen record, COMMIT_BELT_DRIFT_20261208 in world/orreryFleet.mjs (male-cns's 5261ec85, Part 127's data, read off git on a full clone), built by spreading v4939's, no field of its own the census counts; read off the gate.
    // v4944 -- 197 / 102 / 537 -> 198 / 102 / 537 and excluding 193 / 98 / 502 -> 194 / 98 / 502: one more frozen record, COMMIT_BELT_DRIFT_V4944 in world/orreryFleet.mjs (santon2025's merged crab commits), built by spreading 2026-12-08's, no field of its own the census counts.
    // v4947 -- 198 / 102 / 537 -> 199 / 103 / 538 and excluding 194 / 98 / 502 -> 195 / 99 / 503: one more frozen record, COMMIT_BELT_DRIFT_V4947 in world/orreryFleet.mjs (drerup2025's arrival, read off git on a full clone), built by spreading v4944's, with one own field the census counts (bodiesNow 33). Read off the gate.
    // v4950 -- 199 / 103 / 538 -> 200 / 104 / 539 and excluding 195 / 99 / 503 -> 196 / 100 / 504: one more frozen record, COMMIT_BELT_DRIFT_V4950 in world/orreryFleet.mjs (hyparquet and hyparquet-compressors arriving, read off git on a full clone), built by spreading v4947's, with one own field the census counts (bodiesNow 35). Read off the gate.
    // 2026-12-24 (v4952) -- 539 -> 540 and excluding 504 -> 505: ui/stageFlags.mjs MEASURED_AT_V4419 carries one more field on a line of its own (embedCallersBeforeStage3d, split off when the embed callers became seven).
    currentIncludingModule: Object.freeze({ records: 200, withFields: 104, fields: 540 }),
    // *** RE-TAKEN AT v4547, AND THIS ROUND IS NOT THE ROUND THAT MOVED IT. *** 90/37/146 -> 91/38/147, one
    // record: BUDGET_DRIFT_V4536, added by commit 4817a29b -- the SWEEP BUDGET round, ten rounds back -- which
    // did not re-take this reading. Nine committed rounds then shipped ALL GREEN over a stale census.
    // *** THE REASON IT SURVIVED NINE ROUNDS IS THE SUBJECT OF THE ROUND THAT BROKE IT. *** This gate takes
    // 3,446 ms and the ship-time sweep budget is 3,000, so frozenRecords-selfcheck NEVER RUNS AT SHIP TIME --
    // and neither does recordDrift-selfcheck, at 3,026 ms, 26 ms over. The tree's two stale-record detectors
    // are both outside the budget, so the one check that would have caught a record added without a re-take
    // was excluded by 446 ms, by the very round whose subject was that budget. Backlog item #14 counts 487
    // gates in that position; this is the first one measured to have actually cost something.
    // v4548 -- RE-TAKEN: 91/38/147 -> 92/39/150. One record, REACH_AT_V4548 in tools/ship/recordReach.mjs,
    // added by the round that asked how many records this ritual actually checks. The answer was 43 of 94.
    // v4550 -- RE-TAKEN: fields 150 -> 151. One field, REACH_AT_V4548.unmeasured, added when a random red in
    // recordReach-selfcheck turned out to be a torn read of the timings file and "never timed" had to be
    // split from "too slow". Records and withFields did not move: a field added to an existing record.
    // v4551 -- RE-TAKEN: fields 151 -> 152. One field, DRIFT_AT_V4482.cost.runtimeGapCensus, added when
    // recordDrift gained a sixth check and its cost had to go into the table the gate sums. Records and
    // withFields did not move: a field added to an existing record, the same shape as v4550. *** AND THE
    // NOTE ABOVE IS THIS ROUND'S SUBJECT, NOT BACKGROUND. *** It says the tree's two stale-record detectors
    // sit outside the sweep budget and so get skipped; the FSR arc then drifted FOUR records over five
    // rounds with nothing reading them, which is that sentence collecting on its debt. The sixth check is
    // the repair, and it very nearly repeated the fault: it took recordDrift-selfcheck from 1,799 ms to
    // 6,813 ms and only a memo brought it back to 2,647, inside the 3,000 ms budget with 350 ms to spare.
    // A control bought at the price of putting its own gate out of the sweep is not a control.
    // v4552 -- RE-TAKEN: 92/39/151 -> 93/40/153. One record, MEASURED_AT_V4552 in nav/detourScale.mjs,
    // holding what the engine's own terrain says about detours. It arrives GUARDED, which is the shape a
    // record should have and often does not: 20 of the 95 in this tree are named by no gate at all.
    // v4554 -- RE-TAKEN: 93/40/153 -> 94/41/156. One record, MEASURED_AT_V4553 in world/surfaceProbe.mjs,
    // holding what the terrain model and the voxels say about each other. It arrives GUARDED and under
    // budget, so recordReach's unchecked ceiling of 43 did not move.
    // v4562 -- RE-TAKEN: 94/41/156 -> 95/42/160. One record, SWEEP_CONTENTION_V4562 in
    // tools/ship/sweepCoverage.mjs, holding what an 8-worker sweep on a 4-core box does to the numbers it
    // files. It arrived guarded by a gate that is 9.1 s SERIALLY and therefore outside the ship-time sweep,
    // recordReach's ratchet went red for exactly that, and the rows were moved beside the record.
    // v4565/v4566 -- RE-TAKEN: 95/42/160 -> 99/43/166. FOUR records, from the round that ran the first bulk
    // pass at the over-budget pool (backlog #14) and triaged the eight new reds it surfaced: OVER_BUDGET_PASS_V4565
    // in tools/ship/sweepCoverage.mjs (the pass itself, and the only one of the four carrying fields -- the +6),
    // INSCOPE_ARRIVALS_SINCE_V4435 in tools/ship/absenceScope.mjs and NO_GATE_V4565 / UNGATED_ANYWHERE_V4565 in
    // tools/ship/reportDoors.mjs, all three arrivals-by-name rolls the reds needed. wgslCorpus.GENERATED_CASES
    // landed the same round and is NOT in this count: RECORD_RE matches `Object.freeze({`, and that one is a
    // frozen ARRAY. Stated rather than left as a discrepancy for the next re-take to trip over.
    // v4568 -- RE-TAKEN: 99/43/166 -> 102/44/169. THREE records from the round that opened the killed
    // bucket: KILLED_PASS_V4568 in tools/ship/sweepCoverage.mjs (the pass, and the only one with fields --
    // the +3), and RED_AT_V4568 plus WHY_V4568 in tools/ship/redCensus.mjs, which register the five reds it
    // found. RED_AT_V4568_GATES is a frozen ARRAY and so is not counted, the same distinction v4566 recorded
    // for wgslCorpus.GENERATED_CASES.
    // v4577 -- RE-TAKEN: 102/44/169 -> 103/45/172. ONE record, UNGUARDED_SPLIT_V4577 in
    // tools/ship/recordReach.mjs, from the round that asked what "unguarded" actually meant and found the
    // twelve were three different facts. It carries TWO countable fields, not the three it looks like:
    // `looseMatchGuardians: 4, looseMatchFalse: 3,` share a line and FIELD_RE counts `name: <digits>,` on its
    // OWN line, so the second one is not a field; `afterExcludingThisRecord` contributes the third. Stated
    // rather than left as a discrepancy, the same way
    // v4566 and v4568 stated the frozen ARRAYS that RECORD_RE does not match.
    // v4578 -- RE-TAKEN: 103/45/172 -> 104/45/172. ONE record, SHADER_SINHASH_V4578 in render/exactHash.mjs,
    // from the round that re-counted the shader-side sin-hash population. withFields and fields do NOT move:
    // every field it carries is a string or a frozen array of paths, and FIELD_RE counts `name: <digits>,`.
    // A record with no numeric field is still a record, and stating that is cheaper than the next re-take
    // wondering why one number moved and two did not.
    // RE-TAKEN: 104/45/172 -> 108/47/181, from the ordinary growth of concurrent rounds since -- no single
    // one named here because none of them touched this file; the live census is what the tree holds today.
    // v4622 -- RE-TAKEN: 108/47/181 -> 109/48/184, from the ordinary growth of concurrent rounds on this
    // same unshipped branch since -- no single one named here because none of them touched this file; the
    // live census is what the tree holds today.
    // v4622b -- RE-TAKEN AGAIN, WITHIN THE SAME ROUND: 109/48/184 -> 111/48/184. This round's own registration
    // of three reds added RED_AT_V4622_GATES and RED_AT_V4622 to redCensus.mjs -- two more V-stamped records,
    // no numeric fields in either (a frozen array and a map of gate->reason string), which is exactly the
    // "record with no numeric field is still a record" shape v4578's note above already names. Editing the
    // register that names a round's own reds is itself something a round does, and this file re-takes it.
    // v4584 -- RE-TAKEN: 104/45/172 -> 105/46/178, on origin/main, diverged from the branch above at that
    // same 104/45/172. NOT gateSweep's since230, as the first draft of this note said: sinceNNN records are
    // not version-stamped names and the census never counts them.
    // v4585 ran the census on main's own tree (4f89c470) and got 105/46/178 there too: the row was stale on
    // main.
    // v4587 -- RE-TAKEN: 105/46/178 -> 106/46/178, one record: reportDoors' NO_GATE_V4587, a dated list of
    // two module names and no numeric field, so records moves by one and withFields and fields do not.
    // v4622-merge -- RE-TAKEN on this branch's actual merge of origin/main: the two histories above both
    // diverged from 104/45/172 and are both real. The final reading is a fresh census() over the merged tree.
    // v4622-merge-b -- RE-TAKEN, after the actual merge landed: 111 -> 112. NO_GATE_V4587 (origin/main's own)
    // and COMMIT_BELT_DRIFT_V4621 both arrived; neither carries a numeric field.
    // v4623 -- RE-TAKEN 112/48/184 -> 113/49/188 for KIT_AT_V4623, which carries four numeric fields.
    // v4584 -- RE-TAKEN: 104/45/172 -> 105/46/178. ONE record, gateSweep.mjs's since230 (the fleetRouting gate's sweep
    // record, six fields: at, swept, green, red, added, verdict shapes), taken on the tree merged with main at v4583.
    // v4536 -- RE-TAKEN: 102/44/169 -> 103/45/179. ONE record, PARTITION_AT_V4536 in nav/partitionScore.mjs,
    // carrying the ten numbers behind that round's refusal of backlog item "navmesh-recast" piece (1). It is
    // the largest single-record field jump this census has recorded, which is a property of the round rather
    // than of the rule: the round's whole content is measurements that replace claims, so the record is where
    // they live. *** AND THE ORDINAL IS A KNOWN COLLISION, RECORDED RATHER THAN RENUMBERED: *** PROBE_AT_V4536
    // above carries the same stamp from the other line's counter, which runs ahead of the one main.js keeps.
    // v4537 -- RE-TAKEN: 103/45/179 -> 104/46/186. One record, BACKLOG_AT_V4537 in
    // tools/ship/backlogAbsence.mjs, carrying the seven numbers behind that round's grading of the backlog's
    // own absence claims.
    // v4537 -- RE-TAKEN AT THE MERGE: 104/45/172 -> 106/47/189, the two records this branch added --
    // PARTITION_AT_V4536 in nav/partitionScore.mjs and BACKLOG_AT_V4537 in tools/ship/backlogAbsence.mjs.
    // v4538 -- RE-TAKEN: 106/47/189 -> 107/48/192. One record, COST_AT_V4538 in nav/pathCost.mjs. It
    // carries ten fields and only THREE are counted: FIELD_RE matches `name: <digits>,` and seven of its
    // values are decimals with a trailing comment or a signed number, so they do not match. Stated rather
    // than left for the next re-take to wonder at, the way v4566 and v4578 stated their own misses.
    // v4538 -- RE-TAKEN AT THE MERGE: 107/48/192 -> 108/49/198. Both lines again.
    // v4539 -- RE-TAKEN: 108/49/198 -> 109/50/206. One record, PROBE_AT_V4539 in
    // physics/character/groundProbe.mjs.
    // v4539 -- RE-TAKEN AGAIN: 109/50/206 -> 110/50/206, for OUTOFSCOPE_ARRIVALS_SINCE_V4435, the second
    // list this round had to split out of the first. A repair to a record IS a record.
    // v4540 -- RE-TAKEN AT THE MERGE: 105/46/178 -> 110/50/206.
    // v4540 -- RE-TAKEN FOR THE REPAIR: 110/50/206 -> 110/50/208, the two integer fields v4540 wrote into
    // PROBE_AT_V4539. A ROUND THAT EDITS A RECORD RE-TAKES THIS TOO, not only a round that adds one --
    // which is the case the row's own prose had not yet had to say out loud.
    // v4540 -- RE-TAKEN A THIRD TIME: 110/50/208 -> 111/50/208, for NO_GATE_V4540, the list this round had
    // to open in reportDoors for an arrival that came through the merge. Zero numeric fields, so `fields`
    // does not move -- the mirror image of the re-take above it, where fields moved and records did not.
    // v4541 -- RE-TAKEN: 111/50/208 -> 112/51/215, for CAPSULE_AT_V4541 in physics/character/capsuleMove.mjs.
    // v4542 -- RE-TAKEN: 112/51/215 -> 113/52/224, for BODY_AWARE_AT_V4542 in world/surfaceProbe.mjs.
    // v4543 -- RE-TAKEN: 113/52/224 -> 114/53/232, for GROUND_AT_V4543.
    // v4544 -- RE-TAKEN: 114/53/232 -> 115/54/247, for FALL_AT_V4544.
    // v4544 -- RE-TAKEN AGAIN: 115/54/247 -> 115/54/253, for the six fields the round added to that
    // record after a reading party found five defects the gate could not see. NO RECORD ARRIVED, which
    // is the case v4540 had to teach this row: a repair that writes integers into an existing record
    // moves the census as surely as a new one.
    // v4547 -- RE-TAKEN with `currentIncludingModule` above: 115/54/253 -> 116/55/258. The difference
    // between the two blocks stays exactly this module's own two records and their twenty fields, which is
    // what the gate checks, so moving one and not the other reddens a row about the exclude pattern.
    // v4548 -- RE-TAKEN with `currentIncludingModule` above: 258 -> 259, the one field described there.
    // v4555 -- RE-TAKEN under the wide rule: 116 / 55 / 259 becomes 125 / 63 / 327. Nine of those records
    // and sixty-eight of those fields were always there; only the census's eyesight changed.
    // v4559 -- RE-TAKEN: 327 -> 339, the twelve fields the round wrote into PLAYER_WATER_AT_V4550 when it
    // re-took that census over the whole island instead of a 6.5% patch of it. NO RECORD ARRIVED, which is
    // v4540's case again: a repair that writes integers into an existing record moves this as surely as a
    // new one does.
    // v4560 -- RE-TAKEN: 339 -> 344, the five fields written into KAIJU_GROUND_AT_V4554 and
    // CAMERA_FALL_AT_V4548 when the round closed the kaiju double write. NO RECORD ARRIVED: both are repairs
    // to records that already existed, which is v4540's case and now v4559's twice over.
    // v4561 -- RE-TAKEN: 344 -> 356, the twelve fields written into KAIJU_GROUND_AT_V4554 when the round
    // gave the driven kaiju its own body height. NO RECORD ARRIVED, for the fourth round running.
    // v4562 -- RE-TAKEN: 356 -> 360, the four fields written into PLAYER_BODY_AT_V4549 when the horizontal
    // test became swept. BOTH HALVES MOVED TOGETHER THIS TIME: v4561 bumped this one alone and the subset
    // row caught it within the minute, which is the row doing exactly its job.
    // v4563+FSR -- RE-DERIVED AT THE MERGE: 127/63/360 here and 92/39/152 there become 134/63/361,
    // with currentIncludingModule 129/65/380 -> 136/65/381. BOTH HALVES MOVED TOGETHER, in one run.
    // Seven records arrive from the temporal/FSR line and they bring ONE countable field between them:
    // FIELD_RE matches `name: <digits>,` and the arc's records are mostly frozen arrays and strings --
    // the same miss v4566 stated for wgslCorpus.GENERATED_CASES and v4578 for SHADER_SINHASH_V4578.
    // Stated rather than left for the next re-take to wonder why records moved by seven and fields by one.
    // *** THE TWO LINES MERGED HERE, AND BOTH HAD RE-TAKEN THIS CENSUS AGAINST A TREE THE OTHER COULD NOT
    // SEE. *** This line last read 127/63/360 and the temporal/FSR line last read 92/39/152. Neither is the
    // merged tree's reading and the two MUST NOT BE ADDED: the sets overlap on every record that predates
    // the split, so a sum double-counts them. Re-derived by running the census over the merged tree, the way
    // the v4537 and v4540 merge notes above already require of this file -- "every number here is re-derived
    // from the merged tree and never summed from the two notes".
    // *** RE-DERIVED AT THE main MERGE. *** Both lines re-took this against a tree the other could not see,
    // and the readings overlap on everything predating the split, so they are run over the merged tree rather
    // than added. Both prior readings are kept in the chain above; a discarded one is evidence about the method.
    // *** v4645 -- RE-TAKEN AGAIN AND IT MOVED BY EXACTLY ONE FIELD, WHICH TURNED OUT TO BE ABOUT THIS
    // INSTRUMENT AND NOT ABOUT THE TREE: 370 -> 371. *** records and withFields did not move, so nothing
    // arrived -- one existing record grew a field. MY FIRST ATTRIBUTION WAS WRONG AND IS RECORDED AS WRONG: I
    // wrote that it was HAND_OBSERVED_V4641 in tools/ship/timingKind-selfcheck.mjs, this line's replacement of
    // a magic-fifty threshold with a named set, and then checked -- that symbol is not in the census at all.
    //
    // Diffed record by record against the pre-merge tree, the mover is vba/runtimeGap.mjs's MEASURED_AT_V4462,
    // 9 fields to 10, and the arrival is `threadsWithoutSelf`. Nothing declared it and nothing deleted it.
    // THIS LINE WROTE IT ON THE SAME LINE AS ITS NEIGHBOUR -- `wasmWithoutSelf: 22, threadsWithoutSelf: 22,` --
    // and main writes the two on separate lines. This census reads fields per LINE, so a second field sharing
    // a line with the first is invisible to it: `threadsWithoutSelf` has been a frozen field on this line for
    // as long as it has existed and was counted by nothing, in the instrument whose whole job is counting
    // frozen fields. The merge did not add a field; it adopted a formatting that lets one be seen.
    //
    // Recorded at 371, the live reading, because that is what the census measures. The LIMIT is named rather
    // than repaired here -- a per-line reader is the same species as the 6,000-character window this file's
    // own v4535 note records, and how many other records hide a field behind a comma is a question this round
    // did not ask and the next one should.
    // *** v4647f -- RE-TAKEN: 142 / 66 / 371 -> 144 / 67 / 372. *** The same two arrivals that left
    // recordReach red: GROUND_LIMIT_AT_V4647 in tools/ship/controllerAgreement.mjs and
    // SEPARATOR_SITES_AT_V4647 in tools/ship/posixAssumption.mjs, both written earlier in this session by
    // rounds that never re-took either census. TWO censuses of the same arrivals, in two files, both stale
    // and both red on the branch -- which is the argument for a census that is DERIVED every run over one
    // that is filed. This row says so itself: "a round that adds a record re-takes this, and that is the
    // point". It did not, and the gate is what said so.
    //
    // One of the two carries fields (withFields 66 -> 67, fields 371 -> 372); the other is a flat list.
    // v4647g -- RE-TAKEN: 144 / 67 / 372 -> 145 / 68 / 373. One arrival, SILENT_AT_V4647G in
    // tools/ship/cliArgs.mjs -- a record with fields, so all three move by one. Re-taken in the round that
    // added it: the two before it were found by a red gate four rounds late, which is the whole argument
    // for the line this row already carried -- a round that adds a record re-takes this.
    // v4663 -- RE-TAKEN: 145 / 68 / 373 -> 146 / 69 / 378. One arrival, WASM_AT_V4663 in
    // tools/ship/wasmTeardown.mjs -- a record WITH fields, so all three move, and fields by FIVE rather than
    // by one because that record carries five (at, screened, candidates, capMs, noMarker,
    // exitAfterWasmBefore, compilers -- the per-line reader this file's note above names as a LIMIT sees the
    // ones on their own lines). Re-taken in the round that added it, which is the line this row has been
    // carrying since v4647f and which two rounds before that one ignored.
    // v4664 -- RE-TAKEN: 146 / 69 / 378 -> 147 / 70 / 379. One arrival, EXILED_PASS_V4664 in
    // tools/ship/sweepCoverage.mjs -- the whole exiled pool run at last. Its `red` and `stillKilled` lists
    // are arrays of objects and of strings, so the per-line reader this file's note above names as a LIMIT
    // counts ONE field for it where a reader would say four; the reading is what the census measures, and
    // the limit is named rather than worked around.
    // v4776 -- RE-TAKEN: 147 / 70 / 379 -> 148 / 70 / 379. One arrival, COMMIT_BELT_DRIFT_V4776 in
    // world/orreryFleet.mjs -- built by spreading COMMIT_BELT_DRIFT_V4621 and replacing one body, so it carries
    // no numeric field ON ITS OWN LINES and the per-line reader counts none: records moves by one, the other two
    // do not. Re-taken in the round that added it.
    // v4778 -- RE-TAKEN: 148 / 70 / 379 -> 149 / 70 / 379 at the rtx merge. One arrival, NO_GATE_V4778 in
    // tools/ship/reportDoors.mjs -- a dated list of two module paths that came in with the rtx line, so a record
    // with no numeric field: records moves by one, the other two do not. v4540's lesson, arriving through a merge.
    // v4778 -- 149 / 70 / 379 -> 150 / 71 / 380 at the rtx merge: COMMIT_BELT_DRIFT_V4778 in world/orreryFleet.mjs, the
    // two bodies the rtx line vendored (male-cns, mikktspace). It spreads v4776's record and carries ONE numeric field on
    // its own lines, bodiesNow: 22, so all three move by one. Re-taken in the round that added it.
    // v4813 -- RE-TAKEN: 150 / 71 / 380 -> 151 / 71 / 380. One arrival, STILL_OVER_AT_V4813 in tools/ship/sweepCoverage.mjs --
    // wgslSpec leaving the oscillator roll when its alone cost crossed too. Its numbers sit inside the stillOver entry
    // and its top line shares strings, so the per-line reader counts no field on its own lines: records moves by one,
    // the other two do not. Re-taken in the round that added it.
    // v4815 -- RE-TAKEN: 151 / 71 / 380 -> 152 / 71 / 380. One arrival, STILL_OVER_AT_V4815 in tools/ship/sweepCoverage.mjs --
    // headlessGpu and sweepBudget back over on the host the record moved to. Same shape as v4813's: records by one only.
    // v4818 -- RE-TAKEN: 152 / 71 / 380 -> 153 / 71 / 380. One arrival, STILL_OVER_AT_V4818 in tools/ship/sweepCoverage.mjs --
    // orreryEjecta back over on the host the record came back to. Same shape again: records by one only.
    // v4800 -- RE-TAKEN: 148 -> 149 records, the other two unmoved. RETURNED_AT_V4800 in tools/ship/sweepCoverage.mjs --
    // its numbers sit inside an array of objects, so the per-line reader counts no field of its own. Re-taken in the round that added it.
    // v4819 -- RE-TAKEN AT THE MERGE: 153 / 71 / 380 -> 154 / 71 / 380. One arrival from the exported-functions line, RETURNED_AT_V4800
    // in tools/ship/sweepCoverage.mjs -- records by one only, as at v4800 on that line.
    // v4819 -- 154 / 71 / 380 -> 155 / 72 / 381: COMMIT_BELT_DRIFT_V4819 in world/orreryFleet.mjs, the exported-functions line's two
    // moved bodies and one arrival recorded at the merge. It spreads v4778's record and carries ONE numeric field on its own lines,
    // bodiesNow: 23, so all three move by one -- the shape of v4778's own arrival.
    // v4840 -- 155 / 72 / 381 -> 156 / 73 / 382: DOORS_AT_V4840 (tools/ship/wasmTeardown.mjs), read off census() excluding this module.
    // v4880 -- 156 / 73 / 382 -> 168 / 85 / 465 (including this module 170 / 87 / 485): the orrery-seeded merge brought twelve MEASURED_AT records, read off census().
    // v4886 -- 176 -> 177: the chain's orphanSets.ADMITTED_V4673 arrives as a record outside this module (fields held at 91/495).
    // v4912 -- 185 -> 186 excluding, 189 -> 190 including: COMMIT_BELT_DRIFT_V4912 in world/orreryFleet.mjs (box3d's fourth commit; no field of its own, read by orreryFleet-selfcheck).
    // v4922 -- 186 -> 187 with NO_GATE_V4922 (tools/ship/reportDoors.mjs), read off the gate.
    // v4929 -- 187 -> 188 with COMMIT_BELT_DRIFT_V4929 (world/orreryFleet.mjs), read off the gate.
    // v4930 -- 188 -> 189 with SETTLED_TRANCHE_AFTER_V4928 (tools/ship/deferralCensus.mjs), read off the gate.
    // v4932 -- 189 -> 190 with COMMIT_BELT_DRIFT_V4932 (world/orreryFleet.mjs), read off the gate.
    // v4933 -- 190 / 95 / 499 -> 190 / 96 / 500: see currentIncludingModule above (the one new own field, bodiesNow, of COMMIT_BELT_DRIFT_V4932).
    // v4936 -- 190 / 96 / 500 -> 191 / 97 / 501 with COMMIT_BELT_DRIFT_V4936 (world/orreryFleet.mjs), read off the gate.
    // v4939 -- 191 / 97 / 501 -> 192 / 98 / 502 with COMMIT_BELT_DRIFT_V4939 (world/orreryFleet.mjs), see currentIncludingModule.
    excluding: Object.freeze({ records: 196, withFields: 100, fields: 505 }),   // v4952: ui/stageFlags.mjs, one field; v4950: COMMIT_BELT_DRIFT_V4950; v4947: COMMIT_BELT_DRIFT_V4947; v4944: COMMIT_BELT_DRIFT_V4944; 2026-12-08: COMMIT_BELT_DRIFT_20261208; see currentIncludingModule
    // *** FOUR CLASSES, AND THEY MUST ADD UP. ***
    noticed: 83,
    unnoticed: 61,
    unmeasurable: 0,               // see unmeasurableFirstPass: both blockers were repaired mid-round
    noGuardianAtAll: 8,            // no -selfcheck file names the record, so there was nothing to run
    // *** THE FIRST PASS HAD SEVENTEEN IT COULD NOT MEASURE, AND THE ROUND REMOVED ITS OWN OBSTACLE. ***
    // Three records were guarded only by gates that were RED before a single field was touched, so a +7 bump
    // could not redden them: 72 / 55 / 17 / 8 on the first pass. Both blockers then went green -- this round
    // repaired frozenRecords-selfcheck, which is the red it was registered under at v4535, and a parallel
    // round on main repaired runtimeGap-selfcheck while this one was running. The seventeen were RE-PROBED
    // rather than left classified by a condition that had stopped being true: 11 noticed, 6 unnoticed, none
    // unmeasurable. LEAVING THEM WOULD HAVE BEEN THIS ROUND'S OWN SUBJECT COMMITTED ONE MORE TIME -- a bound
    // recorded as a measurement, and this time with the bound already lifted.
    unmeasurableFirstPass: Object.freeze({
        fields: 17, records: Object.freeze(["MEASURED_V4527", "PROBE_AT_V4487", "MEASURED_AT_V4462"]),
        blockedBy: Object.freeze(["tools/ship/frozenRecords-selfcheck.mjs", "tools/ship/runtimeGap-selfcheck.mjs"]),
        reProbed: Object.freeze({ noticed: 11, unnoticed: 6, unmeasurable: 0 }),
        firstPass: Object.freeze({ noticed: 72, unnoticed: 55, unmeasurable: 17, noGuardianAtAll: 8 }),
    }),
    unmeasurableRecords: Object.freeze([]),
    baselineRedGates: Object.freeze(["tools/ship/frozenRecords-selfcheck.mjs",
                                     "tools/ship/redCensus-selfcheck.mjs",
                                     "tools/ship/runtimeGap-selfcheck.mjs"]),
    guardianGates: 31,
    noGateNamesIt: 20,
    nothingNoticesAnyField: 10,
    fullyGuarded: 8,
    caughtByANonSiblingGate: 27,
    // What the replay says the v4487 record should have read, at its own commit, under a correct extraction.
    // *** v4555 -- RE-TAKEN AT THE SAME COMMIT WITH THE WIDE RULE, AND THIS RE-TAKE IS THE THING THAT WAS
    // BLOCKING THE FIX FOR TEN ROUNDS. *** The v4536 replay was correct FOR THE RULER IT USED: it walked
    // 75f0c033 with the census narrowed to `.mjs`, and under that ruler the tree held 74 / 35 / 138. The
    // narrowing is gone now, so the replay was re-run over the same commit, the same 3,893 files and the
    // same exclude, and the wide ruler finds 76 / 36 / 141. The two extra are ADDED_AT_V4403 in
    // physics/xpbd/rigidCouple.js and MEASURED_AT_V4463 in render/stereographic.js -- which have been
    // outside every headline this module has ever published, including the +7 sweep it was built for.
    // *** THE NARROW READING IS KEPT BESIDE IT RATHER THAN OVERWRITTEN, *** because it is a correct
    // measurement of a tree under a stated rule, and the pair is the evidence that the rule was the thing
    // that moved. The harness was validated by reproducing 74 / 35 / 138 exactly before the wide run.
    v4487Recount: Object.freeze({ records: 76, withFields: 36, fields: 141,
        // *** neverProbed GOES 3 TO 6 AND THE SIX DECOMPOSE CLEANLY, WHICH IS WHY IT IS WORTH THE FIELD. ***
        // 138 - 135 = 3 the BROKEN WINDOW missed; 141 - 138 = 3 more the NARROW RULER could not see, all
        // three belonging to MEASURED_AT_V4463 (ADDED_AT_V4403 carries none). Two different instruments
        // failing in the same direction on the same tree, found ten rounds apart.
        recordSays: "74 / 36 / 135", neverProbed: 6, missedByWindow: 3, missedByRuler: 3,
        narrowRuler: Object.freeze({ records: 74, withFields: 35, fields: 138,
            note: "the v4536 replay, correct under the .mjs-only census it was taken with" }),
        widenedAt: "v4555",
        theTwoItCouldNotSee: Object.freeze(["ADDED_AT_V4403", "MEASURED_AT_V4463"]) }),
    // The enumerator's failure modes, each with the record that shows it. Measured, not listed from memory.
    windowFailures: Object.freeze({
        recordsDisagreeing: 14,
        emptyRecordsCreditedWithFields: 6,     // ROTATION_BOUNDARY_V4533 is `Object.freeze([])` and got NINE
        overTheTwelveFieldCap: 2,              // MEASURED_AT_V4429 has 15, MEASURED_AT_V4432 has 16
        worstTruncation: "MEASURED_AT_V4462, 11.4 KB, 1 field seen of 10",
        worstLeak: "ROTATION_BOUNDARY_V4533, 56 bytes, 9 fields credited that belong to the record below it",
    }),
    limits: "unchanged from v4487 and worth repeating: a +7 bump is a corruption a gate may reasonably " +
            "survive, so UNNOTICED is not UNGUARDED -- see probeCatchesOneDirection below, which is still " +
            "true. What v4536 adds is that UNMEASURABLE is not UNNOTICED either, and that is a fact about " +
            "the harness rather than about the tree.",
    // *** AND THE HARNESS DAMAGED THE TREE ONCE, WHICH IS RECORDED BECAUSE IT IS THE SAME CLASS OF FAULT. ***
    harnessFault: "the first version of this probe restored the file in a `finally`, which SIGKILL does not " +
                  "run. Killing it left `regressedAmongChecked: 0` sitting in redCensus.mjs as a 7. The run " +
                  "above writes the original bytes to a SENTINEL FILE before each mutation and removes it only " +
                  "after an md5-verified restore, and recovers from any sentinel it finds at startup.",
});

export const PROBE_AT_V4487 = Object.freeze({
    at: "v4487",
    // The COMMIT the sweep was taken at, so "was this record in it?" is a question git can answer
    // rather than one inferred from a name. v4534 corrected this count by hand and wrote down that the
    // next record named for a version it merely DESCRIBES would land in the past silently again; it did,
    // the next round, and the gate reads the tree at this commit now instead of reading the names.
    commit: "75f0c033",
    method: "bump one integer field by 7 in place, run every gate that NAMES the record, restore; a field is " +
            "NOTICED if any of them exits 1",
    // *** v4534 CORRECTED THIS BY HAND FROM 74 TO 76, AND v4535 GAVE THE HAND BACK ITS 74. ***
    // v4534's reasoning was right and is kept here because it is what led to the repair: the row that reads
    // this count took a record's ARRIVAL from the version in its NAME, and REACH_ARRIVALS_SINCE_V4407 and
    // REACH_LOST_SINCE_V4407 arrived days after v4487 stamped V4407, because that is the version they are
    // ABOUT. *** A STAMP IN A NAME IS A CLAIM ABOUT THE SUBJECT, NOT ABOUT THE ARRIVAL. *** It corrected the
    // count and wrote down what was owed: "the next record named for a version it merely DESCRIBES will land
    // in the past silently again", and that dating an arrival "needs git, which this pure module does not
    // touch".
    //
    // THE NEXT ONE WAS THE NEXT ROUND, WITHIN THE HOUR, and the debt is paid where it can be: the MODULE
    // stays pure and the GATE asks git, in one call, which record declarations exist in the sweep's own
    // commit. The count returns to the 74 the sweep actually took, the two are excluded by measurement
    // rather than by being written down, and a third that would have landed in the past is caught by the
    // same rule without anybody adding to a list.
    records: 74, withFields: 36, fields: 135,
    noticed: 83, unnoticed: 52,
    noGateNamesIt: 14,
    nothingNoticesAnyField: 9,
    fullyGuarded: 13,
    caughtByANonSiblingGate: 31,
    // The first sweep, kept because a discarded reading is evidence about the method.
    firstSweepUsedSiblingsOnly: Object.freeze({ unnoticedPct: 37.0, wrong: "guardian set assumed, not derived" }),
    limits: "a +7 bump is a corruption a gate may reasonably survive, so UNNOTICED is not the same as " +
            "UNGUARDED. Four of the 52 were read by hand: two are real gaps, one is an INPUT the gate passes " +
            "on rather than checks, one is decoration beside a live check of the same property. 52 is the " +
            "population, not the debt.",
    // *** AND THE LIMIT WAS THEN DEMONSTRATED RATHER THAN ASSERTED, ON THIS ROUND'S OWN REPAIR. ***
    // TAINT_AT_V4479.builds was 0/2 guarded, so a consistency check was added -- buildsWhereNothingMoved <=
    // builds, examples <= builds, examples distinct. The probe STILL reads it unnoticed, correctly: +7 on
    // `builds` keeps every one of those inequalities true. The guard catches a DOWNWARD corruption and the
    // probe applies an UPWARD one, so a real guard against a different corruption reads here as no guard at
    // all. That field is left in the unnoticed count rather than argued out of it.
    probeCatchesOneDirection: Object.freeze({
        shown: "TAINT_AT_V4479.builds", guardAdded: "buildsWhereNothingMoved <= builds",
        stillUnnoticed: true,
        why: "the guard is an inequality the +7 preserves; a guard is not a re-derivation and a probe is not a proof",
    }),
});

/**
 * *** v4778 -- THE STALENESS QUESTION, WITHOUT THE GATE AROUND IT, SO verify.mjs CAN ASK IT. ***
 *
 * Keith's rig read tools/ship/frozenRecords-selfcheck.mjs at 5,230 ms against quickSweep's 3,000 ms budget, and
 * since 9ed30746 the rig's readings are the ones that decide what the sweep runs -- so on the box that decides a
 * ship, this module's detector did not run at all, and recordReach-selfcheck said so: "NO ROAD". v4639 met the
 * same fact about recordDrift by giving verify.mjs a step that calls drift() in-process; this is the same road
 * for the other detector.
 *
 * WHAT IT ASKS IS THE GATE'S CORE STALENESS ASSERTION AND NOTHING WIDER: the census this module froze against
 * the census the tree holds. Section 2 of the gate asserts `excluding` against census({ exclude: /frozenRecords/ })
 * and the v4487 population against the commit's record list; this asks those, plus `currentIncludingModule`
 * against the census with this module in it (the gate holds that one only by its difference from `excluding`,
 * and recordDrift's pre-flight by its record count), plus PROBE_AT_V4487's reconciliation with the replay that
 * retired it -- the arithmetic section 3 asserts, and the only reading of that record a step can afford.
 * What it does NOT ask is everything that needs fixtures, git, or the guardian search: the census here is
 * census({ guardians: false }), the same cheap one recordDrift's pre-flight takes, so it is memoised already
 * when verify runs this after drift(). The v4487 population is read off SWEEP_COMMIT_RECORD_NAMES, the frozen
 * list the gate itself falls back to on a shallow clone, and not off git: the gate compares the two, and a
 * step that shells out to git is a second instrument rather than a cheap one.
 *
 * MEASURED on this box, in-process: 518 ms for the including census cold plus 77 ms for the excluding one off
 * the same per-file record cache. After recordDrift's drift() in the same process the including census is
 * a memo hit; see verify.mjs step 1c for the cost there.
 *
 * Every input is injectable so recordReach-selfcheck can hand this a stale record and watch it say so, which
 * is what lets that gate count the records below as checked by this step rather than merely named by it.
 */
export function stale({ record = PROBE_AT_V4536, old = PROBE_AT_V4487, names = SWEEP_COMMIT_RECORD_NAMES,
                        take = census } = {}) {
    const inc = take({ guardians: false });
    const exc = take({ guardians: false, exclude: /frozenRecords/ });
    const triple = (c) => `${c.records.length} / ${c.withFields} / ${c.fields}`;
    const same = (c, f) => !!f && c.records.length === f.records && c.withFields === f.withFields && c.fields === f.fields;
    const atCommit = new Set(names);
    const atSweep = exc.records.filter((r) => atCommit.has(r.name)).length;
    const R = record.v4487Recount || {}, N = R.narrowRuler || {};
    const rows = [
        { name: "census excluding this module", stale: !same(exc, record.excluding),
          detail: `${triple(exc)} live, record says ${record.excluding ? `${record.excluding.records} / ${record.excluding.withFields} / ${record.excluding.fields}` : "nothing"}` +
                  " -- a round that adds a record re-takes this" },
        { name: "census including this module", stale: !same(inc, record.currentIncludingModule),
          detail: `${triple(inc)} live, record says ${record.currentIncludingModule ? `${record.currentIncludingModule.records} / ${record.currentIncludingModule.withFields} / ${record.currentIncludingModule.fields}` : "nothing"}` },
        { name: "records at the v4487 sweep's commit", stale: atSweep !== R.records,
          detail: `${atSweep} of today's records are on the commit's list, record says ${R.records}` },
        { name: "the v4487 record against the replay that retired it",
          stale: !(R.fields - old.fields === R.neverProbed && R.missedByWindow + R.missedByRuler === R.neverProbed &&
                   N.fields - old.fields === R.missedByWindow && R.fields - N.fields === R.missedByRuler &&
                   R.records - N.records === (R.theTwoItCouldNotSee || []).length && record.commit === old.commit),
          detail: `${old.fields} fields recorded at ${old.commit}, ${R.fields} replayed, ${R.neverProbed} never probed` },
    ];
    return { rows, stale: rows.filter((r) => r.stale) };
}

export function reportLines(c = null) {
    const s = c || census();
    const L = ["frozen records -- which of this tree's frozen numbers anything actually checks"];
    L.push(`  ${s.records.length} version-stamped frozen records, ${s.withFields} carrying numeric fields, ` +
           `${s.fields} fields`);
    L.push(`  ${s.unguarded.length} that NO gate names at all: ${s.unguarded.slice(0, 6).join(", ")}` +
           (s.unguarded.length > 6 ? ", ..." : ""));
    L.push(`  ${s.siblingWrong} named by SOME gate but not their sibling, and ${s.unguarded.length} by none ` +
           "-- the guardian set is derived, because assuming the sibling was wrong for 29 of 74");
    L.push(`  measured at ${PROBE_AT_V4487.at}: ${PROBE_AT_V4487.unnoticed} of ${PROBE_AT_V4487.fields} ` +
           `fields could be bumped by 7 with nothing going red, and ${PROBE_AT_V4487.caughtByANonSiblingGate} ` +
           "of the catches came from a gate that is not the record's sibling");
    L.push("  THE 52 IS A POPULATION AND NOT A DEBT: some are inputs, some sit beside a live check of the " +
           "same property, and some are real gaps. Four were read by hand and split three ways.");
    return L;
}

/**
 * *** THE +7 PROBE, RE-RUN WITH A VOCABULARY WIDE ENOUGH TO REACH THE RECORDS IT COULD NOT ASK. ***
 *
 * PROBE_AT_V4487 and PROBE_AT_V4536 recorded two runs of the right experiment with a harness nobody
 * committed, so the tree could not re-ask the question and v4536s headline stood for 138 rounds. The harness
 * is tools/ship/recordProbe.mjs now.
 *
 * TWO THINGS THE OLD ANSWER COULD NOT SAY, AND BOTH ARE FIXED HERE:
 *   THE VOCABULARY WAS INTEGER-ONLY. A bump reaches 63 of 148 records; the other 85 hold no bare integer.
 *     retitle (change one element of a list to a value no tree can contain) and drop (remove one, changing
 *     the length) reach them: {"bump":63,"retitle":64,"drop":37} mutations were used across this run.
 *   THE PAIRS WERE DISCARDED. v4536 stored noticed 83 / unnoticed 61 and no names, so 61 known
 *     non-detecting relationships existed and nobody could name one. 159 pairs are recorded below.
 */
export const PROBE_AT_V4675 = Object.freeze({
    at: "v4675",
    method: "locate the declaration as CODE (not in a comment, string, template interpolation or regex), " +
            "choose a mutation from what the record actually holds, run every gate that NAMES the record, " +
            "restore and verify every touched file byte-for-byte; a gate already red or killed cannot answer " +
            "and is UNMEASURABLE rather than blind (v4536s rule)",
    records: 148, pairs: 159,
    // THE PARTITION: every record in exactly one class, checked on every run rather than promised.
    noticed: 79, blind: 2, unmeasurable: 21,
    opaque: 1, empty: 23, derived: 11,
    unguarded: 11,
    baselineGates: 84, baselineRed: 14,
    // *** SHAPE, BECAUSE "NOTHING COULD CORRUPT IT" WAS THREE ANSWERS IN ONE. *** An EMPTY record
    // (Object.freeze([])) has nothing in it to make false. A DERIVED one (Object.freeze(X.map(...))) holds no
    // frozen value: the corruption that tests it is a corruption of its SOURCE, already a record here with its
    // own guardians -- it INHERITS rather than going unguarded. Only a LITERAL with no available mutation is a
    // gap in the vocabulary, and there is exactly one.
    nothingNoticed: Object.freeze(["ADDED_AT_V4403", "MEASURED_AT_V4422"]),
    opaqueRecords: Object.freeze(["OVERCOUNT_AT_V4455"]),
    // *** THE PAIRS v4536 THREW AWAY. *** Every guardian that was asked and did not change its verdict, by
    // name. A blind pair is not a bug in the record and not always a gap: a gate may legitimately name a
    // record it does not check. It is the list nobody could produce before.
    blindPairs: Object.freeze([
        Object.freeze({ record: "PLAYER_BODY_AT_V4549", gate: "tools/ship/playerGround-selfcheck.mjs" }),
        Object.freeze({ record: "GROUND_AT_V4543", gate: "tools/ship/playerBody-selfcheck.mjs" }),
        Object.freeze({ record: "MEASURED_AT_V4415", gate: "tools/ship/recordProbe-selfcheck.mjs" }),
        Object.freeze({ record: "ADDED_AT_V4403", gate: "tools/ship/playerGround-selfcheck.mjs" }),
        Object.freeze({ record: "MEASURED_AT_V4424", gate: "tools/ship/slowCensus-selfcheck.mjs" }),
        Object.freeze({ record: "MEASURED_AT_V4412", gate: "ev/shipDebris-selfcheck.mjs" }),
        Object.freeze({ record: "MEASURED_AT_V4422", gate: "render/fireSpread-selfcheck.mjs" }),
        Object.freeze({ record: "MEASURED_AT_V4463", gate: "tools/ship/playerGround-selfcheck.mjs" }),
        Object.freeze({ record: "ADMITTED_V4673", gate: "tools/ship/recordProbe-selfcheck.mjs" }),
        Object.freeze({ record: "RECOVERED_SINCE_V4279", gate: "tools/ship/slowCensus-selfcheck.mjs" }),
    ]),
    // *** AND FOUR OF THOSE PAIRS ARE THIS ROUNDS OWN PROSE. *** tools/ship/recordProbe-selfcheck.mjs NAMES
    // MEASURED_AT_V4415, PROBE_AT_V4536, PROBE_AT_V4487 and ADMITTED_V4673 while checking none of them, and
    // readSites reads a mention as guardianship -- so documenting a record makes you its guardian. It is the
    // sole guardian of NONE of them, so no records classification rests on it, but recordReachs guardian sets
    // are partly built from documentation and that is a round of its own.
    proseGuardianship: Object.freeze(["MEASURED_AT_V4415", "PROBE_AT_V4536", "PROBE_AT_V4487", "ADMITTED_V4673"]),
    // *** WHAT THIS RUN COST, RECORDED BECAUSE A DISCARDED READING IS EVIDENCE ABOUT THE METHOD. *** Five full
    // census passes were run and the first four thrown away, for twelve defects in the harness -- a baseline
    // taken after the treatment (48 of 81 gates read as red; three spot-checks were green), buckets that did
    // not partition (149 names over 148), a locator that matched a name in prose, a mutation that corrupted
    // comment text (inflating nothing-noticed from 2 to 10), an exclusion that cost nine real records, a
    // second lexer that disagreed with recordBody on comments, regex literals and template interpolation, and
    // a restore that only ran on the happy path -- which left a sentinel in tools/ship/orphanSets.mjs when a
    // run was killed. Every one was found by disbelieving a surprising number.
    passesRun: 5, passesDiscarded: 4, harnessDefects: 12,
});

/**
 * *** ROUND 22 -- THE PROBE RE-RUN WITH A DROP THAT CANNOT BREAK THE FILE, AND THE HEADLINE WAS MOSTLY SYNTAX ERRORS. ***
 *
 * PROBE_AT_V4675 is kept exactly as it was taken -- the file's rule for a run whose ENUMERATOR was wrong (see
 * PROBE_AT_V4536 beside PROBE_AT_V4487). What was wrong: `drop` removed the first quoted string followed by a comma, and
 * in `at: "v4578",` that is a field's VALUE, so the file stopped parsing and every gate importing it died on the
 * SyntaxError -- filed NOTICED. Over the census 94 of the 108 drops it offered broke the file. Now a drop removes only a
 * list element, and every mutated file must pass `node --check` before a gate is asked (tools/ship/recordProbe.mjs).
 * The guardians are also round 22's: a gate that USES the name in code (codeMask), not one that writes it in a sentence.
 *
 *   noticed 79 -> 52,  nothing noticed 2 -> 32,  unmeasurable 21 -> 18,  unguarded 11 -> 12
 *
 * 31 of the 32 "nothing noticed" are exactly the records whose old drop broke the file; the other is MEASURED_AT_V4422,
 * one of v4675's own two. Its other, ADDED_AT_V4403, is UNGUARDED now: its only guardian wrote its name in a sentence.
 * A record nothing notices is not WRONG -- no guardian that could answer changed its verdict when it was made false.
 */
export const PROBE_AT_V4675_R22 = Object.freeze({
    at: "round 22, on v4675",
    supersedes: "PROBE_AT_V4675",
    method: "as PROBE_AT_V4675, with two changes: a drop removes only a LIST element (its last code character before " +
            "it is `[` or `,`), and a mutated file must pass node --check before any gate is asked -- one that does not " +
            "is filed unparseable, never noticed; guardians are gates that USE the record in code (frozenRecords.codeMask)",
    records: 149, pairs: 140,
    noticed: 52, blind: 32, unmeasurable: 18,
    opaque: 1, empty: 23, derived: 11,
    unguarded: 12,
    // every pair, by verdict: the three sum to `pairs`
    pairsNoticed: 58, pairsBlind: 44, pairsUnmeasurable: 38,
    baselineGates: 82, baselineRed: 10,
    bump: 64, retitle: 63, drop: 8, unparseable: 0,
    // of the "nothing noticed", how many are records whose v4675 drop left the file unparseable
    syntaxNoticedAtV4675: 31,
    runSeconds: 895,
    nothingNoticed: Object.freeze([
        "PLAYER_SLOPE_AT_V4546",
        "RISK_AT_V4438",
        "BTDF_AT_V4447",
        "KC_ERROR_AT_V4446",
        "GRID_FAILS_AT_V4437",
        "BTDF_VERDICT_V4458",
        "CROSSOVER_AT_V4441",
        "MEASURED_AT_V4422",
        "TAINT_AT_V4479",
        "MARGIN_AT_V4481",
        "LET_FINISH_V4573",
        "NOISE_FLOOR_V4304",
        "SEPARATOR_SITES_AT_V4647",
        "POSIX_AT_V4485",
        "REACH_AT_V4548",
        "UNGUARDED_SPLIT_V4577",
        "FIXED_AT_V4279",
        "RECOVERED_SINCE_V4279",
        "FIXED_SINCE_V4279",
        "FIXED_SINCE_V4408",
        "RECHECK_V4314",
        "CALL_COST_V4459",
        "BUDGET_DRIFT_V4536",
        "KILLED_PASS_V4568",
        "LOAD_EXPERIMENT_V4576",
        "SPOT_CHECK_V4575",
        "EIGHT_WIDE_V4578",
        "SKEW_PROBE_V4578",
        "SURVIVORS_V4577",
        "VACUITY_AT_V4459",
        "MEASURED_V4528",
        "MEASURED_AT_V4553",
    ]),
    opaqueRecords: Object.freeze(["OVERCOUNT_AT_V4455"]),
});
