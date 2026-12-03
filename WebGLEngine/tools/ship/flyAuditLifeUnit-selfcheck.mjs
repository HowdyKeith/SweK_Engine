// WebGLEngine/tools/ship/flyAuditLifeUnit-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyAuditLifeUnit-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- it flies lives of its own, the verdict re-flies three lives of three units, and it starts no process)
//
// THE GATE OF THE LIFE-UNIT AUDIT (registered in brain/FLY_AUDIT_LIFE_UNIT_WIP.md before tools/ship/flyAuditLifeUnit.mjs and tools/ship/takeFlyAuditLifeUnit.mjs existed): the earlier
// fly verdicts re-read with the life as the unit.
//
//   1  THE ROUND'S NUMBERS      the eleven readings, their rounds, lives and committed words; the registration says the same; every committed file passes its own checks
//   2  THE FLYING               each way a life at a time is that way's own scorer; a lift draw and a tally-trained draw likewise; the flights are the rounds' own
//   3  THE RECORDS              made here, each per-life mean the committed number to the bit: the checks pass; each reading's life means and word; SURVIVES and DOES NOT; the broken sets
//   4  THE COMMAND              it is this round's; no flight of the round's before the verdict, no process
//   5  THE VERDICT              the results file by its hash; each reading's life-unit test and verdict, 3 of 11; the described means and S(200); a piece of three units re-flown to the bit; the note
//                               and the backlog say it
// VERDICT SABOTAGES (2026-12-01, after the reading): V1 the note's K3 written as DOES NOT SURVIVE 1 | V2 the note drops that none was NOT REPRODUCED 1 | V3 the mean round not OPEN in the backlog 1 |
//   V4 the library's alpha at 0.05 2 | V5 the re-flight held to draw 4's record 1 | V6 the verdict's piece widened to four lives 2 (first SKIPPED: its text was also the section-4 pin's; re-run on the
//   declaration's own text) | V7 the results hash not the committed one 1 | V8 S(200) read at 100 lives 1. Writing the verdict found the section-4 rule's pattern ran past each call's closing
//   parenthesis (it passed only because the overrun still held TWO); each call is now read to its own closing parenthesis, and what the verdict's PIECE holds is pinned.
// SABOTAGE LOG (2026-11-29 to 12-01) -- byte-safe runner, this gate alone, rows red: A1 x4 flown at gain 1 2 | A2 own8 at sigma 0.4 2 | A3 the held corrected at tau 100 1 | A4 R26 reversed 1 |
//   A5 K3 registered against the first word 4 | A6 any significant word survives 3 | A7 C2 survives on one set 3 | A8 the lift the plain less the 26-type 4 | A9 Q without the plain scene's part 0 --
//   A FINDING: every life sat at its committed constant, so Q's sign survived the dropped term; each reading over flies is now written out again here at a life, A9 again 1 | A10 x4's lives
//   not held to the committed number 0 -- A FINDING: the broken sets touched three of the thirteen ways; now all thirteen, A10 again 1 | A11 the results files' hashes not weighed 1 |
//   A12 the committed word not compared 0 -- A FINDING: no reading was registered against a word its round did not commit; checkRecords takes the readings and the gate gives it K3 wrong, A12
//   again 1 | A13 the tally-trained HOMET hash unchecked 0 -- A FINDING: no broken set gave it another HOMET; now one does, A13 again 1 | A14 the command's recheck kept as a fly 1 |
//   A15 an expectation moved 1 | A16 the round cache ignores the files given 0 -- A FINDING: the only other set of files tried was refused by its hash before the cache was read; a file deeper
//   down, weighed only by the rounds' own checks, is now given after the cache is warm, A16 again 1. (The cache itself was added after A1 to A15 first ran; all fifteen were run again with it.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as Q from "./flyHomeTrueTally.mjs";
import * as H from "./flyHome.mjs";
import * as CE from "./flyCompassError.mjs";
import * as S from "./flySceneTypes.mjs";
import * as TS from "./flySceneTally.mjs";
import * as SL from "./flySceneLift.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as TT from "./flyTallyTrained.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as LC from "./flyLivesCarry.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { unpackWeights } from "./paintingFly.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TWO = [881211, 881212];
const ALL = E.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = E.flightF(ALL);

