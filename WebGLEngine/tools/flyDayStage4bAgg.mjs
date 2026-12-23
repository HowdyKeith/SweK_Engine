// WebGLEngine/tools/flyDayStage4bAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayWhole-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 12.
//
//   node tools/flyDayStage4bAgg.mjs <key json> [<card json>]
//
// THE ONE READER OF STAGE 4b (section 12.3), committed before the registered runs. The key file is tools/flyDayWholeRun.mjs's; the card file is tools/ship/flyDay.mjs --stage 4b's. It also reads the
// committed files of the earlier stages (COMMITTED below, from brain/): the key files DAY holds the days to, and the card files REPLAY holds the page's acts to.
// The key file's checks come first: a failed check, or DAY missed, means nothing else is weighed. Then CARD, EYE and PPL1 (the verdict's), the registered predictions REPLAY, FRONT, BACK, AOTU, DNA,
// PAM and PORTRAIT, T (NOT READ here), the reported rows, and the verdict.
//   * DAY: each of the 100 days' acts against the committed key file of its stage, bit for bit (Object.is): the orient life's six fields (stage 2, PLASTIC-1, FAR); the forage day's decisions, return
//     and ticks (stage 3, RECOV-9, the alternating order); the chase's seven scores (stage 4a, fly:medial at 3 ticks). The forage day's flowers and bad flower are compared too, and reported only.
//   * CARD: each card day's acts by their own registered rules, run by the earlier readers' own code: the orient life (morning and evening) by 9.3's C1 (flyDayStage2Agg.cardRows: the median of the
//     page's per-tick key-path difference <= 0.05, the whole band <= 1e-9); forage by 10.3's C1 (flyDayStage3Agg.cardRows: every visit's fields and the return bit for bit against node's day, which
//     the key file carries for the card days); the chase by 11.7's C1' (flyDayStage4aAgg.cardNear, against node's chase, every tick); the threat by node's re-run of the Giant Fiber on the page's
//     N_act (tools/ship/flyDay.rerunGf: equal spikes) and a takeoff. HOLDS if all hold on both days.
//   * EYE, PPL1, FRONT, BACK, PAM: a class's cost (IN FRONT pooled over the 200 lives, intact minus lesioned; for forage, RECOV's D in PRE, the mean over the 12 draws of D pooled over the lives) against
//     its 19 matched draws' costs, p = (1 + draws costing at least as much) / 20 (flyDayLesion.pOf). p = 0.05 is "no draw costs as much"; p = 1 is "every draw costs at least as much".
//   * AOTU: AOTU025's cost >= AOTU019's + 0.2. DNA: each DNa02 alone leaves IN FRONT < 0.2.
//   * REPLAY: each card day's acts against the committed card files of stages 2, 3, 4a and 1b (sky), every field but the clock readings (an act record's own ms, msMedian and msP95), bit for bit.
//   * PORTRAIT: node's portrait of the page's own day record (flyDayWhole.portraitOf) against the page's portrait (its every segment, stored as float64): the same segment count, and every one of each
//     segment's six numbers (x1, y1, x2, y2, alpha, width; the ones the hash covers) within 1e-6. Hash equality reported.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Wh from "../brain/flyDayWhole.mjs";
import * as WP from "../brain/flyDayWholePage.mjs";
import * as L from "../brain/flyDayLesion.mjs";
import * as W from "../brain/flyDayCompass.mjs";
import * as F from "../brain/flyDayForage.mjs";
import * as C from "../brain/flyDayChase.mjs";
import { committedWeights } from "./flyDayOrientRun.mjs";
import { committedKit } from "./flyDayForageRun.mjs";
import { KEY_FILES, MODULES, chaseConditions, forageConditions, shaOf } from "./flyDayWholeRun.mjs";
import { cardRows as card2Rows, STAGE2 } from "./flyDayStage2Agg.mjs";
import { cardRows as card3Rows, VISIT_FIELDS } from "./flyDayStage3Agg.mjs";
import { cardNear as card4Near } from "./flyDayStage4aAgg.mjs";
import { rerunGf } from "./ship/flyDay.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const D = Wh.DAY_WHOLE;
export const STAGE4B = Object.freeze({ ...L.DAY_LESION.bounds, portrait: 1e-6, scored: C.DAY_CHASE.ticks - C.DAY_CHASE.scoredFrom, orientTicks: STAGE2.ticks, chaseTicks: C.DAY_CHASE.ticks, visits: F.DAY_FORAGE.visits });
/** The committed files the reader holds the runs to. */
export const COMMITTED = Object.freeze({ keys: KEY_FILES, cards: Object.freeze({ orient: "brain/flyDay-stage2-card.swiftshader.json", forage: "brain/flyDay-stage3-card.swiftshader.json",
    chase: "brain/flyDay-stage4a-card.swiftshader.json", threat: "brain/flyDay-stage1b-sky.swiftshader.json" }) });
