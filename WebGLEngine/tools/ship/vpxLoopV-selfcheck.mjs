#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopV-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round V's VPX half (brain/VPX_LOOP_V_WIP.md, registered at 9e9425ea9
// before any code). Run: node tools/ship/vpxLoopV-selfcheck.mjs   (about ten seconds: it plays VX's reference, 120 balls, in our simulator; it starts no program and opens no socket).
// Its Run gate is tools/ship/vpxLoopVRun-selfcheck.mjs; the simulator half's gate is tools/ship/pinballX-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the register's text (its sha as committed) and its numbers as brain/vpxLoopV.mjs holds them; the players (NONE, SCRIPTED, X in lexical order, Round Q's permutations
// over them; X pinned to the simulator half's champion by its seed and sha once those records are committed); THE ESCAPE (its schedule to the millisecond, the nearer flipper, when it comes --
// two failed attempts near each other and the ball near the latest -- and when it frees: only after it ends, within 2 s); THE STRIKE (SCRIPTED's rise near the pivot, the ball up and 10 faster
// 100 ms later, and each of those conditions failing alone); the place in VX's playfield; the reference as the register fixes it (SCRIPTED on VX tables 501 to 512, 10 balls each, the
// seeds, each table's own flippers); the sampler's player and segments; every row at its minimum and its band's edges; the words in their order; purity.
//
// SABOTAGES (42, each one edit to brain/vpxLoopV.mjs, the gate run, the file restored and its md5 checked; red counts in brackets; logged AFTER they were run):
//   Q01 an escape after 3 failed (6), Q02 within 40 VP (2), Q03 held 900 ms (2), Q04 released 100 ms (2), Q05 two taps (2), Q06 freed above 40 (1), Q07 freed by speed during the escape (1), Q08 the
//   not-freed window from the escape's start (1, after the mend below), Q09 an unread attempt counted as failed (1, after the mend below), Q10 no check that the ball is near the latest attempt (1),
//   Q11 no check that the two attempts lay near each other (1), Q12 the farther flipper (3), Q13 a tap 101 ms (1), Q14 held through the release (1), Q15 pulses not kept as attempts (5), Q16 a strike
//   5 faster (2), Q17 read 150 ms after (1), Q18 any player's rise a strike (1), Q19 a strike moving down (1), Q20 the right flipper's strike from the left pivot (1), Q21 VX's playfield to y 40 (3),
//   Q22 round 6's gravity band (2), Q23 inside 0.9 (2), Q24 a share of 0.6 (2), Q25 VH's minimum 20 (2), Q26 the reference's SCRIPTED told table 501's flippers (1), Q27 9 balls a table (3), Q28 the
//   reference's samples marked X (2), Q29 VPX's samples all marked SCRIPTED (1), Q30 the players out of lexical order (2), Q31 VE counting escapes not read (1), Q32 V2 HELD on CANNOT (1), Q33 the VN
//   words skipped (1), Q34 V1 against NONE (2), Q35 VN counting every end (1), Q36 V2 left read when V0 missed (1), Q37 the register's sha moved (1), Q38 a node: import (1), Q39 the cached reference
//   handed out itself (1), Q41 VE's minimum 2 (2), Q42 V0 without the tick (1).
//   Q40 (the pulse's own reading left on a pulse the escape took the place of) went 0 red and is EQUIVALENT: that pulse object is in neither the attempts nor the record's pulses, so nothing reads it.
//   FOUND ON THE SWEEP, said plainly: Q08 and Q09 went 0 red at first (no fixture moved the ball after the escape's first 2 s, and none had an attempt that was not read). Mended with a ball moving
//   from 3.6 s after the escape began, and with a ball gone while the first pulse was read; both 1 red on the re-run.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as V from "../../brain/vpxLoop.mjs";
import * as U from "../../brain/vpxLoopU.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import { makeVariantX, PinballSimX } from "../../brain/pinball/pinballVariantX.mjs";
import { scriptedOn } from "../../brain/pinball/pinballVariant.mjs";
import { champion, hashWeights } from "./pinballX.mjs";
import { scripted } from "../../brain/pinball/pinballPlayers.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const J = JSON.stringify;
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };
const near = (a, b, tol) => Number.isFinite(a) && Math.abs(a - b) <= tol;

