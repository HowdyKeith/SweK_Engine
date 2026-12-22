#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopU-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round U, the physics gap (brain/VPX_LOOP_U_WIP.md, registered at 638db74b1
// before any code). Run: node tools/ship/vpxLoopU-selfcheck.mjs   (about twenty seconds: it plays the reference's 120 balls and 20 home balls in our simulator; it starts no program and opens
// no socket). Its Run gate is tools/ship/vpxLoopURun-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the register's text (its sha as committed) and its numbers as brain/vpxLoopU.mjs holds them; THE ONE YARDSTICK -- each measure on streams whose answer is known (a
// parabola is its gravity, a bounce is not kept, a still ball reads 0, a constant speed is itself, a flipper's rise near the pivot is a hit and one 0.01 farther is not, the share inside the
// playfield), our simulator's home table read back at its own gravity (25, within 5 percent, as the register's section 5 says), VPX's samples through the map, the segments never crossed; the
// reference as the register fixes it (SCRIPTED, tables 501 to 512, 10 balls each, the seeds); our script's mended kick check (one kick per stamp, the delete tried, del= written, the table's own
// Gate_Hit); the kick line with del=; UK's matching of kicks to asks; every row at its minimum and its band's edges; the words; purity. It prints the reference's numbers (our simulator's).
//
// SABOTAGES (42, each one edit to brain/vpxLoopU.mjs, the gate run, the file restored and its md5 checked; red counts in brackets; logged AFTER they were run):
//   Z01 windows of 0.3 s (3), Z02 y from 5 (1), Z03 rms 0.05 (2), Z04 speed 20 ms back (2), Z05 reach 4 (2), Z06 read 150 ms after (1), Z07 gravity band to 33 (2), Z08 ratio band from 0.6 (2),
//   Z09 0.9 inside (2), Z10 9 balls a table (2), Z11 the seeds 10 a table apart (1), Z12 UG minimum 40 (2), Z13 UP's forecast moved (1), Z14 a window kept whatever its residual (1), Z15 a window
//   across a segment (1), Z16 gravity windows from the lane and from two balls (1), Z17 speed across a change of n (1), Z18 speed across a segment (1), Z19 the 90th percentile rounded, not the
//   nearest rank (1, after the mend below), Z20 a flipper already up counted as a rise (1), Z21 the right flipper's hit measured from the left pivot (1), Z22 y 40 itself outside (1), Z23 VPX's
//   lane rule dropped (1), Z24 no new segment when n changes (1), Z25 every reference ball played by table 501's SCRIPTED (1, after the mend below), Z26 every reference ball on table 501's pivots
//   (1), Z27 the stamp never kept (1), Z28 the stamp never compared (1), Z29 del= always 1 (1), Z30 our own kick in place of the table's Gate_Hit (1), Z31 any del number kept (1), Z32 a kick any
//   time after an ask answers it (1), Z33 a second kick on one ask not counted (2), Z34 UV on the median alone (1), Z35 UG with no minimum (1), Z36 the words naming only the first gap (1), Z37 the
//   words without what was NOT READ (1), Z38 UP left out of what U0 stops (1), Z39 the register's sha moved (1), Z40 a bare node: import (1), Z41 the cached reference handed out as its string (1),
//   Z42 the speed as |vx| + |vy| (1).
//   FOUND ON THE SWEEP, said plainly: Z19 went 0 red (1..10 and 1..100 give the same 90th percentile rounded or by nearest rank; 1..16 now separates them) and Z25 went 0 red (nothing checked which
//   SCRIPTED played the reference; ball 3 of table 507 is now replayed whole with its own table's). Both are 1 red after the mends; no survivor is left.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as V from "../../brain/vpxLoop.mjs";
import * as S from "../../brain/vpxLoopS.mjs";
import * as T from "../../brain/vpxLoopT.mjs";
import * as U from "../../brain/vpxLoopU.mjs";
import { PinballSimV, HOME, scriptedOn, makeVariant } from "../../brain/pinball/pinballVariant.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const near = (a, b, tol) => Number.isFinite(a) && Math.abs(a - b) <= tol;
// a stream: f(t) -> partial sample; dt the sampling step
const stream = (t0, t1, dt, f, seg = 0) => { const out = []; for (let k = 0; t0 + k * dt <= t1 + 1e-9; k++) { const t = t0 + k * dt; out.push({ t, x: 10, y: 20, n: 1, inLane: false, lf: 0, rf: 0, seg, ...f(t) }); } return out; };
const fall = (g, y0 = 34, vy0 = 0) => (t) => ({ y: y0 + vy0 * t - 0.5 * g * t * t });
const PIV = () => [{ x: 4.9, y: 4.2 }, { x: 13.7, y: 4.2 }];