/** REPLAY's "clock readings": an act record's own fields of time read on the page. */
export const CLOCK_FIELDS = Object.freeze(["ms", "msMedian", "msP95"]);
const SIX = Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"]), SEVEN = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]);
const fin = (x) => typeof x === "number" && Number.isFinite(x), int = Number.isInteger, sum = (a) => a.reduce((s, x) => s + x, 0), mean = (a) => sum(a) / a.length;
const hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h)), J = (x) => JSON.stringify(x);
const median = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : null; };

/** The committed files, read: { k2, k3, k4, c2, c3, c4, c1b, sha }. read(rel) -> text. */
export function committedFiles(read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8")) {
    const text = Object.fromEntries(KEY_FILES.map((f) => [f, read(f)])), [k2, k3, k4] = KEY_FILES.map((f) => JSON.parse(text[f])), P = (rel) => JSON.parse(read(rel));
    return { k2, k3, k4, c2: P(COMMITTED.cards.orient), c3: P(COMMITTED.cards.forage), c4: P(COMMITTED.cards.chase), c1b: P(COMMITTED.cards.threat), sha: shaOf(KEY_FILES, (f) => Buffer.from(text[f], "utf8")) };
}
const sortedCells = (a) => [...new Set(Array.from(a || []))].sort((x, y) => x - y);
const countsOk = (c) => Array.isArray(c) && c.length === 4 && c.every((x) => int(x) && x >= 0) && c[0] <= c[1] && c[2] <= c[3] && c[1] > 0 && c[3] > 0;
const traceOk = (tr) => !!tr && C.TRACE_FIELDS.every((f) => Array.isArray(tr[f]) && tr[f].length === STAGE4B.chaseTicks);
const visitsOk = (d) => !!d && !d.early && Array.isArray(d.visits) && d.visits.length === STAGE4B.visits && d.visits.every((v, t) => v && v.t === t && VISIT_FIELDS.every((f) => f in v)) && fin(d.ret) && int(d.ticks) && d.ticks > 0;
const scoresOk = (s) => !!s && SEVEN.every((f) => (f === "never" ? typeof s[f] === "boolean" : fin(s[f])));

