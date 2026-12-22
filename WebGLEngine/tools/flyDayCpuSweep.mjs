// WebGLEngine/tools/flyDayCpuSweep.mjs -- the sabotage sweep of A Day in the Life, stage 6 (brain/FLY_DAY_DEMO_WIP.md section 14): MUTANTS against the pure gate tools/ship/flyDayCpu-selfcheck.mjs,
// PAGE_MUTANTS against the page gate's stage-6 sections (tools/ship/flyDayRun-selfcheck.mjs --6-only; needs a browser, skipped with a note where there is none). Each mutant is one exact text
// replacement; the file is restored after each. Every mutant must apply once and turn its gate red.
//   node tools/flyDayCpuSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants; P1.. for the page's)] [--pure | --page (one list only)]
// No mutant here makes a gate run a registered flight. The pure gate runs flights on the try-out seeds alone (81 to 84, named in the gate itself), calls the command's runDay6 and main only as try-outs on a
// scripted page, and spawns the node runner only as --tryout with no --out (its refusal, exit 2). The page list touches neither the try-out flights' list (flyDayCpuEye.flights6Of(true)), the command's
// or the runner's choice of it, nor fly-day.html's seed box toward a registered seed (71 to 80); its one change to the page script's flights takes flights away.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayCpu-selfcheck.mjs"), PAGE = path.join(ENG, "tools", "ship", "flyDayRun-selfcheck.mjs");
const CE = "brain/flyDayCpuEye.mjs", PG = "brain/flyDayCpuPage.mjs", RN = "tools/flyDayCpuRun.mjs", AG = "tools/flyDayStage6Agg.mjs", CMD = "tools/ship/flyDay.mjs", HTML = "fly-day.html";
export const MUTANTS = [
    // 14.2's constants and flights
    [CE, "margin: 0.02,", "margin: 0.01,"],
    [CE, "seeds: Object.freeze(range(71, 80))", "seeds: Object.freeze(range(71, 79))"],
    [CE, "tryoutSeeds: Object.freeze(range(81, 85))", "tryoutSeeds: Object.freeze(range(81, 84))"],
    [CE, "throwaway: 66,", "throwaway: 65,"],
    [CE, "unused: Object.freeze(range(67, 70))", "unused: Object.freeze(range(67, 69))"],
    [CE, "d3: Object.freeze({ median: 16.7, p95: 33 })", "d3: Object.freeze({ median: 16.7, p95: 34 })"],
    [CE, "lead: St.STEALTH.lead, takeoff: true,", "lead: St.STEALTH.lead, takeoff: false,"],
    [CE, "\"EXACT-PAGE\", \"D3-CPU\", \"SAME\", \"D1-SAME\"])", "\"EXACT-PAGE\", \"D3-CPU\", \"D1-SAME\"])"],
    [CE, "{ arm: \"moving\", kind: \"pass\", seed: 83 }", "{ arm: \"moving\", kind: \"loom\", seed: 83 }"],
    [CE, "return CPU_EYE.arms.flatMap((arm) => CPU_EYE.kinds.flatMap((kind) => CPU_EYE.seeds.map((seed) => ({ arm, kind, seed }))));", "return CPU_EYE.kinds.flatMap((kind) => CPU_EYE.arms.flatMap((arm) => CPU_EYE.seeds.map((seed) => ({ arm, kind, seed }))));"],
    // the key's choice, the comparison, the stored values' encoding
    [CE, "scene.balls.some((b) => b.kind === \"striped\") ? St.keyEyeStriped", "scene.balls.some((b) => b.kind === \"plain\") ? St.keyEyeStriped"],
    [CE, "if (!Object.is(a[i], b[i])) {", "if (a[i] !== b[i]) {"],
    [CE, "if (first < 0) first = i;", "first = i;"],
    [CE, "max = d > max || Number.isNaN(d) ? d : max;", "max = d;"],
    [CE, "b.subarray(k, k + 8192)", "b.subarray(k, k + 8191)"],
    [CE, "if (b.length % 8) throw new Error", "if (b.length % 8 && false) throw new Error"],
    // the build: refusals, sub-sample directions, the largest offset, the gather lists, the sky, the inverse index
    [CE, "if (!(margin >= 0)) throw", "if (margin < -1) throw"],
    [CE, "width < 4 || height < 2", "width < 2 || height < 2"],
    [CE, "const r = (-180 + (c + (a + 0.5) / ss) * dAz) * DEG;", "const r = (-180 + (c + (a + 0.25) / ss) * dAz) * DEG;"],
    [CE, "const e = (90 - (r + (b + 0.5) / ss) * dEl) * DEG;", "const e = (90 - (r + (b + 0.5) / ss) * dEl) * DEG * (1 + 1e-12);"],
    [CE, "if (ang > maxOff) maxOff = ang;", "if (ang > maxOff) maxOff = ang / 2;"],
    [CE, "w = Math.exp(-K * th * th) * dO;", "w = Math.exp(-K * th * th);"],
    [CE, "skyVal[k] = sw[k] > 0 ? sl / sw[k] : NaN;", "skyVal[k] = sw[k] > 0 ? skyPix : NaN;"],
    [CE, "cellsOf[fill[p]++] = k;", "cellsOf[fill[p]] = k;"],
    // a frame: refusals, the reset, the cone, the rows, the luma, the direction, the pixel's mean, the marks, the gather
    [CE, "if (scene.ground) throw", "if (scene.ground && false) throw"],
    [CE, "if (scene.balls.length > 1) throw", "if (scene.balls.length > 2) throw"],
    [CE, "if (!(b.r > 0)) throw", "if (b.r < 0) throw"],
    [CE, "for (const p of touched) data[p] = skyPix;", ""],
    [CE, "let every = !(L > b.r),", "let every = false,"],
    [CE, "ang = Math.asin(b.r / L) + maxOff + margin;", "ang = Math.asin(b.r / L) - maxOff;"],
    [CE, "rMin = Math.max(0, Math.floor((90 - elB - angD) / dEl - 0.5) - 1);", "rMin = Math.max(0, Math.floor((90 - elB - angD) / dEl - 0.5) + 2);"],
    [CE, "rMax = Math.min(H - 1, Math.ceil((90 - elB + angD) / dEl - 0.5) + 1);", "rMax = Math.min(H - 1, Math.ceil((90 - elB + angD) / dEl - 0.5) - 2);"],
    [CE, "ctr[3 * p + 2] * uz < cosLim) continue;", "ctr[3 * p + 2] * uz > cosLim) continue;"],
    [CE, "const luma = b.kind === \"striped\" ? St.lumaStriped : V.lumaAlong,", "const luma = V.lumaAlong,"],
    [CE, "[ce * cA[c * ss + a], -ce * sA[c * ss + a], sE[r * ss + bb]]", "[ce * cA[c * ss + a], ce * sA[c * ss + a], sE[r * ss + bb]]"],
    [CE, "const v = s / (ss * ss);", "const v = s / (ss * ss + 1);"],
    [CE, "for (let i = cnt[p]; i < cnt[p + 1]; i++) mark[cellsOf[i]] = stamp;", ""],
    [CE, "values[k] = sw[k] > 0 ? sl / sw[k] : NaN; gathered++;", "values[k] = sw[k] > 0 ? sl * (1 / sw[k]) : NaN; gathered++;"],
    // the act (in node)
    [PG, "values: (view) => cpu.view(view.scene, view.P).values,", "values: (view) => cpu.view(view.scene, V.makePose()).values,"],
    [PG, "takeoff = Cpu.CPU_EYE.takeoff, onState = null }", "takeoff = false, onState = null }"],   // stage 8 (section 16) made the takeoff an option: its default is 14.2's
    [PG, "St.storedAt(rec.k, path.leadFrames, st.takeoffFrame)", "St.storedAt(rec.k, path.leadFrames, null)"],
    [PG, "eye: rec.eye.slice(), values: Float64Array.from(st.values)", "eye: [0, 0, 0], values: Float64Array.from(st.values)"],
    [PG, "rec.ms.whole = rec.ms.frame + rec.ms.draw;", "rec.ms.whole = rec.ms.frame;"],
    [PG, "if (keyCheck) s.key = Cpu.compareBits(s.values, key(s.scene, s.P));", "if (keyCheck) s.key = Cpu.compareBits(s.values, s.values);"],
    [PG, "key = keyOf || ((scene, P) => Cpu.keyValuesFor(scene, P, eye));", "key = keyOf || ((scene, P) => cpu.view(scene, P).values);"],
    [PG, "cpu = cpuOf(eye)", "cpu = Cpu.makeCpuEye(eye)"],
    [PG, "s.values = Cpu.f64ToB64(s.values); delete s.scene; delete s.P;", "s.values = Cpu.f64ToB64(s.values);"],
    [PG, "setupMs = now() - t0;", "setupMs = t0 - now();"],
    [PG, "ch.port2.postMessage(0); });", "resolve(); });"],
    [PG, "else if (yieldEach) await yieldTurn();", "else if (yieldEach) await Promise.resolve();"],
    [PG, "for (const f of flights) if (!Cpu.CPU_EYE.arms.includes(f.arm)) throw", "for (const f of flights) if (false) throw"],
    [PG, "nUnits: units.length, now, ...(sceneOf ? { sceneOf } : {}),", "nUnits: units.length, now,"],
    [PG, "sceneOf = St.sceneOfArm(arm);", "sceneOf = St.sceneOfArm(arm === \"moving\" ? \"static\" : arm);"],
    [RN, "sceneOf = St.sceneOfArm(arm), traced = [], differ = [];", "sceneOf = St.sceneOfArm(arm === \"plain\" ? \"plain\" : \"static\"), traced = [], differ = [];"],
    [PG, "if (keyCheck && !keepFrames) throw", "if (false) throw"],
    // the node runner
    [RN, "c = Cpu.compareBits(r.values, keyOf(view.scene, view.P));", "c = Cpu.compareBits(r.values, r.values);"],
    [RN, "first: c.first });", "first: 0 });"],
    [RN, "k++; return r.values;", "return r.values;"],
    [RN, "compared++; traced.push(r.traced);", "traced.push(r.traced);"],
    [RN, "takeoff: Cpu.CPU_EYE.takeoff, lead: Cpu.CPU_EYE.lead", "takeoff: Cpu.CPU_EYE.takeoff, lead: \"none\""],
    [RN, "...(sceneOf ? { sceneOf } : {}),", ""],
    [RN, "tryout === registered ||", "(tryout && registered) ||"],
    [RN, "!(Number.isInteger(workers) && workers >= 1)", "!(workers >= 1)"],
    [RN, "flights.filter((_, i) => i % k === w)", "flights.filter((_, i) => i % k === 0)"],
    [RN, "if (got.has(k)) throw", "if (false) throw"],
    [RN, "if (got.size !== flights.length) throw", "if (false) throw"],
    [RN, "units = loadUnits(\"R\"), map = B.makeFrameMap(eye, \"mosaic\"), cpu = Cpu.makeCpuEye(eye);", "units = loadUnits(\"L\"), map = B.makeFrameMap(eye, \"mosaic\"), cpu = Cpu.makeCpuEye(eye);"],
    [RN, "MODULES = Object.freeze([\"brain/flyDayCpuEye.mjs\", \"brain/flyDayStealth.mjs\",", "MODULES = Object.freeze([\"brain/flyDayStealth.mjs\","],
    [RN, "process.exit(2); }", "process.exit(3); }"],
    // the reader
    [AG, "const differ = page.flights.filter((x) => !rerunGf(x, page.nUnits).equal).map(idOf);", "const differ = page.flights.filter((x) => false).map(idOf);"],
    [AG, "return { held: all && differ.length === 0 && node.flights.length === 90,", "return { held: all && node.flights.length === 90,"],
    [AG, "if (!s.key.equal) differ.push(", "if (false) differ.push("],
    [AG, "held: fm.length > 0 && median <= bounds.median && p95 <= bounds.p95", "held: fm.length > 0 && median <= bounds.median"],
    [AG, "median <= bounds.median && p95", "median < bounds.median && p95"],
    [AG, "p95 = nearestRank(fm, 0.95)", "p95 = nearestRank(fm, 0.9)"],
    [AG, "if (J(x.nAct) !== J(y.nAct)) {", "if (false) {"],
    [AG, "while (k < x.nAct.length && x.nAct[k] === y.nAct[k]) k++;", ""],
    [AG, "d1OfFlight(x) !== d1OfFlight(node.flights[i])", "d1OfFlight(x) !== d1OfFlight(x)"],
    [AG, "return exact && exactPage && d3 ? \"SUPPORTED\"", "return exact && exactPage ? \"SUPPORTED\""],
    [AG, "if (!gf) return \"NOT WEIGHED (GF missed)\";", ""],
    [AG, "if (node.tryout !== false) bad.push", "if (node.tryout === \"yes\") bad.push"],
    [AG, "if (J(node.cpuEye) !== J(Cpu.CPU_EYE)) bad.push(\"the node file's constants", "if (false) bad.push(\"the node file's constants"],
    [AG, "if (page.device !== null) bad.push", "if (false) bad.push"],
    [AG, "if (!Array.isArray(page.frameMs) || J(page.frameMs) !== J(whole)) bad.push", "if (!Array.isArray(page.frameMs)) bad.push"],
    [AG, "if (!fin(page.keySeconds)) bad.push", "if (false) bad.push"],
    [AG, "if (Array.isArray(page.pageErrors) && page.pageErrors.length) bad.push", "if (false) bad.push"],
    [AG, "if (!ks || J(ks) !== J(storedFramesOf(x)))", "if (!ks)"],
    [AG, "if (!Array.isArray(s.eye) || J(s.eye) !== J(x.eyes[s.k]))", "if (!Array.isArray(s.eye))"],
    [AG, "|| x.kind !== want.kind || x.seed !== want.seed) return [", "|| x.kind !== want.kind) return ["],
    [AG, "if (!x.exact || x.exact.frames !== x.frames || !Array.isArray(x.exact.differ)) bad.push", "if (!x.exact) bad.push"],
    [AG, "St.storedAt(k, x.leadFrames, x.takeoffFrame)", "St.storedAt(k, x.leadFrames, null)"],
    [AG, "if (!c.equal) unequal++;", ""],
    [AG, "a.filter((v) => v > bound).length", "a.filter((v) => v < bound).length"],
    [AG, "before ${la(l.before)}", "before ${la(l.after)}"],
    // the command (scripted)
    [CMD, "&& stage !== \"5\" && stage !== \"6\" && stage !== \"8\") return bad(", "&& stage !== \"5\" && stage !== \"8\") return bad("],   // stage 8 added a stage to the list
    [CMD, "if (stage === \"6\" && lead !== null) return bad(", "if (stage === \"6\" && lead === \"runup\") return bad("],
    [CMD, "if (stage === \"6\" && v[\"--size\"] !== undefined) return bad(", "if (false) return bad("],
    [CMD, "if (stage === \"6\" && flags.has(\"--hardware\")) return bad(", "if (false) return bad("],
    [CMD, "P.cpuActOnPage({ units: a.units, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }", "P.cpuActOnPage({ units: a.units, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 270) }"],
    [CMD, "export const flights6Of = (tryout) => CPU.flights6Of(!!tryout);", "export const flights6Of = (tryout) => CPU.flights6Of(!tryout);"],
    [CMD, "flights = flights6Of(tryout), before = K.loadavg();", "flights = flights6Of(true), before = K.loadavg();"],
    [CMD, "cpuEye: CPU.CPU_EYE, device: null,", "cpuEye: CPU.CPU_EYE, device: undefined,"],
    [CMD, "load: { before, after: K.loadavg() } }, nUnits: units.length, n: page.n", "load: { before, after: before } }, nUnits: units.length, n: page.n"],   // stage 8's runDay8 has the same words
    [CMD, "nUnits: units.length, n: page.n, maxOff: page.maxOff", "nUnits: 56, n: page.n, maxOff: page.maxOff"],
    [CMD, "await runDay6({ tryout: o.opts.tryout, kit: io.kit || {} })", "await runDay6({ tryout: !o.opts.tryout, kit: io.kit || {} })"],
    [CMD, "${o.opts.stage === \"6\" || o.opts.stage === \"8\" ? \"no browser page here\" : \"no WebGPU page here\"}", "${o.opts.stage === \"8\" ? \"no browser page here\" : \"no WebGPU page here\"}"],   // stage 8 shares the line
    [CMD, "${r.flights.length} page flights on the CPU eye", "${r.flights.length} page flights"],
    [CMD, "if (o.opts.stage === \"6\") {\n        try {", "if (o.opts.stage === \"6x\") {\n        try {"],
    // fly-day.html (its text)
    [HTML, "<select id=\"eyeKind\">", "<select id=\"eye\">"],   // the switch takes the eye view's canvas's id
    [HTML, "    if (!device || device.backend !== \"webgpu\") throw new Error(\"no WebGPU adapter: gfx/device answered with its \" + (device ? device.backend : \"missing\") + \" backend\");\n", ""],   // gfx/device's null backend taken for the card
    [HTML, "max=\"85\"", "max=\"65\""],
    [HTML, "Math.min(85, Math.round(", "Math.min(65, Math.round("],
    [HTML, "if (el(\"eyeKind\").value === \"cpu\") { await playCpu(arm, kind, seed, pace); lock(false); return; }", ""],
    [HTML, "  if (el(\"eyeKind\").value === \"cpu\") { el(\"lead\").value = \"sky\"; el(\"jump\").checked = true; el(\"lead\").disabled = true; el(\"jump\").disabled = true; }\n", ""],
    [HTML, "if (!device) noCard();", ""],
    [HTML, "el(\"eyeKind\").value = \"cpu\"; el(\"eyeKind\").querySelector('option[value=\"card\"]').disabled = true;\n  showStealth();", "el(\"eyeKind\").value = \"cpu\"; el(\"eyeKind\").querySelector('option[value=\"card\"]').disabled = true;\n  for (const o of el(\"act\").options) if (o.value === \"orient\") o.disabled = true;\n  showStealth();"],   // stage 8 (16.2): the orient act off again with no device
    [HTML, "PC.registeredFlights6().filter((f) => f.arm === arm), keepFrames: false, keyCheck: false", "PC.registeredFlights6().filter((f) => f.arm === arm), keepFrames: false"],
    [HTML, "el(\"eyeKind\").onchange = showStealth;", ""],
    [HTML, "import * as PC from \"/brain/flyDayCpuPage.mjs\";", ""],
];
// the page's side (the CPU act drawn in Chromium, the command's page script, the runner's file, fly-day.html's switch and start), against the page gate's stage-6 sections
export const PAGE_MUTANTS = [
    [PG, "S.drawEye(g.e, eye, st.values, st.img); S.drawGf(g.gf, live);", "S.drawGf(g.gf, live);"],
    [PG, "if (g) {\n                    S.draw3d(", "if (false) {\n                    S.draw3d("],
    [PG, "else if (yieldEach) await yieldTurn();", "else if (yieldEach) await Promise.resolve();"],
    [CMD, "return { r, browser: { userAgent: navigator.userAgent", "return { r: null, browser: { userAgent: navigator.userAgent"],
    [CMD, "flights: a.flights, onRun: (x) => console.log(\"[swek-step] flight \"", "flights: a.flights.slice(0, 3), onRun: (x) => console.log(\"[swek-step] flight \""],
    [RN, "path: \"node\", tryout, modules", "path: \"page\", tryout, modules"],
    [HTML, "el(\"eyeKind\").querySelector('option[value=\"card\"]').disabled = true;", ""],
    [HTML, "el(\"eyeKind\").value = \"cpu\"; el(\"eyeKind\").querySelector(", "el(\"eyeKind\").querySelector("],
    [HTML, "} catch (e) { device = null; noGpu = String((e && e.message) || e).slice(0, 200); }", "} catch (e) { throw e; }"],
    [HTML, "if (new URLSearchParams(location.search).get(\"webgpu\") === \"off\") throw new Error(", "if (false) throw new Error("],
    [HTML, "el(\"cpuText\").style.display = cpu ? \"\" : \"none\";", "el(\"cpuText\").style.display = \"none\";"],
    [HTML, "if (el(\"eyeKind\").value === \"cpu\") { el(\"lead\").value = \"sky\"; el(\"jump\").checked = true;", "if (el(\"eyeKind\").value === \"cpu\") { el(\"jump\").checked = true;"],
    [HTML, "on the CPU eye: ${x.frames} frames (${x.leadFrames} of them the sky lead-in)", "on the CPU: ${x.frames} frames (${x.leadFrames} of them the sky lead-in)"],
    [HTML, "el(\"eyeKind\").value = \"cpu\"; el(\"eyeKind\").querySelector('option[value=\"card\"]').disabled = true;\n  showStealth();", "el(\"eyeKind\").value = \"cpu\"; el(\"eyeKind\").querySelector('option[value=\"card\"]').disabled = true;\n  for (const o of el(\"act\").options) if (o.value === \"forage\") o.disabled = true;\n  showStealth();"],   // stage 8 (16.2): forage off with no device
    [HTML, "if (!device || device.backend !== \"webgpu\") throw new Error(", "if (!device) throw new Error("],   // the null backend kept: only a launch with no adapter shows it (2g)
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const lists = process.argv.includes("--page") ? ["page"] : process.argv.includes("--pure") ? ["pure"] : ["pure", "page"];
let green = 0, missing = 0, ran = 0, skipped = 0, stalled = 0;
const pageWhy = lists.includes("page") && !dry ? (await import("./ship/webgpuHarness.mjs")).webgpuSkipReason() : null;
for (const which of lists) {
    const list = which === "pure" ? MUTANTS : PAGE_MUTANTS, gate = which === "pure" ? [GATE] : [PAGE, "--6-only"], tag = which === "pure" ? "M" : "P";
    list.forEach(([rel, from, to], i) => {
        const id = `${which === "pure" ? "" : "P"}${i + 1}`;
        if (only && !only.has(id)) return;
        ran++;
        const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
        if (count !== 1) { missing++; console.log(`  ${tag}${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
        if (dry) return;
        if (which === "page" && pageWhy) { skipped++; console.log(`  ${tag}${i + 1}  SKIPPED (no browser page here: ${pageWhy})`); return; }
        fs.writeFileSync(f, orig.replace(from, to));
        try {
            // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep, so a slow gate is never taken for a caught mutant
            const r = spawnSync(process.execPath, gate, { cwd: ENG, encoding: "utf8", timeout: which === "pure" ? 900000 : 1800000 }), stall = r.status === null, red = !stall && r.status !== 0;
            if (stall) stalled++; else if (!red) green++;
            console.log(`  ${tag}${i + 1}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 100)}`);
        } finally { fs.writeFileSync(f, orig); }
    });
}
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gates were not run)`
    : `\n${ran - green - missing - skipped - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed), ${skipped} skipped (no browser)${only ? ` (only ${[...only].join(", ")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