console.log("\n1. the register's text and numbers");
ok("!! the register is the committed text (sha256 as at 638db74b1) -- not edited after the code", () => {
    const t = fs.readFileSync(path.join(ENG, U.REGISTRATION_U.file), "utf8"), cut = t.indexOf("\n## 6.");
    return createHash("sha256").update(cut < 0 ? t : t.slice(0, cut + 1)).digest("hex") === U.REGISTRATION_U.sha256 && U.REGISTRATION_U.sha256 === "720d65d8db4a2330abb9820bc98f8e5c98d4d6798ed28f6a87cddbb97c83f3a2" && U.REGISTRATION_U.commit === "638db74b1";
});
ok("!! section 1's measures: windows of 0.25 s, y 10 to 35, rms 0.02, speed 30 ms back, a rise through 0.1 within 3.7, read 100 ms later, the 90th percentile, our playfield 20 by 40",
    U.MEASURE.windowS === 0.25 && U.MEASURE.yLo === 10 && U.MEASURE.yHi === 35 && U.MEASURE.rms === 0.02 && U.MEASURE.speedBackS === 0.03 && U.MEASURE.rise === 0.1 && U.MEASURE.reach === 3.7 && U.MEASURE.hitAfterS === 0.1 && U.MEASURE.p === 0.9
    && U.MEASURE.field.x0 === 0 && U.MEASURE.field.x1 === 20 && U.MEASURE.field.y0 === 0 && U.MEASURE.field.y1 === 40);
ok("!! section 1's bands: gravity 20 to 32, ratios 0.67 to 1.5, 0.95 inside; the reference SCRIPTED on tables 501 to 512, 10 balls each from seed 1020001 (100 a table), 60 s, plunger 0.5; the loop deletes its ask after 3 s",
    U.BANDS.g[0] === 20 && U.BANDS.g[1] === 32 && U.BANDS.ratio[0] === 0.67 && U.BANDS.ratio[1] === 1.5 && U.BANDS.inside === 0.95 && U.REFERENCE.tables[0] === 501 && U.REFERENCE.tables[1] === 512 && U.REFERENCE.ballsPerTable === 10
    && U.REFERENCE.seedBase === 1020001 && U.REFERENCE.seedPerTable === 100 && U.REFERENCE.timeLimit === 60 && U.REFERENCE.strength === 0.5 && U.KICK_U.loopDeletesAfterMs === 3000 && U.KICK_U.answerWithinS === 3);
ok("!! section 2's minimums and forecasts: UK 1 ask, UG 50 windows, UV 1,000 samples, UH 30 hits, UP 1,000 samples; U0 90, UK 85, UN 75, UG 15, UV 40, UH 40, UP 10, U1 2/18/80, UT 85",
    U.MIN_U.UK === 1 && U.MIN_U.UG === 50 && U.MIN_U.UV === 1000 && U.MIN_U.UH === 30 && U.MIN_U.UP === 1000 && U.FORECAST_U.U0 === 90 && U.FORECAST_U.UK === 85 && U.FORECAST_U.UN === 75 && U.FORECAST_U.UG === 15 && U.FORECAST_U.UV === 40
    && U.FORECAST_U.UH === 40 && U.FORECAST_U.UP === 10 && U.FORECAST_U.U1.LONGER === 2 && U.FORECAST_U.U1.CANNOT === 18 && U.FORECAST_U.U1.SHORTER === 80 && U.FORECAST_U.UT === 85 && U.ROW_IDS_U.join() === "U0,UK,UN,UG,UV,UH,UP,U1,UT");
ok("what Rounds Q to T hold and U does not change: the kick's when (still 20 s, within 30 of Kicker1, every 20 s, looked for once a second), 40 balls a player, 20 at least, 45 minutes, alpha 0.01, L600's sha",
    T.KICK.stillS === 20 && T.KICK.nearKicker === 30 && T.KICK.everyS === 20 && T.KICK.checkEveryS === 1 && V.PLAY.perPlayer === 40 && V.PLAY.minPerPlayer === 20 && V.PLAY.maxPlayMs === 2700000 && V.ALPHA === 0.01 && V.L600.weightsHash === "35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1");