/** The key file's problems (none: []). ref: committedFiles(); C0: committedKit(); weights: PLASTIC-1's committed weights. */
export function integrity(key, { ref, kit = committedKit(), weights = committedWeights().weights[D.orient.fly] } = {}) {
    const bad = [], push = (m) => { if (bad.length < 12) bad.push(m); };
    if (!key || key.round !== "fly-day-stage4b" || key.section !== D.section || key.path !== "key") return ["not stage 4b's key-path file (round fly-day-stage4b, section 12, path key)"];
    if (key.tryout !== false) bad.push("a TRYOUT file: not the registered experiment");
    if (J(key.registration) !== J(Wh.REGISTRATION)) bad.push("the file's registration is not flyDayWhole.REGISTRATION");
    if (!key.keyFiles || J(Object.keys(key.keyFiles)) !== J(KEY_FILES) || KEY_FILES.some((f) => key.keyFiles[f] !== ref.sha[f])) bad.push("the committed key files are not the ones the run read (their sha256s differ)");
    if (!key.modules || J(Object.keys(key.modules)) !== J(MODULES) || !Object.values(key.modules).every(hex64)) bad.push("the modules' sha256s are not all there");
    if (J(key.files) !== J(kit.files)) bad.push("the forage files are not the committed ones");
    if (J(key.weights) !== J(Array.from(weights))) bad.push(`the orient weights are not ${D.orient.fly}'s committed ones`);
    const les = key.lesion || {};
    if (J(les.lives) !== J(L.DAY_LESION.lives) || les.draws !== L.DAY_LESION.draws || J(les.drawSeeds) !== J(L.DAY_LESION.drawSeeds) || J(les.chase) !== J(L.DAY_LESION.chase) || J(les.forage) !== J(L.DAY_LESION.forage))
        bad.push("the lesion block is not 12.2's (the lives 550000001 + 7919 k, 19 draws, the draw seeds, fly:medial at 3 ticks, RECOV alternating)");
    const days = Array.isArray(key.days) ? key.days : [];
    if (days.length !== D.days) bad.push(`${days.length} days (registered: ${D.days})`);
    else days.forEach((d, k) => {
        if (!d || d.k !== k || J(d.seeds) !== J(Wh.daySeeds(k))) { push(`day ${k}: not day ${k}'s seeds`); return; }
        if (!Wh.clockOk(d.clock) || !d.clock[2].absent || d.clock.some((s, i) => i !== 2 && s.absent)) push(`day ${k}: the clock is not the day's acts in order with node's threat absent`);
        if (!SIX.every((f) => fin(d.orient && d.orient[f]))) push(`day ${k}: the orient life's six fields`);
        const fo = d.forage || {};
        if (!(typeof fo.g === "string" && fo.g.length === STAGE4B.visits && /^[01]+$/.test(fo.g)) || !(typeof fo.flowers === "string" && fo.flowers.length === STAGE4B.visits) || !fin(fo.ret) || !int(fo.ticks)) push(`day ${k}: the forage day`);
        if (!scoresOk(d.chase)) push(`day ${k}: the chase's scores`);
        if (!d.portrait || !/^[0-9a-f]{8}$/.test(String(d.portrait.hash)) || !int(d.portrait.segments)) push(`day ${k}: the portrait's hash`);
        const isCard = D.card.days.includes(k);
        if (isCard && (!d.card || !visitsOk(d.card.forage) || d.card.forage.seed !== d.seeds.forage || !d.card.chase || d.card.chase.seed !== d.seeds.chase || !traceOk(d.card.chase.trace) || !scoresOk(d.card.chase.scores)))
            push(`card day ${k}: node's whole forage day and chase are not there`);
        if (!isCard && d.card) push(`day ${k}: a card block on a day that is not a card day`);
    });
    const cw = chaseConditions(), cg = forageConditions(kit.kit.circuit), ch = Array.isArray(key.chase) ? key.chase : [], fo = Array.isArray(key.forage) ? key.forage : [], n = L.DAY_LESION.lives.length;
    if (ch.length !== cw.length) bad.push(`${ch.length} chase conditions (registered: ${cw.length})`);
    else cw.forEach((c, j) => {
        const e = ch[j];
        if (!e || e.name !== c.name || J(sortedCells(e.off)) !== J(sortedCells(c.off))) { push(`chase condition ${j} is not ${c.name}`); return; }
        if (!Array.isArray(e.inFront) || !Array.isArray(e.scored) || e.inFront.length !== n || e.scored.length !== n || e.scored.some((x) => x !== STAGE4B.scored) || e.inFront.some((x, i) => !int(x) || x < 0 || x > e.scored[i])) push(`${c.name}: not ${n} whole chases`);
    });
    if (fo.length !== cg.length) bad.push(`${fo.length} forage conditions (registered: ${cg.length})`);
    else cg.forEach((c, j) => {
        const e = fo[j];
        if (!e || e.name !== c.name || J(sortedCells(e.off)) !== J(sortedCells(c.off))) { push(`forage condition ${j} is not ${c.name}`); return; }
        if (!Array.isArray(e.draws) || J(e.draws.map((x) => x && x.s)) !== J(F.DAY_FORAGE.draws) || !e.draws.every((x) => countsOk(x.pre) && countsOk(x.post))) push(`${c.name}: not RECOV draws 1..12 with their counts`);
    });
    return bad;
}

/** DAY (12.3): every day's acts against the committed key files, bit for bit. { held, miss, equal (days), flowers (days whose flowers and bad flower are stage 3's, reported) } */
export function dayRow(key, ref) {
    const miss = [], push = (m) => { if (miss.length < 12) miss.push(m); }, arm4 = ref.k4.arms.find((a) => a.wiring === D.chase.wiring && a.delay === D.chase.delay);
    let equal = 0, flowers = 0;
    for (const d of key.days) {
        const s = d.seeds, r2 = ref.k2.results.find((r) => r.fly === D.orient.fly && r.seed === s.orient), r3 = ref.k3.results.find((r) => r.fly === D.forage.fly && r.seed === s.forage);
        const d3 = ref.k3.days.find((x) => x.seed === s.forage), i4 = ref.k4.lives.indexOf(s.chase);
        if (!r2 || !r3 || !d3 || i4 < 0 || !arm4) { push(`day ${d.k}: a life is not in the committed key files`); continue; }
        const o = SIX.filter((f) => !Object.is(d.orient[f], r2[D.orient.arm][f])), g = [["decisions", d.forage.g, r3.alt.g], ["return", d.forage.ret, r3.alt.ret], ["ticks", d.forage.ticks, r3.alt.ticks]].filter(([, a, b]) => !Object.is(a, b)).map((x) => x[0]);
        const c = SEVEN.filter((f) => !Object.is(d.chase[f], arm4[f][i4]));
        if (o.length || g.length || c.length) push(`day ${d.k}: ${[...o.map((f) => "orient " + f), ...g.map((f) => "forage " + f), ...c.map((f) => "chase " + f)].join(", ")}`); else equal++;
        if (d.forage.flowers === d3.alt && d.forage.bad === d3.bad) flowers++;
    }
    return { held: equal === key.days.length && miss.length === 0, miss, equal, flowers };
}

