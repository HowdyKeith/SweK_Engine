// WebGLEngine/tools/flyDaySongSweep.mjs -- the sabotage sweep of A Day in the Life, stage 12b, the song in the day (brain/FLY_DAY_DEMO_WIP.md section 22): MUTANTS against the pure gate
// tools/ship/flyDaySong-selfcheck.mjs, PAGE_MUTANTS against the page gate's stage-12b sections (tools/ship/flyDayRun-selfcheck.mjs --12b-only; needs a browser, skipped with a note where there is none).
// Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn its gate red. Before any mutant, each gate swept is run unmutated and must be green.
//   node tools/flyDaySongSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants; P1.. for the page's)] [--pure | --page (one list only)] [--part i/k (every k-th mutant
//   from the i-th, 1-based: k copies of the engine can sweep at once, each its own)]
// RUN IT IN A COPY OF THE ENGINE (it writes the files it mutates). No mutant here makes a gate compute a registered stage-12b song (the ear's circuit on a day's chase, days 0 to 99). The pure gate reads no
// real circuit: every model is made up, its chases are the chase's own try-out lives, the command's runDay12b and main run only on a scripted page, and the runner's circuitText only on made-up bytes. The
// mutants that would route a try-out to the registered days or seeds (the command's try-out days, the runner's jobs, the LIF seeds) are in the pure list only. The page gate computes the ear's circuit on
// the try-out (days 100 and 101: the chase's try-out lives 0 and 1, and the node runner's try-out) and on the chase act's lives 150 and 151, which no stage-12b row reads, and plays registered day 12 only to stop it
// in its morning, before its chase: no page mutant touches Stop, the pace, the day's morning, the chase act's life, or a try-out's days or seeds.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDaySong-selfcheck.mjs"), PAGE = path.join(ENG, "tools", "ship", "flyDayRun-selfcheck.mjs");
const SG = "brain/flyDaySong.mjs", SS = "brain/flyDaySongShow.mjs", CP = "brain/flyDayChasePage.mjs", CD = "brain/flyDayCpuDay.mjs", WP = "brain/flyDayWholePage.mjs", RN = "tools/flyDaySongRun.mjs";
const AG = "tools/flyDayStage12bAgg.mjs", CMD = "tools/ship/flyDay.mjs", HTML = "fly-day.html";
export const MUTANTS = [
    // flyDaySong: section 22's fixed choices
    [SG, 'registeredAt: "3ee2b6e0b",', 'registeredAt: "3ee2b6e0c",'],
    [SG, 'section: 22, registeredAt', 'section: 21, registeredAt'],
    [SG, 'integrity: Object.freeze(["NET", "CHASE-SAME"])', 'integrity: Object.freeze(["NET"])'],
    [SG, 'claims: Object.freeze({ HEARD: Object.freeze(["HEARS", "PAGE", "D3-SONG"])', 'claims: Object.freeze({ HEARD: Object.freeze(["HEARS", "PAGE"])'],
    [SG, 'SAFE: Object.freeze(["SAFE"]) }) }),', 'SAFE: Object.freeze(["SAFE", "HEARS"]) }) }),'],
    [SG, 'NET: 0.97, "CHASE-SAME": 0.97,', 'NET: 0.96, "CHASE-SAME": 0.97,'],
    [SG, 'HEARS: 0.80, SAFE: 0.03,', 'HEARS: 0.80, SAFE: 0.04,'],
    [SG, '"A1-QUIET": 0.80, HEARD: 0.65 }),', '"A1-QUIET": 0.80, HEARD: 0.60 }),'],
    [SG, 'pip: Object.freeze({ hz: 225, intervalMs: 34, cycles: 2 }),', 'pip: Object.freeze({ hz: 220, intervalMs: 34, cycles: 2 }),'],
    [SG, 'pip: Object.freeze({ hz: 225, intervalMs: 34, cycles: 2 }),', 'pip: Object.freeze({ hz: 225, intervalMs: 35, cycles: 2 }),'],
    [SG, 'pip: Object.freeze({ hz: 225, intervalMs: 34, cycles: 2 }),', 'pip: Object.freeze({ hz: 225, intervalMs: 34, cycles: 3 }),'],
    [SG, 'loudness: Object.freeze({ atCm: 1, power: 3 }),', 'loudness: Object.freeze({ atCm: 1, power: 2 }),'],
    [SG, '    axisDeg: 45,', '    axisDeg: 40,'],
    [SG, '    joHz: 150,', '    joHz: 100,'],
    [SG, 'audioGain: 0.5,', 'audioGain: 0.25,'],
    [SG, 'seeds: Object.freeze({ day: 1200000001,', 'seeds: Object.freeze({ day: 1200000003,'],
    [SG, 'grid: 1400000001, tryoutLife', 'grid: 1400000003, tryoutLife'],
    [SG, 'tryoutLife: 1300000001,', 'tryoutLife: 1300000003,'],
    [SG, 'stride: 7919 })', 'stride: 7907 })'],
    [SG, 'distancesCm: Object.freeze([0.3, 0.5, 0.75, 1, 1.25, 1.5, 2, 3])', 'distancesCm: Object.freeze([0.3, 0.5, 0.75, 1, 1.25, 1.5, 2])'],
    [SG, 'bearingsDeg: Object.freeze([0, 45, -45, 90, -90, 135, -135, 180])', 'bearingsDeg: Object.freeze([0, -45, 45, 90, -90, 135, -135, 180])'],
    [SG, 'ticks: 100 }),   // the distances outer', 'ticks: 50 }),   // the distances outer'],
    [SG, 'days: 100, fullDays: 20, pageDays', 'days: 100, fullDays: 19, pageDays'],
    [SG, 'pageDays: range(0, 20), stage10Full', 'pageDays: range(0, 19), stage10Full'],
    [SG, 'stage10Full: 10,', 'stage10Full: 9,'],
    [SG, 'chase: Object.freeze({ wiring: "fly:medial", delay: 3 }),', 'chase: Object.freeze({ wiring: "fly:medial", delay: 2 }),'],
    [SG, 'sha256: "ef3fe6370ebad6dab4c2f99a059f6f710331a5b2b79e0cc6c369efd5c2128e76"', 'sha256: "ef3fe6370ebad6dab4c2f99a059f6f710331a5b2b79e0cc6c369efd5c2128e77"'],
    [SG, 'cells: 865, edges: 10483,', 'cells: 864, edges: 10483,'],
    [SG, 'L: Object.freeze({ joA: 18, joB: 59 })', 'L: Object.freeze({ joA: 17, joB: 59 })'],
    [SG, 'R: Object.freeze({ joA: 32, joB: 29 }) }),', 'R: Object.freeze({ joA: 32, joB: 28 }) }),'],
    [SG, 'recorded: Object.freeze(["relay", "gf", "a1", "vpn1", "pc1", "dna02"]),', 'recorded: Object.freeze(["relay", "gf", "a1", "vpn1", "pc1"]),'],
    [SG, 'sizes: Object.freeze({ relay: 24,', 'sizes: Object.freeze({ relay: 23,'],
    [SG, 'bounds: Object.freeze({ hears: 95,', 'bounds: Object.freeze({ hears: 94,'],
    [SG, 'safe: 95, vpn1: 50,', 'safe: 94, vpn1: 50,'],
    [SG, 'vpn1: 50, pc1Quiet: 95,', 'vpn1: 51, pc1Quiet: 95,'],
    [SG, 'tickMedianMs: 10, tickP95Ms: 20, pageDays: 20 }),', 'tickMedianMs: 10, tickP95Ms: 25, pageDays: 20 }),'],
    [SG, 'gfMark: "the ear\'s Giant Fiber: no takeoff (12b)",', 'gfMark: "the ear\'s Giant Fiber (12b)",'],
    [SG, 'Its Giant Fiber is drawn and not wired to the takeoff.",', 'Its Giant Fiber is drawn.",'],
    [SG, 'export const ROWS = Object.freeze(["NET", "CHASE-SAME", "HEARS", "SAFE",', 'export const ROWS = Object.freeze(["NET", "CHASE-SAME", "SAFE", "HEARS",'],
    // the timing and the tables
    [SG, 'au, auPerSample: 10,', 'au, auPerSample: 9,'],
    [SG, 'f32(sq(Math.sin(Math.PI * ((q * P.hz) / den))))', 'f32(sq(Math.sin(Math.PI * ((q * P.hz) / den) / 2)))'],
    [SG, 'Math.sin(2 * Math.PI * ((m * P.hz) / T.au))', 'Math.cos(2 * Math.PI * ((m * P.hz) / T.au))'],
    [SG, 'export const envAt = (s) => ENV[s % TIMING.stepInterval];', 'export const envAt = (s) => ENV[(s + 1) % TIMING.stepInterval];'],
    [SG, 'return m < TIMING.auPip ? WAVE[m] : 0;', 'return m <= TIMING.auPip ? WAVE[m] : 0;'],
    // the near field and the antennae
    [SG, 'let s = 1; for (let k = 0; k < SONG.loudness.power; k++) s *= q;', 'let s = 1; for (let k = 1; k < SONG.loudness.power; k++) s *= q;'],
    [SG, 'const AXIS = SONG.axisDeg * Math.PI / 180;', 'const AXIS = SONG.axisDeg * Math.PI / 90;'],
    [SG, '({ L: Math.abs(Math.cos(e + AXIS)), R: Math.abs(Math.cos(e - AXIS)) })', '({ L: Math.abs(Math.cos(e - AXIS)), R: Math.abs(Math.cos(e + AXIS)) })'],
    [SG, 'd = (g) => (g > 0 ? f32(Math.min(1, s0 * g)) : 0);', 'd = (g) => (g > 0 ? Math.min(1, s0 * g) : 0);'],
    [SG, 'd = (g) => (g > 0 ? f32(Math.min(1, s0 * g)) : 0);', 'd = (g) => (g > 0 ? f32(Math.min(1.5, s0 * g)) : 0);'],
    // the cells
    [SG, 'export const isJo = (type) => typeof type === "string" && type.startsWith(EA.jo);', 'export const isJo = (type) => typeof type === "string" && type.startsWith(EA.joA);'],
    [SG, 'const s = isJo(cell.type) ? cell.rootSide : cell.somaSide;', 'const s = isJo(cell.type) ? cell.somaSide : cell.rootSide;'],
    [SG, 'if (type.startsWith(EA.joA)) return "joA";', 'if (type === EA.joA) return "joA";'],
    [SG, 'if (EA.relay.includes(type)) return "relay";', 'if (EA.relay.slice(1).includes(type)) return "relay";'],
    [SG, 'if (type.startsWith(EA.pc1)) return "pc1";', 'if (type === EA.pc1) return "pc1";'],
    [SG, '(nt === "gaba" || nt === "glutamate" ? -1 : 1)', '(nt === "gaba" ? -1 : 1)'],
    [SG, 'if (index.has(c.bodyId)) throw', 'if (false) throw'],
    [SG, 'if (!(Number.isInteger(w) && w > 0)) throw', 'if (!(w > 0)) throw'],
    [SG, 'pre[e] = i; post[e] = j; cnt[e] = sign[i] * w;', 'pre[e] = i; post[e] = j; cnt[e] = sign[j] * w;'],
    [SG, 'role[i] = g === "joA" ? 8 : 9;', 'role[i] = 8;'],
    [SG, 'role[i] = 1 + (s === "R" ? 2 : 0) + (g === "joB" ? 1 : 0);', 'role[i] = 1 + (s === "R" ? 2 : 0);'],
    [SG, 'else if (g === "joOther") role[i] = 5 + SIDE_KEYS.indexOf(sideKey(s));', 'else if (g === "joOther") role[i] = 5;'],
    [SG, 'role[i] = 16 + 3 * SONG.recorded.indexOf(g) + SIDE_KEYS.indexOf(sideKey(s));', 'role[i] = 16 + 3 * SONG.recorded.indexOf(g);'],
    [SG, 'drivenL = Int32Array.from([...driven.L.joA, ...driven.L.joB])', 'drivenL = Int32Array.from([...driven.L.joA])'],
    [SG, 'a + (x < 0 ? 1 : 0), 0) });', 'a + (x < 0 ? 1 : 0), 1) });'],
    [SG, 'cnt: Array.from(m.cnt) });', 'cnt: Array.from(m.cnt).map(Math.abs) });'],
    // the ear
    [SG, 'seed >= 0 && seed <= 0xFFFFFFFF))', 'seed >= 0 && seed <= 0x100000000))'],
    [SG, 'if (!(Number.isInteger(ticks) && ticks > 0))', 'if (!(Number.isInteger(ticks) && ticks >= 0))'],
    [SG, 'if (p.dt_ms !== SONG.dtMs) throw', 'if (false) throw'],
    [SG, 'for (const i of model.drivenR) rate[i] = SONG.joHz;', 'for (const i of model.drivenR) rate[i] = 0;'],
    [SG, 'const env = envAt(st.t), tL', 'const env = envAt(st.t + 1), tL'],
    [SG, 'tR = env > 0 && d.R > 0 ? LIF.thresholdOf(hz * d.R * env, p) : 0;', 'tR = env > 0 && d.R > 0 ? LIF.thresholdOf(hz * d.L * env, p) : 0;'],
    [SG, 'LIF.stepCpu(m.net, inp, st, 1, { seed: this.seed, p, rules: "brian2" });', 'LIF.stepCpu(m.net, inp, st, 1, { seed: this.seed + 1, p, rules: "brian2" });'],
    [SG, 'g = ro % 2 === 1 ? "joA" : "joB";', 'g = ro % 2 === 0 ? "joA" : "joB";'],
    [SG, 'this.jo[s][g]++; now[s]++;', 'this.jo[s][g]++; now[s] += 2;'],
    [SG, 'if (this.joTicks) this.joTicks[s][g][t]++;', 'if (this.joTicks) this.joTicks[s][g][t] += 2;'],
    [SG, 'this.jo[SIDE_KEYS[ro - 5]].joOther++;', 'this.jo.L.joOther++;'],
    [SG, 'this.jo.none[ro === 8 ? "joA" : "joB"]++;', 'this.jo.none.joA++;'],
    [SG, 's = SIDE_KEYS[(ro - 16) % 3], id = m.ids[i];', 's = SIDE_KEYS[(ro - 16) % 3], id = i;'],
    [SG, 'this.first[g][s] = { step, tick: t, cell: id, r, e };', 'this.first[g][s] = { step, tick: t + 1, cell: id, r, e };'],
    [SG, 'L[i] = gain * d.L * w; R[i] = gain * d.R * w;', 'L[i] = gain * d.L * w; R[i] = gain * d.L * w;'],
    [SG, 'sL: Array.from(this.sL.subarray(0, n)),', 'sL: Array.from(this.sL),'],
    [SG, 'const n = this.t * TIMING.samplesPerTick;', 'const n = this.ticks * TIMING.samplesPerTick;'],
    // node's loops
    [SG, 'if (k >= 0) return SONG.seeds.day + SONG.seeds.stride * k;', 'if (k >= 0) return SONG.seeds.day + SONG.seeds.stride * (k + 1);'],
    [SG, 'if (j >= 0) return SONG.seeds.tryoutLife + SONG.seeds.stride * j;', 'if (j >= 0) return SONG.seeds.day + SONG.seeds.stride * j;'],
    [SG, 'throw new Error(`flyDaySong.lifSeedOf:', 'return 0; throw new Error(`flyDaySong.lifSeedOf:'],
    [SG, 'if (typeof S !== "function") throw', 'if (false) throw'],
    [SG, 'samples, joTicks }), tr = trace ? [] : null;', 'samples, joTicks: false }), tr = trace ? [] : null;'],
    [SG, 'x = ear.tick(k.r, k.e); if (tr) tr.push(k);', 'x = ear.tick(k.r, -k.e); if (tr) tr.push(k);'],
    [SG, 's0 = tryout ? SONG.seeds.tryoutGrid : SONG.seeds.grid, out = [];', 's0 = tryout ? SONG.seeds.grid : SONG.seeds.tryoutGrid, out = [];'],
    [SG, 'const j = a * G.bearingsDeg.length + c;', 'const j = c * G.distancesCm.length + a;'],
    [SG, 'samples: false }), e = bearingDeg * Math.PI / 180;', 'samples: false }), e = -bearingDeg * Math.PI / 180;'],
    [SG, 'return { j, r, bearingDeg, seed, sL: d.L, sR: d.R,', 'return { j, r, bearingDeg, seed, sL: d.R, sR: d.L,'],
    [SG, '[s, fi[g][s] ? fi[g][s].step : null]', '[s, fi[g][s] ? fi[g][s].tick : null]'],
    // the rows, the claims, the score
    [SG, 'gfLeftFirst: l !== null && (r === null || l < r),', 'gfLeftFirst: l !== null && (r === null || l <= r),'],
    [SG, 'relayR: sp.relay.R.length > 0,', 'relayR: sp.relay.R.length > 1,'],
    [SG, 'vpn1: any(sp.vpn1),', 'vpn1: sp.vpn1.L.length > 0,'],
    [SG, 'pc1: any(sp.pc1),', 'pc1: sp.pc1.L.length + sp.pc1.R.length > 0,'],
    [SG, 'gfAt = at0.filter((c) => c.counts.gf.L > 0)', 'gfAt = at0.filter((c) => c.counts.gf.L > 3)'],
    [SG, 'at0.filter((c) => c.r > farthest && c.counts.relay.L > 0)', 'at0.filter((c) => c.r >= farthest && c.counts.relay.L > 0)'],
    [SG, 'const at0 = grid.filter((c) => c.bearingDeg === 0)', 'const at0 = grid.filter((c) => c.bearingDeg <= 0)'],
    [SG, 'HEARS: counts.hears >= B.hears,', 'HEARS: counts.hears > B.hears,'],
    [SG, 'SAFE: counts.safe >= B.safe,', 'SAFE: counts.safe > B.safe,'],
    [SG, '"GF-LEFT": counts.gfLeftFirst === counts.gfDays,', '"GF-LEFT": counts.gfLeftFirst > 0 && counts.gfLeftFirst === counts.gfDays,'],
    [SG, '"RIGHT-QUIET": counts.relayR === 0,', '"RIGHT-QUIET": counts.relayR <= 1,'],
    [SG, 'VPN1: counts.vpn1 >= B.vpn1,', 'VPN1: counts.vpn1 > B.vpn1,'],
    [SG, '"PC1-QUIET": counts.pc1Quiet >= B.pc1Quiet,', '"PC1-QUIET": counts.pc1Quiet > B.pc1Quiet,'],
    [SG, '"DNA02-QUIET": counts.dna02Quiet >= B.dna02Quiet,', '"DNA02-QUIET": counts.dna02Quiet > B.dna02Quiet,'],
    [SG, '"A1-QUIET": counts.a1Quiet >= B.a1Quiet };', '"A1-QUIET": counts.a1Quiet > B.a1Quiet };'],
    [SG, 'PAGE: page === true,', 'PAGE: true,'],
    [SG, '"D3-SONG": d3 === true,', '"D3-SONG": true,'],
    [SG, 'if (!(rows.NET === true && rows["CHASE-SAME"] === true)) return', 'if (!(rows.NET === true)) return'],
    [SG, 'HEARD: held(C2.HEARD) ? "SUPPORTED"', 'HEARD: held(C2.SAFE) ? "SUPPORTED"'],
    [SG, 'keys = claims.weighed ? [...ROWS, "HEARD"] : [...SONG.registration.integrity];', 'keys = claims.weighed ? [...ROWS] : [...SONG.registration.integrity];'],
    [SG, '(k === "HEARD" ? claims.HEARD === "SUPPORTED" : rows[k] === true)', '(k === "HEARD" ? claims.SAFE === "SUPPORTED" : rows[k] === true)'],
    [SG, 'score: keys.reduce((a, k) => a + each[k], 0) / keys.length', 'score: keys.reduce((a, k) => a + each[k], 0) / 14'],
    // flyDaySongShow: the hashes and the kit
    [SS, 'let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }', 'let at = 0; for (const p of parts) { all.set(p, 0); at += p.length; }'],
    [SS, 'if (!r.ok) throw new Error(`flyDaySongShow.songKitOf:', 'if (false) throw new Error(`flyDaySongShow.songKitOf:'],
    [SS, 'url = "/" + SG.SONG.circuit.file', 'url = SG.SONG.circuit.file'],
    [SS, 'sha256 = await sha256Of([bytes])', 'sha256 = await sha256Of([bytes.subarray(1)])'],
    // the panel
    [SS, 'ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, W, H);', 'ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, W, H / 2);'],
    [SS, 'L: "#ffd166", R: "#8fd0ff", gf: "#ef6f8f"', 'L: "#ffd167", R: "#8fd0ff", gf: "#ef6f8f"'],
    [SS, 'if (drawn === 0) frame();', 'frame();'],
    [SS, 'for (let t = drawn; t < hist.length; t++) {', 'for (let t = 0; t < hist.length; t++) {'],
    [SS, 'const h = (n) => Math.min(top.joH, n);', 'const h = (n) => n;'],
    [SS, 'if (s === "none") continue;', 'if (s === "R") continue;'],
    [SS, 'marked = true; ctx.fillStyle = COL.gf;', 'marked = false; ctx.fillStyle = COL.gf;'],
    [SS, 'if (g === "gf" && !marked) {', 'if (g === "relay" && !marked) {'],
    [SS, 'X0 = 58, x = (t) => X0 + (t + 0.5) * (W - X0 - 4) / ticks;', 'X0 = 58, x = (t) => X0 + t * (W - X0 - 4) / ticks;'],
    [SS, 'joText: 58, jo: 82', 'joText: 46, jo: 82'],
    [SS, 'jo: 82, joH: 14, raster: 110 }', 'jo: 82, joH: 14, raster: 96 }'],
    [SS, 'jo: 82, joH: 14, raster: 110 }', 'jo: 64, joH: 14, raster: 110 }'],
    // the song for the chase act
    [SS, 'ear = new SG.Ear(model, { seed: lifSeed, ticks', 'ear = new SG.Ear(model, { seed: lifSeed + 1, ticks'],
    [SS, 'if (panel) panel.push(x); share = now() - t1; },', 'if (panel) panel.push(x); share = 0; },'],
    [SS, 'drawn(drew, t0) { if (drew && panel) {', 'drawn(drew, t0) { if (panel) {'],
    [SS, 'song.push(share); whole.push(now() - t0);', 'song.push(share); whole.push(now() - t0 - share);'],
    [SS, 'samples: await sha256Of(bytes) };', 'samples: await sha256Of(bytes.slice(0, 1)) };'],
    [SS, 'R: ear.audio.R.subarray(0, ear.t * SG.TIMING.samplesPerTick) }', 'R: ear.audio.L.subarray(0, ear.t * SG.TIMING.samplesPerTick) }'],
    [SS, 'if (!model || !model.net) throw new Error("flyDaySongShow.songOf:', 'if (!model) throw new Error("flyDaySongShow.songOf:'],
    // the words and the sound
    [SS, 'the relay ${n("relay", "L")} left and ${n("relay", "R")} right spikes', 'the relay ${n("relay", "R")} left and ${n("relay", "L")} right spikes'],
    [SS, 'pC1 ${n("pc1", "L") + n("pc1", "R") + n("pc1", "none")}', 'pC1 ${n("pc1", "L") + n("pc1", "R")}'],
    [SS, 'the samples\' sha256 ${rec.samples.slice(0, 12)}...', 'the samples\' sha256 ${rec.samples.slice(0, 10)}...'],
    [SS, 'if (!rec || !rec.song) return "";', 'if (!rec) return "";'],
    [SS, 'buf.copyToChannel(audio.L, 0); buf.copyToChannel(audio.R, 1);', 'buf.copyToChannel(audio.L, 1); buf.copyToChannel(audio.R, 0);'],
    [SS, 'src.onended = () => { ctx.close(); };', 'src.onended = () => {};'],
    [SS, 'new AudioContextClass({ sampleRate: SG.SONG.audioHz })', 'new AudioContextClass()'],
    [SS, 'if (!AudioContextClass) throw', 'if (false) throw'],
    [SS, 'if (!audio || !audio.L || !audio.L.length) throw', 'if (!audio || !audio.L) throw'],
    // the song in the page's chase, the CPU day and the card's day
    [CP, 'const ear = song ? song.life(seed) : null;', 'const ear = song ? song.life(seed + 1) : null;'],
    [CP, '            if (ear) ear.hear(k);\n', '            if (ear && life.tick > 1) ear.hear(k);\n'],
    [CP, 'if (ear) ear.drawn(!!g && (life.tick % every === 0 || life.done), t0);', 'if (ear) ear.drawn(!!g, t0);'],
    [CP, 'life.done), t0);', 'life.done), now());'],
    [CP, 'Object.assign(rec, { lifSeed: s.lifSeed, song: s.song, samples: s.samples });', 'Object.assign(rec, { lifSeed: s.lifSeed, song: s.song });'],
    [CP, 'Object.defineProperty(rec, "audio", { value: s.audio, enumerable: false });', 'Object.defineProperty(rec, "audio", { value: s.audio, enumerable: true });'],
    [CP, 'lib: given = null, song = null } = {}) {', 'lib: given = null, song: _song = null } = {}) { const song = null;'],
    [WP, 'lives: [s.chase], canvases, pace, stop, now, lib, song });', 'lives: [s.chase], canvases, pace, stop, now, lib });'],
    [WP, 'now = () => performance.now(), song = null,\n    follow = null }) {', 'now = () => performance.now(), song: _s = null,\n    follow = null }) { const song = null;'],
    [CD, 'eyes = "one", both = null, song = null,\n    follow = null } = {}) {', 'eyes = "one", both = null, song: _s = null,\n    follow = null } = {}) { const song = null;'],
    // the runner
    [RN, '"brain/rl/odorEnv.mjs", "tools/flyDaySongRun.mjs", SG.SONG.circuit.file]);', '"brain/rl/odorEnv.mjs", "tools/flyDaySongRun.mjs"]);'],
    [RN, 'createHash("sha256").update(read(m)).digest("hex")]));', 'createHash("sha1").update(read(m)).digest("hex")]));'],
    [RN, 'h.update(b[0]); h.update(b[1]);', 'h.update(b[0]);'],
    [RN, 'full = tryout ? 2 : SG.SONG.fullDays', 'full = tryout ? 3 : SG.SONG.fullDays'],
    [RN, 'lifSeed: SG.lifSeedOf(lives[k]), full: k < full });', 'lifSeed: SG.lifSeedOf(lives[k]), full: k <= full });'],
    [RN, 'chase: { seed, scores: r.scores, ...(full ? { trace: r.trace } : {}) }', 'chase: { seed, scores: r.scores, ...({ trace: r.trace }) }'],
    [RN, '{ kind: "grid", ...SG.runGridCase(M.model, job) }', '{ kind: "grid", ...SG.runGridCase(M.model, { ...job, ticks: 50 }) }'],
    [RN, 'if (got.has(kk)) throw', 'if (false) throw'],
    [RN, 'if (got.size !== jobs.length) throw', 'if (false) throw'],
    [RN, 'if (sha !== SG.SONG.circuit.sha256) throw', 'if (false) throw'],
    [RN, 'tryout === registered ||', 'tryout && registered ||'],
    [RN, '!(Number.isInteger(workers) && workers >= 1)', '!(workers >= 1)'],
    [RN, '!known.has(x))) return { ok: false };', '!known.has(x) && false)) return { ok: false };'],
    [RN, 'if (i % k === w) { process.send(runJob(jobs[i], M)); n++; }', 'if (i % k === w && i > 0) { process.send(runJob(jobs[i], M)); n++; }'],
    [RN, 'registration: SG.SONG.registration, path: "node", tryout, modules,', 'registration: SG.SONG.registration, path: "nodes", tryout, modules,'],
    [RN, 'circuit: { path: SG.SONG.circuit.file, sha256: M.sha }, net:', 'circuit: { path: SG.SONG.circuit.file, sha256: SG.SONG.circuit.sha256 }, net:'],
    [RN, 'S: L.chaseLibOf([]).S, sha: c.sha };', 'S: L.chaseLibOf([0]).S, sha: c.sha };'],
    // the reader: the files' checks
    [AG, 'units: Object.freeze({ R: 57, L: 58 }),', 'units: Object.freeze({ R: 57, L: 57 }),'],
    [AG, '![...s.sL, ...s.sR].every((x) => Math.fround(x) === x)', '![...s.sL].every((x) => Math.fround(x) === x)'],
    [AG, 'if (full ? !okJoTicks(s.joTicks, TICKS) : s.joTicks !== null)', 'if (full ? !okJoTicks(s.joTicks, TICKS) : false)'],
    [AG, '(i === 0 || x[1] >= a[i - 1][1])', '(i === 0 || true)'],
    [AG, 'x[1] >= 0 && x[1] < steps', 'x[1] >= 0 && x[1] <= steps'],
    [AG, 'fi[g][s].tick === Math.floor(fi[g][s].step / X.stepsPerTick)', 'fi[g][s].tick >= 0'],
    [AG, 'fin(fi[g][s].r) && fin(fi[g][s].e)', 'fin(fi[g][s].e)'],
    [AG, 'int(jo[s][g]) && jo[s][g] >= 0', 'int(jo[s][g])'],
    [AG, 'jt[s].joA.every(int) && jt[s].joB.every(int)', 'jt[s].joA.every(int)'],
    [AG, 'if (N.tryout !== false) bad.push', 'if (N.tryout !== false && false) bad.push'],
    [AG, 'MODULES.some((m) => !hex64(N.modules[m]))', 'MODULES.slice(4).some((m) => !hex64(N.modules[m]))'],
    [AG, 'd.lifSeed === X.seeds.day + X.seeds.stride * k && d.full', 'd.lifSeed > 0 && d.full'],
    [AG, 'd.full === (k < X.fullDays)', 'd.full === (k <= X.fullDays)'],
    [AG, ': d.chase.trace === undefined)', ': true)'],
    [AG, 'd.seed === C.DAY_CHASE.lives[k] && d.lifSeed', 'd.seed > 0 && d.lifSeed'],
    [AG, 'c.bearingDeg === w.bearingDeg && c.seed === w.seed', 'c.bearingDeg === w.bearingDeg'],
    [AG, 'if (P.device !== null) bad.push', 'if (P.device === "x") bad.push'],
    [AG, 'if (!P.circuit || P.circuit.sha256 !== want.sha256)', 'if (!P.circuit)'],
    [AG, 'if (!Array.isArray(P.pageErrors) || P.pageErrors.length)', 'if (!Array.isArray(P.pageErrors))'],
    [AG, 'd.eye === "cpu" && d.eyes === "both" && d.early === false', 'd.eyes === "both" && d.early === false'],
    [AG, 'songOk(d.chase.song, true).ok && msOk(d.chase.song.ms)', 'songOk(d.chase.song, false).ok && msOk(d.chase.song.ms)'],
    [AG, 'numList(m.whole, TICKS, 0) && numList(m.song, TICKS, 0)', 'numList(m.whole, TICKS, 0)'],
    [AG, 'SEEDS.every((f) => a[f] === b[f])', 'SEEDS.slice(0, 1).every((f) => a[f] === b[f])'],
    // the reader: the rows the files carry
    [AG, 'const inhib = nt.get(a) === "gaba" || nt.get(a) === "glutamate",', 'const inhib = nt.get(a) === "gaba",'],
    [AG, 'if (ids[net.pre[e]] !== a || ids[net.post[e]] !== b || net.cnt[e] !== want)', 'if (ids[net.pre[e]] !== a || net.cnt[e] !== want)'],
    [AG, 'if (!fetchRecord || !fetchRecord.circuit || fetchRecord.circuit.sha256 !== sha)', 'if (!fetchRecord)'],
    [AG, 'if (!node || !node.circuit || node.circuit.sha256 !== sha)', 'if (!node)'],
    [AG, 'if (Ns.length !== want.cells)', 'if (false && Ns.length !== want.cells)'],
    [AG, 'if (net.n !== Ns.length || J(net.ids) !== J(Ns.map((x) => x.bodyId)))', 'if (net.n !== Ns.length)'],
    [AG, 'for (const f of SEVEN) if (!Object.is(t.chase[f], d.chase.scores[f]))', 'for (const f of SEVEN.slice(0, 6)) if (!Object.is(t.chase[f], d.chase.scores[f]))'],
    [AG, 'if (k < X.stage10Full) {', 'if (k < X.stage10Full - 1) {'],
    [AG, 'if (!t || !t.seeds || t.seeds.chase !== d.seed || !t.chase)', 'if (!t || !t.seeds || !t.chase)'],
    [AG, 'if (J(s.sR) !== J(ns.sR)) miss.push("s_R");', 'if (false) miss.push("s_R");'],
    [AG, 'if (J(s.jo) !== J(ns.jo) || J(s.joTicks) !== J(ns.joTicks))', 'if (J(s.jo) !== J(ns.jo))'],
    [AG, 'if (d.chase.samples !== n.samples) miss.push', 'if (false) miss.push'],
    [AG, 'if (!c1.held) miss.push("the chase (C1\')");', 'if (false) miss.push("the chase (C1\')");'],
    [AG, 'return { held: days.length === X.bounds.pageDays && days.every((x) => x.held), days };', 'return { held: days.every((x) => x.held), days };'],
    [AG, 'held: s.n > 0 && s.median <= bounds.tickMedianMs', 'held: s.n > 0 && s.median < bounds.tickMedianMs'],
    [AG, 'const s = stats(page.days.flatMap((d) => d.chase.song.ms.whole));', 'const s = stats(page.days.flatMap((d) => d.chase.song.ms.song));'],
    [AG, 'p95: nearestRank(a, 0.95), max', 'p95: nearestRank(a, 0.96), max'],
    // the reader: the read and its lines
    [AG, 'if (!ni.ok || !pi.ok) {', 'if (!ni.ok) {'],
    [AG, '(either side): ${K.hears} of ${K.days}', '(either side): ${K.safe} of ${K.days}'],
    [AG, 'the right relay (${node.cells.relay.R} cells)', 'the right relay (${node.cells.relay.L} cells)'],
    [AG, 'for (const c of node.grid) lines.push(', 'for (const c of node.grid.slice(1)) lines.push('],
    [AG, 'const [nodePath, pagePath] = process.argv.slice(2);', 'const [nodePath, pagePath] = process.argv.slice(3);'],
    [AG, 'fetchRecord: JSON.parse(rd(X.circuit.fetch).toString("utf8")), modulesNow', 'fetchRecord: null, modulesNow'],
    [AG, 'MODULES.filter((m) => sha256(read(m)) !== (node.modules || {})[m])', 'MODULES.filter((m) => sha256(read(m)) === (node.modules || {})[m])'],
    [AG, 'lines.push(`THE CLAIMS (22.3): HEARD ${claims.HEARD}; SAFE ${claims.SAFE}`);', 'lines.push(`THE CLAIMS (22.3): HEARD ${claims.SAFE}; SAFE ${claims.SAFE}`);'],
    // the command (a scripted page in the gate: these never reach a browser)
    [CMD, 'if (stage !== "12b")   // stage 12b (section 22) is accepted here too', 'if (stage !== "12c")   // stage 12b (section 22) is accepted here too'],
    [CMD, 'if (stage === "12b" && lead !== null) return bad(', 'if (false && lead !== null) return bad('],
    [CMD, 'if (stage === "12b" && v["--size"] !== undefined) return bad(', 'if (false) return bad('],
    [CMD, 'if (stage === "12b" && flags.has("--hardware")) return bad(', 'if (stage === "12b" && false) return bad('],
    [CMD, 'sk = await SS.songKitOf({ url: "/" + a.files.ear });', 'sk = await SS.songKitOf({ url: "/" + a.files.circuit });'],
    [CMD, 'song = SS.songOf({ model: sk.model, canvas: canvas(480, 280) })', 'song = SS.songOf({ model: sk.model, canvas: canvas(480, 200) })'],
    [CMD, 'circuit: { path: a.files.ear, sha256: sk.sha256, cells: sk.model.n, edges: sk.model.E } }', 'circuit: { path: a.files.ear, sha256: sk.sha256, cells: sk.model.E, edges: sk.model.E } }'],
    [CMD, 'const T = TRY10.days.slice(0, 2);', 'const T = TRY10.days.slice(1, 3);'],
    [CMD, 'seeds: T.map((x) => ({ ...x.seeds })), middleAt', 'seeds: T.map((x) => x.seeds), middleAt'],
    [CMD, '{ days: SG.SONG.pageDays.slice(), seeds: null,', '{ days: SG.SONG.pageDays, seeds: null,'],
    [CMD, 'if (!tryout && (lesions !== null || days !== null)) throw new Error("flyDay --stage 12b:', 'if (false) throw new Error("flyDay --stage 12b:'],
    [CMD, 'circuit: ES.ESCAPE.files.circuit, ear: SG.SONG.circuit.file }', 'circuit: ES.ESCAPE.files.circuit, ear: SG.SONG.circuit.fetch }'],
    [CMD, 'files, units: uR.map(xy), unitsL: uL.map(xy), weights: w } });', 'files, units: uR.map(xy), unitsL: uR.map(xy), weights: w } });'],
    [CMD, 'registration: SG.SONG.registration, path: "page", tryout, device: null,', 'registration: SG.SONG.registration, path: "pages", tryout, device: null,'],
    [CMD, 'readouts: got.readouts || null, circuit: got.circuit || null, days: got.days,', 'readouts: got.readouts || null, circuit: null, days: got.days,'],
    [CMD, 'if (r.skipped && o.opts.stage === "12b") { io.err(', 'if (r.skipped && o.opts.stage === "12c") { io.err('],
    [CMD, 'page days with both eyes on the CPU and the song in the chase${', 'page days with both eyes on the CPU${'],
    // fly-day.html (its text, pinned by the pure gate's section 12; the page gate's 2l plays it)
    [HTML, 'eyes: "both", both, song, onAct: (act) =>', 'eyes: "both", both, onAct: (act) =>'],
    [HTML, 'keyCheck: false, onAct, song })', 'keyCheck: false, onAct })'],
    [HTML, 'stop: () => stopped, onAct, song });', 'stop: () => stopped, onAct });'],
    [HTML, 'daySummary(rb) + heard(rb.chase);', 'daySummary(rb);'],
    [HTML, 'daySummary(rs) + heard(rs.chase);', 'daySummary(rs);'],
    [HTML, 'import * as SS from "/brain/flyDaySongShow.mjs";', 'import * as SS from "/brain/flyDaySongShow.mjs?v";'],
    [HTML, "The ear's Giant\n       Fiber is drawn and not wired", "The ear's Giant\n       Fiber is drawn"],
    [HTML, "the left\n       one strongest along an axis 45 degrees to the right of straight ahead and the right one along 45 degrees to the left,", "each\n       strongest 45 degrees to its own side,"],
];
// the page's side (fly-day.html's song in Chromium with no device, the command's page script, the CPU day's song), against the page gate's stage-12b sections. None touches Stop, the pace, the day's
// morning, the chase act's life, or a try-out's days or seeds.
export const PAGE_MUTANTS = [
    [HTML, 'for (const id of ["h-ear", "ear", "songText", "songStrip", "listen"]) el(id).style.display', 'for (const id of ["h-ear", "ear", "songText", "songStrip"]) el(id).style.display'],
    [HTML, 'const sing = (a === "chase" && el("chaseSong").checked) || (a === "day" && el("daySong").checked);', 'const sing = (a === "chase" && el("chaseSong").checked) || a === "day";'],
    [HTML, 'el("chaseSong").onchange = showAct; el("daySong").onchange', 'el("chaseSong").onchange = null; el("daySong").onchange'],
    [HTML, 'const song = el("chaseSong").checked ? await songOfPage() : null;', 'const song = null;'],
    [HTML, 'const song = el("daySong").checked ? await songOfPage() : null;', 'const song = null;'],
    [HTML, 'if (x && x.audio) { sound = x.audio; el("listen").disabled = false; }', 'if (x && x.audio) { sound = x.audio; }'],
    [HTML, 'playing = SS.playSound(sound);', 'playing = SS.playSound(null);'],
    [HTML, 'if (playing) { try { playing.stop(); }', 'if (false) { try { playing.stop(); }'],
    [HTML, 'return SS.songOf({ model: songKit.model, canvas: el("ear") });', 'return SS.songOf({ model: songKit.model, canvas: null });'],
    [HTML, 'if (!songKit) songKit = await SS.songKitOf();', 'if (!songKit) songKit = await SS.songKitOf({ url: "/vendor/male-cns/ear-circuit.json?x" });'],
    [HTML, 'el("songStrip").textContent = "The hearing (stage 12b): " + SG.SONG.strip;', 'el("songStrip").textContent = "The hearing (stage 12b): " + SG.SONG.gfMark;'],
    [HTML, '<canvas id="ear" width="480" height="280"', '<canvas id="ear" width="480" height="200"'],
    [HTML, '<input id="daySong" type="checkbox" checked style="width:auto">', '<input id="daySong" type="checkbox" style="width:auto">'],
    [HTML, '<input id="chaseSong" type="checkbox" checked style="width:auto">', '<input id="chaseSong" type="checkbox" style="width:auto">'],
    [HTML, '  stats.textContent += heard(x);   // stopped early too', '  stats.textContent += "";   // stopped early too'],
    [HTML, 'el("listen").disabled = !sound;', 'el("listen").disabled = false;'],
    [HTML, "to the right of straight ahead and the right one along 45 degrees to the left,", "to the left of straight ahead and the right one along 45 degrees to the right,"],
    [CP, 'Object.defineProperty(rec, "audio", { value: s.audio, enumerable: false });', 'Object.defineProperty(rec, "audio", { value: null, enumerable: false });'],
    [CD, 'lives: [s.chase], canvases, pace, stop, now, lib, song });', 'lives: [s.chase], canvases, pace, stop, now, lib });'],
    [CMD, 'out.push(await CPU.dayOnCpu({ eyes: "both", both, song, units: a.units,', 'out.push(await CPU.dayOnCpu({ eyes: "both", both, units: a.units,'],
    [SS, 'ear = new SG.Ear(model, { seed: lifSeed, ticks', 'ear = new SG.Ear(model, { seed: lifSeed + 1, ticks'],   // node's side takes its LIF seeds from flyDaySong itself
    [HTML, '  stats.textContent += heard(x);   // stopped early too', '  if (!x.early) stats.textContent += heard(x);   // stopped early too'],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const lists = process.argv.includes("--page") ? ["page"] : process.argv.includes("--pure") ? ["pure"] : ["pure", "page"];
const lastLine = (r) => ((r.stdout || "").trim().split("\n").filter((l) => /checks pass|FAIL/.test(l)).slice(-1)[0] || "").trim().slice(0, 160);
const runOf = (which) => () => spawnSync(process.execPath, which === "pure" ? [GATE] : [PAGE, "--12b-only"], { cwd: ENG, encoding: "utf8", timeout: which === "pure" ? 600000 : 1800000 });
let green = 0, missing = 0, ran = 0, skipped = 0, stalled = 0;
const pageWhy = lists.includes("page") && !dry ? (await import("./ship/webgpuHarness.mjs")).webgpuSkipReason() : null;
for (const which of lists) {
    const list = which === "pure" ? MUTANTS : PAGE_MUTANTS, run = runOf(which), tag = which === "pure" ? "M" : "P";
    if (!dry && !(which === "page" && pageWhy)) {
        const g0 = run();
        if (g0.status !== 0) { console.log(`  THE ${which.toUpperCase()} GATE IS RED UNMUTATED (${g0.status === null ? g0.signal || "no status" : "exit " + g0.status}): no mutant is counted   ${lastLine(g0)}`); process.exit(1); }
        console.log(`  the ${which} gate unmutated: green   ${lastLine(g0)}`);
    }
    list.forEach(([rel, from, to], i) => {
        const id = `${which === "pure" ? "" : "P"}${i + 1}`;
        if (only && !only.has(id)) return;
        if (part && i % part[1] !== part[0] - 1) return;
        ran++;
        const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
        if (count !== 1) { missing++; console.log(`  ${tag}${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
        if (dry) return;
        if (which === "page" && pageWhy) { skipped++; console.log(`  ${tag}${i + 1}  SKIPPED (no browser page here: ${pageWhy})`); return; }
        fs.writeFileSync(f, orig.replace(from, () => to));
        try {
            // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep, so a slow gate is never taken for a caught mutant
            const r = run(), stall = r.status === null, red = !stall && r.status !== 0;
            if (stall) stalled++; else if (!red) green++;
            console.log(`  ${tag}${i + 1}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || lastLine(r)).slice(0, 160)}`);
        } finally { fs.writeFileSync(f, orig); }
    });
}
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gates were not run)`
    : `\n${ran - green - missing - skipped - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed), ${skipped} skipped (no browser)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