console.log("flyAuditLifeUnit-selfcheck -- the life-unit audit (the earlier fly verdicts re-read with the life as the unit): the numbers, the flying, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the eleven readings, in the registration's order, each with its round and the word index it committed (K3 and L the second word, every other the first)",
        J(E.READINGS.map((r) => [r.name, r.round, r.word, r.units])) === J([["T0", "tally", 0, "flies"], ["T8", "tally", 0, "flies"], ["H11", "types", 0, "flies"], ["H26", "types", 0, "flies"], ["T26", "sceneTally", 0, "flies"],
            ["Q", "sceneTally", 0, "flies"], ["K3", "error", 1, "flies"], ["R26", "lift", 0, "liftdraws"], ["C26", "correct", 0, "flies"], ["L", "share", 1, "pairs"], ["C2", "tallyTrained", 0, "tdraws"]]));
    ok("!! each reading on the round's own lives: the homing round's 200 audit lives, the tally-correct round's HELD, the tally-share round's fresh 200, the scene-lift draws 13 to 24, the tally-trained round's two sets",
        E.AUDIT === H.AUDIT && E.AUDIT.length === 200 && E.AUDIT === N.AUDIT && E.AUDIT === S.AUDIT && E.AUDIT === SL.AUDIT && E.HELD_C === G.HELD && E.FRESH === FS.FRESH && J(E.LIFT_SEEDS) === J([13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]) && E.ALPHA === 0.01);
    const b = E.checkRecords([], ALL).filter((m) => !/is there 0 times|not there once/.test(m));
    ok("!! EVERY COMMITTED FILE THE READINGS REST ON PASSES THE CHECKS OF THE ROUND THAT MADE IT AND GIVES THE WORD THIS AUDIT WAS REGISTERED AGAINST", b.length === 0, b.join("; "));
    const note = src("brain/FLY_AUDIT_LIFE_UNIT_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the table of eleven, what is not audited and why, the reading, the expectations",
        ["| T0 | fly-home-true-tally |", "| K3 | fly-compass-error | at x4 less as trained | audit 200 | WORSE (47 of 48) |", "| L | fly-course-lift | the 24 pairs' lift differences | the tally-share round's 200 | BELOW (2 of 24) |",
         "| C2 | fly-tally-trained | HOMEC corrected less HOMET own | its HELD-A and HELD-B, 200 each | BETTER on both (12 of 12) |"].every((r) => note.includes(r)) && /\*\*Not audited, and why:\*\*/.test(note) &&
        /\*\*The reading SURVIVES if the life-unit word is the round's word, and does NOT SURVIVE otherwise\.\*\*/.test(note) && /\*\*About 7 of the 11 survive\.\*\*/.test(note));
});

console.log("\n2. THE FLYING (on lives of the gate's own)");
section(() => {
    const c = N.committedOf("COURSE64", 5, F), fly = () => T.flyOf("HOMEP", 5, c.weights), fly4 = () => T.flyOf("HOMEP", 5, CE.gained(c.weights, CE.GAIN)), r = E.flyOne("COURSE64", 5, F, { audit: TWO, held: TWO, fresh: TWO });
    const want = { plainH: (L) => H.homeScore(fly(), L), own0: (L) => N.homeScore(fly(), L, 0), own8: (L) => N.homeScore(fly(), L, 0.8), true0: (L) => Q.trueHome(fly(), L, 0), true8: (L) => Q.trueHome(fly(), L, 0.8),
        cls: (L) => S.homeIn(fly(), L, "class"), typ: (L) => S.homeIn(fly(), L, "type"), trueTyp: (L) => TS.trueIn(fly(), L, "type"), x4: (L) => H.homeScore(fly4(), L) };
    ok("!! EACH OF THE NINE AUDIT-LIFE WAYS, A LIFE AT A TIME, IS THAT WAY'S OWN SCORER ON THAT LIFE (as the rounds flew them)", r.weightsHash === c.weightsHash && Object.entries(want).every(([k, f]) => TWO.every((x, i) => r.audit[k][i] === f([x]))), J(r.audit));
    ok("!! the held lives' two ways (corrected at g 2 tau 175, and today's) and the fresh lives' two (plain, 26-type) likewise", TWO.every((x, i) => r.held.corrType[i] === G.homeOf(() => new CorrectingTally(fly(), 2, 175), [x], "type") &&
        r.held.ownType[i] === S.homeIn(fly(), [x], "type") && r.fresh.ownPlain[i] === N.homeScore(fly(), [x], 0) && r.fresh.ownType[i] === S.homeIn(fly(), [x], "type")));
    const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
    ok("!! and a life at a time gives each scorer's own number over the same lives to the bit (what the checks hold the run to)", Object.entries(want).every(([k, f]) => mean(r.audit[k]) === f(TWO)));
    const ld = F.lift.lines.find((x) => x.kind === "draw" && x.arm === "HOMET" && x.s === 17), l = E.liftOne("HOMET", 17, F, TWO);
    ok("!! a scene-lift draw is its committed weights flown in the 26-type scene", l.weightsHash === ld.weightsHash && TWO.every((x, i) => l.type[i] === S.homeIn(T.flyOf("HOMEP", 17, unpackWeights(ld.weights)), [x], "type")));
    const td = F.tallyTrained.lines.find((x) => x.kind === "draw" && x.s === 4), ht = F.scene.lines.find((x) => x.kind === "draw" && x.s === 4), t = E.trainedOne(4, F, { A: TWO, B: [TWO[0]] });
    ok("!! a tally-trained draw is HOMEC corrected and HOMET with today's tally, its committed weights, on the sets given", t.weightsHash === td.weightsHash && t.hometHash === ht.weightsHash &&
        t.A.cCorr[1] === G.homeOf(() => new CorrectingTally(T.flyOf("HOMEP", 4, unpackWeights(td.weights)), 2, 175), [TWO[1]], "type") && t.B.tOwn[0] === S.homeIn(T.flyOf("HOMEP", 4, unpackWeights(ht.weights)), [TWO[0]], "type") && t.B.cCorr.length === 1);
});