console.log("1. the register and its numbers");
ok("!! the register is the committed text (sha256 as at 9e9425ea9, up to its section 6) -- not edited after the code", () => {
    const t = fs.readFileSync(path.join(ENG, "brain", "VPX_LOOP_V_WIP.md"), "utf8"), cut = t.indexOf("\n## 6.");
    return createHash("sha256").update(cut < 0 ? t : t.slice(0, cut + 1)).digest("hex") === VV.REGISTRATION_V.sha256 && VV.REGISTRATION_V.sha256 === "91b547600aede77641defa987da1af4dca3afe4aebb95478a5a4afbb570d9c7c" && VV.REGISTRATION_V.commit === "9e9425ea9";
});
ok("!! the forecasts and minimums are the register's table", () => J(VV.FORECAST_V) === J({ VR: 95, VA: { LONGER: 25, CANNOT: 45, SHORTER: 30 }, V0: 90, VK: 85, VE: 40, VG: 85, VP: 45, VH: 40, VN: 50, V1: { LONGER: 8, CANNOT: 37, SHORTER: 55 }, V2: 35, VT: 85 })
    && J(VV.MIN_V) === J({ VK: 1, VE: 3, VG: 50, VP: 1000, VH: 30 }) && J(VV.ROW_IDS_V) === J(["V0", "VK", "VE", "VG", "VP", "VH", "VN", "V1", "V2", "VT"]));
ok("!! the escape's numbers: after 2 failed, within 30 VP, held 1,000, released 200, three 100 on / 100 off, freed above 50 within 2 s after; 1,800 ms in all", () =>
    J(VV.ESCAPE) === J({ afterFails: 2, nearVp: 30, holdMs: 1000, releaseMs: 200, taps: 3, tapOnMs: 100, tapOffMs: 100, freedSpeed: 50, freedWithinS: 2 }) && VV.ESCAPE_MS === 1800 && VV.PULSE.everyS === 5 && VV.PULSE.pressMs === 200);
ok("!! the bands and the reference: gravity 32 to 40, ratio 0.67 to 1.5, inside 0.95 of x 0..20 by y 0..55, half the escapes; strike 10 faster at 100 ms; VX 501 to 512, 10 balls, seeds 1020001 + 100 a table", () =>
    J(VV.BANDS_V) === J({ g: [32, 40], ratio: [0.67, 1.5], inside: 0.95, freedShare: 0.5 }) && J(VV.FIELD_V) === J({ x0: 0, x1: 20, y0: 0, y1: 55 }) && J(VV.STRIKE) === J({ faster: 10, afterS: 0.1 })
    && J(VV.REFERENCE_V) === J({ tables: [501, 512], ballsPerTable: 10, seedBase: 1020001, seedPerTable: 100, timeLimit: 60, strength: 0.5 }));

console.log("\n2. the players");
ok("!! NONE, SCRIPTED, X in lexical order; six permutations; ball i by block floor(i / 3) mod 6", () => J(VV.PLAYERS_V) === J(["NONE", "SCRIPTED", "X"]) && J([...VV.PLAYERS_V].sort()) === J(VV.PLAYERS_V) && VV.PERMS_V.length === 6
    && new Set(VV.PERMS_V.map((p) => p.join())).size === 6 && J(VV.PERMS_V[0]) === J(["NONE", "SCRIPTED", "X"]) && VV.playerOfV(0) === "NONE" && VV.playerOfV(5) === VV.PERMS_V[1][2] && VV.playerOfV(18) === "NONE" && VV.playerOfV(17) === VV.PERMS_V[5][2]);