console.log("\n2. the one yardstick, on streams whose answer is known");
ok("!! gravity: a free fall at 25 sampled every 10 ms reads 25, and at 53 reads 53 (VPX's rate); sampled every 1/60 s reads 25", () => {
    const a = U.gravityOf(stream(0, 2, 0.01, fall(25))), b = U.gravityOf(stream(0, 1, 0.01, fall(53, 12, 40))), c = U.gravityOf(stream(0, 2, 1 / 60, fall(25)));
    return near(a.g, 25, 1e-6) && a.kept === 5 && near(b.g, 53, 1e-6) && b.kept >= 3 && near(c.g, 25, 1e-6);
}, "the windows are back to back, each its own fit");
ok("!! gravity: a window with a bounce in it (the fall turned up at 0.3 s) is not kept; a window of a ball 0.03 off a parabola in noise is not kept; 0.01 off is", () => {
    const bounce = U.gravityOf(stream(0.25, 0.5, 0.01, (t) => ({ y: t < 0.38 ? 30 - 12.5 * t * t : 30 - 12.5 * 0.38 * 0.38 + 8 * (t - 0.38) }))), noisy = (amp) => U.gravityOf(stream(0, 0.25, 0.01, (t) => ({ y: 30 - 12.5 * t * t + (Math.round(t * 100) % 2 ? amp : -amp) })));
    return bounce.windows === 1 && bounce.kept === 0 && noisy(0.03).kept === 0 && noisy(0.01).kept === 1;
});
ok("!! gravity: only y 10 to 35, in play (not the lane, one ball), and never across a segment; a still ball reads 0", () => {
    const high = U.gravityOf(stream(0, 0.5, 0.01, (t) => ({ y: 36 - 12.5 * t * t }))), lane = U.gravityOf(stream(0, 1, 0.01, (t) => ({ ...fall(25)(t), inLane: true }))), two = U.gravityOf(stream(0, 1, 0.01, (t) => ({ ...fall(25)(t), n: 2 })));
    const split = U.gravityOf([...stream(0, 0.2, 0.01, fall(25), 0), ...stream(0.21, 0.4, 0.01, fall(25), 1)]), still = U.gravityOf(stream(0, 1, 0.01, () => ({ y: 27.6 })));
    return high.windows === 0 && lane.windows === 0 && two.windows === 0 && split.windows === 0 && near(still.g, 0, 1e-9) && still.kept === 3;
}, "a ball held still in the band is a window of 0, as the register's definition reads");
ok("!! the speed from positions: a ball at 30 units/s reads 30 (median and 90th percentile); the first 30 ms of a segment, a change of n and a segment's start have no speed", () => {
    const s = stream(0, 1, 0.01, (t) => ({ x: 2 + 18 * t, y: 10 + 24 * t })), v = U.speedOf(s), sp = U.speedsOf(s);
    const seg = U.speedsOf([...stream(0, 0.1, 0.01, (t) => ({ x: 5 + 30 * t }), 0), ...stream(0.11, 0.2, 0.01, (t) => ({ x: 5 + 30 * t }), 1)]);
    const nn = U.speedsOf(stream(0, 0.1, 0.01, (t) => ({ x: 5 + 30 * t, n: t < 0.05 ? 1 : 2 })));
    return near(v.median, 30, 1e-9) && near(v.p90, 30, 1e-9) && sp[2] === null && sp[3] !== null && seg[12] === null && seg[14] !== null && nn[7] === null && nn[9] !== null;
});
ok("the 90th percentile is the nearest rank: speeds 1..10 -> 9; 1..16 -> 15 (not 14); 1..100 -> 90", () => {
    const mk = (k) => { const out = []; let x = 2; for (let i = 0; i <= k; i++) { out.push({ t: i, x, y: 20, n: 1, inLane: false, lf: 0, rf: 0, seg: 0 }); x += i + 1; } return out; };
    return U.speedOf(mk(10)).p90 === 9 && U.speedOf(mk(16)).p90 === 15 && U.speedOf(mk(100)).p90 === 90;
});
ok("!! the flipper hit: the left flipper rising through 0.1 with the ball 3.69 from its pivot is an event, read 100 ms later; at 3.71 it is not; a flipper already up is not; the right flipper by its own pivot", () => {
    const hit = (dx, side = 0, lf0 = 0) => U.hitsOf(stream(0, 0.3, 0.01, (t) => { const up = t >= 0.05 ? 1 : lf0; return { x: (side ? 13.7 : 4.9) + dx + (t >= 0.05 ? 40 * (t - 0.05) : 0), y: 4.2, lf: side ? 0 : up, rf: side ? up : 0 }; }), PIV);
    const a = hit(3.69), b = hit(3.71), c = hit(3.69, 0, 0.5), d = hit(-3.69, 1);
    return a.events === 1 && near(a.median, 40, 1e-6) && b.events === 0 && c.events === 0 && d.events === 1;
});
ok("!! where the ball goes: the share in play inside 0..20 by 0..40 (40 itself inside, 40.01 above), above, right, and the six inputs' ranges", () => {
    const s = [...stream(0, 0.07, 0.01, () => ({ x: 10, y: 40 })), ...stream(0.08, 0.09, 0.01, () => ({ x: 10, y: 40.01 })), { t: 0.1, x: 20.5, y: 20, n: 1, inLane: false, lf: 0, rf: 1, seg: 0 }, { t: 0.11, x: 30, y: 20, n: 1, inLane: true, lf: 0, rf: 0, seg: 0 }];
    const p = U.placeOf(s);
    return p.n === 11 && near(p.inside, 8 / 11, 1e-12) && near(p.above, 2 / 11, 1e-12) && near(p.right, 1 / 11, 1e-12) && p.ranges[0][1] === 1.05 && p.ranges[1][1] === 1.0005 && p.ranges[5][1] === 1;
});

