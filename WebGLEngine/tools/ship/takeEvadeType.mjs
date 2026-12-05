// WebGLEngine/tools/ship/takeEvadeType.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is brain/SUB_EVADE_TYPE_WIP.md, the gate tools/ship/takeEvadeType-selfcheck.mjs)
//   node tools/ship/takeEvadeType.mjs dev [--write]      the DEV read: the DEV records of the abroad, short and pingaway rounds; free to read; --write records brain/subEvadeTypeDev.json once
//   node tools/ship/takeEvadeType.mjs held --write       the HELD read: the HELD records of the same three rounds, read ONCE: refuses without a recorded DEV that replicates (R0) and lists no failed check, refuses without --write, refuses if brain/subEvadeTypeHeld.json exists, refuses while a HELD record it reads is missing
// THE QUESTION (brain/SUB_EVADE_TYPE_WIP.md): across the fourteen opponents of a hunter, does the effect of a pingEvery arm rise or fall with a property of the opponent: the base edge (the unchanged hunter's edge against it), its pingEvery, its trackSpeed, its evadeSpeed or its evadeTurn? A READ OF RECORDS: no geometry is flown, nothing is simulated.
// THE CELLS: a cell is one (hunter, value) of three rounds. The 7 REGISTERED cells: league7100 at 4, 6 and 12 (SUB_EVADE_SHORT_WIP.md), league7001 and exploit7204 at 16 and 30 (SUB_EVADE_PINGAWAY_WIP.md). The 2 SEEN cells (post-hoc, reported, not counted in the headline): league7100 at 25 and 40 (SUB_EVADE_ABROAD_WIP.md). In a cell each opponent of the hunter has an EFFECT (the arm's paired edge over the hunter against it, from the record) and five FEATURES: baseEdge (the record's BASE edge of the hunter against it) and the opponent's pingEvery, trackSpeed, evadeSpeed and evadeTurn (its final theta of the files, G's generation 0).
// THE STATISTIC: the Spearman rank correlation rho of the effect with a feature over the 14 opponents (Pearson on the ranks, ties given the mean rank). The ranks are kept DOUBLED, as integers, so the sums are exact; a feature FOLLOWS in a cell, with the sign of rho, iff |rho| >= 0.6, tested as 25 Sxy^2 >= 9 Sxx Syy on those integer sums (no float rounding decides the bar). RT1: per feature, k+ and k- over the 7 registered cells. RT2: a feature is A TYPE iff k+ or k- is 6 or more of the 7 and the other is 0.
"use strict";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadRuns, signed } from "./takeSubLeague.mjs";
import { boatTheta, opponentsOf, BOATS } from "./takeEvadeAway.mjs";

const ENG = fileURLToPath(new URL("../../", import.meta.url));
export const TOOL = "takeEvadeType", DEV_FILE = "brain/subEvadeTypeDev.json", HELD_FILE = "brain/subEvadeTypeHeld.json";
export const FEATURES = Object.freeze(["baseEdge", "pingEvery", "trackSpeed", "evadeSpeed", "evadeTurn"]);
export const OPPONENT_FEATURES = Object.freeze(["pingEvery", "trackSpeed", "evadeSpeed", "evadeTurn"]);
export const TYPE_AT = 6, REGISTERED = 7, BASE_EDGE_AT = 4;
/** The three rounds the read reads: the shape of their record, whether their cells are the SEEN ones, their hunters with their values, and their two records. */
export const ROUNDS = Object.freeze([
    Object.freeze({ name: "abroad", shape: "abroad", seen: true, hunters: Object.freeze({ league7100: Object.freeze([25, 40]) }), dev: "brain/subEvadeAbroadDev.json", held: "brain/subEvadeAbroadHeld.json" }),
    Object.freeze({ name: "short", shape: "reach", seen: false, hunters: Object.freeze({ league7100: Object.freeze([4, 6, 12]) }), dev: "brain/subEvadeShortDev.json", held: "brain/subEvadeShortHeld.json" }),
    Object.freeze({ name: "pingaway", shape: "reach", seen: false, hunters: Object.freeze({ league7001: Object.freeze([16, 30]), exploit7204: Object.freeze([16, 30]) }), dev: "brain/subEvadePingawayDev.json", held: "brain/subEvadePingawayHeld.json" }),
]);

