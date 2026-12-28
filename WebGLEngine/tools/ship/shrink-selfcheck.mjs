// WebGLEngine/tools/ship/shrink-selfcheck.mjs -- 2026-12-28 -- the gate for tools/ship/shrink.mjs: a made-up case that fails is found, is made as small as it goes, and can be had again.
// Run: node tools/ship/shrink-selfcheck.mjs (about a second). The faults are planted here, so that the smallest case of each is known beforehand.
"use strict";
import { spawnSync } from "node:child_process";
import { holds, hunt, replay, tell } from "./shrink.mjs";

const J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const small = (test, o) => { const r = hunt(test, o); return r.ok ? null : r.small.shown.map(([, v]) => v); };
const refused = (f, how) => { try { f(); return false; } catch (e) { return how.test(e.message); } };
const sum = (l) => l.reduce((a, b) => a + b, 0);

console.log("made small");
{
    const all = {
        "a number that is too large": [(d) => d.int(0, 1e6) < 1000, [1000]], "one below nothing": [(d) => d.int(-1e6, 1e6) > -77, [-77]], "one with a point": [(d) => d.num(-20, 20) < 3.7, [3.7]], "the same thing twice": [(d) => { const a = d.list(0, 40, () => d.int(0, 1000)); return new Set(a).size === a.length; }, [[0, 0]]],
        "a letter in a text": [(d) => !d.text(0, 30).includes("<"), ["<"]], "a list in a list": [(d) => !d.list(0, 10, () => d.list(0, 10, () => d.int(0, 9))).some((l) => l.length > 2 && l[1] === 7), [[[0, 7, 0]]]], "two that are so far apart": [(d) => { const a = d.int(0, 1e5), b = d.int(0, 1e5); return !(b - a > 10 && b - a < 500 && a > 300); }, [301, 312]],
        "the last of a choice": [(d) => d.pick(["a", "b", "c"]) !== "c", ["c"]], "never less than asked for": [(d) => d.list(3, 9, () => d.int(5, 9)).length < 3, [[5, 5, 5]]],
    }, got = Object.entries(all).map(([n, [t, want]]) => [n, small(t, { runs: 2000 }), want]); ok("!! the smallest case there is, for nine planted faults", got.every(([, a, b]) => J(a) === J(b)), got.map(([n, a]) => n + " " + J(a)).join("; "));
}
{ const r = hunt((d) => sum(d.list(0, 60, () => d.int(0, 100))) < 150), l = r.small.shown[0][1]; ok("a list that adds up to too much keeps no more than it needs, and not one too many of it", l.length === 2 && sum(l) === 150, J([r.first.shown[0][1].length + " things before", l])); }
{ const t = (d) => { const n = d.int(0, 1000); if (n > 500) throw new Error("too big: " + n); if (n > 30 && n < 300) throw new TypeError("odd"); }, seeds = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => { const r = hunt(t, { seed }); return [/odd/.test(r.first.why), /odd/.test(r.small.why), r.small.shown[0][1]]; }); ok("!! made smaller, it is still the same fault and not another", seeds.every(([a, b, n]) => a === b && n === (a ? 31 : 501)) && seeds.some(([a]) => a) && seeds.some(([a]) => !a), J(seeds.map((s) => s[2]))); }
{ const r = hunt((d) => { const x = d.int(0, 999); d.show("twice", 2 * x); return x < 40; }); ok("what the test has to say of the case is said of the small one", tell(r.small) === "40, twice = 80 -- it answered false", tell(r.small)); }
console.log("had again");
{ const t = (d) => { d.list(0, 9, () => d.num(-3, 3)); return d.int(0, 1e6) < 5e5; }, r = hunt(t), a = replay(t, r.tape); ok("!! the words it gives make the same case, and it fails as it did", a.failed && J(a.shown) === J(r.small.shown), r.tape); ok("words that are none are refused", ["", "b.1", "a.-1", "a.1..2", "a.zzzzzzzzzz"].every((s) => refused(() => replay(t, s), /is not a case/))); ok("!! a gate finds the same every time it is run, and something else when it is told another seed", J(hunt(t)) === J(r) && J(hunt(t, { seed: 5 }).first) !== J(r.first)); }
{ const code = `import { holds } from ${J(new URL("./shrink.mjs", import.meta.url).href)}; let n = 0; holds((name, yes, words) => console.log(yes, words, "ran", n), "x", (d) => { n++; return d.int(0, 1e6) < 1000; });`, go = (...a) => spawnSync(process.execPath, ["--input-type=module", "-e", code, "--", "the gate", ...a], { encoding: "utf8" }).stdout.trim(); const first = go(), tape = (/--replay (\S+)/.exec(first) || [])[1], again = go("--replay", tape), fine = go("--replay", "a.5"), more = go("--runs", "1", "--seed", "3"); ok("!! from the command line: the row says how, and that runs the one case and no other", /^false case \d+ failed/.test(first) && /^false only the case .* 1000 -- .* ran 1$/.test(again) && /^true .* ran 1$/.test(fine) && more === "true 1 cases ran 1", J([first, again, more])); ok("an option it does not know is refused and nothing is run", go("--replays", tape) === ""); }
console.log("no false comfort");
{
    ok("!! a test that waits is refused: it would pass whatever came of it", refused(() => hunt(async (d) => d.int(0, 9) < 0), /waits for something/)); let rows = []; const row = (n, yes, words) => rows.push([yes, words]); holds(row, "x", (d) => { if (d.int(0, 1000) !== 777) d.skip(); return true; }, { runs: 400 }); holds(row, "x", (d) => { if (d.bool()) d.skip(); }, { runs: 400 }); ok("!! a row that skips nearly all of its cases does not pass; one that skips half does, and says so", rows[0][0] === false && /next to nothing/.test(rows[0][1]) && rows[1][0] === true && /skipped/.test(rows[1][1]), J(rows));
    let n = 0; const r = hunt(() => ++n !== 5); ok("one that fails only once is said to, and is not made smaller", !r.ok && r.unsteady === true); rows = []; n = 0; holds(row, "x", () => ++n !== 5); ok("and the row says that", rows[0][0] === false && /does not fail twice/.test(rows[0][1]));
    const t0 = performance.now(), slow = hunt((d) => { const t = performance.now(); while (performance.now() - t < 5); return sum(d.list(0, 200, () => d.int(0, 100))) < 900; }, { runs: 1e6, ms: 200 }), took = performance.now() - t0; ok("it stops when its time is up, and hands over what it has", !slow.ok && took < 900 && slow.whole === false && slow.to <= slow.from, took.toFixed(0) + " ms"); rows = []; holds(row, "x", () => { const t = performance.now(); while (performance.now() - t < 5); }, { runs: 1000, ms: 60 }); ok("a row that had no time for all its cases says how many it did", rows[0][0] && /^\d+ cases of 1000, for want of time/.test(rows[0][1]), rows[0][1]);
    ok("!! what cannot be drawn is a fault of the test, said at once and not handed back as a case", [(d) => d.int(5, 2), (d) => d.num(0.1, 0.2, 1), (d) => d.int(0, 2 ** 40), (d) => d.pick([]), (d) => { for (;;) d.bool(); }].every((t) => refused(() => hunt(t), /^shrink: (there is no|a choice among|this case is made of)/)));
}
{
    const seen = { ends: new Set(), json: new Set(), bad: 0 }; hunt((d) => { const v = d.int(-7, 7), x = d.num(-1, 1, 0.1), j = d.json(), l = d.list(2, 5, () => d.bool()); seen.ends.add(v); if (v < -7 || v > 7 || !Number.isInteger(v) || Object.is(v, -0) || Math.abs(x) > 1 || String(x).length > 4 || l.length < 2 || l.length > 5) seen.bad++; seen.json.add(j === null ? "null" : Array.isArray(j) ? "list" : typeof j); JSON.stringify(j); }, { runs: 2000 });
    ok("everything asked for turns up, its ends too, and nothing else does", seen.ends.size === 15 && !seen.bad && seen.json.size === 6, J([seen.ends.size, seen.bad, [...seen.json]])); let first = null; hunt((d) => { first ??= [d.int(-5, 5), d.int(3, 9), d.num(-4, -2), d.bool(), d.list(1, 4, () => d.int(0, 9)), d.text(0, 5), d.json()]; }); ok("the first case tried is the simplest there is", J(first) === J([0, 3, -2, false, [0], "", null]), J(first));
}
console.log(fails ? `\n${fails} FAILED` : "\nALL PASS"); process.exitCode = fails ? 1 : 0;
