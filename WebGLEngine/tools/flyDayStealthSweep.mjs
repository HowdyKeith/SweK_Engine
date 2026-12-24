// WebGLEngine/tools/flyDayStealthSweep.mjs -- the sabotage sweep of A Day in the Life, stage 5 (brain/FLY_DAY_DEMO_WIP.md section 13): MUTANTS against the pure gate tools/ship/flyDayStealth-selfcheck.mjs,
// PAGE_MUTANTS against the page gate's stage-5 sections (tools/ship/flyDayRun-selfcheck.mjs --5-only; needs WebGPU, skipped with a note where there is none). Each mutant is one exact text replacement;
// the file is restored after each. Every mutant must apply once and turn its gate red.
//   node tools/flyDayStealthSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants; P1.. for the page's)] [--pure | --page (one list only)]
// No mutant here makes a gate run a registered flight: none touches the try-out flights' list (brain/flyDayStealth.flightsOf(true)) toward a registered seed, the command's choice of them (flights5Of) or
// the page script's flights in the page list; the pure gate runs no flight on the card or on the key path but the try-out's MOVING LOOM 61 at a small panorama, and the one command it spawns names
// --tryout and has no --out (its refusal, exit 2).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayStealth-selfcheck.mjs"), PAGE = path.join(ENG, "tools", "ship", "flyDayRun-selfcheck.mjs");
const SL = "brain/flyDayStealth.mjs", TX = "brain/flyDayStealthText.mjs", PG = "brain/flyDayStealthPage.mjs", DY = "brain/flyDay.mjs", RN = "tools/flyDayStealthRun.mjs", AG = "tools/flyDayStage5Agg.mjs", CMD = "tools/ship/flyDay.mjs", HTML = "fly-day.html";
export const MUTANTS = [
    // 13.2's constants
    [SL, "cycles: 6, dark: 1 / 6, hz: 4, meshStepDeg: 5,", "cycles: 6, dark: 1 / 6, hz: 3, meshStepDeg: 5,"],
    [SL, "cycles: 6, dark: 1 / 6,", "cycles: 3, dark: 1 / 6,"],
    [SL, "dark: 1 / 6, hz: 4", "dark: 1 / 5, hz: 4"],
    [SL, "meshStepDeg: 5,", "meshStepDeg: 2.5,"],
    [SL, "52, 53, 54, 55, 56, 57, 58, 59, 60]), tryout:", "52, 53, 54, 55, 56, 57, 58, 59, 70]), tryout:"],
    [SL, "tryout: Object.freeze([61, 62, 63, 64, 65]), throwaway: 41,", "tryout: Object.freeze([61, 62, 63, 64, 66]), throwaway: 41,"],
    [SL, "throwaway: 41,", "throwaway: 42,"],
    [SL, "lead: \"sky\", keyPano:", "lead: \"runup\", keyPano:"],
    [SL, "keyPano: Object.freeze({ width: 512, height: 256, ss: 2 })", "keyPano: Object.freeze({ width: 512, height: 256, ss: 1 })"],
    [SL, "storeEvery: 10,", "storeEvery: 5,"],
    [SL, "max: CHAIN_THRESHOLDS.err.max }), shift: 2,", "max: CHAIN_THRESHOLDS.err.max + 1 }), shift: 2,"],
    [SL, "}), shift: 2,", "}), shift: 3,"],
    [SL, "\"STATIC\", \"STILL\", \"KEY\"]", "\"STATIC\", \"KEY\"]"],
    // the bands' frame, phase and rule
    [SL, "x = cross(UP, los)", "x = cross(los, UP)"],
    [SL, "e3: cross(ax, UP) };", "e3: cross(UP, ax) };"],
    [SL, "if (!(xl > 1e-9)) throw", "if (xl < 0) throw"],
    [SL, "if (!(l > 1e-12)) throw", "if (l < 0) throw"],
    [SL, "return arm === \"static\" ? 0 : STEALTH.hz * D.DAY_THREAT.step * k;", "return arm === \"static\" ? 0 : STEALTH.hz * D.DAY_THREAT.step * (k + 1);"],
    [SL, "return arm === \"static\" ? 0 :", "return arm === \"static\" ? 0.5 :"],
    [SL, "if (!Number.isInteger(k) || k < 0) throw", "if (k < 0) throw"],
    [SL, "if (arm === \"plain\") return null;\n    return arm", "if (arm === \"plain\") return 0;\n    return arm"],
    [SL, "(2 * Math.PI) + phase) < dark; }", "(2 * Math.PI) - phase) < dark; }"],
    [SL, "Math.atan2(dot(n, F0.up), dot(n, F0.e3))", "Math.atan2(dot(n, F0.e3), dot(n, F0.up))"],
    [SL, "Math.atan2(m[1], m[2])", "Math.atan2(m[2], m[1])"],
    // the quaternions
    [SL, "const t = mul(cross(q, v), 2), u = cross(q, t);", "const t = mul(cross(q, v), 1), u = cross(q, t);"],
    [SL, "return [v[0] + q[3] * t[0] + u[0],", "return [v[0] - q[3] * t[0] + u[0],"],
    [SL, "export const qConj = (q) => [-q[0], -q[1], -q[2], q[3]];", "export const qConj = (q) => [q[0], q[1], q[2], q[3]];"],
    [SL, "a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]", "a[3] * b[3] - a[0] * b[0] - a[1] * b[1] + a[2] * b[2]]"],
    [SL, "(Z[0] + X[2]) / s, (Y[2] - Z[1]) / s]; }", "(Z[0] + X[2]) / s, (Z[1] - Y[2]) / s]; }"],
    [SL, "(Z[1] + Y[2]) / s, (Z[0] - X[2]) / s]; }", "(Z[1] + Y[2]) / s, (X[2] - Z[0]) / s]; }"],
    [SL, "0.25 * s, (X[1] - Y[0]) / s];", "0.25 * s, (Y[0] - X[1]) / s];"],
    [SL, "qMul(qAxis(F0.ax, (2 * Math.PI * phase) / cycles), qBasis", "qMul(qAxis(F0.ax, (Math.PI * phase) / cycles), qBasis"],
    [SL, "qMul(qAxis(F0.ax, (2 * Math.PI * phase) / cycles)", "qMul(qAxis(F0.e3, (2 * Math.PI * phase) / cycles)"],
    // the band mesh
    [SL, "const edge = 360 * dark / cycles;", "const edge = 360 / cycles;"],
    [SL, "isDark = frac((cycles * mid) / (2 * Math.PI)) < dark", "isDark = frac((cycles * mid) / (2 * Math.PI) + 0.5) < dark"],
    [SL, "p = [Math.cos(th), Math.sin(th) * Math.sin(ph), Math.sin(th) * Math.cos(ph)];", "p = [Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)];"],
    [SL, "normals.set(p, v * 3);", "normals.set([-p[0], -p[1], -p[2]], v * 3);"],
    [SL, "indices.set([v - 4, v - 1, v - 2, v - 4, v - 2, v - 3], k);", "indices.set([v - 4, v - 2, v - 1, v - 4, v - 3, v - 2], k);"],
    [SL, "colors.set([c[0], c[1], c[2], 1], v * 4);", "colors.set([c[0], c[1], c[2], 0.5], v * 4);"],
    [SL, "const lit = V.FIELD.ball.map((x) => x / 255);", "const lit = V.FIELD.marker.map((x) => x / 255);"],
    [SL, "for (const [di, dj] of [[0, 0], [1, 0], [1, 1], [0, 1]])", "for (const [di, dj] of [[0, 0], [1, 0], [1, 1], [1, 1]])"],
    // the scenes
    [SL, "return Object.freeze({ ground: false,", "return Object.freeze({ ground: true,"],
    [SL, "export function stripedScene(c, q, r = D.DAY_THREAT.r) {", "export function stripedScene(c, q, r = 1.4) {"],
    [SL, "kind: \"striped\", q: Object.freeze([q[0], q[1], q[2], q[3]])", "kind: \"striped\", q: Object.freeze([q[0], q[1], q[2], -q[3]])"],
    [SL, "(c, k, P) => stripedScene(c, bandQuat(bandFrame(P.eye, c), phaseOf(arm, k)))", "(c, k, P) => stripedScene(c, bandQuat(bandFrame(P.eye, c), phaseOf(arm, 0)))"],
    [SL, "stripedScene(c, bandQuat(bandFrame(P.eye, c),", "stripedScene(c, bandQuat(bandFrame(V.FIELD.eye, c),"],
    [SL, "const c = D.threatPath(spec, V.makePose(), STEALTH.lead).centres[k];", "const c = D.threatPath(spec, V.makePose(), \"none\").centres[k];"],
    [SL, "return so ? so(c, k, V.makePose({ eye })) : D.worldScene(c);", "return so ? so(c, k, V.makePose()) : D.worldScene(c);"],
    // the striped answer key
    [SL, "darkInMesh(qRot(qConj(b.q), n))", "darkInMesh(qRot(b.q, n))"],
    [SL, "{ col = [0, 0, 0]; continue; }", "{ col = [0.05, 0.05, 0.05]; continue; }"],
    [SL, "const s = shadeAt(n, p, V.FIELD.lamp, 0);", "const s = shadeAt(n, p, V.FIELD.lamp, 0.1);"],
    [SL, "if (scene.ground && d[1] < 0) {", "if (scene.ground && d[1] < -0.1) {"],
    [SL, "if (b.kind === \"marker\") { col = V.FIELD.marker.map((v) => v / 255); continue; }", "if (b.kind === \"marker\") { col = V.FIELD.ball.map((v) => v / 255); continue; }"],
    [SL, "if (!(t > 0 && t < best)) continue;", "if (!(t < best)) continue;"],
    [SL, "const p = add(eye, mul(d, t)), n = mul(sub(p, b.c), 1 / b.r);", "const p = add(eye, mul(d, t)), n = mul(sub(p, b.c), 1 / 1.5);"],
    [SL, "lumaStriped(scene, P.eye, V.toWorld(P, [x, y, z]))", "lumaStriped(scene, P.eye, V.toWorld(P, [x, y, -z]))"],
    // the flights, the stored frames, PICTURE, base64
    [SL, "STEALTH.seeds.map((seed) => ({ arm, kind, seed }))", "STEALTH.seeds.slice().reverse().map((seed) => ({ arm, kind, seed }))"],
    [SL, "{ arm: \"moving\", kind: \"recede\", seed: 62 }];", "{ arm: \"moving\", kind: \"recede\", seed: 63 }];"],
    [SL, "export const storesFrames = (f) => f.kind === \"loom\" && f.arm !== \"plain\";", "export const storesFrames = (f) => f.arm !== \"plain\";"],
    [SL, "% STEALTH.storeEvery === 0) || k === takeoffFrame;", "% STEALTH.storeEvery === 0);"],
    [SL, "(k >= leadFrames && (k - leadFrames)", "(k >= 0 && (k - leadFrames)"],
    [SL, "return e.median <= T.median && e.p95 <= T.p95 && e.max <= T.max; }", "return e.median <= T.median && e.p95 <= T.p95; }"],
    [SL, "return e.median <= T.median && e.p95 <= T.p95", "return e.median < T.median && e.p95 <= T.p95"],
    [SL, "if (!pairs.length) return { held: false,", "if (!pairs.length) return { held: true,"],
    [SL, "const e = V.errorStats(a, b);", "const e = V.errorStats(a, a);"],
    [SL, "if (card.length !== key.length) throw", "if (card.length > key.length) throw"],
    [SL, "const b = new Uint8Array(Float32Array.from(values).buffer);", "const b = new Uint8Array(Float64Array.from(values).buffer);"],
    // brain/flyDay.runThreat's sceneOf
    [DY, "scene = sceneOf ? sceneOf(c, k, P) : worldScene(c)", "scene = sceneOf ? sceneOf(c, 0, P) : worldScene(c)"],
    [DY, "scene = sceneOf ? sceneOf(c, k, P) : worldScene(c)", "scene = worldScene(c)"],
    [DY, "    if (sceneOf !== null && typeof sceneOf !== \"function\") throw new Error(\"runThreat: sceneOf -- a function (c, k, P) -> the frame's scene, or absent\");\n", ""],
    // the words beside the toggle
    [TX, "quote: \"VERDICT (by the rule written before the run): NOT SUPPORTED.\" }),", "quote: \"VERDICT (by the rule written before the run): SUPPORTED.\" }),"],
    [TX, "heading: \"## Round 3 RESULTS\",\n        quote: \"VERDICT", "heading: \"## Round 3 REGISTRATION\",\n        quote: \"VERDICT"],
    [TX, "export const STAGE5_VERDICT = \"SUPPORTED: through", "export const STAGE5_VERDICT = null && \"SUPPORTED: through"],   // the text follows 13.8's quote: the verdict unquoted
    [TX, "while (j < lines.length && !(/^#+ /.test(lines[j]) && lines[j].match(/^#+/)[0].length <= level)) j++;", "while (j < lines.length) j++;"],
    [TX, "\"What the fly's chain makes of it is the model's prediction through a model eye, not a claim about a real fly or cuttlefish.\",", "\"What the fly's chain makes of it is the model's prediction.\","],
    [TX, "for (const q of QUOTES) out.push(", "for (const q of QUOTES.slice(1)) out.push("],
    [TX, "found: !!t && t.includes(q.quote) };", "found: true };"],
    // the page module's pure parts
    [PG, "export const FLEET = Object.freeze({ ground: 0, ball: 1, marker: 2, striped: 3 });", "export const FLEET = Object.freeze({ ground: 0, ball: 1, marker: 2, striped: 1 });"],
    [PG, "extras.set([b.q[0], b.q[1], b.q[2], b.q[3]], (ground + i) * EXTRA_FLOATS);", "extras.set([b.q[0], b.q[1], b.q[2], b.q[3]], (ground + i + 1) * EXTRA_FLOATS);"],
    [PG, "ground = scene.ground ? V.FIELD.tiles * V.FIELD.tiles : 0,", "ground = scene.ground ? V.FIELD.tiles : 0,"],
    [PG, "if (!(b.q && b.q.length === 4 && [0, 1, 2, 3].every((j) => Number.isFinite(b.q[j])))) throw", "if (false) throw"],
    [PG, "if (coarse !== null) throw", "if (coarse === undefined) throw"],
    [PG, "if (!Number.isInteger(count) || count < 1) throw", "if (!Number.isInteger(count)) throw"],
    [PG, "if (!Array.isArray(flights) || !flights.length) throw", "if (!Array.isArray(flights)) throw"],
    [PG, "for (const f of flights) if (!St.STEALTH.arms.includes(f.arm)) throw", "for (const f of flights) if (!f.arm) throw"],
    [PG, "export const registeredFlights = () => St.flightsOf(false);", "export const registeredFlights = () => St.flightsOf(false).slice(1);"],
    // the key runner
    [RN, "!(Number.isInteger(workers) && workers >= 1)", "!(workers >= 1)"],
    [RN, "tryout === registered ||", ""],
    [RN, "if (got.has(k)) throw new Error(`flyDayStealthRun.assemble: ${k} came back twice`); ", ""],
    [RN, "if (got.size !== flights.length) throw", "if (got.size < flights.length) throw"],
    [RN, "flights.filter((_, i) => i % k === w);", "flights.filter((_, i) => i % (k + 1) === w);"],
    [RN, "return arm === \"plain\" ? (view) => V.keyEyeView(view.scene, view.P, eye, o).values : (view) => St.keyEyeStriped(view.scene, view.P, eye, o).values;", "return (view) => V.keyEyeView(view.scene, view.P, eye, o).values;"],
    [RN, "takeoff: true, lead: St.STEALTH.lead, map,", "takeoff: false, lead: St.STEALTH.lead, map,"],
    [RN, "\"brain/flyEmdLplc2Gf.mjs\",", ""],
    [RN, "units = loadUnits(\"R\"), map = B.makeFrameMap(eye, \"mosaic\");", "units = loadUnits(\"L\"), map = B.makeFrameMap(eye, \"mosaic\");"],
    [RN, "{ eye, units, map, pano = St.STEALTH.keyPano })", "{ eye, units, map, pano = { width: 256, height: 128, ss: 2 } })"],
    // the reader
    [AG, "held: xs.length === 30 && ok.length === xs.length,", "held: xs.length === 30 && ok.length >= xs.length - 1,"],
    [AG, "Math.abs(d.diff) <= bound)", "Math.abs(d.diff) < bound)"],
    [AG, "d.diff !== null && Math.abs(d.diff) <= bound)", "(d.diff === null || Math.abs(d.diff) <= bound))"],
    [AG, "const pic = pictureRow(card, \"moving\", { keyAt: KA }),", "const pic = pictureRow(card, \"static\", { keyAt: KA }),"],
    [AG, "if (!picture) return \"NOT WEIGHED (PICTURE missed:", "if (false) return \"NOT WEIGHED (PICTURE missed:"],
    [AG, "if (key.tryout !== false) bad.push(", "if (key.tryout === 1) bad.push("],
    [AG, "if (card.tryout !== false) bad.push(", "if (card.tryout === 1) bad.push("],
    [AG, "if (!ks || J(ks) !== J(storedFramesOf(x))) bad.push(", "if (!ks) bad.push("],
    [AG, "if (!Array.isArray(s.eye) || J(s.eye) !== J(x.eyes[s.k])) {", "if (!Array.isArray(s.eye)) {"],
    [AG, "if (n !== STAGE5.cells) {", "if (n < 0) {"],
    [AG, "} else if (x.stored !== undefined) bad.push(", "} else if (false) bad.push("],
    [AG, "if (Array.isArray(card.pageErrors) && card.pageErrors.length) bad.push(", "if (false) bad.push("],
    [AG, "if (J(key.stealth) !== J(St.STEALTH)) bad.push(", "if (false) bad.push("],
    [AG, "if (x.frames !== p.rows.length || x.leadFrames !== p.leadFrames) bad.push(", "if (x.leadFrames !== p.leadFrames) bad.push("],
    [AG, "if (typeof x.d1 !== \"boolean\" || (!bad.length && x.d1 !== d1OfFlight(x))) bad.push(", "if (typeof x.d1 !== \"boolean\") bad.push("],
    [AG, "gf = gfRe.every((r) => r.equal) && gfRe.length === 90;", "gf = gfRe.length === 90;"],
    [AG, "if (d1OfFlight(x) !== d1OfFlight(key.flights[i])) differ.push(idOf(x));", "if (d1OfFlight(x) !== d1OfFlight(x)) differ.push(idOf(x));"],
    [AG, "if (key.units !== STAGE5.units) bad.push(", "if (false) bad.push("],
    [AG, " || !Object.values(key.modules).every((h) => /^[0-9a-f]{64}$/.test(String(h)))", ""],
    [AG, "const changed = modulesChanged(key, ...(read ? [read] : []));", "const changed = [];"],
    [AG, "D.d1Of({ spec: { kind: x.kind }, takeoffFrame: x.takeoffFrame,", "D.d1Of({ spec: { kind: \"loom\" }, takeoffFrame: x.takeoffFrame,"],
    // the command, --stage 5
    [CMD, "    if (stage === \"5\" && lead !== null) return bad(\"--lead is stage 1b's (section 7): stage 5's flights have the sky lead (13.2)\");\n", ""],
    [CMD, "    if (stage === \"5\" && v[\"--size\"] !== undefined) return bad(\"--size: stage 5's cube is 256, stage 1's (13.2)\");\n", ""],
    [CMD, "export const flights5Of = (tryout) => ST.flightsOf(!!tryout);", "export const flights5Of = (tryout) => ST.flightsOf(!tryout);"],
    [CMD, "hear: !!hardware, units: units.map((u) => ({ x: u.x, y: u.y })) }, script: PAGE_SCRIPT_5", "hear: true, units: units.map((u) => ({ x: u.x, y: u.y })) }, script: PAGE_SCRIPT_5"],
    [CMD, "equal: rerunGf(x, units.length).equal }));\n    return { skipped: false, failed: false, round: \"fly-day-stage5-card\"", "equal: true }));\n    return { skipped: false, failed: false, round: \"fly-day-stage5-card\""],
    [CMD, "flights: a.flights, onRun: (x) => { console.log(\"[swek-step] flight \"", "onRun: (x) => { console.log(\"[swek-step] flight \""],
    [CMD, "stage !== \"4b\" && stage !== \"5\" && stage !== \"6\" && stage !== \"8\") return bad(", "stage !== \"4b\" && stage !== \"6\" && stage !== \"8\") return bad("],   // the text follows stage 8's edit (section 16.7), as it followed stage 6's (14.7)
    // fly-day.html's toggle (its text)
    [HTML, "<option value=\"moving\">moving stripes (the cuttlefish)</option>", "<option value=\"moving\">moving stripes</option>"],
    [HTML, "if (striped) { el(\"lead\").value = \"sky\"; el(\"jump\").checked = true; }", "if (striped) { el(\"jump\").checked = true; }"],
    [HTML, "el(\"stealthText\").style.display = striped ? \"\" : \"none\";", "el(\"stealthText\").style.display = \"\";"],
    [TX, "neither still nor moving stripes changed the escape", "still stripes changed the escape"],   // 13.8: a quote no longer the section's
];
// the card's side (brain/flyDayStealthPage.stealthActOnCard and fly-day.html's toggle), against the page gate's stage-5 sections
export const PAGE_MUTANTS = [
    [PG, "const pieces = arm === \"plain\" ? {} : { buildMovingFields: buildStripedFields };", "const pieces = {};"],
    [PG, "nUnits: units.length, now, ...(sceneOf ? { sceneOf } : {}),", "nUnits: units.length, now,"],
    [PG, "const r = stripedRecords(next); now = r.records; ex = r.extras; buffer.write(now);", "const r = stripedRecords(next); now = r.records; buffer.write(now);"],
    [PG, "headings = { cpu: () => ex }", "headings = { cpu: () => first.extras }"],
    [PG, "fleetOf[ground + i] = FLEET.striped;", "fleetOf[ground + i] = FLEET.ball;"],
    [PG, "mk(\"striped\", St.bandMesh(), \"quat\")", "mk(\"striped\", St.bandMesh())"],
    [PG, "St.storedAt(rec.k, path.leadFrames, st.takeoffFrame)", "St.storedAt(rec.k, path.leadFrames, null)"],
    [PG, "spec, takeoff: true, lead, map,", "spec, takeoff: false, lead, map,"],
    [PG, "map = B.makeFrameMap(eye, \"mosaic\"), lead = St.STEALTH.lead;", "map = B.makeFrameMap(eye, \"mosaic\"), lead = \"none\";"],
    [DY, "scene = sceneOf ? sceneOf(c, k, P) : worldScene(c)", "scene = sceneOf ? sceneOf(c, 0, P) : worldScene(c)"],
    [HTML, "if (striped) { el(\"lead\").value = \"sky\"; el(\"jump\").checked = true; }", "if (striped) { el(\"jump\").checked = true; }"],
    [HTML, "el(\"stealthText\").style.display = striped ? \"\" : \"none\";", "el(\"stealthText\").style.display = \"none\";"],
    [HTML, "if (arm !== \"plain\") { await playStealth(arm, kind, seed, pace); lock(false); return; }", ""],
    [HTML, "fillForageFlies(); fillDay(); fillStealth();", "fillForageFlies(); fillDay();"],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const lists = process.argv.includes("--page") ? ["page"] : process.argv.includes("--pure") ? ["pure"] : ["pure", "page"];
let green = 0, missing = 0, ran = 0, skipped = 0;
const pageWhy = lists.includes("page") && !dry ? (await import("./ship/webgpuHarness.mjs")).webgpuSkipReason() : null;
for (const which of lists) {
    const list = which === "pure" ? MUTANTS : PAGE_MUTANTS, gate = which === "pure" ? [GATE] : [PAGE, "--5-only"], tag = which === "pure" ? "M" : "P";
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
            console.log(`  ${tag}${i + 1}  ${red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 100)}`);
        } finally { fs.writeFileSync(f, orig); }
    });
}
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gates were not run)`
    : `\n${ran - green - missing - skipped}/${ran} mutants red; ${green} green, ${missing} do not apply, ${skipped} skipped (no WebGPU)${only ? ` (only ${[...only].join(", ")})` : ""}`);
process.exit(green || missing ? 1 : 0);