ok("!! X plays its brain's outputs (above 0 presses), SCRIPTED is round 1's script, NONE never presses; X without a brain throws", () => {
    const x = VV.playerFnV("X", (o) => [o[0], -o[0], 0]), sim = { x: 5, y: 4.5, vx: 0, vy: -3 }, obs = [0.3, 0, 0, 0, 0, 0];
    let threw = false; try { VV.playerFnV("X"); } catch (e) { threw = true; }
    return J(x(obs)) === J([true, false]) && J(VV.playerFnV("SCRIPTED")(obs, sim)) === J(scripted(obs, sim)) && J(VV.playerFnV("NONE")(obs, sim)) === J([false, false]) && threw;
});

ok("!! X is pinned to the committed records' champion (the highest validation mean, a tie to the lower seed), its weights by their sha, and is the brain the audit played", () => {
    const L = fs.readFileSync(path.join(ENG, VV.X_BRAIN.file), "utf8").trim().split("\n").map((l) => JSON.parse(l)), ch = champion(L.filter((r) => r.kind === "brain")), au = L.find((r) => r.kind === "audit");
    return VV.X_BRAIN.file === "brain/pinballXRound.jsonl" && ch.seed === VV.X_BRAIN.seed && hashWeights(ch.weights) === VV.X_BRAIN.weightsHash && au.seed === ch.seed && au.weightsHash === VV.X_BRAIN.weightsHash;
}, `brain ${VV.X_BRAIN.seed}`);

console.log("\n3. the escape");
ok("!! the schedule to the millisecond: held 0..999, released 1000..1199, on 1200..1299, off ..1399, on ..1499, off ..1599, on ..1699, off ..1799, over at 1800", () => {
    const want = (ms) => (ms < 1000 ? true : ms < 1200 ? false : ((ms - 1200) % 200) < 100);
    for (let ms = 0; ms < 1800; ms++) if (VV.escapeHeldAt(ms) !== want(ms)) return false;
    return VV.escapeHeldAt(1800) === null && VV.escapeHeldAt(-1) === null && VV.escapeHeldAt(1700.5) === false && VV.escapeHeldAt(1699.5) === true && VV.escapeHeldAt(1299.9) === true;
});
ok("!! the nearer flipper by the pivots' distance: the left base (289, 1753) the left, the right base (585, 1753) the right, either side of the midpoint", () =>
    VV.nearerSide(289, 1753) === 0 && VV.nearerSide(585, 1753) === 1 && VV.nearerSide((V.TABLE_VPX.left.x + V.TABLE_VPX.right.x) / 2 - 0.01, 1700) === 0 && VV.nearerSide((V.TABLE_VPX.left.x + V.TABLE_VPX.right.x) / 2 + 0.01, 1700) === 1);