const v2 = (v) => v.toFixed(2), f3 = (v) => signed(v, 3);
/** Whether a rho is a number in [-1, 1] (false for NaN). With exact integer sums |rho| cannot leave the range (Cauchy-Schwarz), so in practice this flags an undefined rho; the bounds are a guard and are tested as such. */
export const inRho = (r) => r >= -1 && r <= 1;

/** Two times the mean rank of each value (ties share the mean rank): integers, so that sums of products of them are exact. */
export function rankTwice(xs) {
    const idx = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = new Array(xs.length);
    let i = 0;
    while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = i + j + 2; i = j + 1; }
    return r;
}

/** The Spearman rank correlation of two vectors of the same length: { rho, sxy, sxx, syy } with the exact integer sums of the centred doubled ranks. A constant vector has Sxx (or Syy) 0 and Sxy 0, so rho is 0/0, NaN; a value that is not finite, vectors of different lengths and fewer than two values give NaN for rho and for the sums. */
export function spearman(xs, ys) {
    const n = xs.length;
    if (n < 2 || ys.length !== n || ![...xs, ...ys].every(Number.isFinite)) return { rho: NaN, sxy: NaN, sxx: NaN, syy: NaN };
    const a = rankTwice(xs).map((r) => r - (n + 1)), b = rankTwice(ys).map((r) => r - (n + 1));
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxy += a[i] * b[i]; sxx += a[i] * a[i]; syy += b[i] * b[i]; }
    return { rho: sxy / Math.sqrt(sxx * syy), sxy, sxx, syy };
}

/** FOLLOWS: +1 or -1 (the sign of rho) when |rho| >= 0.6, tested exactly (25 Sxy^2 >= 9 Sxx Syy), else 0. For a constant vector the sums are 0 and the test holds, but the sign of Sxy = 0 is 0; for sums that are NaN the test is false. */
export function followsOf(s) { return 25 * s.sxy * s.sxy >= 9 * s.sxx * s.syy ? Math.sign(s.sxy) : 0; }

/** The cells of one round from its record: [{ id, round, hunter, value, seen, opponents: [{ opponent, speed, turn, baseEdge, effect }] or null when the record has no such cell }]. */
export function cellsOf(round, rec) {
    const out = [];
    for (const [h, values] of Object.entries(round.hunters)) {
        for (const v of values) {
            let ops = null;
            if (round.shape === "reach") {
                const H = rec?.rules?.hunters?.[h], k = Array.isArray(H?.reach) ? H.reach.findIndex((r) => r.value === v) : -1;
                if (Array.isArray(H?.opponents) && k >= 0) ops = H.opponents.map((o) => ({ opponent: o.opponent, speed: o.speed, turn: o.turn, baseEdge: o.baseEdge, effect: o.effects?.[k]?.edge }));
            } else if (Array.isArray(rec?.rules?.opponents)) ops = rec.rules.opponents.map((o) => ({ opponent: o.opponent, speed: o.speed, turn: o.turn, baseEdge: o.baseEdge, effect: o[`e${v}`]?.edge }));
            out.push({ id: `${round.name}:${h}@${v2(v)}`, round: round.name, hunter: h, value: v, seen: round.seen, opponents: ops });
        }
    }
    return out;
}

/** All the cells of the three records, the 7 REGISTERED ones first (in the order of the rounds) and the 2 SEEN ones after them; `records` is { <round name>: record }. */
export function allCells(records) { return ROUNDS.flatMap((r) => cellsOf(r, records[r.name])).sort((a, b) => a.seen - b.seen); }

/** The opponents' own numbers, by boat: { pingEvery, trackSpeed, evadeSpeed, evadeTurn } from the final thetas of the files (G: generation 0). */
export function featuresOfBoats(runs, G) { return Object.fromEntries(BOATS.map((b) => { const t = boatTheta(runs, G, b); return [b, Object.fromEntries(OPPONENT_FEATURES.map((k) => [k, t[k]]))]; })); }