console.log("\n3. both sides");
ok("!! our simulator's home table, SCRIPTED, 20 balls, read back by the yardstick: gravity 25 within 5 percent (the register's section 5)", () => {
    const s = [], piv = []; let seg = 0;
    for (let i = 0; i < 20; i++) { const sim = new PinballSimV({ table: HOME, seed: 1021301 + i, strength: 0.5, timeLimit: 60 }), c = scriptedOn(HOME); s.push(U.simSample(sim, seg)); while (!sim.done) { const [l, r] = c(sim.observe(), sim); sim.tick(l, r); s.push(U.simSample(sim, seg)); } piv[seg] = HOME.flippers; seg++; }
    const m = U.measure(s, (g) => piv[g]); return near(m.gravity.g, 25, 1.25) && m.gravity.kept >= 50;
});
ok("!! VPX's sample: the lowest ball through Round Q's map, VPX's lane rule (X 870), Round Q's flipper fractions; no ball is n 0; the pivots are Round Q's", () => {
    const r = { t: 1, la: 70, ra: -120.5, balls: [{ x: 278.2138, y: 1803.2714, vx: 0, vy: 0 }, { x: 500, y: 600, vx: 0, vy: 0 }] }, s = U.vpxSample(r, 3), [x, y] = V.toSim(278.2138, 1803.2714);
    const lane = U.vpxSample({ t: 1, la: 120.5, ra: -120.5, balls: [{ x: 870, y: 1900, vx: 0, vy: 0 }] }, 0), notLane = U.vpxSample({ t: 1, la: 120.5, ra: -120.5, balls: [{ x: 869.9, y: 1900, vx: 0, vy: 0 }] }, 0), none = U.vpxSample({ t: 1, la: 120.5, ra: -120.5, balls: [] }, 0);
    const pv = U.vpxPivots();
    return near(s.x, x, 1e-12) && near(s.y, y, 1e-12) && s.n === 2 && s.lf === 1 && s.rf === 0 && s.seg === 3 && lane.inLane && !notLane.inLane && none.n === 0 && none.x === null && pv[0].x === 4.9 && pv[1].x === 13.7 && pv[0].y === 4.2;
});
ok("the sampler starts a segment when the number of balls changes or a new ball begins", () => { const q = new U.VpxSampler(), r = (k) => ({ t: 1, la: 120.5, ra: -120.5, balls: Array.from({ length: k }, () => ({ x: 400, y: 900, vx: 0, vy: 0 })) }); q.push(r(1)); q.push(r(1)); q.push(r(2)); q.newBall(); q.push(r(2)); return q.samples.map((s) => s.seg).join() === "0,0,1,2"; });
const ref = U.referenceSamples();
ok("!! the reference: 120 balls (12 tables x 10), ball i of table k from seed 1020001 + 100 (k - 501) + i, each played by SCRIPTED told ITS OWN table's flippers (ball 3 of table 507 replayed whole), on its own pivots, sampled every 8 steps", () => {
    const segs = new Set(ref.samples.map((s) => s.seg)); const s0 = new PinballSimV({ table: makeVariant(507), seed: 1020001 + 600 + 3, strength: 0.5, timeLimit: 60 }); const first = ref.samples.find((s) => s.seg === 6 * 10 + 3);
    const step = ref.samples[1].t - ref.samples[0].t, t507 = makeVariant(507), c507 = scriptedOn(t507), replay = [U.simSample(s0, 63)];
    while (!s0.done) { const [l, r] = c507(s0.observe(), s0); s0.tick(l, r); replay.push(U.simSample(s0, 63)); }
    const seg63 = ref.samples.filter((s) => s.seg === 63);
    return JSON.stringify(seg63) === JSON.stringify(replay) && segs.size === 120 && ref.pivots.length === 120 && near(first.x, replay[0].x, 1e-12) && near(first.y, replay[0].y, 1e-12) && ref.pivots[63][0].x === makeVariant(507).flippers[0].x && near(step, 8 / 480, 1e-9);
});
const refM = U.measure(ref.samples, (g) => ref.pivots[g]);
ok("the reference's measures are referenceMeasures() (the second call a fresh copy of the first) and are printed here (our simulator's numbers, not VPX's)", () => { const a = U.referenceMeasures(); a.gravity.g = -1; return JSON.stringify(refM) === JSON.stringify(U.referenceMeasures()) && U.referenceMeasures() !== U.referenceMeasures(); }, `gravity ${refM.gravity.g} (${refM.gravity.kept}); speed ${refM.speed.median} / ${refM.speed.p90}; after-hit ${refM.hit.median} (${refM.hit.n}); inside ${refM.place.inside}`);