// a play of records: f(t) -> [x, y] for the lowest ball, every 10 ms
const run = (t1, f, rule = new VV.DeadSpotRule(), t0 = 0) => { const out = []; for (let k = 0; t0 + k * 0.01 <= t1 + 1e-9; k++) { const t = t0 + k * 0.01, at = f(t); const r = rule.step({ t, balls: at ? [{ x: at[0], y: at[1] }] : [], la: 0, ra: 0 }, "over"); if (r) out.push({ t: Math.round(t * 100) / 100, ...r }); } return { out, rule }; };
ok("!! a ball dead at the left base: pulses at 5 and 10 s, not freed; then escapes on the left every 5 s, read not freed while it stays", () => {
    const { out, rule } = run(31, () => [289, 1753]);
    return J(out.map((o) => o.kind)) === J(["pulse", "pulse", "escape", "escape", "escape", "escape"]) && out[0].t > 5 && out[0].t < 5.1 && out.slice(2).every((o) => o.side === 0)
        && rule.attempts.slice(0, 2).every((a) => a.freed === false) && rule.escapes.slice(0, 3).every((e) => e.freed === false);
}, J(run(31, () => [289, 1753]).out.map((o) => [o.t, o.kind])));
ok("!! the escape frees only by speed AFTER it ends: moving during its 1.8 s and stopping is not freed; moving from 1.9 s is freed, and from 3.6 s (1.8 s after its end, inside the 2 s) too", () => {
    const pos = (moveFrom, moveTo) => (t) => { const e = 15.03; const u = t - e; return u > moveFrom && u < moveTo ? [289 + 200 * (u - moveFrom), 1753] : u >= moveTo ? [289 + 200 * (moveTo - moveFrom), 1753] : [289, 1753]; };
    const a = run(19, pos(0.2, 1.5)), b = run(19, pos(1.9, 3.5)), c = run(19.5, pos(3.6, 4.5));
    return a.rule.escapes.length === 1 && a.rule.escapes[0].freed === false && b.rule.escapes.length === 1 && b.rule.escapes[0].freed === true && c.rule.escapes[0].freed === true;
}, J([run(19, (t) => [289, 1753]).rule.attempts.map((x) => [x.kind, x.t])]));
ok("!! no escape when the two failed pulses lay more than 30 VP apart, or the ball is more than 30 VP from the latest; one at 30 apart", () => {
    const hop = (d) => (t) => (t < 7.5 ? [289, 1753] : [289 + d, 1753]);
    const far = run(18, hop(31)).out.map((o) => o.kind), edge = run(18, hop(30)).out.map((o) => o.kind), moved = run(19.5, (t) => (t < 13 ? [289, 1753] : [320, 1753])).out.map((o) => o.kind);
    return J(far) === J(["pulse", "pulse", "pulse"]) && J(edge) === J(["pulse", "pulse", "escape"]) && J(moved) === J(["pulse", "pulse", "pulse"]);
}, J([run(18, (t) => (t < 7.5 ? [289, 1753] : [320, 1753])).out.map((o) => [o.t, o.kind])]));
ok("!! an attempt not read (the ball gone when it was read) is not a failed one: the escape waits for two attempts READ as not freeing", () => {
    const f = (t) => (t > 6.5 && t < 7.5 ? null : [289, 1753]);
    const { out, rule } = run(23, f);
    return rule.attempts[0].freed === null && J(out.map((o) => o.kind)) === J(["pulse", "pulse", "pulse", "escape"]);
}, J(run(23, (t) => (t > 6.5 && t < 7.5 ? null : [289, 1753])).out.map((o) => [o.t, o.kind])));
ok("!! a pulse that freed the ball means no escape next", () => {
    const f = (t) => (t > 5.2 && t < 5.5 ? [289 + 300 * (t - 5.2), 1753] : t >= 5.5 ? [289 + 90, 1753] : [289, 1753]);
    const { out, rule } = run(21, f);
    return rule.attempts[0].freed === true && out[1] && out[1].kind === "pulse" && out[2] && out[2].kind === "pulse" && (out[3] ? out[3].kind === "escape" : true);
});
ok("!! an escape on the right flipper's base presses the right", () => { const { out } = run(16, () => [585, 1753]); return out[2] && out[2].kind === "escape" && out[2].side === 1; });