/** The card file's problems (none: []). */
export function cardIntegrity(card, { weights = committedWeights().weights[D.orient.fly] } = {}) {
    const bad = [];
    if (!card || card.round !== "fly-day-stage4b-card" || card.section !== D.section) return ["not stage 4b's card file (round fly-day-stage4b-card, section 12)"];
    if (card.tryout !== false) bad.push("a TRYOUT card file: not the registered run");
    if (J(card.weights) !== J(Array.from(weights))) bad.push(`the card's weights are not ${D.orient.fly}'s committed ones`);
    if (card.size !== W.DAY_ORIENT.card.size || card.middleAt !== D.homeAt || card.ticksCut !== null || !int(card.nUnits) || card.nUnits < 1) bad.push("not the registered card run (the cube at 256, the middle acts at HOME_AT, no cut, the units)");
    const days = Array.isArray(card.days) ? card.days : [];
    if (J(days.map((d) => d && d.k)) !== J(D.card.days)) bad.push(`the card's days are not ${D.card.days.join(" and ")}`);
    for (const d of days) {
        if (!d) continue;
        const k = d.k, s = Wh.daySeeds(k);
        if (J(d.seeds) !== J(s)) bad.push(`card day ${k}: not day ${k}'s seeds`);
        if (d.lesion && (d.lesion.chase.length || d.lesion.forage.length || d.lesion.gfCut)) bad.push(`card day ${k}: a lesioned day`);
        if (d.early || !Wh.clockOk(d.clock) || d.clock.some((x) => x.absent)) { bad.push(`card day ${k} is not a whole day (every act, on the clock)`); continue; }
        const o = d.orient;
        if (!o || o.seed !== s.orient || o.early || o.ticks !== STAGE4B.orientTicks || !Array.isArray(o.err) || o.err.length !== o.ticks || !o.err.every(fin) || !Array.isArray(o.full) || o.full.length !== o.ticks / STAGE2.every) bad.push(`card day ${k}: not a whole orient life`);
        if (!visitsOk(d.forage) || d.forage.seed !== s.forage) bad.push(`card day ${k}: not a whole forage day`);
        if (!d.chase || d.chase.seed !== s.chase || d.chase.early || !traceOk(d.chase.trace) || !scoresOk(d.chase.scores)) bad.push(`card day ${k}: not a whole chase`);
        const t = d.threat;
        if (!t || t.kind !== D.threat.kind || t.seed !== s.threat || t.lead !== D.threat.lead || !Array.isArray(t.nAct) || !Array.isArray(t.spikes) || !int(t.frames)) bad.push(`card day ${k}: not the day's LOOM`);
        const r = d.record;
        if (!r || !r.morning || r.morning.phi.length !== D.homeAt || !r.evening || r.evening.phi.length !== STAGE4B.orientTicks - D.homeAt || !r.forage || !r.threat || !r.chase) bad.push(`card day ${k}: the portrait's record is not whole`);
        const p = d.portrait;
        if (!p || !/^[0-9a-f]{8}$/.test(String(p.hash)) || !Array.isArray(p.counts) || typeof p.flat !== "string") bad.push(`card day ${k}: the page's portrait is not there`);
        else if (!portraitStoredOk(p)) bad.push(`card day ${k}: the page's stored segments are not the ones its hash was taken of`);
    }
    if (Array.isArray(card.pageErrors) && card.pageErrors.length) bad.push(`the page reported errors: ${card.pageErrors.join(" | ").slice(0, 200)}`);
    return bad;
}