console.log("\n4. our script: the mended kick check");
const TABLE = ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", "Sub Gate_Hit", "\tKicker1.Kick 190, 10", "End Sub", ""];
const opts = { logFile: "C:\\swek\\loop.log", askFile: "C:\\swek\\loop.log.kick" };
const pu = U.patchLoopScriptU(TABLE.join("\r\n"), opts), ps = S.patchLoopScriptS(TABLE.join("\r\n"), { logFile: opts.logFile });
ok("!! the kick check is called right after SwekTick, once, and the rest of the copy is Round S's byte for byte with the mended code appended (not Round T's)", () => {
    const t = pu.text;
    return pu.why === "" && t.split("    SwekKickCheck\r\n").length === 2 && t === ps.text.replace("\r\n    SwekTick\r\n", "\r\n    SwekTick\r\n    SwekKickCheck\r\n") + (ps.text.endsWith("\r\n") ? "" : "\r\n") + U.kickCodeU({ askFile: opts.askFile }) && !t.includes(T.kickCode({ askFile: opts.askFile }).split("\r\n")[0]);
});
ok("!! ONE KICK PER ASK: it reads the file's DateLastModified, exits when it is empty or the one it last kicked on, keeps it BEFORE kicking, tries the delete, calls the table's own Gate_Hit, and writes del=", () => {
    const c = U.kickCodeU({ askFile: opts.askFile }), at = (s) => c.indexOf(s);
    return at("stamp = CStr(SwekFso.GetFile(\"C:\\swek\\loop.log.kick\").DateLastModified)") > 0 && at("If stamp = \"\" Or stamp = SwekLastStamp Then") > 0 && at("SwekLastStamp = stamp") > at("If stamp = \"\" Or stamp = SwekLastStamp Then")
        && at("SwekLastStamp = stamp") < at("    Gate_Hit\r\n") && at("SwekFso.DeleteFile \"C:\\swek\\loop.log.kick\"") < at("    Gate_Hit\r\n") && at("If Err.Number <> 0 Then ok = 0") > at("    Gate_Hit\r\n")
        && at("If SwekFso.FileExists(\"C:\\swek\\loop.log.kick\") Then del = 0") > at("    Gate_Hit\r\n") && c.includes("SwekOut \"kick t=\" & SwekF(Timer) & \" ok=\" & ok & \" del=\" & del") && c.includes("SwekNextAsk = Timer + 1") && !/Kicker1\.Kick/.test(c);
});
ok("the copy is ASCII, line feeds stay line feeds, a quote is doubled, a path with a line break is refused, and the table's Gate_Hit is not edited", () => {
    const lf = U.patchLoopScriptU(TABLE.join("\n"), opts); let threw = false; try { U.kickCodeU({ askFile: "a\nb" }); } catch (e) { threw = true; }
    return !/[^\x00-\x7F]/.test(pu.text) && !lf.text.includes("\r") && U.kickCodeU({ askFile: "C:\\a\"b" }).includes("C:\\a\"\"b") && threw && pu.text.includes("Sub Gate_Hit\r\n\tKicker1.Kick 190, 10\r\nEnd Sub");
});
ok("!! the kick line: del 1 or 0, anything else not read; ok as Round T's; rec and drain lines are Round S's", () => {
    const k = (s) => U.lineRecordU("SWEKPROBE " + s), l = "SWEKPROBE rec t=1.25 la=120.5 ra=-70 n=1 x0=1 y0=2 vx0=3 vy0=4";
    return k("kick t=3.5 ok=1 del=0").del === 0 && k("kick t=3.5 ok=1 del=1").del === 1 && k("kick t=3.5 ok=1 del=2").del === null && k("kick t=3.5 ok=1").del === null && k("kick t=3.5 ok=0 del=1").ok === 0 && k("kick t=3.5 ok=3").ok === null
        && JSON.stringify(U.lineRecordU(l)) === JSON.stringify(S.lineRecordS(l)) && U.lineRecordU("SWEKPROBE drain t=2 n=3").n === 3;
});
ok("!! UK's matching: one kick 0.8 s after its ask answers it; a second kick on one ask is counted; a kick 3.01 s after is answering none; a kick before any ask is answering none", () => {
    const A = [{ t: 10 }, { t: 40 }], m = (ks) => U.kicksAgainstAsks(A, ks.map((t) => ({ t })));
    const a = m([10.8, 40.5]), b = m([10.8, 11.8]), c = m([13.01]), d = m([9]), e = m([13]);
    return a.ok && a.answered === 2 && !b.ok && b.twice === 1 && !c.ok && c.unanswered === 1 && !d.ok && d.unanswered === 1 && e.ok;
});