console.log("\n4. the strike, the place and the samples");
const sample = (t, x, y, lf, rf, p = "SCRIPTED", seg = 0) => ({ t, x, y, n: 1, inLane: false, lf, rf, seg, p });
// a ball near the left pivot (4.9, 4.2), the flipper rising at t 0.5; vy before, vAfter (up) after
const strikeStream = ({ d = 1.0, before = [0, 0], after = [0, 20], p = "SCRIPTED", side = 0 } = {}) => {
    const out = []; let x = 4.9 + (side ? 8.8 : 0), y = 4.2 + d;
    for (let k = 0; k <= 60; k++) { const t = k / 60, [vx, vy] = k <= 30 ? before : after; if (k) { x += vx / 60; y += vy / 60; } const up = k >= 30 ? 1 : 0; out.push(sample(t, x, y, side ? 0 : up, side ? up : 0, p)); }
    return out;
};
const piv = () => [{ x: 4.9, y: 4.2 }, { x: 13.7, y: 4.2 }];
ok("!! a strike is read: SCRIPTED's rise within 3.7 (also at 3.6 from the rise's sample), the ball up and 20 faster 100 ms later (read 20)", () => { const k = VV.strikesOf(strikeStream(), piv); return k.n === 1 && k.rises === 1 && near(k.median, 20, 0.5) && VV.strikesOf(strikeStream({ d: 3.3 }), piv).n === 1; }, J(VV.strikesOf(strikeStream(), piv)));
ok("!! and not read when each condition fails alone: not SCRIPTED, 3.8 away, moving down, only 9 faster; the right flipper read from the right pivot", () => {
    const none = (o) => VV.strikesOf(strikeStream(o), piv).n === 0;
    return none({ p: "X" }) && none({ p: null }) && none({ d: 3.8 }) && none({ after: [0, -20] }) && none({ after: [0, 9] }) && VV.strikesOf(strikeStream({ after: [0, 10.5] }), piv).n === 1 && VV.strikesOf(strikeStream({ side: 1 }), piv).n === 1 && VV.strikesOf(strikeStream({ side: 1 }), () => [{ x: 4.9, y: 4.2 }, { x: 4.9, y: 4.2 }]).n === 0;
});
ok("!! the place: in VX's playfield up to y 55 and x 20, not above or right; the lane and no-ball samples not in play", () => {
    const s = [sample(0, 10, 54.9, 0, 0), sample(0, 10, 55.1, 0, 0), sample(0, 20.1, 30, 0, 0), sample(0, 0, 0, 0, 0), { ...sample(0, 19, 3, 0, 0), inLane: true }, { ...sample(0, null, null, 0, 0), x: null, n: 0 }];
    const p = VV.placeOfV(s); return p.n === 4 && p.inside === 0.5;
});
ok("!! the sampler keeps each sample's player, and a new segment at a change of n or a new ball", () => {
    const sm = new VV.VpxSamplerV(), r = (t, k) => ({ t, balls: Array.from({ length: k }, () => ({ x: 400, y: 1000 })), la: 0, ra: 0 });
    sm.push(r(0, 1), "X"); sm.push(r(0.01, 1), "X"); sm.push(r(0.02, 2), "X"); sm.newBall(); sm.push(r(0.03, 2), null);
    return J(sm.samples.map((s) => [s.seg, s.p])) === J([[0, "X"], [0, "X"], [1, "X"], [2, null]]) && sm.newBalls === 1;
});
ok("!! measureV's gravity and speed are Round U's yardstick on the same samples", () => {
    const s = []; for (let k = 0; k <= 60; k++) { const t = k / 60; s.push(sample(t, 10, 30 + 10 * t - 18 * t * t, 0, 0)); }
    const m = VV.measureV(s, piv), u = U.measure(s, piv); return m.gravity.g === u.gravity.g && near(m.gravity.g, 36, 0.01) && m.speed.median === u.speed.median;
});
const REF = VV.referenceSamplesV(), REFM = VV.referenceMeasuresV();
ok("!! the reference: SCRIPTED on VX tables 501 to 512, 10 balls each, each table's own flippers; every sample SCRIPTED's", () => {
    const segs = new Set(REF.samples.map((s) => s.seg));
    return segs.size === 120 && REF.samples.every((s) => s.p === "SCRIPTED") && J(REF.pivots[0]) === J(makeVariantX(501).flippers.map((f) => ({ x: f.x, y: f.y }))) && J(REF.pivots[119]) === J(makeVariantX(512).flippers.map((f) => ({ x: f.x, y: f.y })));
});
ok("!! the reference replayed: table 507's ball 3 (seed 1020604) is SCRIPTED told table 507's flippers, on PinballSimX, sample for sample", () => {
    const t = makeVariantX(507), c = scriptedOn(t), s = new PinballSimX({ table: t, seed: 1020604, strength: 0.5, timeLimit: 60 }), got = [U.simSample(s, 63)];
    while (!s.done) { const [l, r] = c(s.observe(), s); s.tick(l, r); got.push(U.simSample(s, 63)); }
    const mine = REF.samples.filter((x) => x.seg === 63).map(({ p, ...rest }) => rest);
    return J(mine) === J(got);
});
ok("!! the reference's measures: gravity inside VX's range, at least 30 strikes; handed out as a fresh copy each time", () => {
    const a = VV.referenceMeasuresV(); a.gravity.g = -1; const b = VV.referenceMeasuresV();
    return b.gravity.g >= 32 && b.gravity.g <= 40 && b.strike.n >= 30 && b.place.inside > 0.99 && b.gravity.g === REFM.gravity.g;
}, `gravity ${REFM.gravity.g}, strikes ${REFM.strike.n} of ${REFM.strike.rises}, speed ${REFM.speed.median}/${REFM.speed.p90}, inside ${REFM.place.inside}`);

