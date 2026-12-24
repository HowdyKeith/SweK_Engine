// WebGLEngine/tools/flyDayStage9Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayBinocular-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 17.
//
//   node tools/flyDayStage9Agg.mjs <run json>
//
// THE ONE READER OF STAGE 9 (section 17.3), committed before the registered run. The file is tools/flyDayBinocularRun.mjs's.
// The file's checks come first (it is the registered run, whole); a failed check means nothing is weighed. Whether its modules are the files as they are now is reported, not checked.
//   * Each flight: its name in flightsOf's order; its sides (one or two, labelled by its group and eyes); per side N_act at every frame (whole, 0 to the side's units), the pixels that differ from the
//     sky frame at every frame (whole, 0 to 30,000, none on the first frame), the fiber's spike times (ascending, inside the flight) and the first spike frame (the frame of the first spike); the takeoff
//     frame the first frame on which a side spiked, and the sides that spiked on it; the predator's angle at every frame (none for the one-eyed day flight); MIRROR's value difference on the mirror flights.
//   * DAY-SAME, MIRROR, BLIND (integrity), LEFT, CROSS and AHEAD: brain/flyDayBinocular.mjs's row helpers over the file's flights.
//   * Reported (17.3's list): RIGHT's LOOMs with one eye and with both; the RECEDEs' and PASSes' takeoffs, LEFT against RIGHT; each LOOM's takeoff frame and angle, LEFT against RIGHT; each side's N_act
//     peak; CROSS's far frames (the frames on which they differ from the sky frame, the far N_act on them) against 17.1's list; AHEAD's first fiber and whether both spiked; MIRROR's largest value
//     difference; the run's modules, workers and time.
// THE VERDICT (17.3): an integrity row missed: NOT WEIGHED (LEFT, CROSS and AHEAD are not printed; the reported lines are). Otherwise SUPPORTED iff LEFT and CROSS hold, else NOT SUPPORTED. AHEAD is
// scored on its own. readStage9({ tryout: true }) reads the try-out's file instead (the gate's use; every line says TRYOUT, and the command refuses such a file).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as BI from "../brain/flyDayBinocular.mjs";
import * as D from "../brain/flyDay.mjs";
import * as B from "../brain/flyEyeToFrame.mjs";
import { MODULES } from "./flyDayBinocularRun.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BN = BI.BINOCULAR, PIX = B.FRAME.w * B.FRAME.h, STEP = D.DAY_THREAT.step;
/** The sides each flight carries, by group and eyes, and each label's units. */
export const SIDES = Object.freeze({ "DAY/one": ["R"], "DAY/both": ["R", "L"], "RIGHT/both": ["R", "L"], "RIGHT/right": ["R"], "LEFT/both": ["R", "L"], "LEFT/mirror": ["Lr"], "AHEAD/both": ["R", "L"] });
export const UNITS = Object.freeze({ R: 57, L: 58, Lr: 57 });
const J = (x) => JSON.stringify(x), int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
const PLURAL = Object.freeze({ loom: "LOOMs", recede: "RECEDEs", pass: "PASSes" }), frames = (n) => `${n} frame${n === 1 ? "" : "s"}`;
const cnt = (a, f) => a.filter(f).length, f1 = (x) => (fin(x) ? x.toFixed(1) : "-"), e3 = (x) => (fin(x) ? x.toPrecision(3) : String(x)), fr = (x) => (x === null || x === undefined ? "none" : String(x));
/** The seeds a reading uses: the registered run's, or the try-out's. */
export const seedsOf = (tryout = false) => (tryout ? { days: [BN.tryout.day], seeds: [BN.tryout.seed], seen: BN.seenTryout } : { days: BN.daySeeds, seeds: BN.seeds, seen: BN.seen });

