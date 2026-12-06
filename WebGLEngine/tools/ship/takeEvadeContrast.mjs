// WebGLEngine/tools/ship/takeEvadeContrast.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is brain/SUB_EVADE_CONTRAST_WIP.md, the gates tools/ship/takeEvadePingReach-selfcheck.mjs (the generic matchups, flights and checks it uses) and tools/ship/takeEvadeContrast-selfcheck.mjs (this command))
//   node tools/ship/takeEvadeContrast.mjs smoke                 the 132 matchups on geometries 1 to 4; never recorded, free to read: the command runs
//   node tools/ship/takeEvadeContrast.mjs dev  [--write]        the DEV read on geometries 142001 to 142096 (96); --write records brain/subEvadeContrastDev.json once; DEV decides whether HELD is spent (rule R0)
//   node tools/ship/takeEvadeContrast.mjs held --write          the HELD read on geometries 143001 to 143096 (96), flown ONCE: refuses without a recorded DEV that replicates and lists no failed check, refuses without --write, refuses if brain/subEvadeContrastHeld.json exists
// THE QUESTION (brain/SUB_EVADE_CONTRAST_WIP.md): is the effect of a longer pingEvery (16.0 and 30.0) larger against the boats that turn best (an evadeTurn of 2.6 or more: four opponents of each hunter) than against the other ten, for league7001, exploit7204 and league7100, and does it help against the first and cost against the second? The matchups, the flights and the identity checks are the generic command's (takeEvadePingReach.mjs, imported and not edited); THE CONTRAST RULES, THE REPORT AND THE COMMAND are this file's: a group's vector is the mean over its opponents of the per-geometry effect (arm over base), THE CONTRAST of a cell is the paired difference of the HIGH vector over the LOW vector (UP at an edge of 0.25 and a z of 2, DOWN against, else FLAT), a group's own effect is its vector over zero (HELPS, HURTS or NEUTRAL at the same bar).
"use strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { build, runIfMain, effectStatus, statusAt, BAR_EDGE } from "./takeEvadePingReach.mjs";
import { loadRuns, signed, FIND_EDGE, FIND_Z } from "./takeSubLeague.mjs";
import { effectOf, opponentsOf } from "./takeEvadeAway.mjs";

export const ENG = fileURLToPath(new URL("../../", import.meta.url));   // the engine root: the default reader and the existence checks start here (the gate pins it)
/** THE THRESHOLD of the groups (chosen after the type round's records were seen, said in the registration): HIGH is an opponent with an evadeTurn of this or more. The registered HIGH group of each hunter (the opponents of the hunter with such an evadeTurn, in the order of BOATS), and the two boats the registration reports apart (fast, and not turning). */
export const SPLIT = 2.6;
export const HIGH_NAMES = Object.freeze({ league7001: Object.freeze(["league7100", "league7103", "exploit7200", "exploit7204"]), exploit7204: Object.freeze(["league7001", "league7100", "league7103", "exploit7200"]), league7100: Object.freeze(["league7001", "league7103", "exploit7200", "exploit7204"]) });
export const FAST = Object.freeze(["exploit7203", "exploit7205"]);

export const SPEC = Object.freeze({
    tool: "takeEvadeContrast", devFile: "brain/subEvadeContrastDev.json", heldFile: "brain/subEvadeContrastHeld.json",
    sets: Object.freeze({ dev: Object.freeze({ first: 142001, count: 96 }), held: Object.freeze({ first: 143001, count: 96 }) }),
    hunters: Object.freeze(["league7001", "exploit7204", "league7100"]), values: Object.freeze([16.0, 30.0]), prefix: "RC",
});
// The generic build supplies the matchups, the flights and the identity checks of this spec; its own rules, report and command (which answer other questions: a reach, a common opponent) are not used, so the fields they read (r0, common, across, head, forecast) are placeholders.
const B = build({ ...SPEC, r0: { kind: "own", value: 30.0 }, common: [16.0, 30.0], across: null, head: "CONTRAST", forecast: () => ({}), forecastLine: () => "" });
export const { SETS, DEV_FILE, HELD_FILE, HUNTERS, VALUES, matchupsOf, equalPair, fly } = B;