console.log("\n5. the rows and the words");
const balls = (player, secs, end = "drain") => secs.map((s, i) => ({ i, player, end, inPlayS: s }));
const lo = Array.from({ length: 20 }, (_, i) => 2 + i * 0.1), hi = Array.from({ length: 20 }, (_, i) => 30 + i);
const base = (x = hi, s = lo, none = lo) => ({ startup: { startupDoneMs: 100, unpauseMs: 300 }, tickGapsMs: [10, 10, 10], asks: [{ t: 10 }], kicks: [{ t: 11, ok: 1, del: 1 }],
    escapes: [{ freed: true }, { freed: true }, { freed: false }, { freed: null }], balls: [...balls("X", x), ...balls("SCRIPTED", s), ...balls("NONE", none)], ended: "balls", jobSeconds: 1000,
    measures: { gravity: { g: 36, kept: 50, windows: 60 }, speed: { median: 10, p90: 30, n: 2000 }, strike: { median: 50, n: 30, rises: 90 }, place: { n: 1000, inside: 0.95 } },
    reference: { gravity: { g: 36, kept: 5000, windows: 5700 }, speed: { median: 18, p90: 48, n: 260000 }, strike: { median: 50, n: 800, rises: 4000 }, place: { n: 260000, inside: 0.999 } } });
const st = (rec, id) => (VV.scoreRowsV(rec).find((r) => r.id === id) || {}).status;
const with_ = (f) => { const r = base(); f(r); return r; };
ok("!! a whole record: every row read; V1 LONGER and V2 HELD for X far above both", () => { const rows = VV.scoreRowsV(base()); return J(rows.map((r) => r.id)) === J(VV.ROW_IDS_V) && rows.every((r) => r.status !== "NOT READ") && st(base(), "V1") === "LONGER" && st(base(), "V2") === "HELD"; }, J(VV.scoreRowsV(base()).map((r) => [r.id, r.status])));
ok("!! V0: no unpause, an unpause before startup, after 30 s, or a median tick over 25 ms is MISSED and leaves VK to V2 NOT READ; VT still read", () => {
    const cases = [(r) => { r.startup.unpauseMs = null; }, (r) => { r.startup.unpauseMs = 50; }, (r) => { r.startup.unpauseMs = 30001; }, (r) => { r.tickGapsMs = [26, 26]; }];
    return cases.every((f) => { const r = with_(f), rows = VV.scoreRowsV(r); return rows[0].status === "MISSED" && rows.slice(1, 9).every((x) => x.status === "NOT READ") && rows[9].status === "HELD"; }) && st(with_((r) => { r.tickGapsMs = [25]; }), "V0") === "HELD";
});
ok("!! VK: no ask NOT READ; a second kick on one ask, or a kick answering none, MISSED", () => st(with_((r) => { r.asks = []; }), "VK") === "NOT READ" && st(with_((r) => { r.kicks.push({ t: 12, ok: 1 }); }), "VK") === "MISSED" && st(with_((r) => { r.kicks = [{ t: 20, ok: 1 }]; }), "VK") === "MISSED" && st(base(), "VK") === "HELD");
ok("!! VE: half of the escapes read is enough (2 of 3 here, 1 of 2 at the edge), under half MISSED, fewer than 3 read NOT READ (not-read escapes not counted)", () =>
    st(base(), "VE") === "HELD" && st(with_((r) => { r.escapes = [{ freed: true }, { freed: false }, { freed: false }, { freed: true }]; }), "VE") === "HELD" && st(with_((r) => { r.escapes = [{ freed: true }, { freed: false }, { freed: false }]; }), "VE") === "MISSED"
    && st(with_((r) => { r.escapes = [{ freed: true }, { freed: true }, { freed: null }, { freed: null }]; }), "VE") === "NOT READ");