/** The read of the cells: { replicates (R0), r0, cells (each with rho and follows per feature), k (per feature: plus, minus over the registered cells, plusAll, minusAll with the seen ones), types, headline, baseCorr, forecast }. `records` is { <round name>: record } (the records the cells came from), `boats` the opponents' own numbers. */
export function rulesOf(cellList, records, boats) {
    const cells = cellList.map((c) => {
        const ops = c.opponents, rho = {}, follows = {};
        for (const f of FEATURES) {
            const xs = ops === null ? [] : ops.map((o) => o.effect), ys = ops === null ? [] : ops.map((o) => (f === "baseEdge" ? o.baseEdge : boats[o.opponent]?.[f]));
            const s = spearman(xs, ys); rho[f] = s.rho; follows[f] = followsOf(s);
        }
        return { id: c.id, round: c.round, hunter: c.hunter, value: c.value, seen: c.seen, rho, follows };
    });
    const k = {};
    for (const f of FEATURES) {
        const reg = cells.filter((c) => !c.seen), all = cells;
        k[f] = { plus: reg.filter((c) => c.follows[f] > 0).length, minus: reg.filter((c) => c.follows[f] < 0).length, plusAll: all.filter((c) => c.follows[f] > 0).length, minusAll: all.filter((c) => c.follows[f] < 0).length };
    }
    const types = FEATURES.filter((f) => (k[f].plus >= TYPE_AT && k[f].minus === 0) || (k[f].minus >= TYPE_AT && k[f].plus === 0));
    const baseCorr = [];
    for (const c of cells) {
        if (baseCorr.some((b) => b.round === c.round && b.hunter === c.hunter)) continue;
        const src = cellList.find((x) => x.id === c.id).opponents;
        baseCorr.push({ round: c.round, hunter: c.hunter, rho: Object.fromEntries(OPPONENT_FEATURES.map((f) => [f, src === null ? NaN : spearman(src.map((o) => o.baseEdge), src.map((o) => boats[o.opponent]?.[f])).rho])) });
    }
    const r0items = ROUNDS.map((r) => {
        const rec = records[r.name], mine = cellList.filter((c) => c.round === r.name), want = Object.values(r.hunters).reduce((n, v) => n + v.length, 0);
        return { round: r.name, listsNoFailedCheck: Array.isArray(rec?.checks) && rec.checks.length === 0, cellsOk: mine.length === want && mine.every((c) => c.opponents !== null && c.opponents.length === 14 && c.opponents.every((o) => Number.isFinite(o.effect) && Number.isFinite(o.baseEdge))) };
    });
    const replicates = r0items.every((x) => x.listsNoFailedCheck && x.cellsOk);
    const out = { replicates, r0: { items: r0items }, cells, k, types, baseCorr, headline: types.length ? `TYPE: ${types.join(", ")}` : "NO TYPE" };
    out.forecast = { noType: types.length === 0, typeBaseEdge: types.includes("baseEdge"), typePingEvery: types.includes("pingEvery"), typeTrackSpeed: types.includes("trackSpeed"), typeEvadeSpeed: types.includes("evadeSpeed"), typeEvadeTurn: types.includes("evadeTurn"), baseEdge4: k.baseEdge.plus + k.baseEdge.minus >= BASE_EDGE_AT };
    return out;
}