const tool = SPEC.tool, P = SPEC.prefix, J = JSON.stringify;
const v2 = (v) => v.toFixed(2), f3 = (x) => signed(x, 3), zf = (z) => (Number.isFinite(z) ? z.toFixed(1) : String(z));
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const meanVec = (vs) => vs[0].map((_, g) => mean(vs.map((x) => x[g])));
const ownId = (h, v) => `OWN:${h}@${v2(v)}`, baseId = (h, o) => `BASE:${h}>${o}`, armId = (h, v, o) => `ARM:${h}@${v2(v)}>${o}`;
const plain = (e) => ({ edge: e.edge, se: e.se, z: e.z }), pack = (e, st) => ({ edge: e.edge, se: e.se, z: e.z, status: st(e) });

/** THE CONTRAST at the smaller bar: UP at an edge of 0.25 or more and a z of 2 or more, DOWN at -0.25 or less and -2 or less, else FLAT. */
export const contrastStatus = (e) => (e.edge >= BAR_EDGE && e.z >= FIND_Z ? "UP" : e.edge <= -BAR_EDGE && e.z <= -FIND_Z ? "DOWN" : "FLAT");

/** The groups of a hunter from the rows: HIGH the opponents whose BASE row names an evadeTurn of SPLIT or more, LOW the others, each in the order of the rows. */
export function groupsOf(rows, h) {
    const bs = rows.filter((r) => r.kind === "BASE" && r.hunter === h);
    return { high: bs.filter((r) => r.loTurn >= SPLIT).map((r) => r.opponent), low: bs.filter((r) => r.loTurn < SPLIT).map((r) => r.opponent) };
}
/** The group vector of a hunter at a value: by geometry, the mean over the opponents `os` of the ARM's value minus the BASE's. */
export function vecOf(rows, h, v, os) {
    const row = (id) => rows.find((r) => r.id === id);
    return meanVec(os.map((o) => row(armId(h, v, o)).v.map((x, g) => x - row(baseId(h, o)).v[g])));
}
const baseVec = (rows, h, os) => meanVec(os.map((o) => rows.find((r) => r.id === baseId(h, o)).v));

/** The checks that VOID the read, by name and not weighed: the generic command's, and these: each hunter's HIGH group is exactly the registered four and its LOW the other ten; no boat's evadeTurn is in the gap between the groups' boats and the threshold's neighbours (under 2.59 or over 2.65); each group vector has as many values as the set has geometries. */
export function checksOf(ctx) {
    const c = B.checksOf(ctx), { rows, matchups, count } = ctx;
    const grp = HUNTERS.map((h) => ({ h, g: groupsOf(rows, h) }));
    if (grp.some(({ h, g }) => J(g.high) !== J(HIGH_NAMES[h]) || g.low.length !== 10 || J([...g.high, ...g.low].sort()) !== J(opponentsOf(h).slice().sort()))) c.push("a hunter's HIGH group is not the registered four opponents with an evadeTurn of 2.6 or more, or its LOW group is not the other ten");
    if (matchups.some((m) => m.lo.theta.evadeTurn >= 2.59 && m.lo.theta.evadeTurn <= 2.65)) c.push("a boat has an evadeTurn between 2.59 and 2.65: the threshold is not in a gap");
    const long = (h, v, os) => vecOf(rows, h, v, os).length !== count || os.some((o) => rows.find((r) => r.id === armId(h, v, o)).v.length !== count || rows.find((r) => r.id === baseId(h, o)).v.length !== count);   // a vector takes its length from its first opponent, so every opponent's rows are counted too
    if (grp.some(({ h, g }) => VALUES.some((v) => long(h, v, g.high) || long(h, v, g.low)))) c.push("a group vector does not have as many values as the set has geometries");
    return c;
}