ok("!! VG: 32 and 40 inside, 31.99 and 40.01 outside, under 50 windows NOT READ", () => [[32, "HELD"], [40, "HELD"], [31.99, "MISSED"], [40.01, "MISSED"]].every(([g, w]) => st(with_((r) => { r.measures.gravity.g = g; }), "VG") === w) && st(with_((r) => { r.measures.gravity.kept = 49; }), "VG") === "NOT READ");
ok("!! VP: 0.95 HELD, 0.9499 MISSED, under 1,000 samples NOT READ", () => st(base(), "VP") === "HELD" && st(with_((r) => { r.measures.place.inside = 0.9499; }), "VP") === "MISSED" && st(with_((r) => { r.measures.place.n = 999; }), "VP") === "NOT READ");
ok("!! VH: the strike ratio 0.67 and 1.5 inside, 0.669 and 1.501 outside, under 30 strikes NOT READ", () => [[33.5, "HELD"], [75, "HELD"], [33.45, "MISSED"], [75.05, "MISSED"]].every(([m, w]) => st(with_((r) => { r.measures.strike.median = m; }), "VH") === w) && st(with_((r) => { r.measures.strike.n = 29; }), "VH") === "NOT READ");
ok("!! VN counts only drain and limit, 20 a player; V1 and V2 NOT READ under it", () => {
    const r = with_((q) => { q.balls[0].end = "still"; }), rows = VV.scoreRowsV(r);
    return st(r, "VN") === "MISSED" && st(r, "V1") === "NOT READ" && st(r, "V2") === "NOT READ" && st(with_((q) => { q.balls.forEach((b) => { if (b.player === "X") b.end = "limit"; }); }), "VN") === "HELD" && rows.find((x) => x.id === "VN").read.includes("ended: balls");
});
ok("!! V1's three words on X against SCRIPTED at alpha 0.01; V2 HELD only for X longer than NONE", () =>
    st(base(lo, hi, lo), "V1") === "SHORTER" && st(base(hi, hi.slice().reverse(), lo), "V1") === "CANNOT" && st(base(lo, hi, hi), "V2") === "MISSED" && st(base(hi, lo, hi.slice().reverse()), "V2") === "MISSED" && VV.wordOf({ p: 0.01, direction: "A" }) === "CANNOT" && VV.wordOf({ p: 0.0099, direction: "B" }) === "SHORTER");
ok("!! VT: 3,600 s HELD, 3,600.01 MISSED", () => st(with_((r) => { r.jobSeconds = 3600; }), "VT") === "HELD" && st(with_((r) => { r.jobSeconds = 3600.01; }), "VT") === "MISSED");
ok("!! no measures: VG, VP and VH NOT READ", () => { const r = with_((q) => { q.measures = null; }); return ["VG", "VP", "VH"].every((id) => st(r, id) === "NOT READ"); });
ok("!! the words, in the register's order: V0 missed, then VN missed (with the counts and how the job ended), then V1's word", () => {
    const w = (r) => VV.wordsV(VV.scoreRowsV(r), r);
    const a = with_((r) => { r.startup.unpauseMs = null; }), b = with_((r) => { r.balls = r.balls.slice(1); r.ended = "stalled"; });
    return w(a) === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE" && w(b) === "TOO FEW BALLS WERE PLAYED TO ASK (NONE 20, SCRIPTED 20, X 19 per player; ended: stalled)"
        && w(base()) === "ON VPX'S OWN TABLE THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT" && w(base(lo, hi, lo)).endsWith("SHORTER THAN THE SCRIPT") && w(base(hi, hi.slice().reverse(), lo)).endsWith("CANNOT BE TOLD APART FROM THE SCRIPT");
});

console.log("\n6. the module is pure");
ok("!! brain/vpxLoopV.mjs imports no Node built-in (it starts nothing, opens nothing)", !/(?:from\s+|import\s*\(?\s*)["']node:/.test(fs.readFileSync(path.join(ENG, "brain", "vpxLoopV.mjs"), "utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