/** The page's stored portrait (its counts and float64 segments) against its own hash and count: are they the segments the page hashed? */
export function portraitStoredOk(p) {
    const flat = WP.b64ToF64(p.flat);
    let h = 0x811c9dc5; for (let i = 0; i < flat.length; i += 6) h = Wh.hashFloats(flat.subarray(i, i + 6), h);
    return flat.length === 6 * sum(p.counts) && sum(p.counts) === p.segments && (h >>> 0).toString(16).padStart(8, "0") === p.hash;
}
/** One card day's acts by their own registered rules (12.3's CARD): n, node's whole acts of that day (the key file's card block); d, the page's day; { software, nUnits } the card file's.
 *  { k, orient, forage, chase, threat, held } */
export function cardDay(n, d, { software = true, nUnits }) {
    const o = card2Rows({ lives: [d.orient], software }).C1;
    const fo = card3Rows({ card: { days: [n.forage] } }, { lives: [d.forage] }), ch = card4Near({ card: { lives: [n.chase] } }, { lives: [d.chase] });
    const g = rerunGf(d.threat, nUnits), th = { equal: g.equal, takeoff: d.threat.takeoffFrame, spikes: d.threat.spikes.length, held: g.equal && int(d.threat.takeoffFrame) };
    return { k: d.k, orient: o, forage: fo, chase: ch, threat: th, held: o.held && fo.held && ch.held && th.held };
}
/** CARD (12.3): each card day's acts by their own registered rules, against node; HOLDS if all hold on both days. { held, days: [cardDay ...] } */
export function cardRow(key, card) {
    const days = card.days.map((d) => cardDay(key.days[d.k].card, d, card));
    return { held: days.length === D.card.days.length && days.every((x) => x.held), days };
}

/** Two records' differing values (numbers by Object.is), skipping `skip` at the top only: { n, paths (the first 8) }. */
export function diffOf(a, b, skip = CLOCK_FIELDS) {
    const out = { n: 0, paths: [] }, note = (p) => { out.n++; if (out.paths.length < 8) out.paths.push(p || "(the record)"); };
    const walk = (x, y, at, top) => {
        if (Array.isArray(x) && Array.isArray(y)) { if (x.length !== y.length) note(`${at}.length`); else x.forEach((v, i) => walk(v, y[i], `${at}[${i}]`, false)); return; }
        if (x && y && typeof x === "object" && typeof y === "object" && !Array.isArray(x) && !Array.isArray(y)) {
            for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { if (top && skip.includes(k)) continue; if (!(k in x) || !(k in y)) note(`${at}.${k} (in one only)`); else walk(x[k], y[k], `${at}.${k}`, false); }
            return;
        }
        if (!Object.is(x, y)) note(at);
    };
    walk(a, b, "", true);
    return out;
}
/** REPLAY (12.3): each card day's acts against the committed card files, every field but the clock readings. { held, days: [{ k, acts: { orient, forage, chase, threat } }] } */
export function replayRow(card, ref) {
    const find = (list, f) => (Array.isArray(list) ? list.find(f) : undefined) || null;
    const days = card.days.map((d) => {
        const s = d.seeds, pairs = { orient: [d.orient, find(ref.c2.lives, (x) => x.seed === s.orient)], forage: [d.forage, find(ref.c3.lives, (x) => x.seed === s.forage)],
            chase: [d.chase, find(ref.c4.lives, (x) => x.seed === s.chase)], threat: [d.threat, find(ref.c1b.page && ref.c1b.page.runs, (x) => x.kind === D.threat.kind && x.seed === s.threat)] };
        return { k: d.k, acts: Object.fromEntries(Object.entries(pairs).map(([act, [a, b]]) => [act, b ? diffOf(a, b) : { n: null, paths: ["not in the committed card file"] }])) };
    });
    return { held: days.every((x) => Object.values(x.acts).every((a) => a.n === 0)), days };
}
/** PORTRAIT (12.3): node's portrait of the page's record against the page's. { held, days: [{ k, node, page, diff }] } */
export function portraitRow(card) {
    const days = card.days.map((d) => {
        const N = Wh.portraitOf(d.record), P = WP.portraitFromSegments(N, d.portrait.counts, WP.b64ToF64(d.portrait.flat), d.portrait.hash), diff = Wh.portraitDiff(N, P);
        return { k: d.k, node: N.hash, page: P.hash, segments: N.segments, diff, held: diff.sameCount && diff.largest <= STAGE4B.portrait };
    });
    return { held: days.every((x) => x.held), days };
}