/** The rules from the rows: per hunter its groups, R0 (the base edge of LOW over HIGH), its OWN edges, its opponents, and per value a CELL (the contrast, the two group effects, the contrast with each HIGH boat left out, the fast boats against the other LOW boats); per hunter the contrast at the larger value over the contrast at the smaller; the count, the headline and the forecast quantities. */
export function rulesOf(rows) {
    const row = (id) => rows.find((r) => r.id === id), out = { hunters: {}, cells: [] };
    for (const h of HUNTERS) {
        const { high, low } = groupsOf(rows, h), fast = low.filter((o) => FAST.includes(o)), rest = low.filter((o) => !FAST.includes(o));
        const r0 = effectOf(baseVec(rows, h, low), baseVec(rows, h, high)), own = {};
        for (const v of VALUES) { const r = row(ownId(h, v)); own[v] = { edge: r.edge, se: r.se, z: r.z, status: statusAt(r) }; }
        const opponents = opponentsOf(h).map((o) => { const b = row(baseId(h, o)); return { opponent: o, group: high.includes(o) ? "HIGH" : "LOW", speed: b.loSpeed, turn: b.loTurn, baseEdge: b.edge, effects: VALUES.map((v) => pack(effectOf(row(armId(h, v, o)).v, b.v), effectStatus)) }; });
        const cells = VALUES.map((v) => {
            const H = vecOf(rows, h, v, high), L = vecOf(rows, h, v, low), Z = H.map(() => 0);
            return { hunter: h, value: v, contrast: pack(effectOf(H, L), contrastStatus), highEffect: pack(effectOf(H, Z), effectStatus), lowEffect: pack(effectOf(L, Z), effectStatus), loo: high.map((o) => ({ left: o, ...plain(effectOf(vecOf(rows, h, v, high.filter((x) => x !== o)), L)) })), fast: plain(effectOf(vecOf(rows, h, v, fast), vecOf(rows, h, v, rest))) };
        });
        const cv = (v) => { const H = vecOf(rows, h, v, high), L = vecOf(rows, h, v, low); return H.map((x, g) => x - L[g]); };
        out.hunters[h] = { high, low, fast, rest, r0: { ...plain(r0), ok: r0.edge >= FIND_EDGE && r0.z >= FIND_Z }, own, opponents, cells, diff: plain(effectOf(cv(VALUES[1]), cv(VALUES[0]))) };
        out.cells.push(...cells);
    }
    out.replicates = HUNTERS.every((h) => out.hunters[h].r0.ok);
    out.k = out.cells.filter((c) => c.contrast.status === "UP").length; out.kH = out.cells.filter((c) => c.highEffect.status === "HELPS").length; out.kL = out.cells.filter((c) => c.lowEffect.status === "HURTS").length;
    const cell = (h, v) => out.cells.find((c) => c.hunter === h && c.value === v), cmp = ["league7001", "exploit7204"];
    out.headline = `CONTRAST: UP in ${out.k} of ${out.cells.length} cells (${HUNTERS.map((h) => `${h} ${VALUES.map((v) => `${v2(v)} ${cell(h, v).contrast.status}`).join(", ")}`).join("; ")}); HIGH HELPS in ${out.kH} of ${out.cells.length}, LOW HURTS in ${out.kL} of ${out.cells.length}`;
    out.forecast = {
        up: Object.fromEntries(HUNTERS.map((h) => [h, VALUES.map((v) => cell(h, v).contrast.status === "UP")])), allUp: out.k === out.cells.length,
        highHelpsAll: cmp.every((h) => VALUES.every((v) => cell(h, v).highEffect.status === "HELPS")),
        lowHurts30: cmp.every((h) => cell(h, VALUES[1]).lowEffect.status === "HURTS"), lowHurts16: cmp.every((h) => cell(h, VALUES[0]).lowEffect.status === "HURTS"),
        larger30: HUNTERS.every((h) => out.hunters[h].diff.edge > 0),
    };
    return out;
}

/** The forecast quantities as a line. */
export const forecastLine = (q) => { const yn = (b) => (b ? "yes" : "no"), u = (h, i) => yn(q.up[h][i]); return `UP: league7001 ${v2(VALUES[1])} ${u("league7001", 1)}, exploit7204 ${v2(VALUES[1])} ${u("exploit7204", 1)}, league7001 ${v2(VALUES[0])} ${u("league7001", 0)}, exploit7204 ${v2(VALUES[0])} ${u("exploit7204", 0)}, league7100 ${v2(VALUES[1])} ${u("league7100", 1)}, league7100 ${v2(VALUES[0])} ${u("league7100", 0)}; all six UP ${yn(q.allUp)}; HIGH HELPS in all four comparator cells ${yn(q.highHelpsAll)}; LOW HURTS in both comparators at ${v2(VALUES[1])} ${yn(q.lowHurts30)}, at ${v2(VALUES[0])} ${yn(q.lowHurts16)}; the contrast at ${v2(VALUES[1])} is larger than at ${v2(VALUES[0])} for each of the three hunters ${yn(q.larger30)}`; };

