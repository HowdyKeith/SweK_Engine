// WebGLEngine/tools/flyDayWholeSweep.mjs -- the sabotage sweep of A Day in the Life, stage 4b (brain/FLY_DAY_DEMO_WIP.md section 12): MUTANTS against the pure gate tools/ship/flyDayWhole-selfcheck.mjs,
// PAGE_MUTANTS against the page gate's stage-4b sections (tools/ship/flyDayRun-selfcheck.mjs --4b-only; needs WebGPU, skipped with a note where there is none). Each mutant is one exact text
// replacement; the file is restored after each. Every mutant must apply once and turn its gate red.
//   node tools/flyDayWholeSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants; P1.. for the page's)] [--pure | --page (one list only)]
// No mutant here makes a gate run a registered life: the try-out lives' mutants move them along their own sequences or to other unregistered seeds; the runner's refusal is checked as a pure function
// (argsOf) and the one command the pure gate spawns names --tryout; no page mutant touches the page's Stop (a broken Stop would let the page gate's registered day run on).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayWhole-selfcheck.mjs"), PAGE = path.join(ENG, "tools", "ship", "flyDayRun-selfcheck.mjs");
const LS = "brain/flyDayLesion.mjs", WH = "brain/flyDayWhole.mjs", WP = "brain/flyDayWholePage.mjs", RUN = "tools/flyDayWholeRun.mjs", AG = "tools/flyDayStage4bAgg.mjs", CMD = "tools/ship/flyDay.mjs", HTML = "fly-day.html";
const OP = "brain/flyDayOrientPage.mjs", TP = "brain/flyDayPage.mjs", FP = "brain/flyDayForagePage.mjs", CP = "brain/flyDayChasePage.mjs";   // the earlier acts' page modules, their stage-4b hooks
export const MUTANTS = [
    // the lesions' registered constants
    [LS, "(_, k) => 550000001 + 7919 * k)", "(_, k) => 550000001 + 7919 * (k + 1))"],
    [LS, "(_, k) => 650000001 + 7919 * k)", "(_, k) => 650000001 + 7919 * (k + 1))"],
    [LS, "draws: 19, front: 2 / 3,", "draws: 18, front: 2 / 3,"],
    [LS, "front: 2 / 3, back: 1 / 3,", "front: 0.66, back: 1 / 3,"],
    [LS, "back: 1 / 3, grid: 720,", "back: 0.34, grid: 720,"],
    [LS, "back: 1 / 3, grid: 720,", "back: 1 / 3, grid: 700,"],
    [LS, "\"left eye\": 4100,", "\"left eye\": 4101,"],
    [LS, "PAM: 4600 }", "PAM: 4700 }"],
    [LS, "chase: Object.freeze({ wiring: \"fly:medial\", delay: 3 }), forage:", "chase: Object.freeze({ wiring: \"fly:medial\", delay: 2 }), forage:"],
    [LS, "forage: Object.freeze({ arm: \"RECOV\", order: \"alt\" }),", "forage: Object.freeze({ arm: \"RECOVOFF\", order: \"alt\" }),"],
    [LS, "bounds: Object.freeze({ p: 0.05, aotu: 0.2, dna: 0.2 }),", "bounds: Object.freeze({ p: 0.05, aotu: 0.25, dna: 0.2 }),"],
    [LS, "bounds: Object.freeze({ p: 0.05, aotu: 0.2, dna: 0.2 }),", "bounds: Object.freeze({ p: 0.05, aotu: 0.2, dna: 0.25 }),"],
    // the silenced chase circuit and its fixed read-out
    [LS, "        for (const i of list) h[i] = 0;\n", ""],
    [LS, "if (dead[i]) continue; ", ""],
    [LS, "tp[k] = I.odd[k] + dp; tn[k] = -I.odd[k] + dn;", "tp[k] = I.odd[k] + dp; tn[k] = -I.odd[k] - dn;"],
    [LS, "    const A = I.A;\n", "    const A = list.length ? Math.max(...Array.from(tp, Math.abs)) : I.A;\n"],
    [LS, "return (T[k] + (T[k + 1] - T[k]) * (x - k)) / A;", "return (T[k] + (T[k + 1] - T[k]) * (x - k) * 0.5) / A;"],
    [LS, "\"DNa02 left\": Object.freeze([DNA02_L]), \"DNa02 right\": Object.freeze([DNA02_R]),", "\"DNa02 left\": Object.freeze([DNA02_R]), \"DNa02 right\": Object.freeze([DNA02_L]),"],
    [LS, "AOTU025: Object.freeze(C.CELLS.AOTU025.slice()),", "AOTU025: Object.freeze(C.CELLS.AOTU025.slice(0, 1)),"],
    // the forage teachers, the draws, p
    [LS, "if (!dead[dd]) live[m][circuit.fam[dd]] += n;", "live[m][circuit.fam[dd]] += n;"],
    [LS, "const s = t[0] + t[1] + t[2]; return", "const s = live[m][0] + live[m][1] + live[m][2]; return"],
    [LS, "return Object.freeze({ PPL1: of(1), PAM: of(2) });", "return Object.freeze({ PPL1: of(2), PAM: of(1) });"],
    [LS, "const j = Math.floor(r() * (i + 1));", "const j = Math.floor(r() * i);"],
    [LS, "return p.slice(0, n).sort((a, b) => a - b);", "return p.slice(1, n + 1).sort((a, b) => a - b);"],
    [LS, "drawSet(pool, cls.length, s0 + j + 1)", "drawSet(pool, cls.length, s0 + j)"],
    [LS, "drawCosts.filter((c) => c >= classCost)", "drawCosts.filter((c) => c > classCost)"],
    // the day's registered constants and order
    [WH, "days: 100, acts:", "days: 99, acts:"],
    [WH, "acts: Object.freeze([\"morning\", \"forage\", \"threat\", \"chase\", \"evening\"])", "acts: Object.freeze([\"morning\", \"forage\", \"chase\", \"threat\", \"evening\"])"],
    [WH, "orient: Object.freeze({ fly: \"PLASTIC-1\", draw: 1, arm: \"far\" })", "orient: Object.freeze({ fly: \"PLASTIC-2\", draw: 1, arm: \"far\" })"],
    [WH, "forage: Object.freeze({ fly: \"RECOV-9\", order: \"alt\" })", "forage: Object.freeze({ fly: \"RECOV-8\", order: \"alt\" })"],
    [WH, "seed0: 11, seeds: 10 })", "seed0: 12, seeds: 10 })"],
    [WH, "seed0: 11, seeds: 10 })", "seed0: 11, seeds: 9 })"],
    [WH, "threat: DAY_WHOLE.threat.seed0 + (k % DAY_WHOLE.threat.seeds)", "threat: DAY_WHOLE.threat.seed0 + (k % 9)"],
    [WH, "inner: 0.08, outer: 0.46,", "inner: 0.09, outer: 0.46,"],
    [WH, "outer: 0.46, points: 120,", "outer: 0.46, points: 100,"],
    [WH, "swing: 1.25, wave: 9,", "swing: 1.2, wave: 9,"],
    [WH, "swing: 1.25, wave: 9,", "swing: 1.25, wave: 8,"],
    [WH, "wave: 9, tStep: 16,", "wave: 9, tStep: 10,"],
    [WH, "chase: \"shaded\", evening: \"ribbon\" }", "chase: \"sketchy\", evening: \"ribbon\" }"],
    [WH, "brushOpts: Object.freeze({ radius: 24,", "brushOpts: Object.freeze({ radius: 30,"],
    // the day: the acts, the clock, the record
    [WH, "if (u.length !== s.length) throw new Error(\"flyDayWhole.lesionOf: a cell is named twice\");", ""],
    [WH, "({ act, from, to: from + ticks - 1, ticks, absent })", "({ act, from, to: from + ticks, ticks, absent })"],
    [WH, "if (s.act !== DAY_WHOLE.acts[i] || s.from !== at ||", "if (s.act !== DAY_WHOLE.acts[i] || s.from < at ||"],
    [WH, "if (events && ev && ev.landTick !== life.tick)", "if (events && ev)"],
    [WH, "seen: r.trace.map((x) => x.seen)", "seen: r.trace.map((x) => x.e)"],
    [WH, "if (life.t <= middleAt) { if (rec) rec.morning.phi.push(h.phi); }", "if (life.t < middleAt) { if (rec) rec.morning.phi.push(h.phi); }"],
    [WH, "clock.push(spanOf(\"threat\", at, 0, true));", "clock.push(spanOf(\"threat\", at, 1, true));"],
    [WH, "forage = forageAct(s.forage, kit, les.forage, rec);", "forage = forageAct(s.forage, kit, [], rec);"],
    [WH, "chase = chaseAct(s.chase, les.chase, rec, full);", "chase = chaseAct(s.chase, [], rec, full);"],
    // the portrait's rule
    [WH, "h = Math.imul(h, 0x01000193) >>> 0;", "h = Math.imul(h, 0x01000197) >>> 0;"],
    [WH, "Math.exp(BUMP * (Math.cos(ANGLE[k] - phi) - 1))", "Math.exp(BUMP * Math.cos(ANGLE[k] - phi))"],
    [WH, "at: (t) => (byTick.has(t + 1) ? Float64Array.from(byTick.get(t + 1)) : zero)", "at: (t) => (byTick.has(t) ? Float64Array.from(byTick.get(t)) : zero)"],
    [WH, "v[u] = sp.has(t) ? 1 : 0;", "v[u] = 0;"],
    [WH, "at: (t) => (c.seen[t] === null ? zero : lib.cells(c.seen[t]))", "at: (t) => lib.cells(c.seen[t] ?? 0)"],
    [WH, "m = A.T ? Math.max(1, Math.ceil(A.T / Q)) : 1", "m = A.T ? Math.max(1, Math.floor(A.T / Q)) : 1"],
    [WH, "if (x > values[i * P + j]) values[i * P + j] = x;", "values[i * P + j] = x;"],
    [WH, "const home = -Math.PI / 2 + i * place,", "const home = i * place,"],
    [WH, "R.swing * place * Math.sqrt(a / b.max) * Math.sin", "R.swing * place * (a / b.max) * Math.sin"],
    [WH, "r = r0 + (r1 - r0) * (b.P > 1 ? j / (b.P - 1) : 0)", "r = r0 + (r1 - r0) * (b.P > 1 ? j / b.P : 0)"],
    [WH, "h = hashFloats([g.x1, g.y1, g.x2, g.y2, g.alpha, g.width], h);", "h = hashFloats([g.x1, g.y1, g.x2, g.y2, g.alpha], h);"],
    [WH, "if (off) bits++;", ""],
    [WH, "if (Number.isNaN(d)) largest = Infinity; else if (d > largest) largest = d;", "if (d > largest && d < 1e-7) largest = d;"],
    [WH, "\"Not the fly expressing itself: the rule from activity to ink was chosen by a person, and the same record gives the same picture.\",", "\"The same record gives the same picture.\","],
    // the strip
    [WH, "Object.freeze({ section: \"6.3\", quote: \"Verdict: NOT SUPPORTED\" })", "Object.freeze({ section: \"6.4\", quote: \"Verdict: NOT SUPPORTED\" })"],
    [WH, "Object.freeze({ act: \"chase\", drives: \"connectome-wired\",", "Object.freeze({ act: \"chase\", drives: \"connectome-wired, learned in our rounds\","],
    [WH, "\" Registered: \" + s.verdicts", "\" \" + s.verdicts"],
    [WH, "head = (l) => /^#{2,3} /.test(l)", "head = (l) => /^#{2} /.test(l)"],
    // the page's pure half
    [WP, "s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));", "s += String.fromCharCode.apply(null, b.subarray(i, i + 0x7fff));"],
    [WP, "flat[i++] = g.alpha; flat[i++] = g.width;", "flat[i++] = g.width; flat[i++] = g.alpha;"],
    [WP, "ctx.lineWidth = g.width * s;", "ctx.lineWidth = g.width;"],
    [WP, "export const registeredCardDays = () => Wh.DAY_WHOLE.card.days.slice();", "export const registeredCardDays = () => [0];"],
    // the runner
    [RUN, "threat: 21 + i,", "threat: 31 + i,"],
    [RUN, "lesionLives: Object.freeze(L.DAY_LESION.tryout.slice(0, 4)),", "lesionLives: Object.freeze(L.DAY_LESION.tryout.slice(1, 5)),"],
    [RUN, "out.push({ name: `class:${n}`, off: cells.slice() });", "out.push({ name: `class:${n}`, off: cells.slice(1) });"],
    [RUN, "for (const n of [\"PPL1\", \"PAM\"]) out.push({ name: `class:${n}`, off: cls[n].slice() });", "for (const n of [\"PAM\", \"PPL1\"]) out.push({ name: `class:${n}`, off: cls[n].slice() });"],
    [RUN, "card: Wh.DAY_WHOLE.card.days.includes(k)", "card: k < 3"],
    [RUN, "const r = C.runChase(seed, lib.S, { delay: L.DAY_LESION.chase.delay });", "const r = C.runChase(seed, lib.S, { delay: 2 });"],
    [RUN, "const a = F.countsOf(fl, go, day.bad, W.PRE),", "const a = F.countsOf(fl, go, day.bad, W.E1),"],
    [RUN, "order: L.DAY_LESION.forage.order, nk: kit.circuit.nk })", "order: \"coin\", nk: kit.circuit.nk })"],
    [RUN, "...(card ? { card: { forage: d.forage,", "...(false ? { card: { forage: d.forage,"],
    [RUN, "if (got.has(kk)) throw new Error(`flyDayWholeRun.assemble: ${kk} came back twice`);", ""],
    [RUN, "tryout === registered ||", "(tryout && registered) ||"],
    [RUN, "\"brain/flyDayCompass.mjs\", \"fx/procBrush.mjs\"]", "\"brain/flyDayCompass.mjs\"]"],
    // the reader
    [AG, "    if (key.tryout !== false) bad.push(\"a TRYOUT file: not the registered experiment\");\n", ""],
    [AG, "const o = SIX.filter((f) => !Object.is(d.orient[f], r2[D.orient.arm][f]))", "const o = SIX.slice(0, 5).filter((f) => !Object.is(d.orient[f], r2[D.orient.arm][f]))"],
    [AG, "[[\"decisions\", d.forage.g, r3.alt.g],", "[[\"decisions\", d.forage.g, d.forage.g],"],
    [AG, "const c = SEVEN.filter((f) => !Object.is(d.chase[f], arm4[f][i4]));", "const c = SEVEN.filter((f) => Math.abs(d.chase[f] - arm4[f][i4]) > 1e-9);"],
    [AG, "held: g.equal && int(d.threat.takeoffFrame) };", "held: g.equal };"],
    [AG, "return { held: days.length === D.card.days.length && days.every((x) => x.held), days };", "return { held: days.every((x) => x.held), days };"],
    [AG, "if (top && skip.includes(k)) continue;", "if (skip.includes(k)) continue;"],
    [AG, "export const CLOCK_FIELDS = Object.freeze([\"ms\", \"msMedian\", \"msP95\"]);", "export const CLOCK_FIELDS = Object.freeze([\"ms\", \"msMedian\", \"msP95\", \"scores\"]);"],
    [AG, "held: diff.sameCount && diff.largest <= STAGE4B.portrait };", "held: diff.sameCount && diff.largest < 1e-5 };"],
    [AG, "portrait: 1e-6,", "portrait: 1e-5,"],
    [AG, "EYE: { held: M[\"left eye\"].count === 0 && M[\"right eye\"].count === 0 },", "EYE: { held: M[\"left eye\"].count === 0 },"],
    [AG, "BACK: { came: M.BACK.count === m },", "BACK: { came: M.BACK.count === 0 },"],
    [AG, "came: K.AOTU025.cost >= K.AOTU019.cost + b.aotu,", "came: K.AOTU025.cost >= K.AOTU019.cost + 0.3,"],
    [AG, "DNA: { came: K[\"DNa02 left\"].inFront < b.dna && K[\"DNa02 right\"].inFront < b.dna },", "DNA: { came: K[\"DNa02 left\"].inFront < b.dna },"],
    [AG, "PAM: { came: X.forage.classes.PAM.count === m },", "PAM: { came: X.forage.classes.PAM.count === 0 },"],
    [AG, "export const dOf = (e, win) => mean(e.draws.map((x) => F.dOfCounts(x[win])));", "export const dOf = (e, win) => mean(e.draws.map((x) => F.dOfCounts(x.pre)));"],
    [AG, "const e = fo.get(`class:${n}`), c = pre0 - dOf(e, \"pre\"),", "const e = fo.get(`class:${n}`), c = dOf(e, \"pre\") - pre0,"],
    [AG, "if (!eye || !ppl1 || (card && !card.held)) return \"NOT SUPPORTED\";", "if (!eye || !ppl1) return \"NOT SUPPORTED\";"],
    [AG, "    if (card.tryout !== false) bad.push(\"a TRYOUT card file: not the registered run\");\n", ""],
    [AG, "&& (h >>> 0).toString(16).padStart(8, \"0\") === p.hash;", ";"],
    // the command
    [CMD, "    if (stage === \"4b\" && v[\"--size\"] !== undefined) return bad(", "    if (stage === \"4b-x\" && v[\"--size\"] !== undefined) return bad("],
    [CMD, "    if (stage === \"4b\" && lead !== null) return bad(", "    if (stage === \"4b-x\" && lead !== null) return bad("],
    [CMD, "seeds: [{ ...TRY4B.days[0] }], middleAt: 20, ticks: 40 }", "seeds: [{ ...TRY4B.days[0] }], middleAt: 30, ticks: 40 }"],
    [CMD, "{ days: S5.DAY_WHOLE.card.days.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: null });", "{ days: S5.DAY_WHOLE.card.days.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: 1500 });"],   // the text follows stage 8's edit (section 16.7: days8Of ends the same way)
    [CMD, "size: W.DAY_ORIENT.card.size, hear: !!hardware, units:", "size: W.DAY_ORIENT.card.size, hear: true, units:"],
    [CMD, "canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, keepSegments: true,", "canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, keepSegments: false,"],
    [CMD, "round: \"fly-day-stage4b-card\", section: S5.DAY_WHOLE.section,", "round: \"fly-day-stage4b\", section: S5.DAY_WHOLE.section,"],
    [CMD, "    if (o.opts.stage === \"4b\") {\n", "    if (o.opts.stage === \"4b-x\") {\n"],
    [CMD, "    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: (\"the device reported errors: \" + rr.result.errs.join(\" | \")).slice(0, 400) };\n    const page = rr.result.r;\n    return { skipped: false, failed: false, round: \"fly-day-stage4b-card\"",
        "    const page = rr.result.r;\n    return { skipped: false, failed: false, round: \"fly-day-stage4b-card\""],
    [CMD, "if (lesions !== null && !tryout) throw new Error(", "if (lesions !== null && tryout === null) throw new Error("],
    [CMD, "lesion: a.lesions ? a.lesions[i] : {}, size: a.size,", "lesion: {}, size: a.size,"],   // the text follows stage 8's edit (section 16.7: the CPU day's page script has the same words)
    [CMD, "args: { ...d, ...(lesions ? { lesions } : {}), size:", "args: { ...d, size:"],
    // the page's text
    [HTML, "<option value=\"day\">the day (stage 4b)</option>", ""],
    [HTML, "check: false, stop: () => stopped, picture: true,", "check: false, stop: null, picture: true,"],
    [HTML, "for (const k of PW.registeredCardDays()) {", "for (const k of [0]) {"],
    [HTML, "for (const id of [\"dayControls\", \"dayText\", \"dayStrip\", \"h-portrait\", \"portrait\"]) el(id).style.display = a === \"day\" ? \"\" : \"none\";", "for (const id of [\"dayControls\", \"dayText\", \"dayStrip\", \"h-portrait\", \"portrait\"]) el(id).style.display = \"\";"],
    [HTML, "for (const l of Wh.stripLines()) add(l);", ""],
    [HTML, "forage: fo ? forageClasses[fo] : [], gfCut:", "forage: [], gfCut:"],
];
// the page's half on the card (brain/flyDayWholePage.dayOnCard), against the page gate's stage-4b sections
export const PAGE_MUTANTS = [
    [WP, "clock.push(Wh.spanOf(\"morning\", 0, middleAt)); at = middleAt;", "clock.push(Wh.spanOf(\"morning\", 0, middleAt)); at = middleAt + 1;"],
    [WP, "const f = await P3.forageActOnPage({ kit: kitDay, fly: D.forage.fly,", "const f = await P3.forageActOnPage({ kit: kitDay, fly: \"RECOV-8\","],
    [WP, "takeoff: !les.gfCut,", "takeoff: false,"],
    [WP, "lead: D.threat.lead, pace, now,", "lead: \"none\", pace, now,"],
    [WP, "if (r1.spikes > last) { spikeFrames.push(fi); last = r1.spikes; }", "if (r1.spikes > last) { last = r1.spikes; }"],
    [WP, "onEvent: (life, v, ev, resp) => { if (ev.kind === \"smell\") events.push(", "onEvent: (life, v, ev, resp) => { if (ev) events.push("],
    [WP, "const lib = L.chaseLibOf(les.chase), c =", "const lib = L.chaseLibOf([0]), c ="],
    [WP, "out.early = !reached || halted || (!!out.orient.early && ticks === null);", "out.early = !reached || halted || !!out.orient.early;"],
    [WP, "arm: D.orient.arm, size, canvases, check, ticks,", "arm: D.orient.arm, size, canvases, check: false, ticks,"],
    [WP, "active.push(Array.from(st.active, (x) => (x ? \"1\" : \"0\")).join(\"\"));", "active.push(Array.from(st.active, () => \"0\").join(\"\"));"],
    // the lesion switches on the page (1g)
    [WP, "const teach = les.forage.length ? L.teachLesioned(kit.circuit, les.forage) : kit.teach,", "const teach = kit.teach,"],
    [WP, "takeoff: !les.gfCut,", "takeoff: true,"],
    [CP, "lib = given || C.wiringOf(wiring), out = [];", "lib = C.wiringOf(wiring), out = [];"],
    // the earlier acts' hooks (1f's record and clock)
    [OP, "                    if (onStep) await onStep(life, h);", "                    if (onStep && life.t > 1) await onStep(life, h);"],
    [TP, "                    if (onState) await onState(rec, st);", ""],
    [FP, "            if (v && onEvent) await onEvent(life, v, ev, resp);", "            if (v && onEvent && ev.kind === \"land\") await onEvent(life, v, ev, resp);"],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const lists = process.argv.includes("--page") ? ["page"] : process.argv.includes("--pure") ? ["pure"] : ["pure", "page"];
let green = 0, missing = 0, ran = 0, skipped = 0;
const pageWhy = lists.includes("page") && !dry ? (await import("./ship/webgpuHarness.mjs")).webgpuSkipReason() : null;
for (const which of lists) {
    const list = which === "pure" ? MUTANTS : PAGE_MUTANTS, gate = which === "pure" ? [GATE] : [PAGE, "--4b-only"], tag = which === "pure" ? "M" : "P";
    list.forEach(([rel, from, to], i) => {
        const id = `${which === "pure" ? "" : "P"}${i + 1}`;
        if (only && !only.has(id)) return;
        ran++;
        const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
        if (count !== 1) { missing++; console.log(`  ${tag}${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
        if (dry) return;
        if (which === "page" && pageWhy) { skipped++; console.log(`  ${tag}${i + 1}  SKIPPED (no WebGPU page here: ${pageWhy})`); return; }
        fs.writeFileSync(f, orig.replace(from, to));
        try {
            const r = spawnSync(process.execPath, gate, { cwd: ENG, encoding: "utf8", timeout: which === "pure" ? 400000 : 1500000 }), red = r.status !== 0;
            if (!red) green++;
            console.log(`  ${tag}${i + 1}  ${red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${(r.stdout.split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 100)}`);
        } finally { fs.writeFileSync(f, orig); }
    });
}
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gates were not run)`
    : `\n${ran - green - missing - skipped}/${ran} mutants red; ${green} green, ${missing} do not apply, ${skipped} skipped (no WebGPU)${only ? ` (only ${[...only].join(", ")})` : ""}`);
process.exit(green || missing ? 1 : 0);
