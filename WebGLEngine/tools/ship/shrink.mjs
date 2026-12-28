// WebGLEngine/tools/ship/shrink.mjs -- 2026-12-28 -- A GATE TRIES MANY MADE-UP CASES, AND WHEN ONE FAILS IT IS HANDED BACK AS SMALL AS IT WILL GO. Keith: "Add failure shrinking".
//
// TAKEN FROM BLOOD AS AN IDEA, NO CODE (github.com/anomalyco/blood, std/tape.blood and std/tape/shrink.blood, MIT): what a case is made of is not kept as rooms and names, but as the plain list of the choices
// that made it, and 0 is always the simplest choice. So one shrinker, which only takes choices out and makes them lower, does for every kind of case, and what it finds can always be made again.
//
// In a gate:
//   import { holds } from "./shrink.mjs";
//   holds(ok, "a place is found again", (d) => { const x = d.num(-20, 20), turn = d.int(-180, 180); d.show("back", back(there(x, turn))); return Math.abs(back(there(x, turn)) - x) < 1e-6; });
// A case fails when the function throws or answers false. The row then says the smallest case that fails in the same way, and how to run that one alone:
//   node tools/ship/x-selfcheck.mjs --replay a.0.3      and  --runs 5000 --seed 7  to look further than the gate does each time
// A gate is the same every time it is run: the seed is 1 unless it is told another.
//   hunt(test, { runs, seed, ms, tries, each })   the search itself: { ok, runs, skipped, small, first, tries, tape }
//   replay(test, tape)                      one case: { failed, why, shown }
// A case that is not done after `each` milliseconds (5000) is stopped, and has failed (2026-12-28, for the flies in Quake and Doom: a loop without an end was the first thing it was sent to look for).
// What it cannot do: a test that waits (async) is refused, and that none failed is not a proof. Gate: tools/ship/shrink-selfcheck.mjs.
"use strict";
import vm from "node:vm";
import { parseOrExit } from "./cliArgs.mjs";