/** The report of a read, one string a line. */
export function reportLines(rows, rules, name) {
    const S = SETS[name], L = [], nm = (a) => (a.length ? a.join(", ") : "none"), row = (id) => rows.find((r) => r.id === id);
    const eff = (e) => `${f3(e.edge)} +- ${e.se.toFixed(3)} (z ${zf(e.z)})`, effS = (e) => `${eff(e)} ${e.status}`;
    L.push(`[${tool}] ${name} read: geometries ${S.first} to ${S.first + S.count - 1}, both seats (${2 * S.count} duels a matchup); ${rows.length} matchups; the hunters ${HUNTERS.join(", ")} with pingEvery ${VALUES.map(v2).join(", ")}, against the fourteen of the fifteen boats that are not itself; HIGH is an opponent with an evadeTurn of ${SPLIT} or more, LOW the others; the EFFECT of a value against an opponent is the paired difference by geometry of its ARM over its BASE; a group's vector is the mean of its opponents' effects by geometry; THE CONTRAST of a cell is the HIGH vector over the LOW vector, UP at an edge of ${BAR_EDGE} and a z of ${FIND_Z} in favour, DOWN at the same bar against, else FLAT; a group's own effect is its vector over zero, HELPS or HURTS at the same bar, else NEUTRAL`);
    for (const h of HUNTERS) {
        const x = rules.hunters[h];
        L.push(`  HUNTER ${h}  HIGH (${x.high.length}): ${nm(x.high)}; LOW (${x.low.length}): ${nm(x.low)}`);
        L.push(`    BASE EDGE OF LOW OVER HIGH (R0): ${eff(x.r0)}  ${x.r0.ok ? "ok" : "NOT ok"}`);
        for (const v of VALUES) { const r = row(ownId(h, v)); L.push(`    ${r.id.padEnd(34)} edge ${f3(r.edge)} +- ${r.se.toFixed(3)} (z ${r.z.toFixed(1)}), ${r.winsX}-${r.draws}-${r.winsY}  seat A ${f3(r.seatA)}, seat B ${f3(r.seatB)}  ${statusAt(r)}`); }
        for (const e of x.opponents) L.push(`    against ${e.opponent.padEnd(11)} ${e.group.padEnd(4)} (evade ${v2(e.speed)}, ${v2(e.turn)})  BASE ${f3(e.baseEdge)}${VALUES.map((v, i) => `  EFFECT ${v2(v)} ${effS(e.effects[i])}`).join("")}`);
        for (const c of x.cells) {
            const lo = c.loo.reduce((a, b) => (b.edge < a.edge ? b : a)), hi = c.loo.reduce((a, b) => (b.edge > a.edge ? b : a));
            L.push(`    CELL ${h} ${v2(c.value)}  CONTRAST ${effS(c.contrast)}; HIGH ${effS(c.highEffect)}; LOW ${effS(c.lowEffect)}; without ${lo.left} (smallest) ${eff(lo)}, without ${hi.left} (largest) ${eff(hi)}; ${nm(x.fast)} against the other ${x.rest.length} LOW ${eff(c.fast)}`);
        }
        L.push(`    THE CONTRAST AT ${v2(VALUES[1])} MINUS AT ${v2(VALUES[0])} of ${h} (reported): ${eff(x.diff)}`);
    }
    L.push(`  R0 REPLICATES: the base edge of LOW over HIGH is ${FIND_EDGE} or more at z ${FIND_Z} or more for ${HUNTERS.map((h) => `${h} (${f3(rules.hunters[h].r0.edge)}, z ${zf(rules.hunters[h].r0.z)})`).join(", ")}: ${rules.replicates ? "yes" : "NO"}`);
    L.push(`  ${P}1 THE CONTRAST: ${rules.cells.map((c) => `${c.hunter} ${v2(c.value)} ${c.contrast.status}`).join(", ")}`);
    L.push(`  ${P}2 THE GROUPS: ${rules.cells.map((c) => `${c.hunter} ${v2(c.value)} HIGH ${c.highEffect.status} LOW ${c.lowEffect.status}`).join("; ")}`);
    L.push(`  ${P}3 THE COUNT: k ${rules.k} of ${rules.cells.length} UP, kH ${rules.kH} HIGH HELPS, kL ${rules.kL} LOW HURTS`);
    L.push(`  ${P}4 THE HEADLINE: ${rules.headline}`);
    L.push(`  FORECAST QUANTITIES: ${forecastLine(rules.forecast)}`);
    return L;
}