console.log("\n3. THE RECORDS (made here; each per-life mean the committed number to the bit)");
section(() => {
    const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
    // n lives whose mean is c to the bit, around a pattern: start at c + pattern, then nudge one entry until the mean is exactly c
    let unexact = 0;
    const fb = new Float64Array(1), ib = new BigInt64Array(fb.buffer), step = (x, up) => { fb[0] = x; ib[0] += (x >= 0) === up ? 1n : -1n; return fb[0]; };   // one ulp up or down
    const exact = (c, n, pat = () => 0) => { const v = Array.from({ length: n }, (_, l) => c + pat(l));
        for (let k = 0; k < 60 && mean(v) !== c; k++) v[n - 1] += (c - mean(v)) * n;                       // close in by the residual
        for (let k = 0; k < 20000 && mean(v) !== c; k++) { const i = k % n; v[i] = step(v[i], mean(v) < c); }   // then a single ulp at a time, across the entries
        if (mean(v) !== c) unexact++; return v; };
    const rec = (file, f) => ALL[file].lines.find(f), lv = (x, sg) => x.levels.find((v) => v.sigma === sg).home, n = E.AUDIT.length;
    const swing = (l) => (l % 2 ? 0.2 : -0.2);   // the HOMET lift draws and HELD-B's corrected homes swing by 0.2 a life: R26 and C2 on HELD-B cannot be told, so neither survives
    const skew = (l) => (l < 180 ? 0.03 : -0.27);  // HOMEP's fresh 26-type homes: up a little on 180 lives, down a lot on 20, the mean kept -- most lives read L the other way (ABOVE)
    const flyRec = (arm, s) => { const fy = (x) => x.kind === "fly" && x.arm === arm && x.s === s, c = N.committedOf(arm, s, F), nz = rec(N.RESULTS, fy), tl = rec(Q.RESULTS, fy), ty = rec(S.RESULTS, fy), st = rec(TS.RESULTS, fy), er = rec(CE.RESULTS, fy), co = rec(G.RESULTS, fy), sh = rec(FS.RESULTS, fy);
        return { kind: "fly", arm, s, weightsHash: c.weightsHash, audit: { plainH: exact(c.home, n), own0: exact(lv(nz, 0), n), own8: exact(lv(nz, 0.8), n), true0: exact(lv(tl, 0), n), true8: exact(lv(tl, 0.8), n), cls: exact(ty.class.home, n),
            typ: exact(ty.type.home, n), trueTyp: exact(st.home, n), x4: exact(er.x4.home, n) }, held: { corrType: exact(co.corrType, E.HELD_C.length), ownType: exact(co.ownType, E.HELD_C.length) },
            fresh: { ownPlain: exact(sh.ownPlain, E.FRESH.length), ownType: exact(sh.ownType, E.FRESH.length, arm === "HOMEP" ? skew : () => 0) } }; };
    const flies = E.ARMS.flatMap((a) => E.SEEDS.map((s) => flyRec(a, s)));
    const lifts = ["HOMET", "HOMEP"].flatMap((arm) => E.LIFT_SEEDS.map((s) => { const d = F.lift.lines.find((x) => x.kind === "draw" && x.arm === arm && x.s === s); return { kind: "liftdraw", arm, s, weightsHash: d.weightsHash, type: exact(d.home, n, arm === "HOMET" ? swing : () => 0) }; }));
    const tds = TT.SEEDS.map((s) => { const d = F.tallyTrained.lines.find((x) => x.kind === "draw" && x.s === s), ht = F.scene.lines.find((x) => x.kind === "draw" && x.s === s);
        return { kind: "tdraw", s, weightsHash: d.weightsHash, hometHash: ht.weightsHash, A: { cCorr: exact(d.A.cCorr, 200), tOwn: exact(d.A.tOwn, 200) }, B: { cCorr: exact(d.B.cCorr, 200, swing), tOwn: exact(d.B.tOwn, 200) } }; });
    const made = [...flies, { ...flies[0], kind: "recheck" }, ...lifts, ...tds];
    ok("the made records were built with every per-life mean the committed number to the bit", unexact === 0, `${unexact} not exact`);
    ok("!! the made records pass the checks: 48 flies, 24 lift draws and 12 tally-trained draws once each, every per-life mean the committed number to the bit, HOMEP draw 1 the same twice", E.checkRecords(made, ALL).length === 0, E.checkRecords(made, ALL).slice(0, 3).join("; "));
    const R = E.reading(made, ALL), by = Object.fromEntries(R.readings.map((r) => [r.name, r]));
    ok("!! A LIFE'S DIFFERENCE IS ITS MEAN OVER THE ROUND'S UNITS: with every life at its committed value, each life's T0 is the 48 flies' committed mean difference, every life the same", (() => {
        const m = E.lifeMeans(made, E.READINGS[0]), want = mean(flies.map((r) => mean(r.audit.true0) - mean(r.audit.own0))); return m.length === 200 && m.every((x) => Math.abs(x - want) < 1e-12); })());
    ok("!! so the eight readings at their committed constants SURVIVE (each life's sign the committed mean difference's); R26, whose HOMET draws swing, DOES NOT (CANNOT)", R.readings.filter((r) => !["R26", "L", "C2"].includes(r.name)).every((r) => r.verdict === E.VERDICTS[0]) &&
        by.R26.verdict === E.VERDICTS[1] && by.R26.word === 2 && by.K3.word === 1 && J(R.survived) === J(["T0", "T8", "H11", "H26", "T26", "Q", "K3", "C26"]), J(R.readings.map((r) => [r.name, r.verdict])));
    ok("!! A SIGNIFICANT WORD IS NOT ENOUGH, IT MUST BE THE ROUND'S: L, committed BELOW, reads ABOVE on most lives (the skew) and DOES NOT SURVIVE", by.L.word === 0 && by.L.above > 150 && by.L.verdict === E.VERDICTS[1]);
    ok("!! C2 MUST SURVIVE ON BOTH SETS: HELD-A as committed (BETTER), HELD-B swinging (CANNOT), so it DOES NOT", by.C2.sets.length === 2 && by.C2.sets[0].word === 0 && by.C2.sets[1].word === 2 && by.C2.verdict === E.VERDICTS[1]);
    ok("!! R26 is HOMET less HOMEP a life: on a life the swing raises, the life's R26 is the draws' committed mean difference plus 0.2", (() => { const m = E.lifeMeans(made, E.READINGS[7]), d = (a) => mean(E.LIFT_SEEDS.map((s) => mean(lifts.find((r) => r.arm === a && r.s === s).type)));
        return Math.abs(m[1] - (d("HOMET") - d("HOMEP") + 0.2)) < 1e-3 && m[1] > m[0]; })());
    ok("!! L is the 24 pairs' lift differences a life: HOMEP less COURSE64 and HOME16 less H16BYC, lift the 26-type home less the plain, on the fresh lives", (() => { const m = E.lifeMeans(made, E.READINGS[9]), at = (a, s) => flies.find((r) => r.arm === a && r.s === s);
        const want = mean([["HOMEP", "COURSE64"], ["HOME16", "H16BYC"]].flatMap(([h, c]) => E.SEEDS.map((s) => (at(h, s).fresh.ownType[7] - at(h, s).fresh.ownPlain[7]) - (at(c, s).fresh.ownType[7] - at(c, s).fresh.ownPlain[7])))); return m.length === 200 && Math.abs(m[7] - want) < 1e-15; })());
    const bad = (f) => { const v = JSON.parse(J(made)); f(v); return E.checkRecords(v, ALL); }, at = (v, a, s) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s);
    const cases = [["a fly missing", (v) => v.splice(v.indexOf(at(v, "HOME16", 4)), 1), /HOME16 draw 4 is there 0 times/], ["another fly's weights", (v) => { at(v, "H16BYC", 7).weightsHash = at(v, "HOMEP", 7).weightsHash; }, /H16BYC draw 7 is not its arm's committed weights/],
        ["one life a billionth off in own8", (v) => { at(v, "HOMEP", 9).audit.own8[3] += 1e-9; }, /HOMEP draw 9: its own8 lives' mean is not the committed number to the bit \(NOT REPRODUCED\)/],
        ["one life off in the held corrected", (v) => { at(v, "COURSE64", 2).held.corrType[0] += 1e-9; }, /COURSE64 draw 2: its held corrType lives' mean is not the committed number/],
        ["one life off in the fresh plain", (v) => { at(v, "HOME16", 11).fresh.ownPlain[5] += 1e-9; }, /HOME16 draw 11: its fresh ownPlain lives' mean is not the committed number/],
        ...["plainH", "own0", "own8", "true0", "true8", "cls", "typ", "trueTyp", "x4"].map((k) => [`one life off in ${k}`, (v) => { at(v, "COURSE64", 6).audit[k][4] += 1e-9; }, new RegExp(`COURSE64 draw 6: its ${k} lives' mean is not the committed number`)]),
        ["one life off in the held own", (v) => { at(v, "H16BYC", 1).held.ownType[9] += 1e-9; }, /H16BYC draw 1: its held ownType lives' mean is not the committed number/],
        ["one life off in the fresh 26-type", (v) => { at(v, "HOME16", 2).fresh.ownType[9] += 1e-9; }, /HOME16 draw 2: its fresh ownType lives' mean is not the committed number/],
        ["a tally-trained draw against another HOMET", (v) => { v.find((r) => r.kind === "tdraw" && r.s === 3).hometHash = v.find((r) => r.kind === "tdraw" && r.s === 4).hometHash; }, /tally-trained draw 3: not its committed draw/],
        ["a way with 199 lives", (v) => { at(v, "HOMEP", 6).audit.x4.pop(); }, /HOMEP draw 6 does not hold a home for every life/],
        ["a lift draw missing", (v) => v.splice(v.findIndex((r) => r.kind === "liftdraw" && r.arm === "HOMEP" && r.s === 20), 1), /scene-lift HOMEP draw 20 is there 0 times/],
        ["a lift draw a life off", (v) => { v.find((r) => r.kind === "liftdraw" && r.arm === "HOMET" && r.s === 15).type[0] += 1e-9; }, /scene-lift HOMET draw 15: not its committed draw/],
        ["a tally-trained draw off on HELD-B", (v) => { v.find((r) => r.kind === "tdraw" && r.s === 8).B.tOwn[2] += 1e-9; }, /tally-trained draw 8: not its committed draw/],
        ["a tally-trained draw missing", (v) => v.splice(v.findIndex((r) => r.kind === "tdraw" && r.s === 12), 1), /tally-trained draw 12 is there 0 times/],
        ["no second flight", (v) => v.splice(v.findIndex((r) => r.kind === "recheck"), 1), /flown a second time/], ["a second flight that differs", (v) => { v.find((r) => r.kind === "recheck").audit.cls[0] += 1e-9; }, /flown a second time/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    const wrongK3 = E.READINGS.map((r) => (r.name === "K3" ? { ...r, word: 0 } : r));
    ok("!! A READING REGISTERED AGAINST A WORD ITS ROUND DID NOT COMMIT IS REFUSED BY NAME (K3 given BETTER, which the compass-error round did not say)", E.checkRecords(made, ALL, wrongK3).some((m) => /^K3: the error round's committed word is not the one this audit was registered against/.test(m)) &&
        E.checkRecords(made, ALL).length === 0);
    // each reading over flies, its life's difference written out again here from the record's fields, at life 3 (the formulas are the registration's table, not the library's)
    const want = { T0: (r) => r.audit.true0[3] - r.audit.own0[3], T8: (r) => (r.audit.true8[3] - r.audit.true0[3]) - (r.audit.own8[3] - r.audit.own0[3]), H11: (r) => r.audit.cls[3] - r.audit.plainH[3], H26: (r) => r.audit.typ[3] - r.audit.cls[3],
        T26: (r) => r.audit.trueTyp[3] - r.audit.typ[3], Q: (r) => (r.audit.trueTyp[3] - r.audit.typ[3]) - (r.audit.true0[3] - r.audit.plainH[3]), K3: (r) => r.audit.x4[3] - r.audit.plainH[3], C26: (r) => r.held.corrType[3] - r.held.ownType[3] };
    const off = E.READINGS.filter((R) => R.units === "flies").filter((R) => Math.abs(E.lifeMeans(made, R)[3] - mean(flies.map(want[R.name]))) > 1e-15).map((R) => R.name);
    ok("!! EACH READING OVER FLIES IS THE REGISTERED DIFFERENCE: at a life, the library's mean over the 48 flies is the registration's formula written out again here", off.length === 0 && Object.keys(want).length === 8, off.join(", "));
    const A2 = { ...ALL, [Q.RESULTS]: { sha256: "0".repeat(64), lines: ALL[Q.RESULTS].lines } };
    ok("!! A RESULTS FILE NOT THE ONE COMMITTED IS REFUSED BY ITS HASH (here the true-tally round's, which that round's own reading does not weigh), and every reading is null", /^the results file brain\/flyHomeTrueTallyRound\.jsonl is not the one committed/.test(E.checkRecords(made, A2)[0]) && E.reading(made, A2).readings === null);
    const deep = N.FILES.trained, A3 = { ...ALL, [deep]: { sha256: "0".repeat(64), lines: ALL[deep].lines } }, deepBad = E.checkRecords(made, A3);
    ok("!! A FILE DEEPER DOWN, NOT THE ONE COMMITTED, IS CAUGHT BY THE ROUNDS' OWN CHECKS EVEN AFTER THEIR READINGS WERE COMPUTED FOR THE COMMITTED FILES (the readings are kept per set of files, not once for all)",
        !Object.keys(E.COMMITTED_SHA256).includes(deep) && deepBad.some((m) => /round's file fails its own checks/.test(m)) && E.checkRecords(made, ALL).length === 0, deepBad.slice(0, 1).join(""));
    ok("!! and the audit holds all ten results files to their committed hashes", J(Object.keys(E.COMMITTED_SHA256).sort()) === J([N.RESULTS, Q.RESULTS, S.RESULTS, TS.RESULTS, CE.RESULTS, SL.RESULTS, G.RESULTS, G.DEV_RESULTS, FS.RESULTS, TT.RESULTS].sort()) &&
        Object.entries(E.COMMITTED_SHA256).every(([p, h]) => ALL[p].sha256 === h));
    const LL = E.readingLines(R);
    ok("readingLines prints the checks, a line per reading with its verdict, and the count that survive", /^the checks hold/.test(LL[0]) && LL.filter((l) => /-> (SURVIVES|DOES NOT SURVIVE)$/.test(l)).length === 11 && /^8 of 11 survive/.test(LL[LL.length - 1]));
});

console.log("\n4. THE COMMAND");
section(() => {
    const file = path.join(ENG, E.RESULTS), stateOf = () => (fs.existsSync(file) ? `${fs.statSync(file).size}/${fs.statSync(file).mtimeMs}` : "absent"), before = stateOf();
    ok("!! the command's words: run (with --jobs N), read, job ARM S, liftjob HOMET|HOMEP 13..24, tjob 1..12 -- and others are not words", J(E.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(E.parseArgs(["liftjob", "HOMET", "13"])) === J({ cmd: "liftjob", arm: "HOMET", s: 13 }) &&
        J(E.parseArgs(["tjob", "12"])) === J({ cmd: "tjob", s: 12 }) && J(E.parseArgs(["job", "HOME16", "3"])) === J({ cmd: "job", arm: "HOME16", s: 3 }) && [["liftjob", "HOMET", "12"], ["liftjob", "HOME16", "13"], ["tjob", "13"], ["bogus"], []].every((a) => E.parseArgs(a) === null));
    const csrc = src("tools/ship/takeFlyAuditLifeUnit.mjs");
    ok("!! the command is this round's: its library and file, every fly, lift draw and tally-trained draw the file does not hold, HOMEP draw 1 a second time, no score printed",
        /from "\.\/flyAuditLifeUnit\.mjs"/.test(csrc) && /PF\.flyOne\(args\.arm, args\.s, PF\.flightF\(allFiles\(\)\)\)/.test(csrc) && /PF\.liftOne\(args\.arm, args\.s, PF\.flightF\(allFiles\(\)\)\)/.test(csrc) && /PF\.trainedOne\(args\.s, PF\.flightF\(allFiles\(\)\)\)/.test(csrc) &&
        /\[\["job", "HOMEP", String\(PF\.SEEDS\[0\]\)\], \(rec\) => \(\{ \.\.\.rec, kind: "recheck" \}\)\]/.test(csrc) && /no score is printed/.test(csrc));
    const me = src("tools/ship/flyAuditLifeUnit-selfcheck.mjs"), cut = me.indexOf("console.log(\"\\n5. THE VERDICT"), calls = (t) => [...t.matchAll(/E\.(flyOne|liftOne|trainedOne)\(/g)].map((m) => {   // each call to its own closing parenthesis
        let i = m.index + m[0].length, d = 1; for (; i < t.length && d > 0; i++) d += t[i] === "(" ? 1 : t[i] === ")" ? -1 : 0; return m[1] + "(" + t.slice(m.index + m[0].length, i - 1) + ")"; });
    ok("!! THIS GATE FLIES NOTHING OF THE ROUND'S BEFORE ITS VERDICT AND LEAVES ITS FILE AS IT WAS: in sections 1 to 4 its flights on its own lives only; the verdict re-flies three lives of three units and nothing else; no process",
        cut > 0 && calls(me.slice(0, cut)).every((c) => /TWO/.test(c)) && J(calls(me.slice(cut))) === J(['flyOne("HOMEP", 3, F, PIECE)', 'liftOne("HOMET", 13, F, PIECE.audit)', 'trainedOne(4, F, { A: TT.HELD_A.slice(0, 3), B: TT.HELD_B.slice(0, 3) })']) &&
        me.slice(cut).includes("const PIECE = { audit: E.AUDIT.slice(0, 3), held: E.HELD_C.slice(0, 3), fresh: E.FRESH.slice(0, 3) }") && (me.slice(cut).match(/PIECE =/g) || []).length === 1 &&
        !TWO.some((x) => E.AUDIT.includes(x) || E.HELD_C.includes(x) || E.FRESH.includes(x)) && !/import[^;]*child_process/.test(me) && stateOf() === before);
});

console.log("\n5. THE VERDICT (the results file committed unread at e2e2c854c, then read once; three lives of HOMEP draw 3, scene-lift HOMET draw 13 and tally-trained draw 4 flown again here)");
section(() => {
    const HS = "681fb5e115c760f810aee1fdec75df09bb9b5aa9de070a1aac17b6bae5ec486c", L = E.fileOf(fs.readFileSync(path.join(ENG, E.RESULTS))), R = E.reading(L.lines, ALL), e = (x) => x.toExponential(3), f4 = (x) => x.toFixed(4);
    ok("!! THE RESULTS FILE IS THE ONE COMMITTED UNREAD (sha256 681fb5e1...), 85 records; the checks hold, every per-life mean the committed number to the bit", L.sha256 === HS && L.lines.length === 85 && R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const row = (r) => r.sets ? r.sets.map((x) => `${x.set} ${x.above}/${x.below}/${x.ties} ${e(x.p)} ${f4(x.mean)} ${x.word}`).join(" | ") + " " + r.verdict : `${r.above}/${r.below}/${r.ties} ${e(r.p)} ${f4(r.mean)} ${r.word} ${r.verdict}`;
    const want = ["T0 195/3/2 3.238e-51 0.3612 0 SURVIVES", "T8 115/84/1 4.004e-2 0.0235 2 DOES NOT SURVIVE", "H11 107/90/3 3.580e-1 0.0239 2 DOES NOT SURVIVE", "H26 106/90/4 4.368e-1 0.0076 2 DOES NOT SURVIVE",
        "T26 200/0/0 1.245e-60 0.3789 0 SURVIVES", "Q 104/96/0 6.207e-1 0.0177 2 DOES NOT SURVIVE", "K3 71/127/2 1.642e-4 -0.1096 1 SURVIVES", "R26 106/90/4 4.368e-1 0.0111 2 DOES NOT SURVIVE",
        "C26 117/81/2 1.940e-2 0.0292 2 DOES NOT SURVIVE", "L 101/97/2 9.437e-1 -0.0062 2 DOES NOT SURVIVE", "C2 A 113/86/1 7.684e-2 0.0526 2 | B 118/82/0 1.313e-2 0.0467 2 DOES NOT SURVIVE"];
    const got = R.readings.map((r) => r.name + " " + row(r));
    ok("!! 3 OF 11 SURVIVE, T0, T26 AND K3; EVERY OTHER READS CANNOT WITH THE LIFE AS THE UNIT: each reading's lives above, below and tied, p, mean, word and verdict, the table the note prints",
        J(got) === J(want) && J(R.survived) === J(["T0", "T26", "K3"]), got.filter((g, i) => g !== want[i]).join(" || "));
    const fl = L.lines.filter((r) => r.kind === "fly"), u = E.ARMS.flatMap((a) => E.SEEDS.map((s) => fl.find((r) => r.arm === a && r.s === s)));
    const share = E.READINGS.filter((Rd) => Rd.units === "flies").map((Rd) => { const n = Rd.name === "C26" ? E.HELD_C.length : E.AUDIT.length; return Rd.name + " " + f4(LC.anova(u.map((r) => Array.from({ length: n }, (_, l) => Rd.d(r, l)))).share(200)); });
    ok("!! described: the lives carry every reading over the 48 flies, S(200) from 0.9326 (K3) to 0.9969 (T0)", J(share) === J(["T0 0.9969", "T8 0.9845", "H11 0.9929", "H26 0.9939", "T26 0.9952", "Q 0.9799", "K3 0.9326", "C26 0.9965"]), share.join(", "));
    const PIECE = { audit: E.AUDIT.slice(0, 3), held: E.HELD_C.slice(0, 3), fresh: E.FRESH.slice(0, 3) }, cut3 = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.slice(0, 3)]));
    const rf = fl.find((r) => r.arm === "HOMEP" && r.s === 3), a = E.flyOne("HOMEP", 3, F, PIECE);
    const rl = L.lines.find((r) => r.kind === "liftdraw" && r.arm === "HOMET" && r.s === 13), b = E.liftOne("HOMET", 13, F, PIECE.audit);
    const rt = L.lines.find((r) => r.kind === "tdraw" && r.s === 4), c = E.trainedOne(4, F, { A: TT.HELD_A.slice(0, 3), B: TT.HELD_B.slice(0, 3) });
    ok("!! THREE LIVES OF THREE UNITS FLOWN AGAIN HERE ARE THE RECORDS' NUMBERS TO THE BIT: HOMEP draw 3 in all thirteen ways, scene-lift HOMET draw 13, tally-trained draw 4 on both sets",
        a.weightsHash === rf.weightsHash && ["audit", "held", "fresh"].every((k) => J(a[k]) === J(cut3(rf[k]))) && b.weightsHash === rl.weightsHash && J(b.type) === J(rl.type.slice(0, 3)) &&
        c.weightsHash === rt.weightsHash && c.hometHash === rt.hometHash && ["A", "B"].every((k) => J(c[k]) === J(cut3(rt[k]))));
    const note = src("brain/FLY_AUDIT_LIFE_UNIT_WIP.md").replace(/\s+/g, " "), back = src("brain/BACKLOG_2026-11-12_BRAIN_PROJECTS.md");
    ok("!! the note's section 9 says it: the file and its hash, the checks, the table, 3 of 11, the expectations, S(200), and what it does not say; the audit row DONE and the mean round OPEN",
        /## 9\. The result \(the whole results file committed unread at e2e2c854c, then read once\)/.test(note) && /sha256 681fb5e115c760f8/.test(note) && /no reading is NOT REPRODUCED/.test(note) &&
        ["| T0 | BETTER (48 of 48) | +0.3612 | 195 above, 3 below, 2 ties | 3.238e-51 | **SURVIVES** |", "| K3 | WORSE (47 of 48) | -0.1096 | 71 above, 127 below, 2 ties | 1.642e-4 | **SURVIVES** |",
         "| C26 | BETTER (47 of 48) | +0.0292 | 117 above, 81 below, 2 ties | 1.940e-2 | DOES NOT SURVIVE (CANNOT) |", "| L | BELOW (2 of 24) | -0.0062 | 101 above, 97 below, 2 ties | 0.944 | DOES NOT SURVIVE (CANNOT) |",
         "| C2 | BETTER on both (12 of 12) | A +0.0526, B +0.0467 | A 113 above, 86 below, 1 tie; B 118 above, 82 below | A 7.684e-2, B 1.313e-2 | DOES NOT SURVIVE (CANNOT on both) |"].every((r) => note.includes(r)) &&
        /\*\*3 OF THE 11 SURVIVE: T0, T26 AND K3\.\*\*/.test(note) && /\*\*The expectations, about 7 of 11, did not come\.\*\*/.test(note) && /S\(200\): T0 0\.9969, T8 0\.9845, H11 0\.9929, H26 0\.9939, T26 0\.9952, Q 0\.9799, K3 0\.9326, C26 0\.9965/.test(note) &&
        /a test of the MEAN with the life as the unit was not registered and is not read here/.test(note) &&
        /\| `fly-audit-life-unit` \|[^\n]*DONE 2026-12-01 \(section 9\): 3 OF 11 SURVIVE/.test(back) && /\| `fly-life-unit-mean` \|[^\n]*OPEN 2026-12-01/.test(back));
});

// 2026-12-02 (definitionGates, the v4937 publish merge): FILE_PATHS and roundF named by rows that hold them.
ok("FILE_PATHS is every committed file the readings rest on, once each, and loadFiles reads exactly those", new Set(E.FILE_PATHS).size === E.FILE_PATHS.length && E.FILE_PATHS.includes(N.RESULTS) &&
    J(Object.keys(ALL).sort()) === J([...E.FILE_PATHS].sort()), E.FILE_PATHS.length + " paths");
ok("roundF(mod, ALL) hands a round each of its own FILES as loaded, under the round's own keys", (() => { const r = E.roundF(N, ALL); return J(Object.keys(r)) === J(Object.keys(N.FILES)) && Object.entries(N.FILES).every(([k, p]) => r[k] === ALL[p]); })());

console.log(`\nflyAuditLifeUnit-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