console.log("\n5. the rows and the words");
const M0 = () => ({ gravity: { g: 26, kept: 50, windows: 60 }, speed: { median: 15, p90: 37, n: 1000 }, hit: { median: 6.6, n: 30, events: 31 }, place: { n: 1000, inside: 0.95, above: 0.03, right: 0.02, ranges: [] } });
const base = () => ({ startup: { startupDoneMs: 5000, unpauseMs: 5800 }, tickGapsMs: Array(100).fill(8), asks: [{ t: 10 }], kicks: [{ t: 10.5, del: 0 }], balls: [], jobSeconds: 3000, measures: M0(), reference: { ...M0(), speed: { median: 15, p90: 37, n: 9 }, hit: { median: 6.6, n: 9, events: 9 } } });
const st = (r, id) => U.scoreRowsU(r).find((x) => x.id === id).status;
const balls = (p, xs) => xs.map((s) => ({ player: p, inPlayS: s, end: "drain" }));
ok("the rows are U0 to UT in the register's order, each with its forecast", () => { const rows = U.scoreRowsU(base()); return rows.map((r) => r.id).join() === U.ROW_IDS_U.join() && rows.every((r) => r.forecast === U.FORECAST_U[r.id]); });
ok("!! U0 missed: every row but UT is NOT READ, and the words say the loop never reached a game", () => { const a = base(); a.startup.unpauseMs = null; return ["UK", "UN", "UG", "UV", "UH", "UP", "U1"].every((id) => st(a, id) === "NOT READ") && st(a, "UT") === "HELD" && U.wordsU(U.scoreRowsU(a)) === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE"; });
ok("!! UK: no ask is NOT READ; one kick an ask holds; a second kick on an ask misses; a kick with no ask misses", () => { const a = base(); a.asks = []; a.kicks = []; const b = base(); b.kicks = [{ t: 10.5 }, { t: 11.5 }]; const c = base(); c.kicks = [{ t: 5 }]; return st(a, "UK") === "NOT READ" && st(base(), "UK") === "HELD" && st(b, "UK") === "MISSED" && st(c, "UK") === "MISSED"; });
ok("!! UG at its band's edges and minimum: 20 and 32 hold, 19.99 and 32.01 miss, 49 windows NOT READ", () => { const g = (v, k = 50) => { const a = base(); a.measures.gravity = { g: v, kept: k, windows: 99 }; return st(a, "UG"); }; return g(20) === "HELD" && g(32) === "HELD" && g(19.99) === "MISSED" && g(32.01) === "MISSED" && g(26, 49) === "NOT READ"; });
ok("!! UV needs BOTH ratios in 0.67..1.5: 1.5 and 0.67 hold; the median at 1.51 misses; the 90th at 0.66 misses; 999 samples NOT READ", () => {
    const v = (m, p, k = 1000) => { const a = base(); a.measures.speed = { median: 15 * m, p90: 37 * p, n: k }; return st(a, "UV"); };
    return v(1.5, 1) === "HELD" && v(0.67, 0.67) === "HELD" && v(1.51, 1) === "MISSED" && v(1, 0.66) === "MISSED" && v(1, 1, 999) === "NOT READ";
});
ok("!! UH: 1.5 holds, 1.51 misses, 29 hits NOT READ; UP: 0.95 holds, 0.9499 misses, 999 samples NOT READ", () => {
    const h = (r, k = 30) => { const a = base(); a.measures.hit = { median: 6.6 * r, n: k, events: k }; return st(a, "UH"); }, p = (s, k = 1000) => { const a = base(); a.measures.place = { n: k, inside: s, above: 0, right: 0, ranges: [] }; return st(a, "UP"); };
    return h(1.5) === "HELD" && h(1.51) === "MISSED" && h(1, 29) === "NOT READ" && p(0.95) === "HELD" && p(0.9499) === "MISSED" && p(0.99, 999) === "NOT READ";
});
ok("!! the words name the gaps by row in order (GRAVITY, SPEED, FLIPPER HIT, THE MAP) and add what was NOT READ; with none missed, NO GAP FOUND", () => {
    const a = base(); a.measures.gravity.g = 53; a.measures.place.inside = 0.8; a.measures.hit.n = 3; const b = base(); b.measures.hit.n = 3;
    return U.wordsU(U.scoreRowsU(a)) === "THE GAP IS IN: GRAVITY, THE MAP (NOT READ: FLIPPER HIT)" && U.wordsU(U.scoreRowsU(base())) === "NO GAP FOUND IN GRAVITY, SPEED, FLIPPER HIT OR THE MAP" && U.wordsU(U.scoreRowsU(b)) === "NO GAP FOUND IN GRAVITY, SPEED, FLIPPER HIT OR THE MAP (NOT READ: FLIPPER HIT)";
});
ok("!! UN counts only drain and limit; U1's three words on Round Q's test, NOT READ under 20 a player; UT at 3,600", () => {
    const lo = Array.from({ length: 20 }, (_, i) => 2 + i * 0.1), hi = Array.from({ length: 20 }, (_, i) => 30 + i);
    const mk = (l, s) => { const a = base(); a.balls = [...balls("L600", l), ...balls("SCRIPTED", s), ...balls("NONE", lo)]; return a; };
    const few = mk(hi, lo); few.balls[0].end = "still"; const t = base(); t.jobSeconds = 3600.01;
    return st(mk(lo, hi), "U1") === "SHORTER" && st(mk(hi, lo), "U1") === "LONGER" && st(mk(hi, hi.slice().reverse()), "U1") === "CANNOT" && st(mk(hi, lo), "UN") === "HELD" && st(few, "UN") === "MISSED" && st(few, "U1") === "NOT READ" && st(t, "UT") === "MISSED";
});
ok("no measures (a job that never got that far): UG to UP NOT READ", () => { const a = base(); a.measures = null; return ["UG", "UV", "UH", "UP"].every((id) => st(a, id) === "NOT READ"); });

console.log("\n6. the module is pure");
ok("!! brain/vpxLoopU.mjs imports no Node built-in (it starts nothing, opens nothing)", !/(?:from\s+|import\s*\(?\s*)["']node:/.test(fs.readFileSync(path.join(ENG, "brain", "vpxLoopU.mjs"), "utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