export const readJson = (f) => (fs.existsSync(ENG + f) ? JSON.parse(fs.readFileSync(ENG + f, "utf8")) : null);

/** The command: argv (after the program), io { log, exists, write, read, fly, devSet, heldSet } (defaults: the console and the file system; `read(path)` gives parsed JSON or null; `fly` replaces the flying and `devSet` / `heldSet` name a smaller set to fly in the DEV / HELD mode, all for the gate, which never flies the registered sets). Returns the exit code. */
export function command(argv, io = {}) {
    const log = io.log || ((s) => console.log(s)), exists = io.exists || ((f) => fs.existsSync(ENG + f)), write = io.write || ((f, s) => fs.writeFileSync(ENG + f, s)), read = io.read || readJson, flyIt = io.fly || fly;
    const mode = argv[0];
    if (mode !== "smoke" && mode !== "dev" && mode !== "held") { log(`usage: ${tool}.mjs smoke | dev [--write] | held --write`); return 2; }
    for (const a of argv.slice(1)) if (a !== "--write") { log(`${tool}: unknown argument ${a}`); return 2; }
    const wr = argv.includes("--write");
    if (mode === "smoke" && wr) { log(`${tool}: smoke is never recorded`); return 2; }
    if (mode === "dev" && wr && exists(DEV_FILE)) { log(`${tool}: ${DEV_FILE} exists; DEV is recorded once and a second record is refused`); return 2; }
    if (mode === "held" && !wr && !io.heldSet) { log(`${tool}: the HELD set is read once and the read is recorded; run held with --write`); return 2; }
    if (mode === "held" && wr && exists(HELD_FILE)) { log(`${tool}: ${HELD_FILE} exists; the HELD set is read once and a second read is refused`); return 2; }
    if (mode === "held") {
        const dev = read(DEV_FILE);
        if (!dev) { log(`${tool}: ${DEV_FILE} is missing; HELD is flown only after DEV is recorded`); return 2; }
        if (dev.set !== "dev" || !dev.rules || dev.rules.replicates !== true) { log(`${tool}: DEV did not replicate (R0) or is not a DEV record; HELD is not flown by this registration`); return 2; }
        if (!Array.isArray(dev.checks) || dev.checks.length) { log(`${tool}: DEV has a failed check (or records none), so its read is void; HELD is not flown by this registration`); return 2; }
    }
    const R = loadRuns(io.read); if (R.error) { log(`${tool}: ` + R.error); return 2; }
    const G = R.runs[0].gen0, name = mode === "smoke" ? "smoke" : mode === "dev" ? (io.devSet || "dev") : (io.heldSet || "held"), matchups = matchupsOf(R.runs, G);   // loadRuns refuses unless every one of the fourteen runs exists
    const flown = flyIt(matchups, R.runs, name), rules = rulesOf(flown.rows), checks = checksOf({ rows: flown.rows, matchups, equal: flown.equal, G, runs: R.runs, count: SETS[name].count });
    for (const l of reportLines(flown.rows, rules, name)) log(l);
    if (checks.length) log("  CHECKS FAILED, NOT WEIGHED: " + checks.join("; "));
    if (mode === "dev") log(checks.length ? "  DEV: a check FAILED, the read is void; HELD is NOT flown by this registration" : rules.replicates ? `  DEV: R0 holds; HELD may be flown (node tools/ship/${tool}.mjs held --write)` : "  DEV: R0 FAILS; HELD is NOT flown by this registration");
    if (wr) {
        const file = mode === "dev" ? DEV_FILE : HELD_FILE;
        write(file, JSON.stringify({ mode, set: name, first: SETS[name].first, count: SETS[name].count, rules, rows: flown.rows, checks }, null, 1) + "\n"); log(`  written ${file}`);
    }
    return checks.length ? 1 : 0;
}

await runIfMain(import.meta.url, command);