/** The checks that VOID the read, by name and not weighed: every one is an identity or a file's own number. `set` is the name of the read ("dev" or "held"). */
export function checksOf(cellList, records, boats, rules, set) {
    const c = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const r of ROUNDS) {
        const rec = records[r.name];
        if (!Array.isArray(rec?.checks) || rec.checks.length) c.push(`the ${r.name} record lists a failed check (or records none)`);
        if (rec?.set !== set) c.push(`the ${r.name} record is not the ${set} set`);
    }
    for (const cell of cellList) {
        const want = opponentsOf(cell.hunter);
        if (cell.opponents === null || !same(cell.opponents.map((o) => o.opponent), want)) c.push(`the cell ${cell.id} does not have the fourteen opponents of its hunter in the order of BOATS`);
        else if (cell.opponents.some((o) => boats[o.opponent].evadeSpeed !== o.speed || boats[o.opponent].evadeTurn !== o.turn)) c.push(`the cell ${cell.id} has an opponent whose evadeSpeed or evadeTurn is not the final of the files`);
    }
    if (rules.cells.some((x) => FEATURES.some((f) => !inRho(x.rho[f])))) c.push("a rho is not in [-1, 1] (or is not defined)");
    if (rules.baseCorr.some((b) => OPPONENT_FEATURES.some((f) => !inRho(b.rho[f])))) c.push("a feature's rho with the base edge is not in [-1, 1] (or is not defined)");
    return c;
}

/** The report of a read, one string a line. */
export function reportLines(mode, cellList, rules) {
    const L = [], tag = (c) => (c.seen ? "seen" : "registered");
    L.push(`[${TOOL}] ${mode} read of records (no geometry is flown): the ${mode.toUpperCase()} records of ${ROUNDS.map((r) => r.name).join(", ")}; ${cellList.filter((c) => !c.seen).length} registered cells and ${cellList.filter((c) => c.seen).length} seen cells; in each cell the effect of the arm against each of the hunter's fourteen opponents is correlated (Spearman, ties the mean rank) with ${FEATURES.join(", ")}; a feature FOLLOWS in a cell iff |rho| is 0.6 or more (+ or - the sign of rho)`);
    for (const c of rules.cells) L.push(`  CELL ${c.id.padEnd(26)} ${tag(cellList.find((x) => x.id === c.id)).padEnd(10)} ${FEATURES.map((f) => `${f} ${f3(c.rho[f])}${c.follows[f] > 0 ? " FOLLOWS+" : c.follows[f] < 0 ? " FOLLOWS-" : ""}`).join("; ")}`);
    L.push(`  R0 THE PREMISE: ${rules.r0.items.map((x) => `${x.round} ${x.listsNoFailedCheck ? "no failed check" : "FAILED CHECK LISTED"}, ${x.cellsOk ? "cells with 14 finite effects" : "CELLS MISSING OR NOT 14 FINITE"}`).join("; ")}: ${rules.replicates ? "yes" : "NO"}`);
    for (const f of FEATURES) { const k = rules.k[f]; L.push(`  RT1 ${f.padEnd(10)} FOLLOWS + in ${k.plus} and - in ${k.minus} of the ${REGISTERED} registered cells (with the seen cells: + ${k.plusAll}, - ${k.minusAll} of ${rules.cells.length})`); }
    L.push(`  RT2 THE TYPE: ${rules.types.length ? rules.types.map((f) => `${f} (${rules.k[f].plus >= TYPE_AT ? "+" : "-"}, ${Math.max(rules.k[f].plus, rules.k[f].minus)} of ${REGISTERED})`).join("; ") : "no feature"}`);
    L.push(`  RT2 THE HEADLINE: ${rules.headline}`);
    for (const b of rules.baseCorr) L.push(`  THE FEATURES AGAINST THE BASE EDGE ${b.round} ${b.hunter} (rho): ${OPPONENT_FEATURES.map((f) => `${f} ${f3(b.rho[f])}`).join("; ")}`);
    const q = rules.forecast, yn = (b) => (b ? "yes" : "no");
    L.push(`  FORECAST QUANTITIES: NO TYPE ${yn(q.noType)}; TYPE includes baseEdge ${yn(q.typeBaseEdge)}, pingEvery ${yn(q.typePingEvery)}, trackSpeed ${yn(q.typeTrackSpeed)}, evadeSpeed ${yn(q.typeEvadeSpeed)}, evadeTurn ${yn(q.typeEvadeTurn)}; the base edge FOLLOWS in at least ${BASE_EDGE_AT} of the ${REGISTERED} registered cells ${yn(q.baseEdge4)}`);
    return L;
}

/** A record of the brain directory as parsed JSON, or null when the file does not exist. */
export const readJson = (f) => (fs.existsSync(ENG + f) ? JSON.parse(fs.readFileSync(ENG + f, "utf8")) : null);