/** A chase condition's IN FRONT, pooled over the lives. */
export const inFrontOf = (e) => sum(e.inFront) / sum(e.scored);
/** A forage condition's D in a window ("pre" or "post"): the mean over its RECOV draws of D pooled over the lives. */
export const dOf = (e, win) => mean(e.draws.map((x) => F.dOfCounts(x[win])));
/** The lesion figures: { chase: { intact, classes: { name: { inFront, cost } }, matched: { name: { cost, draws, p, count } } }, forage: { intact: { pre, post }, classes: { name: { pre, post, cost,
 *  costPost, draws, drawsPost, p, count } } } } */
export function lesionFigures(key) {
    const ch = new Map(key.chase.map((e) => [e.name, e])), I = inFrontOf(ch.get("intact")), cost = (name) => I - inFrontOf(ch.get(name)), m = L.DAY_LESION.draws;
    const classes = Object.fromEntries(Object.keys(L.CHASE_CLASSES).map((n) => [n, { inFront: inFrontOf(ch.get(`class:${n}`)), cost: cost(`class:${n}`) }]));
    const matched = Object.fromEntries(L.CHASE_MATCHED.map((n) => {
        const c = classes[n].cost, draws = Array.from({ length: m }, (_, j) => cost(`draw:${n}:${j + 1}`));
        return [n, { cost: c, draws, p: L.pOf(c, draws), count: draws.filter((x) => x >= c).length }];
    }));
    const fo = new Map(key.forage.map((e) => [e.name, e])), f0 = fo.get("intact"), pre0 = dOf(f0, "pre"), post0 = dOf(f0, "post");
    const fclasses = Object.fromEntries(["PPL1", "PAM"].map((n) => {
        const e = fo.get(`class:${n}`), c = pre0 - dOf(e, "pre"), ds = Array.from({ length: m }, (_, j) => fo.get(`draw:${n}:${j + 1}`));
        const draws = ds.map((x) => pre0 - dOf(x, "pre")), drawsPost = ds.map((x) => post0 - dOf(x, "post"));
        return [n, { pre: dOf(e, "pre"), post: dOf(e, "post"), cost: c, costPost: post0 - dOf(e, "post"), draws, drawsPost, p: L.pOf(c, draws), count: draws.filter((x) => x >= c).length }];
    }));
    return { chase: { intact: I, classes, matched }, forage: { intact: { pre: pre0, post: post0 }, classes: fclasses } };
}
/** The registered rows from the lesion figures. */
export function lesionRows(X, b = STAGE4B) {
    const M = X.chase.matched, K = X.chase.classes, m = L.DAY_LESION.draws;
    return {
        EYE: { held: M["left eye"].count === 0 && M["right eye"].count === 0 },
        PPL1: { held: X.forage.classes.PPL1.count === 0 },
        FRONT: { came: M.FRONT.count === 0 }, BACK: { came: M.BACK.count === m },
        AOTU: { came: K.AOTU025.cost >= K.AOTU019.cost + b.aotu, diff: K.AOTU025.cost - K.AOTU019.cost },
        DNA: { came: K["DNa02 left"].inFront < b.dna && K["DNa02 right"].inFront < b.dna },
        PAM: { came: X.forage.classes.PAM.count === m },
    };
}
/** The verdict (12.3). card: CARD's row, or null when it was not read. */
export function verdictOf({ day, card, eye, ppl1 }) {
    if (!day) return "NOT WEIGHED (DAY missed)";
    if (!eye || !ppl1 || (card && !card.held)) return "NOT SUPPORTED";
    if (!card) return "INCOMPLETE (no card run: CARD not read)";
    return "SUPPORTED";
}