const WIDEST = 2 ** 32, LONGEST = 20000, SKIP = Symbol("skip");
/** The test asks for what cannot be drawn. That is no failing case, and it is not made smaller: it goes straight out of the gate. */
class Misuse extends Error {}
const wrong = (words) => { throw new Misuse("shrink: " + words); };
const dice = (seed) => { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const tidy = (v) => (typeof v === "number" ? +v.toPrecision(12) : v);
/** What a failure is, without its numbers: a smaller case must go wrong in the same way, or a small case of one fault would be handed over as that of another. */
const kindOf = (e) => (e === false ? "false" : (e && e.name ? e.name + ": " + e.message : String(e)).replace(/-?\d+(\.\d+)?(e[+-]?\d+)?/gi, "#").slice(0, 200));
const wordsOf = (e) => (e === false ? "it answered false" : e && e.name ? (e.name === "Error" ? "" : e.name + ": ") + e.message : String(e));

/** What a test draws from. Each choice is a whole number from 0 up to its width. */
function drawer(given, rand) {
    const tape = [], lists = [], shown = []; let at = 0, quiet = 0;
    const choose = (width) => {   // 0 .. width, both in it
        if (!(width >= 0 && width < WIDEST && Number.isInteger(width))) wrong(`a choice among ${width + 1} is none, or too wide`); if (tape.length >= LONGEST) wrong("this case is made of more than " + LONGEST + " choices. Draw a seed, and make the many from that");
        let v = 0; if (at < given.length) v = given[at] <= width ? given[at] : 0; else if (rand && width) { const how = rand(); v = how < 0.08 ? 0 : how < 0.14 ? width : how < 0.3 ? Math.floor(rand() * Math.min(width + 1, 4)) : Math.floor(rand() * (width + 1)); }   // the ends, and the small ones, more often than chance would
        at++; tape.push(v); return v;
    };
    const note = (kind, v) => { if (!quiet) shown.push([kind, v]); return v; }, still = (f) => { quiet++; try { return f(); } finally { quiet--; } };
    /** a whole number from lo to hi. The simplest is the one nearest 0; a positive one is simpler than a negative one. */
    const whole = (lo, hi) => { if (!(Number.isInteger(lo) && Number.isInteger(hi) && lo <= hi)) wrong(`there is no whole number from ${lo} to ${hi}`); if (lo >= 0) return lo + choose(hi - lo); if (hi <= 0) return hi - choose(hi - lo); return choose(1) ? -choose(-lo) || 0 : choose(hi); };
    const d = {
        int: (lo, hi) => note("int", whole(lo, hi)),
        /** a number from lo to hi in steps, so that what is shown can be read and typed again */
        num: (lo, hi, step = 0.01) => note("num", tidy(whole(Math.ceil(lo / step - 1e-9), Math.floor(hi / step + 1e-9)) * step)),
        /** true or false; false is the simpler */
        bool: () => note("bool", choose(1) === 1),
        /** one of a list; the first is the simplest */
        pick: (from) => note("pick", from[choose(from.length - 1)]),
        /** least to most things, each made by make(d, i). Whole things can be taken out when it is made smaller. */
        list: (least, most, make) => note("list", still(() => { const slot = tape.length, n = least + choose(most - least), out = [], ends = []; for (let i = 0; i < n; i++) { const from = tape.length; out.push(make(d, i)); ends.push([from, tape.length]); } lists.push({ slot, least, ends }); return out; })),
        /** least to most letters out of these; the first is the simplest */
        text: (least, most, letters = "ab 0-.\n<\"é") => { const L = [...letters]; return note("text", still(() => d.list(least, most, () => L[choose(L.length - 1)]).join(""))); },
        /** anything that JSON can say, for what comes from outside */
        json: (deep = 3) => note("json", still(() => anything(d, choose, deep))),
        /** a thing with these parts, each made by its own function: shown as one */
        all: (parts) => note("all", still(() => Object.fromEntries(Object.entries(parts).map(([k, make]) => [k, make(d)])))),
        /** more to say about this case, when it is the one handed back */
        show: (name, v) => { shown.push([name, v]); return v; },
        /** this case is none: take another. A test that skips nearly all of them says so. */
        skip: () => { throw SKIP; },
    };
    return { d, tape, lists, shown };
}
function anything(d, choose, deep) { const k = choose(deep > 0 ? 7 : 5); if (k === 0) return null; if (k === 1) return choose(1) === 1; if (k === 2) return d.int(-1000, 1000); if (k === 3) return d.pick([0.5, -0.5, 1e9, 1e39, 1e-300, -1e300]); if (k === 4) return d.text(0, 6); if (k === 5) return d.pick(["", "0.5", "NaN", "constructor", "__proto__"]); if (k === 6) return d.list(0, 4, () => anything(d, choose, deep - 1)); return Object.fromEntries(d.list(0, 4, () => [d.pick(["x", "at", "name", "takes", "rooms"]), anything(d, choose, deep - 1)])); }

/** f(), stopped when it is not done in time. Only what node runs as a script can be stopped, so it is called from one. */
class Endless extends Error {}
const CALL = Symbol.for("swek.shrink.call"), script = new vm.Script('globalThis[Symbol.for("swek.shrink.call")]()');
function timed(f, each) { const was = globalThis[CALL]; globalThis[CALL] = f; try { return script.runInThisContext({ timeout: Math.ceil(each) }); } catch (e) { if (e && e.code === "ERR_SCRIPT_EXECUTION_TIMEOUT") throw new Endless(`it was not done after ${Math.ceil(each)} ms`); throw e; } finally { globalThis[CALL] = was; } }

function run(test, given, rand = null, each = 5000) {
    const { d, tape, lists, shown } = drawer(given, rand); let failed = false, skipped = false, error = null, answer;
    try { answer = timed(() => test(d), each); } catch (e) { if (e instanceof Misuse) throw e; if (e === SKIP) skipped = true; else { failed = true; error = e; } }
    if (answer && typeof answer.then === "function") { answer.then(() => {}, () => {}); wrong("this test waits for something. It would be taken to pass whatever came of it, so it is refused"); }
    if (answer === false) { failed = true; error = false; } return { failed, skipped, tape, lists, shown, endless: error instanceof Endless, kind: failed ? kindOf(error) : "", why: failed ? wordsOf(error) : "" };
}
const less = (a, b) => { if (a.length !== b.length) return a.length < b.length; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };

/** The smallest that still fails in the same way: fewer choices first, then lower ones. */
function smaller(test, from, { tries, until, each }) {
    let best = from, used = 0; const seen = new Set([from.tape.join()]), over = () => used >= tries || performance.now() > until;
    const attempt = (tape) => { if (over()) return false; const key = tape.join(); if (seen.has(key)) return false; seen.add(key); used++; const r = run(test, tape, null, each); if (!r.failed || r.kind !== from.kind || !less(r.tape, best.tape)) return false; best = r; return true; };
    const edit = (f) => { const t = best.tape.slice(); f(t); return attempt(t); };
    /** the lowest value from 0 to `high` that still fails, if they fail from some value on; else one that does */
    const lower = (high, set) => { if (high <= 0) return false; if (edit((t) => set(t, 0))) return true; let lo = 0, hi = high, any = false; while (hi - lo > 1 && !over()) { const mid = Math.floor((lo + hi) / 2); if (edit((t) => set(t, mid))) { hi = mid; any = true; } else lo = mid; } return any; };
    for (let again = true; again && !over();) {
        again = false;
        for (let l = best.lists.length - 1; l >= 0; l--) for (let size = best.lists[l]?.ends.length || 0; size >= 1; size = Math.floor(size / 2)) for (let i = (best.lists[l]?.ends.length || 0) - size; i >= 0; i -= 1) {   // things out of lists, many at a time and then one
            const L = best.lists[l]; if (!L || over() || L.ends.length - size < L.least) break; if (i + size > L.ends.length) continue; if (edit((t) => { t.splice(L.ends[i][0], L.ends[i + size - 1][1] - L.ends[i][0]); t[L.slot] -= size; })) again = true; }
        for (let size = 8; size >= 1; size >>= 1) for (let i = best.tape.length - size; i >= 0; i--) if (best.tape.slice(i, i + size).some(Boolean) && edit((t) => t.fill(0, i, i + size))) again = true;   // the simplest there is
        for (let i = 0; i < best.tape.length; i++) if (lower(best.tape[i], (t, v) => { t[i] = v; })) again = true;   // lower, one by one
        for (let i = 0; i < best.tape.length; i++) for (let k = i + 1; k < Math.min(best.tape.length, i + 24); k++) {   // two at once: the same number in two places, and two that must be so much apart
            const a = best.tape[i], b = best.tape[k], m = Math.min(a, b); if (!m || over()) continue; if (lower(m, (t, v) => { t[i] = a - m + v; t[k] = b - m + v; })) again = true; }
    }
    return { best, used, whole: !over() };
}

const write = (tape) => ["a", ...tape.map((v) => v.toString(36))].join(".");
function read(text) { const p = String(text).trim().split("."); if (p[0] !== "a" || p.slice(1).some((s) => !/^[0-9a-z]{1,7}$/.test(s))) throw new Error(`shrink: "${text}" is not a case: one looks like a.0.3f.2`); return p.slice(1).map((s) => parseInt(s, 36)); }
const outside = ({ why, shown }) => ({ why, shown: shown.map(([k, v]) => [k, v]) });

export function replay(test, tape, { each = 5000 } = {}) { const r = run(test, read(tape), null, each); return { failed: r.failed, skipped: r.skipped, ...outside(r) }; }
/** runs cases, or as many as there is time for (ms); a failing one is made smaller for as long again, or `tries` runs. */
export function hunt(test, { runs = 200, seed = 1, ms = 4000, tries = 4000, each = 5000 } = {}) {
    if (!(runs >= 1)) wrong("at least one case"); const t0 = performance.now(), rand = dice(seed); let n = 0, skipped = 0, slowest = 0;
    for (; n < runs && (n === 0 || performance.now() - t0 < ms); n++) {
        const t1 = performance.now(), r = run(test, n === 0 ? new Array(64).fill(0) : [], dice(1 + Math.floor(rand() * 4294967295)), each); if (r.skipped) skipped++; if (!r.failed) { slowest = Math.max(slowest, performance.now() - t1); continue; }   // the first is the simplest there is
        if (r.endless) each = Math.min(each, Math.max(150, 30 * slowest));   // every try that fails takes as long as it is let: thirty times the slowest that ended is long enough to tell
        const again = run(test, r.tape, null, each); if (!again.failed || again.kind !== r.kind) return { ok: false, runs: n + 1, skipped, tape: write(r.tape), first: outside(r), small: outside(r), tries: 1, unsteady: true };
        const { best, used, whole } = smaller(test, again, { tries, until: performance.now() + ms, each }); return { ok: false, runs: n + 1, skipped, tape: write(best.tape), first: outside(r), small: outside(best), tries: used, whole, from: r.tape.length, to: best.tape.length };
    }
    return { ok: skipped < 0.9 * n || n < 10, runs: n, asked: runs, skipped };
}

const say = (v) => { let s; try { s = v instanceof Float32Array || v instanceof Float64Array || v instanceof Uint32Array ? "[" + [...v].join(",") + "]" : JSON.stringify(v, (k, x) => (typeof x === "number" && !Number.isFinite(x) ? String(x) : x)); } catch (e) { s = String(v); } s = s === undefined ? String(v) : s; return s.length > 300 ? s.slice(0, 297) + "..." : s; };
/** One case in words: what was drawn, in order, then what the test had to say of it. */
export const tell = ({ why, shown }) => (shown.length > 40 ? `(${shown.length - 40} more before these) ` : "") + (shown.length ? shown.slice(-40).map(([k, v]) => (/^(int|num|bool|pick|list|text|json|all)$/.test(k) ? "" : k + " = ") + say(v)).join(", ") : "nothing drawn") + " -- " + why;
/** Read when the first row is reached, and only then: a gate that uses this takes these three, and with takes() its own, and refuses any other. */
let given = null; const asked = (name) => (given ??= takes().values)["--" + name];
/** For a gate with options of its own: they are read together with these three, so that neither refuses the other's. Called before the first holds(). Gives parseOrExit's { values, flags }. */
export function takes({ tag = "shrink", values = {}, flags = [] } = {}) { const cli = parseOrExit(tag, { values: { "--replay": "string", "--runs": "number", "--seed": "number", ...values }, flags }); given = cli.values; return cli; }
/** A row of a gate. ok(name, whether, words) is the gate's own. */
export function holds(ok, name, test, options = {}) {
    const one = asked("replay"); if (one !== undefined) { const r = replay(test, one, options); ok(name, !r.failed, "only the case " + one + ": " + (r.failed ? tell(r) : "it does not fail this row")); return !r.failed; }
    const more = {}; for (const k of ["runs", "seed"]) if (asked(k) !== undefined) { more[k] = asked(k); if (!Number.isInteger(more[k])) wrong(`--${k} is a whole number`); } if (more.runs) more.ms = 60000;
    const r = hunt(test, { ...options, ...more }); if (r.ok) ok(name, true, r.runs + " cases" + (r.runs < r.asked ? " of " + r.asked + ", for want of time" : "") + (r.skipped ? ", " + r.skipped + " of them skipped" : ""));
    else if (!r.small) ok(name, false, `${r.skipped} of ${r.runs} cases were skipped: this row looks at next to nothing`);
    else ok(name, false, (r.unsteady ? "the same case does not fail twice, so it could not be made smaller: " : `case ${r.runs} failed; the smallest like it (${r.from} choices down to ${r.to}, ${r.tries} tries${r.whole ? "" : ", stopped for time"}): `) + tell(r.small) + "   again: --replay " + r.tape); return r.ok;
}