/** The command: argv (after the program), io { log, exists, write, read } (defaults: the console and the file system; `read(path)` gives parsed JSON or null). Returns the exit code. */
export function command(argv, io = {}) {
    const log = io.log || ((s) => console.log(s)), exists = io.exists || ((f) => fs.existsSync(ENG + f)), write = io.write || ((f, s) => fs.writeFileSync(ENG + f, s)), read = io.read || readJson;
    const mode = argv[0];
    if (mode !== "dev" && mode !== "held") { log(`usage: ${TOOL}.mjs dev [--write] | held --write`); return 2; }
    for (const a of argv.slice(1)) if (a !== "--write") { log(`${TOOL}: unknown argument ${a}`); return 2; }
    const wr = argv.includes("--write");
    if (mode === "dev" && wr && exists(DEV_FILE)) { log(`${TOOL}: ${DEV_FILE} exists; DEV is recorded once and a second record is refused`); return 2; }
    if (mode === "held" && !wr) { log(`${TOOL}: the HELD read is made once and the read is recorded; run held with --write`); return 2; }
    if (mode === "held" && exists(HELD_FILE)) { log(`${TOOL}: ${HELD_FILE} exists; the HELD read is made once and a second read is refused`); return 2; }
    if (mode === "held") {
        const dev = read(DEV_FILE);
        if (!dev) { log(`${TOOL}: ${DEV_FILE} is missing; HELD is read only after DEV is recorded`); return 2; }
        if (dev.set !== "dev" || !dev.rules || dev.rules.replicates !== true) { log(`${TOOL}: DEV did not replicate (R0) or is not a DEV record; HELD is not read by this registration`); return 2; }
        if (!Array.isArray(dev.checks) || dev.checks.length) { log(`${TOOL}: DEV has a failed check (or records none), so its read is void; HELD is not read by this registration`); return 2; }
    }
    const records = {};
    for (const r of ROUNDS) { const file = mode === "dev" ? r.dev : r.held; records[r.name] = read(file); if (!records[r.name]) { log(`${TOOL}: ${file} is missing; the ${mode.toUpperCase()} read needs the ${mode.toUpperCase()} record of the ${r.name} round`); return 2; } }
    const L = loadRuns(io.read); if (L.error) { log(`${TOOL}: ` + L.error); return 2; }
    const boats = featuresOfBoats(L.runs, L.runs[0].gen0), cellList = allCells(records), rules = rulesOf(cellList, records, boats), checks = checksOf(cellList, records, boats, rules, mode);
    for (const l of reportLines(mode, cellList, rules)) log(l);
    for (const b of BOATS) log(`  OPPONENT ${b.padEnd(11)} ${OPPONENT_FEATURES.map((f) => `${f} ${boats[b][f].toFixed(3)}`).join(", ")}`);
    if (checks.length) log("  CHECKS FAILED, NOT WEIGHED: " + checks.join("; "));
    // R0 false always comes with a failed check (Amendment A 2d: a missing, short or non-finite cell fails the order or the rho check, a record that lists a failed check fails its own), so the DEV line has two cases
    if (mode === "dev") log(checks.length ? "  DEV: a check FAILED, the read is void; HELD is NOT read by this registration" : `  DEV: R0 holds; HELD may be read (node tools/ship/${TOOL}.mjs held --write), once the HELD records of the three rounds exist`);
    if (wr) {
        const file = mode === "dev" ? DEV_FILE : HELD_FILE;
        write(file, JSON.stringify({ mode, set: mode, rules, checks }, null, 1) + "\n"); log(`  written ${file}`);
    }
    return checks.length ? 1 : 0;
}

/** Runs a command when this file is the program (importing it runs nothing). */
export function runIfMain(importMetaUrl, cmd) { if (typeof process !== "undefined" && Array.isArray(process.argv) && importMetaUrl === pathToFileURL(process.argv[1] || "").href) process.exit(cmd(process.argv.slice(2))); }
runIfMain(import.meta.url, command);
