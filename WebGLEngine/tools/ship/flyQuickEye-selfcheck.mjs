#!/usr/bin/env node
// WebGLEngine/tools/ship/flyQuickEye-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// THE LOOMING CELLS A LENS AT A TIME (brain/flyQuickEye.mjs) AGAINST THOSE A PIXEL AT A TIME: the same count, level and cells in every step, to the last bit, on each of the page's three screens and on one whose cells hang over its edges, and under each of its rules. The views are made up:
// something dark that grows at the eye, leaves, a light patch that comes and goes, a flash, night. Registered: brain/FLY_RAIN_WORLD_WIP.md section 23 ("every number a step gives stays the same to the last bit").
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as M from "../../brain/flyEmdLplc2Gf.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import { createFastModel } from "../../brain/flyModelFast.mjs";
import { createHushModel, createBright, HUSH_RULES } from "../../brain/flyHush.mjs";
import { createArmModel } from "../../brain/flyCalm.mjs";
import { createLastsModel, LASTS } from "../../brain/flyLasts.mjs";
import { createLateLevel, pageEyes } from "../../brain/flyBothEyes.mjs";
import { planOf, createQuickEye } from "../../brain/flyQuickEye.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = (p) => JSON.parse(fs.readFileSync(path.join(ENG, p), "utf8")); let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); }, says = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const { eye, map, wide, left } = pageEyes(J("brain/flyLatticeCalibration48Run.json")), units = M.latticeUnits(J("vendor/male-cns/giant-fiber-visual-retinotopy.json"), { side: "R" }).units, SCREENS = { own: { units, map, w: B.FRAME.w, h: B.FRAME.h }, wide, left, edge: { units: [{ x: 4, y: 6 }, { x: 196, y: 145 }, { x: 100, y: 3 }, { x: 60, y: 70 }], map, w: B.FRAME.w, h: B.FRAME.h } }, n = eye.n, STEPS = 110;
// a view a step: from each eye's middle something dark grows from step 12 to 45 and is gone at 60, a light patch from 70 to 80, a flash at 85, night from 95
const mid = [0, 1].map((e) => { const s = [0, 0, 0]; for (let c = 0; c < n / 2; c++) for (let i = 0; i < 3; i++) s[i] += eye.dirs[3 * (e * n / 2 + c) + i]; const l = Math.hypot(...s); return s.map((x) => x / l); });
const views = Array.from({ length: STEPS }, (_, k) => Float32Array.from({ length: n }, (_, c) => {
    const m = mid[c < n / 2 ? 0 : 1], away = Math.acos(Math.min(1, m[0] * eye.dirs[3 * c] + m[1] * eye.dirs[3 * c + 1] + m[2] * eye.dirs[3 * c + 2])), dark = k >= 12 && k < 60 ? 0.05 + 1.1 * (Math.min(k, 45) - 12) / 33 : 0; let v = 0.5 + 0.1 * Math.sin(c * 1.7) + 0.02 * Math.sin(c * 0.9 + k * 0.8);
    if (away < dark) v = 0.06; if (k >= 70 && k < 80 && away > 0.7 && away < 1) v = 0.95; if (k === 85) v += 0.5; if (k >= 95) v *= 0.01; return Math.min(1, v);
}));
const SAME = {}; let seenActive = 0;
for (const [name, screen] of Object.entries(SCREENS)) for (const [rule, make, r] of [["the paper's", createFastModel, null], ["HUSH", createHushModel, HUSH_RULES.HUSH], ["LASTS", createLastsModel, LASTS]]) {
    const level = () => (r ? createLateLevel(r) : null), was = make({ ...screen, ...(r ? { level: level() } : {}) }), now = createQuickEye(screen, { rule: r, level: level() }); const arms = r && createArmModel(screen), glare = r && createBright(screen), bits = (x, y) => x.length === y.length && x.every((q, i) => q === y[i]); let differ = 0, active = 0, top = 0;
    for (const v of views) { const a = was.step(B.eyeFrame(screen.map, v)), b = now.step(v); active += a.nAct; top = Math.max(top, a.level || 0); if (a.nAct !== b.nAct || !Object.is(a.level, b.level) || a.active.length !== b.active.length || a.active.some((x, i) => x !== b.active[i])) differ++; else if (r) { const f = B.eyeFrame(screen.map, v); if (!bits(b.weakest, arms.step(f).weakest) || !bits(b.bright, glare.step(f))) differ++; } }
    SAME[`${name}, ${rule}`] = [differ, active, top]; if (active) seenActive++;
}
for (const [k, [differ, active, top]] of Object.entries(SAME)) ok(`!! ${k}: every step's count, level and cells, and what each cell's arms hold, are the reference's, to the last bit`, differ === 0, `${active} cells counted in ${STEPS} steps, the level up to ${top.toFixed(0)}`);
ok("!! and the views do set the cells off, under every rule on each of the page's screens", Object.entries(SAME).every(([k, x]) => k.startsWith("edge") || x[1] > 0), `${seenActive} of 12`);
{
    const p = planOf(wide), last = wide.map.idx.length; ok("a plan is made once a screen, and leaves out most of the screen", planOf(wide) === p && p.across.list.length + p.down.list.length < last / 2 && p.I.length < p.across.list.length + p.down.list.length, `${p.across.list.length + p.down.list.length} places where lenses meet, ${p.I.length} pairs, for ${last} pixels`);
    ok("no pair is of a lens with itself, and every corner is in the table", p.I.every((a, k) => a !== p.J[k]) && p.corner.every((c) => c >= -1 && c <= p.nc * p.R.length) && p.C.every((x, i) => i === 0 || x > p.C[i - 1]));
}
{
    const level = createLateLevel(LASTS), a = createQuickEye(wide, { rule: LASTS, level }); for (const v of views.slice(0, 50)) a.step(v); const b = createQuickEye(wide, { rule: LASTS, level }), first = b.step(views[3]); ok("one started afresh with the old level goes on from it, and counts nothing at its first view", level.at() > 0 && first.nAct === 0 && first.level > 0, `level ${first.level.toFixed(0)}`);
}
ok("what it cannot do it refuses by name: a screen that is no mosaic, lenses laid on another size, too few values, a rule with no level", says(() => planOf({ map: { ...map, kind: "smooth" }, units }), /mosaic/) && says(() => planOf({ map, units, w: 100, h: 100 }), /200 x 150/) && says(() => createQuickEye(wide).step(new Float32Array(5)), /5 values/) && says(() => createQuickEye(wide, { rule: LASTS }), /level/));
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0);

// SABOTAGE LOG (2026-12-27, overlay copies). 22 of 22 RED, the untouched control 0 red: numbers not stored as finely; low-pass before the half-detectors; down read across; pairs met a column late; a pair and its mirror taken for one; brightening kept as float, counted when
// dimming, or from the first view; the last row left out; no memory; the level not told; an arm forgotten, or its brightening; dark left out; the first view not kept; a plan made every time; another kind of map, another size, too few values or no level let through; lenses paired
// with themselves; the table's edge not empty. The arms' own sums are compared since the first round of faults, in which two of these were not seen, and a screen whose cells hang over its edges was added for another. Two faults change nothing and were taken out: grey never
// changes, so its value does not matter, and the paper's two thresholds are the same number.