const f3 = (x) => (fin(x) ? x.toFixed(3) : String(x)), f4 = (x) => (fin(x) ? x.toFixed(4) : String(x)), sg = (x) => (fin(x) ? (x >= 0 ? "+" : "") + x.toFixed(3) : String(x)), e2 = (x) => (fin(x) ? x.toExponential(2) : String(x));
const came = (x) => (x ? "CAME" : "DID NOT COME"), holds = (x) => (x ? "HOLDS" : "MISSES");
/** All the rows as lines, and the parts. ref: committedFiles(). */
export function rows(key, card, { ref = committedFiles(), kit, weights } = {}) {
    const lines = [], opts = { ref, ...(kit ? { kit } : {}), ...(weights ? { weights } : {}) }, bad = integrity(key, opts);
    if (bad.length) { lines.push("THE KEY FILE'S CHECKS FAILED, AND NOTHING IS WEIGHED:"); for (const x of bad) lines.push("  " + x); return { lines, verdict: "NOT WEIGHED (the checks failed)", checks: bad }; }
    const cbad = card ? cardIntegrity(card, weights ? { weights } : {}) : [];
    if (cbad.length) { lines.push("THE CARD FILE'S CHECKS FAILED: CARD, REPLAY and PORTRAIT are not weighed:"); for (const x of cbad) lines.push("  " + x); }
    const day = dayRow(key, ref);
    lines.push(`DAY: ${holds(day.held)} -- ${day.equal} of ${key.days.length} days bit-equal to the committed key files (the orient life's six fields, stage 2; the forage day's decisions, return and ticks, stage 3; the chase's seven scores, stage 4a)${day.held ? "" : `; first misses: ${day.miss.slice(0, 6).join("; ")}`}`);
    lines.push(`  (reported) the forage day's flowers and bad flower equal stage 3's on ${day.flowers} of ${key.days.length} days`);
    if (!day.held) { lines.push("VERDICT: NOT WEIGHED (DAY missed)"); return { lines, verdict: "NOT WEIGHED (DAY missed)", checks: cbad, day }; }
    const X = lesionFigures(key), R = lesionRows(X), M = X.chase.matched, K = X.chase.classes, FC = X.forage.classes, m = L.DAY_LESION.draws;
    let cardR = null, replay = null, portrait = null;
    if (card && !cbad.length) {
        cardR = cardRow(key, card);
        lines.push(`CARD: ${holds(cardR.held)} -- the day on the page (${card.software ? "SOFTWARE" : "hardware"} adapter), days ${D.card.days.join(" and ")}, each act by its own registered rule against node:`);
        for (const x of cardR.days) {
            lines.push(`  day ${x.k}: the orient life by 9.3's C1 ${holds(x.orient.held)} (median per-tick difference ${f4(x.orient.median)}, bound ${STAGE2.c1}; the whole band's largest ${e2(x.orient.fullMax)}, bound ${STAGE2.c1Full}); forage by 10.3's C1 ${holds(x.forage.held)}${x.forage.held ? "" : ` (${x.forage.miss.slice(0, 4).join(", ")})`}; the chase by 11.7's C1' ${holds(x.chase.held)} (largest continuous difference ${e2(x.chase.largest)})${x.chase.held ? "" : ` (${x.chase.miss.slice(0, 4).join(", ")})`}; the threat ${holds(x.threat.held)} (node's re-run of the Giant Fiber ${x.threat.equal ? "gives the page's spikes" : "DIFFERS"}, ${x.threat.spikes} spikes, takeoff at frame ${x.threat.takeoff})`);
        }
    } else lines.push(`CARD: NOT READ -- ${card ? "the card file failed its checks" : "no card file"}`);
    lines.push(`EYE: ${holds(R.EYE.held)} -- IN FRONT intact ${f3(X.chase.intact)}; the left eye's 135 LC10a cost ${f3(M["left eye"].cost)} (p ${f3(M["left eye"].p)}: ${M["left eye"].count} of ${m} draws cost as much), the right eye's 140 cost ${f3(M["right eye"].cost)} (p ${f3(M["right eye"].p)}: ${M["right eye"].count} of ${m})`);
    lines.push(`PPL1: ${holds(R.PPL1.held)} -- D in PRE intact ${f3(X.forage.intact.pre)}; PPL1's 16 cost ${f3(FC.PPL1.cost)} (p ${f3(FC.PPL1.p)}: ${FC.PPL1.count} of ${m} draws cost as much)`);
    if (cardR) {
        replay = replayRow(card, ref);
        lines.push(`REPLAY (predicted all equal): ${came(replay.held)} -- the page's acts against the committed card files of stages 2, 3, 4a and 1b (sky), every field but ${CLOCK_FIELDS.join(", ")}:`);
        for (const x of replay.days) lines.push(`  day ${x.k}: ${Object.entries(x.acts).map(([a, r]) => `${a} ${r.n === 0 ? "equal" : r.n === null ? "NOT IN THE FILE" : `${r.n} differ (${r.paths.slice(0, 3).join(", ")})`}`).join("; ")}`);
        portrait = portraitRow(card);
        lines.push(`PORTRAIT (predicted the same segments, every number within ${STAGE4B.portrait}): ${came(portrait.held)} -- node's portrait of the page's record against the page's:`);
        for (const x of portrait.days) lines.push(`  day ${x.k}: ${x.segments} segments; ${x.diff.sameCount ? `the same count; largest difference ${e2(x.diff.largest)}; ${x.diff.bits} segments not bit-equal` : "THE COUNTS DIFFER"}; the hashes ${x.diff.hashEqual ? "equal" : "differ"} (node ${x.node}, page ${x.page})`);
    } else lines.push(`REPLAY: NOT READ -- ${card ? "the card file failed its checks" : "no card file"}`, `PORTRAIT: NOT READ -- ${card ? "the card file failed its checks" : "no card file"}`);
    lines.push(`FRONT (predicted p = 0.05): ${came(R.FRONT.came)} -- FRONT's 92 cost ${f3(M.FRONT.cost)} (p ${f3(M.FRONT.p)}: ${M.FRONT.count} of ${m} draws cost as much)`);
    lines.push(`BACK (predicted p = 1): ${came(R.BACK.came)} -- BACK's 92 cost ${f3(M.BACK.cost)} (p ${f3(M.BACK.p)}: ${M.BACK.count} of ${m} draws cost as much)`);
    lines.push(`AOTU (predicted AOTU025's cost >= AOTU019's + ${STAGE4B.aotu}): ${came(R.AOTU.came)} -- AOTU025 ${f3(K.AOTU025.cost)}, AOTU019 ${f3(K.AOTU019.cost)}: ${sg(R.AOTU.diff)}`);
    lines.push(`DNA (predicted IN FRONT < ${STAGE4B.dna} for each): ${came(R.DNA.came)} -- DNa02 left silenced ${f3(K["DNa02 left"].inFront)}, right ${f3(K["DNa02 right"].inFront)}`);
    lines.push(`PAM (predicted p = 1): ${came(R.PAM.came)} -- PAM's 316 cost ${f3(FC.PAM.cost)} on D in PRE (p ${f3(FC.PAM.p)}: ${FC.PAM.count} of ${m} draws cost as much)`);
    lines.push("T (rig only): NOT READ here (12.3)");
    lines.push("Reported: the chase classes (IN FRONT silenced, cost):");
    for (const [n, x] of Object.entries(K)) lines.push(`  ${n.padEnd(12)} ${f3(x.inFront)}  ${sg(x.cost)}`);
    for (const n of L.CHASE_MATCHED) lines.push(`  ${n}'s ${m} draws' costs: ${M[n].draws.map(f3).join(" ")}`);
    lines.push(`Reported: forage (D in PRE / D in POST): intact ${f3(X.forage.intact.pre)} / ${f3(X.forage.intact.post)}`);
    for (const n of ["PPL1", "PAM"]) {
        lines.push(`  ${n}: ${f3(FC[n].pre)} / ${f3(FC[n].post)}, cost ${sg(FC[n].cost)} / ${sg(FC[n].costPost)}`);
        lines.push(`  ${n}'s ${m} draws' costs in PRE: ${FC[n].draws.map(f3).join(" ")}; in POST: ${FC[n].drawsPost.map(f3).join(" ")}`);
    }
    const acts = D.acts.map((a, i) => { const t = key.days.map((d) => d.clock[i].ticks); return `${a} ${Math.min(...t)} to ${Math.max(...t)} (median ${median(t)})`; });
    lines.push(`Reported: node's day clock, ticks an act over the ${key.days.length} days: ${acts.join("; ")}`);
    if (card && !cbad.length) for (const d of card.days) lines.push(`  the page's day ${d.k}: ${d.clock.map((s) => `${s.act} ${s.from}-${s.to}`).join(", ")}`);
    lines.push(`Reported: node's portraits of node's own days (no threat ring), the card days: ${D.card.days.map((k) => `day ${k} ${key.days[k].portrait.hash} (${key.days[k].portrait.segments} segments)`).join(", ")}`);
    const verdict = card && cbad.length && day.held && R.EYE.held && R.PPL1.held ? "INCOMPLETE (the card file failed its checks: CARD not read)" : verdictOf({ day: day.held, card: cardR, eye: R.EYE.held, ppl1: R.PPL1.held });
    lines.push(`VERDICT: ${verdict}`);
    return { lines, verdict, checks: cbad, day, X, R, card: cardR, replay, portrait };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [kf, cf] = process.argv.slice(2);
    if (!kf) { console.error("usage: node tools/flyDayStage4bAgg.mjs <key json> [<card json>]"); process.exit(2); }
    const key = JSON.parse(fs.readFileSync(kf, "utf8")), card = cf ? JSON.parse(fs.readFileSync(cf, "utf8")) : null;
    for (const l of rows(key, card).lines) console.log(l);
}