// ---- the file -------------------------------------------------------------------------------------------------------------------------------------
/** One side of a flight of `frames` frames is whole: { ok, why }. */
export function sideOk(s, frames, label) {
    const u = UNITS[label];
    if (!s || s.label !== label) return { ok: false, why: `not the ${label} side` };
    if (!Array.isArray(s.nAct) || s.nAct.length !== frames || !s.nAct.every((n) => int(n) && n >= 0 && n <= u)) return { ok: false, why: `${label}'s N_act is not ${frames} counts of 0 to ${u}` };
    if (!Array.isArray(s.changed) || s.changed.length !== frames || !s.changed.every((n) => int(n) && n >= 0 && n <= PIX) || s.changed[0] !== 0) return { ok: false, why: `${label}'s changed pixels are not ${frames} counts of 0 to ${PIX}, none on the first frame` };
    if (!Array.isArray(s.spikes) || !s.spikes.every((t, i) => fin(t) && t > 0 && t <= frames * STEP + 1e-9 && (i === 0 || t > s.spikes[i - 1]))) return { ok: false, why: `${label}'s spikes are not ascending times inside the flight` };
    if (s.spikes.length === 0 ? s.firstSpikeFrame !== null : !(int(s.firstSpikeFrame) && s.spikes[0] > s.firstSpikeFrame * STEP - 1e-9 && s.spikes[0] <= (s.firstSpikeFrame + 1) * STEP + 1e-9))
        return { ok: false, why: `${label}'s first spike frame is not the frame of its first spike` };
    return { ok: true, why: "" };
}
/** One flight is whole and named as `want` (flightsOf's): { ok, why }. */
export function flightOk(f, want) {
    if (!f || BI.keyOf(f) !== BI.keyOf(want)) return { ok: false, why: `not ${BI.keyOf(want)}` };
    const k = BI.keyOf(f);
    if (!int(f.frames) || f.leadFrames !== D.DAY_THREAT.leadFrames || f.frames <= f.leadFrames) return { ok: false, why: `${k}: its frames and lead are not whole` };
    const labels = SIDES[`${f.group}/${f.eyes}`];
    if (!Array.isArray(f.sides) || J(f.sides.map((s) => s && s.label)) !== J(labels)) return { ok: false, why: `${k}: its sides are not ${labels.join(" and ")}` };
    for (const s of f.sides) { const r = sideOk(s, f.frames, s.label); if (!r.ok) return { ok: false, why: `${k}: ${r.why}` }; }
    const firsts = f.sides.map((s) => s.firstSpikeFrame).filter((x) => x !== null), off = firsts.length ? Math.min(...firsts) : null;
    if (f.takeoffFrame !== off) return { ok: false, why: `${k}: its takeoff frame is not the first frame on which a side spiked` };
    const by = off === null ? null : f.sides.filter((s) => s.firstSpikeFrame === off).map((s) => s.label);
    if (J(f.takeoffBy) !== J(by)) return { ok: false, why: `${k}: the sides it took off by are not the sides that spiked on that frame` };
    if (f.group === "DAY" && f.eyes === "one" ? f.theta !== null : !(Array.isArray(f.theta) && f.theta.length === f.frames && f.theta.every((t) => fin(t) && t > 0 && t < 180)))
        return { ok: false, why: `${k}: its angles are not one a frame (none on the one-eyed day flight)` };
    if (f.eyes === "mirror") {
        const v = f.valueDiff;
        if (!v || !(fin(v.max) && v.max >= 0) || v.frames !== f.frames || (v.max > 0 ? !(int(v.frame) && int(v.cell)) : !(v.frame === null && v.cell === null))) return { ok: false, why: `${k}: its value difference is not whole` };
    } else if ("valueDiff" in f) return { ok: false, why: `${k}: a value difference on a flight that is not a mirror flight` };
    return { ok: true, why: "" };
}
/** The run file is stage 9's registered run (or, with tryout, its try-out), whole: { ok, bad }. */
export function runIntegrity(run, tryout = false) {
    const bad = [], N = run || {};
    if (N.round !== "fly-day-stage9" || N.section !== BN.section || N.path !== "node") bad.push("not stage 9's run (fly-day-stage9, section 17, node)");
    if (J(N.registration) !== J(BI.REGISTRATION)) bad.push("the file's registration is not section 17's");
    if (N.tryout !== tryout) bad.push(tryout ? "not the try-out's file" : "a TRYOUT file: not the registered experiment");
    if (!N.modules || MODULES.some((m) => !hex64(N.modules[m]))) bad.push("the file does not record its modules' sha256s");
    if (!N.nUnits || N.nUnits.R !== UNITS.R || N.nUnits.L !== UNITS.L) bad.push(`the run's units are not the right's ${UNITS.R} and the left's ${UNITS.L}`);
    const want = BI.flightsOf(tryout), fl = Array.isArray(N.flights) ? N.flights : [];
    if (fl.length !== want.length) bad.push(`${fl.length} flights, not ${want.length}`);
    else for (let i = 0; i < want.length; i++) { const r = flightOk(fl[i], want[i]); if (!r.ok) { bad.push(`flight ${i}: ${r.why}`); break; } }
    return { ok: bad.length === 0, bad };
}
/** The modules whose sha256 is not the file's (reported, not checked). */
export const modulesChanged = (run, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => MODULES.filter((m) => createHash("sha256").update(read(m)).digest("hex") !== (run.modules || {})[m]);

// ---- the reported lines -----------------------------------------------------------------------------------------------------------------------------
/** CROSS's far frames against 17.1's list: { seenBy: { RIGHT: [kind seed], LEFT: [...] }, extra, missing, edge, same }. */
export function crossAgainstList(per, seen) {
    const named = new Set([...seen.pass.map((s) => `pass ${s}`), ...seen.recede.map((s) => `recede ${s}`)]), edge = new Set(seen.recedeEdge.map((s) => `recede ${s}`)), out = { seenBy: {}, extra: [], missing: [], edge: [] };
    for (const g of ["RIGHT", "LEFT"]) {
        const got = per.filter((x) => x.group === g && x.seenFrames.length > 0).map((x) => `${x.kind} ${x.seed}`), all = new Set(per.filter((x) => x.group === g).map((x) => `${x.kind} ${x.seed}`)), set = new Set(got);
        out.seenBy[g] = got;
        for (const n of got) if (!named.has(n) && !edge.has(n)) out.extra.push(`${g} ${n}`);
        for (const n of named) if (all.has(n) && !set.has(n)) out.missing.push(`${g} ${n}`);
        for (const n of edge) if (all.has(n)) out.edge.push(`${g} ${n} ${set.has(n) ? "seen" : "not seen"}`);
    }
    out.same = out.extra.length === 0 && out.missing.length === 0;
    return out;
}
const sideIn = (f, label) => f.sides.find((s) => s.label === label) || null;
const peak = (s) => (s ? Math.max(...s.nAct) : null);
const span = (a) => (a.length ? (a.length === 1 ? `${a[0]}` : `${a[0]} to ${a[a.length - 1]}`) : "none");

/** The one reading: { lines, verdict, rows }. run: the file's JSON; modulesNow: modulesChanged's list (or null when not checked). */
export function readStage9({ run, modulesNow = null, tryout = false }) {
    const T = tryout ? "TRYOUT " : "", lines = [`[flyDayStage9Agg] ${T}stage 9 (section 17): both eyes, both Giant Fibers`], S = seedsOf(tryout);
    const integ = runIntegrity(run, tryout);
    lines.push("THE RUN FILE:");
    lines.push(integ.ok ? `  ok     the file is stage 9's ${tryout ? "try-out" : "registered run"}: ${run.flights.length} flights, whole, in 17.2's order` : `  FAIL   ${integ.bad.join("; ")}`);
    if (!integ.ok) { lines.push(`${T}VERDICT: NOT WEIGHED (the file is not the ${tryout ? "try-out" : "registered run"})`); return { lines, verdict: "NOT WEIGHED", rows: null }; }
    lines.push(`  the run's modules are the files as they are now: ${modulesNow === null ? "not checked" : modulesNow.length === 0 ? "yes" : "NO (" + modulesNow.join(", ") + ")"} (reported, not checked)`);
    const fl = run.flights, find = BI.finderOf(fl);
    const ds = BI.daySameRow(fl, S.days), mi = BI.mirrorRow(fl, S.seeds), bl = BI.blindRow(fl), le = BI.leftRow(fl, S.seeds), cr = BI.crossRow(fl, S.seeds), ah = BI.aheadRow(fl, S.seeds);
    const miss = (per, name) => per.filter((x) => !x.held).map(name).join(", ");
    lines.push(`${T}DAY-SAME (integrity) ${ds.held ? "HOLDS" : "MISSES"}: the day's ${ds.per.length} LOOMs with both eyes against one eye: the right's N_act equal at every frame on ${cnt(ds.per, (x) => x.nAct)}, its spikes on ${cnt(ds.per, (x) => x.spikes)},`
        + ` the takeoff frame on ${cnt(ds.per, (x) => x.takeoff)}; the left fiber silent on ${cnt(ds.per, (x) => x.leftSilent)}${ds.held ? "" : `; missed on ${miss(ds.per, (x) => x.seed)}`}`);
    lines.push(`${T}MIRROR (integrity) ${mi.held ? "HOLDS" : "MISSES"}: the left eye alone with the right's ${UNITS.Lr} units on the ${mi.per.length} LEFT flights against the right eye alone on RIGHT's: N_act equal at every frame on ${cnt(mi.per, (x) => x.nAct)},`
        + ` the spikes on ${cnt(mi.per, (x) => x.spikes)}, the takeoff frame on ${cnt(mi.per, (x) => x.takeoff)}${mi.held ? "" : `; missed on ${miss(mi.per, (x) => `${x.kind} ${x.seed}`)}`}`);
    const nSides = fl.reduce((s, f) => s + f.sides.length, 0);
    lines.push(`${T}BLIND (integrity) ${bl.held ? "HOLDS" : "MISSES"}: ${bl.sides} of the ${nSides} sides never saw the ball (their frame equal to its sky frame on every frame); ${bl.held ? "every one with N_act 0 at every frame and no spike" : `moved on ${bl.miss.join(", ")}`}`);
    const integrity = ds.held && mi.held && bl.held, verdict = BI.verdictOf({ daySame: ds.held, mirror: mi.held, blind: bl.held, left: le.held, cross: cr.held });
    if (!integrity) lines.push(`${T}VERDICT: NOT WEIGHED (an integrity row missed)`);
    else {
        lines.push(`${T}LEFT ${le.held ? "HOLDS" : "MISSES"}: the ${le.per.length} LEFT LOOMs with both eyes: took off on ${cnt(le.per, (x) => x.takeoffFrame !== null)}, on a frame on which the left fiber spiked on ${cnt(le.per, (x) => x.held)}`
            + `${le.held ? "" : `; missed on ${miss(le.per, (x) => `${x.seed} (${x.takeoffFrame === null ? "no takeoff" : "by " + x.takeoffBy.join("+")})`)}`}`);
        const crG = (g) => cr.per.filter((x) => x.group === g);
        lines.push(`${T}CROSS ${cr.held ? "HOLDS" : "MISSES"}: no far-fiber spike on ${cnt(cr.per, (x) => x.held)} of ${cr.per.length} (the left on RIGHT's ${crG("RIGHT").length}: ${cnt(crG("RIGHT"), (x) => x.held)}; the right on LEFT's ${crG("LEFT").length}: ${cnt(crG("LEFT"), (x) => x.held)})`
            + `${cr.held ? "" : `; spiked on ${miss(cr.per, (x) => `${x.group} ${x.kind} ${x.seed} (${x.spikes} spikes)`)}`}`);
        lines.push(`${T}AHEAD ${ah.held ? "HOLDS" : "MISSES"}: the ${ah.per.length} AHEAD LOOMs with both eyes took off on ${cnt(ah.per, (x) => x.held)} (scored on its own, not in the verdict)${ah.held ? "" : `; no takeoff on ${miss(ah.per, (x) => x.seed)}`}`);
        lines.push(`${T}VERDICT: ${verdict}`);
    }
    // reported (17.3's list; nothing below is a row)
    lines.push("REPORTED:");
    const ro = S.seeds.map((s) => ({ s, one: find("RIGHT", "loom", s, "right"), both: find("RIGHT", "loom", s, "both") }));
    lines.push(`  RIGHT's LOOMs, the takeoff frame with the right eye alone / with both (by): ${ro.map((x) => `${x.s} ${fr(x.one.takeoffFrame)}/${fr(x.both.takeoffFrame)} (${x.both.takeoffBy ? x.both.takeoffBy.join("+") : "-"})`).join(", ")}; the same on ${cnt(ro, (x) => x.one.takeoffFrame === x.both.takeoffFrame)} of ${ro.length}`);
    for (const kind of ["recede", "pass"]) {
        const tk = S.seeds.map((s) => ({ s, r: find("RIGHT", kind, s, "both"), l: find("LEFT", kind, s, "both") }));
        lines.push(`  the ${PLURAL[kind]}' takeoffs with both eyes, RIGHT/LEFT (frame, or none): ${tk.map((x) => `${x.s} ${fr(x.r.takeoffFrame)}/${fr(x.l.takeoffFrame)}`).join(", ")}; took off: RIGHT ${cnt(tk, (x) => x.r.takeoffFrame !== null)}, LEFT ${cnt(tk, (x) => x.l.takeoffFrame !== null)} of ${tk.length}`);
    }
    const lo = S.seeds.map((s) => ({ s, l: find("LEFT", "loom", s, "both"), r: find("RIGHT", "loom", s, "both") }));
    const at = (f) => (f.takeoffFrame === null ? "none" : `${f.takeoffFrame} by ${f.takeoffBy.join("+")} at ${f1(f.theta[f.takeoffFrame])} deg`);
    lines.push(`  each LOOM with both eyes, LEFT / RIGHT on the same seed: the takeoff frame (the first spike's), its fiber and the predator's angle there: ${lo.map((x) => `${x.s} ${at(x.l)} / ${at(x.r)}`).join("; ")}`);
    const dl = (x) => (x.l.takeoffFrame !== null && x.r.takeoffFrame !== null ? x.l.takeoffFrame - x.r.takeoffFrame : null), dd = lo.map(dl).filter((x) => x !== null);
    lines.push(`  LEFT's takeoff frame less RIGHT's, by seed: ${lo.map((x) => `${x.s} ${fr(dl(x))}`).join(", ")}${dd.length ? `; from ${Math.min(...dd)} to ${Math.max(...dd)}` : ""}`);
    const groups = [["DAY", "loom", "one"], ["DAY", "loom", "both"], ...["RIGHT", "LEFT"].flatMap((g) => BN.kinds.flatMap((k) => [[g, k, "both"], [g, k, g === "RIGHT" ? "right" : "mirror"]])), ["AHEAD", "loom", "both"]];
    lines.push("  each side's N_act peak, by seed:");
    for (const [g, k, e] of groups) {
        const seeds = g === "DAY" ? S.days : S.seeds, labels = SIDES[`${g}/${e}`];
        lines.push(`    ${g} ${k} ${e}: ${labels.map((lb) => `${lb} ${seeds.map((s) => fr(peak(sideIn(find(g, k, s, e), lb)))).join(" ")}`).join("; ")}`);
    }
    const seenPer = cr.per.filter((x) => x.seenFrames.length > 0);
    lines.push(`  CROSS's far frames that differ from their sky frame (with both eyes): on ${seenPer.length} of ${cr.per.length} flights`);
    for (const x of seenPer) {
        const s = sideIn(find(x.group, x.kind, x.seed, "both"), x.group === "RIGHT" ? "L" : "R");
        lines.push(`    ${x.group} ${x.kind} ${x.seed}: the ${s.label} frame on ${frames(x.seenFrames.length)} (${span(x.seenFrames)}); its N_act at most ${x.nActSeen} on them and ${peak(s)} on the flight; ${x.spikes} spikes`);
    }
    const ag = crossAgainstList(cr.per, S.seen);
    lines.push(`  against 17.1's list (every PASS, RECEDEs ${S.seen.recede.join(" and ") || "none"}${S.seen.recedeEdge.length ? `, ${S.seen.recedeEdge.join(" and ")} at the edge` : ""}): ${ag.same ? "the same" : "NOT the same"}`
        + `${ag.extra.length ? `; also seen: ${ag.extra.join(", ")}` : ""}${ag.missing.length ? `; not seen: ${ag.missing.join(", ")}` : ""}${ag.edge.length ? `; at the edge: ${ag.edge.join(", ")}` : ""}`);
    const firstOf = (x) => { const r = x.first.R, l = x.first.L; return r === null && l === null ? "neither" : l === null || (r !== null && r < l) ? "R first" : r === null || l < r ? "L first" : "the same frame"; };
    const both = (x) => { const f = find("AHEAD", "loom", x.seed, "both"); return f.sides.every((s) => s.spikes.length > 0); };
    lines.push(`  AHEAD, the first spike frame R/L and which fiber spiked first: ${ah.per.map((x) => `${x.seed} ${fr(x.first.R)}/${fr(x.first.L)} ${firstOf(x)}`).join(", ")};`
        + ` R first on ${cnt(ah.per, (x) => firstOf(x) === "R first")}, L first on ${cnt(ah.per, (x) => firstOf(x) === "L first")}, the same frame on ${cnt(ah.per, (x) => firstOf(x) === "the same frame")}, neither on ${cnt(ah.per, (x) => firstOf(x) === "neither")}; both fibers spiked on ${cnt(ah.per, both)}`);
    const ang = ah.per.filter((x) => x.takeoffFrame !== null).map((x) => find("AHEAD", "loom", x.seed, "both").theta[x.takeoffFrame]);
    if (ang.length) lines.push(`  AHEAD's angle at the takeoff: ${f1(Math.min(...ang))} to ${f1(Math.max(...ang))} deg`);
    const mf = fl.filter((f) => f.eyes === "mirror"), big = mf.reduce((a, f) => (f.valueDiff.max > a.valueDiff.max ? f : a), mf[0]);
    lines.push(`  MIRROR's largest difference between a left cell's value on a mirrored flight and the right cell's on the original: ${e3(big.valueDiff.max)} (${big.kind} ${big.seed}, frame ${fr(big.valueDiff.frame)}, cell ${fr(big.valueDiff.cell)});`
        + ` by kind ${BN.kinds.map((k) => `${k} ${e3(Math.max(...mf.filter((f) => f.kind === k).map((f) => f.valueDiff.max)))}`).join(", ")}`);
    lines.push(`  the run: ${fin(run.seconds) ? run.seconds.toFixed(1) : "-"} s on ${run.workers} workers`);
    return { lines, verdict: integrity ? verdict : "NOT WEIGHED", rows: { daySame: ds, mirror: mi, blind: bl, ...(integrity ? { left: le, cross: cr, ahead: ah } : {}) } };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [runPath] = process.argv.slice(2);
    if (!runPath || process.argv.length !== 3) { console.error("usage: node tools/flyDayStage9Agg.mjs <run json>"); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(runPath, "utf8"));
    const r = readStage9({ run, modulesNow: run && run.modules ? modulesChanged(run) : null });
    console.log(r.lines.join("\n"));
}
