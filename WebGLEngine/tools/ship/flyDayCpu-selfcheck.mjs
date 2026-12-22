// WebGLEngine/tools/ship/flyDayCpu-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 6 (brain/FLY_DAY_DEMO_WIP.md section 14): brain/flyDayCpuEye.mjs (the CPU eye against the
// answer key, bit for bit, on random and edge scenes; its refusals; the flights), brain/flyDayCpuPage.mjs (the act in node, its page's own key, its text), the node runner tools/flyDayCpuRun.mjs (its
// pure parts, one try-out flight against a second CPU eye, a scripted key that differs), the reader tools/flyDayStage6Agg.mjs (scripted files), tools/ship/flyDay.mjs --stage 6 (a scripted page) and
// fly-day.html's eye switch (its text). No browser: the page is tools/ship/flyDayRun-selfcheck.mjs's. EVERY FLIGHT RUN HERE IS ON A TRY-OUT SEED (81 to 85): nothing here runs a registered flight.
// SABOTAGE LOG: tools/flyDayCpuSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const athrows = async (fn, re) => { try { await fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const bitEq = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const Cpu = await import("../../brain/flyDayCpuEye.mjs");
const PG = await import("../../brain/flyDayCpuPage.mjs");
const St = await import("../../brain/flyDayStealth.mjs");
const D = await import("../../brain/flyDay.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const RUN = await import("../flyDayCpuRun.mjs");
const AG = await import("../flyDayStage6Agg.mjs");
const A1 = await import("../flyDayStage1Agg.mjs");
const X = await import("./flyDay.mjs");
const { loadUnits } = await import("./flyEyeLattice.mjs");
const NOTE = fs.readFileSync(path.join(ENG, "brain/FLY_DAY_DEMO_WIP.md"), "utf8"), S14 = NOTE.slice(NOTE.indexOf("## 14. STAGE 6 REGISTRATION"));
const C = Cpu.CPU_EYE, EYE = F.makeEye(), DEG = Math.PI / 180, UNITS = loadUnits("R"), UXY = UNITS.map((u) => ({ x: u.x, y: u.y }));
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const t0 = performance.now(), CPU = Cpu.makeCpuEye(EYE), buildMs = performance.now() - t0;
let ACT_MP83 = null;   // section 3's act on MOVING PASS 83 (a try-out), for section 4's runner

sec("1. the registered constants (14.2 and 14.3) against the text, and the flights");
{
    ok("the seeds 71 to 80, the try-outs 81 to 85, the probes' throwaway 66, 67 to 70 unused", eq(C.seeds, range(71, 80)) && eq(C.tryoutSeeds, range(81, 85)) && C.throwaway === 66 && eq(C.unused, range(67, 70))
        && S14.includes("seeds 71 to 80, in stage 5's order: 90 flights") && S14.includes("The try-outs are seeds 81 to 85. Seed 66 is the probes' throwaway, and 67 to 70 are not used."));
    const used = [...D.DAY_THREAT.seeds, ...D.DAY_THREAT.seeds1b, ...St.STEALTH.seeds, ...St.STEALTH.tryout, St.STEALTH.throwaway], mine = [...C.seeds, ...C.tryoutSeeds, C.throwaway, ...C.unused];
    ok("no stage-6 seed is stage 1's, stage 1b's or stage 5's (flyDay.DAY_THREAT, flyDayStealth.STEALTH)", !mine.some((s) => used.includes(s)) && used.length === 36);
    ok("the panorama is stage 1's key path, 512 x 256 at ss 2; the margin 0.02 radians", eq(C.pano, { width: 512, height: 256, ss: 2 }) && C.pano === St.STEALTH.keyPano && C.margin === 0.02
        && S14.includes("512 × 256 at ss 2") && S14.includes("+ 0.02 radians of the ball's centre direction"));
    ok("stage 5's arms and kinds, the sky lead, the takeoff on, every 10th frame stored", eq(C.arms, ["plain", "static", "moving"]) && eq(C.kinds, ["loom", "recede", "pass"]) && C.lead === "sky" && C.takeoff === true && C.storeEvery === 10
        && S14.includes("stage 1b's sky lead") && S14.includes("every flight's every 10th frame from the end of the lead (k = 50, 60, ...) and its takeoff frame"));
    ok("D3-CPU's bounds are stage 1's D3 (flyDayStage1Agg.STAGE1)", eq(C.d3, A1.STAGE1.d3) && C.d3.median === 16.7 && C.d3.p95 === 33 && S14.includes("Median ≤ 16.7 ms and p95 ≤ 33 ms"));
    ok("the registration: section 14 of the note, rows GF, EXACT, EXACT-PAGE, D3-CPU, SAME, D1-SAME", eq(C.registration, { note: "brain/FLY_DAY_DEMO_WIP.md", section: 14, rows: ["GF", "EXACT", "EXACT-PAGE", "D3-CPU", "SAME", "D1-SAME"] })
        && ["| **GF** (integrity) |", "| **EXACT** |", "| **EXACT-PAGE** |", "| **D3-CPU** |", "| SAME |", "| D1-SAME |"].every((s) => S14.includes(s)));
    const reg = Cpu.flights6Of(false), want = ["plain", "static", "moving"].flatMap((arm) => ["loom", "recede", "pass"].flatMap((kind) => range(71, 80).map((seed) => ({ arm, kind, seed }))));
    ok("the 90 registered flights in stage 5's order (arm, then kind, seeds ascending)", eq(reg, want) && reg.length === 90 && eq(PG.registeredFlights6(), want));
    const tr = Cpu.flights6Of(true);
    ok("the try-out: four flights on the try-out seeds, every arm and every kind among them, none registered", tr.length === 4 && tr.every((f) => C.tryoutSeeds.includes(f.seed)) && C.arms.every((a) => tr.some((f) => f.arm === a))
        && C.kinds.every((k) => tr.some((f) => f.kind === k)) && !tr.some((f) => C.seeds.includes(f.seed)));
}

sec("2. the CPU eye against the answer key (flyEngineView.keyEyeView, flyDayStealth.keyEyeStriped), bit for bit");
{
    ok("it is built for the eye's 757 cells, in a fraction of a second", CPU.n === 757 && EYE.n === 757 && buildMs < 5000, `${buildMs.toFixed(0)} ms`);
    ok("the largest centre-to-sub-sample angle is measured: 0.2486 degrees at 512 x 256, ss 2", Math.abs(CPU.maxOff / DEG - 0.2486) < 0.0005, `${(CPU.maxOff / DEG).toFixed(5)} deg`);
    {   // no pixel's sub-sample lies farther from its centre than maxOff (an independent sample, flyEyeView.dirOf directly)
        const r = mulberry(5), dAz = 360 / 512, dEl = 180 / 256; let worst = 0;
        for (let i = 0; i < 400; i++) { const c = Math.floor(r() * 512), rr = Math.floor(r() * 256), m = F.dirOf(-180 + (c + 0.5) * dAz, 90 - (rr + 0.5) * dEl);
            for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) worst = Math.max(worst, F.angleDeg(m, F.dirOf(-180 + (c + (a + 0.5) / 2) * dAz, 90 - (rr + (b + 0.5) / 2) * dEl)) * DEG); }
        ok("an independent sample of 400 pixels: none of their sub-samples is farther than maxOff", worst <= CPU.maxOff + 1e-12, `${(worst / DEG).toFixed(5)} deg`);
    }
    const skyPano = F.panoramaFromFunction(512, 256, () => CPU.skyPix, 1), gd = F.gatherDetail(skyPano, EYE.dirs);
    ok("each cell's pixel list and weight sum are gatherDetail's, bit for bit", gd.pixels.every((x, k) => x === CPU.cells.pixels[k]) && bitEq(gd.weight, CPU.cells.weight));
    const P0 = V.makePose(), empty = V.makeScene({ ground: false, balls: [] }), kEmpty = V.keyEyeView(empty, P0, EYE, C.pano);
    ok("the sky's pixel is the key's: every pixel of the key's empty panorama", kEmpty.pano.data.every((v) => v === CPU.skyPix));
    ok("an empty scene: the CPU eye's values are the key's, bit for bit, with nothing traced", bitEq(CPU.view(empty, P0).values, kEmpty.values) && CPU.view(empty, P0).traced === 0);
    // random scenes: plain and striped balls at random directions and distances, from eyes moved off the start (as after a takeoff)
    const r = mulberry(14), bad = [];
    let tried = 0, changedOk = 0;
    for (let i = 0; i < 16; i++) {
        const eye = [V.FIELD.eye[0] + (r() - 0.5) * 10, V.FIELD.eye[1] + (r() - 0.5) * 10, V.FIELD.eye[2] + (r() - 0.5) * 10], P = V.makePose({ eye });
        const az = -180 + 360 * r(), el = -80 + 160 * r(), dist = i % 4 === 3 ? 100 + 900 * r() : 2 + 40 * r(), body = V.bodyAt(P, az, el, dist, 1.5, "ball");
        const striped = i % 2 === 1, scene = striped ? St.sceneOfArm(i % 4 === 1 ? "moving" : "static")(body.c, Math.floor(r() * 200), P) : D.worldScene(body.c);
        const key = striped ? St.keyEyeStriped(scene, P, EYE, C.pano) : V.keyEyeView(scene, P, EYE, C.pano), got = CPU.view(scene, P);
        tried++; if (!bitEq(got.values, key.values)) bad.push(`${striped ? "striped" : "plain"} az ${az.toFixed(0)} el ${el.toFixed(0)} d ${dist.toFixed(1)}`);
        if (got.changed === key.pano.data.filter((v) => v !== CPU.skyPix).length) changedOk++;
    }
    ok("16 random scenes (plain and striped, near and far, eyes moved): the CPU eye's values are the key's, bit for bit", bad.length === 0 && tried === 16, bad.slice(0, 3).join("; "));
    ok("on each, the pixels it changed from the sky are exactly the key panorama's pixels that are not sky", changedOk === 16, `${changedOk} of 16`);
    // the edges: the panorama's seam behind the fly, the poles, a near ball, the eye inside the ball, a ball 1000 cm away, the hidden ball of the sky lead
    const edges = [["the seam (azimuth 180)", 180, 0, 8], ["the seam, just past it", -179.8, 3, 6], ["the zenith", 0, 89.9, 6], ["the nadir", 30, -89.9, 6], ["near (r / d = 0.94)", 40, 10, 1.6], ["1000 cm away", -120, 0, 1000]];
    const eb = []; let inEvery = false;
    for (const [what, az, el, dist] of edges) { const body = V.bodyAt(P0, az, el, dist, 1.5, "ball"), sc = D.worldScene(body.c); if (!bitEq(CPU.view(sc, P0).values, V.keyEyeView(sc, P0, EYE, C.pano).values)) eb.push(what); }
    { const sc = St.sceneOfArm("moving")(V.bodyAt(P0, 170, 0, 5, 1.5).c, 37, P0); if (!bitEq(CPU.view(sc, P0).values, St.keyEyeStriped(sc, P0, EYE, C.pano).values)) eb.push("striped across the seam"); }
    { const inside = D.worldScene([P0.eye[0] + 0.5, P0.eye[1], P0.eye[2]]), g = CPU.view(inside, P0); inEvery = g.traced === 512 * 256; if (!bitEq(g.values, V.keyEyeView(inside, P0, EYE, C.pano).values)) eb.push("the eye inside the ball"); }
    ok("the edges: the seam, the poles, a near ball, a far one, a striped ball across the seam, the eye inside the ball: bit-equal", eb.length === 0, eb.join(", "));
    ok("the eye inside a ball traces every pixel", inEvery);
    {   // the lead's hidden ball (DAY_THREAT.hide) and the try-out LOOM's first frame after the lead, by the flight's own path
        const p = D.threatPath(D.threatSpec("loom", 81), V.makePose(), "sky"), s0 = D.worldScene(p.centres[0]), s1 = D.worldScene(p.centres[p.leadFrames]);
        ok("the sky lead's hidden ball and the try-out LOOM's first frame after it: bit-equal", bitEq(CPU.view(s0, P0).values, V.keyEyeView(s0, P0, EYE, C.pano).values) && bitEq(CPU.view(s1, P0).values, V.keyEyeView(s1, P0, EYE, C.pano).values));
    }
    {   // other panoramas: the code is the key's at any size
        const small = Cpu.makeCpuEye(EYE, { width: 64, height: 32, ss: 1 }), odd = Cpu.makeCpuEye(EYE, { width: 96, height: 48, ss: 3 }), body = V.bodyAt(P0, 50, 5, 6, 1.5).c, sc = D.worldScene(body);
        ok("at 64 x 32 ss 1 and 96 x 48 ss 3 it is keyEyeView at that size, bit for bit", bitEq(small.view(sc, P0).values, V.keyEyeView(sc, P0, EYE, { width: 64, height: 32, ss: 1 }).values)
            && bitEq(odd.view(sc, P0).values, V.keyEyeView(sc, P0, EYE, { width: 96, height: 48, ss: 3 }).values));
    }
    {   // each call's values are its own array; a frame does not leak into the next
        const a = V.bodyAt(P0, 60, 0, 4, 1.5).c, v1 = CPU.view(D.worldScene(a), P0).values, keep = Float64Array.from(v1), v2 = CPU.view(empty, P0).values;
        ok("each view returns a new array, and the next frame starts from the sky again", v1 !== v2 && bitEq(v1, keep) && bitEq(v2, kEmpty.values));
    }
    ok("keyValuesFor: keyEyeStriped for a striped ball, keyEyeView otherwise", (() => { const sm = { width: 64, height: 32, ss: 1 }, c = V.bodyAt(P0, 55, 0, 5, 1.5).c, sp = St.sceneOfArm("moving")(c, 12, P0), pl = D.worldScene(c);
        return bitEq(Cpu.keyValuesFor(sp, P0, EYE, sm), St.keyEyeStriped(sp, P0, EYE, sm).values) && bitEq(Cpu.keyValuesFor(pl, P0, EYE, sm), V.keyEyeView(pl, P0, EYE, sm).values) && !bitEq(Cpu.keyValuesFor(sp, P0, EYE, sm), Cpu.keyValuesFor(pl, P0, EYE, sm)); })());
    ok("refusals: the ground on, two balls, a radius that is not positive, no pose", throws(() => CPU.view(V.makeScene({ ground: true, balls: [] }), P0), /the ground is on/) && throws(() => CPU.view(V.makeScene({ ground: false, balls: [{ c: [9, 2, 0], r: 1.5 }, { c: [0, 2, 9], r: 1.5 }] }), P0), /2 balls -- at most one/)
        && throws(() => CPU.view(V.makeScene({ ground: false, balls: [{ c: [9, 2, 0], r: 0 }] }), P0), /radius 0 -- positive/) && throws(() => CPU.view(empty, null), /P -- flyEngineView.makePose's/));
    ok("refusals at the build: no eye, a bad panorama, a negative margin", throws(() => Cpu.makeCpuEye(null), /eye -- flyEyeView.makeEye's/) && throws(() => Cpu.makeCpuEye(EYE, { width: 3 }), /panorama/) && throws(() => Cpu.makeCpuEye(EYE, { ss: 0 }), /panorama/) && throws(() => Cpu.makeCpuEye(EYE, { margin: -1 }), /margin -1/));
    const a = Float64Array.from([1, 2, NaN, 4]), b = Float64Array.from([1, 2.5, NaN, 4]);
    ok("compareBits: equal arrays, NaN equal to NaN, one cell that differs, -0 against 0, lengths refused", eq(Cpu.compareBits(a, Float64Array.from(a)), { equal: true, cells: 0, max: 0, first: -1 }) && eq(Cpu.compareBits(a, b), { equal: false, cells: 1, max: 0.5, first: 1 })
        && Cpu.compareBits([0], [-0]).equal === false && eq(Cpu.compareBits([1, 5, 1], [2, 1, 1.5]), { equal: false, cells: 3, max: 4, first: 0 }) && throws(() => Cpu.compareBits([1], [1, 2]), /lengths/));
    const v = Float64Array.from([0.1, -0, 1e-300, NaN, 2 ** 52 + 1]), rl = mulberry(9), long = Float64Array.from({ length: 2000 }, () => rl() - 0.5);
    ok("float64 base64 there and back is bit-equal, short and over several chunks (2,000 values); a length that is not 8 bytes a value is refused", bitEq(Cpu.b64ToF64(Cpu.f64ToB64(v)), v) && bitEq(Cpu.b64ToF64(Cpu.f64ToB64(long)), long)
        && Cpu.f64ToB64(long).length === Math.ceil(16000 / 3) * 4 && throws(() => Cpu.b64ToF64(btoa("abc")), /3 bytes/));
}

sec("3. the act in node (brain/flyDayCpuPage.mjs, no canvases), and its text");
{
    const f = { arm: "plain", kind: "loom", seed: 81 }, r = await PG.cpuActOnPage({ units: UXY, flights: [f] }), x = r.flights[0];
    ok("a try-out LOOM in node: whole series, D1 the rule's, the CPU eye's build and the key's time returned", r.n === 757 && x.frames === D.threatPath(D.threatSpec("loom", 81), V.makePose(), "sky").rows.length && x.nAct.length === x.frames
        && x.d1 === AG.d1OfFlight(x) && r.setupMs > 20 && Number.isFinite(r.keySeconds) && r.maxOff === CPU.maxOff && r.margin === 0.02, `frames ${x.frames}, takeoff ${x.takeoffFrame}, build ${r.setupMs.toFixed(0)} ms`);
    ok("the stored frames are 14.2's, each with the flight's eye, 757 float64 values and the page's own key equal", eq(x.stored.map((s) => s.k), AG.storedFramesOf(x)) && x.stored.every((s) => eq(s.eye, x.eyes[s.k]) && Cpu.b64ToF64(s.values).length === 757 && s.key.equal === true && s.key.cells === 0)
        && x.stored.length > 10 && !x.stored.some((s) => "scene" in s || "P" in s));
    ok("every frame is timed: the whole is the frame and the drawing; frameMs is every whole once", x.ms.every((m) => m.whole === m.frame + m.draw && Number.isFinite(m.values)) && eq(r.frameMs, x.ms.map((m) => m.whole)));
    const eye = F.makeEye(), y = await RUN.cpuFlight(f, { eye, units: UNITS, map: B.makeFrameMap(eye, "mosaic"), cpu: Cpu.makeCpuEye(eye), keyOf: (s, P) => CPU.view(s, P).values });
    ok("the act is the node runner's flight in node: the N_act series, spikes, takeoff and every eye", eq(x.nAct, y.nAct) && eq(x.spikes, y.spikes) && x.takeoffFrame === y.takeoffFrame && eq(x.eyes, y.eyes) && x.takeoffFrame !== null);
    let calls = 0;
    const r2 = await PG.cpuActOnPage({ units: UXY, flights: [f], keyOf: (s, P) => { const v = Float64Array.from(Cpu.keyValuesFor(s, P, eye)); if (++calls === 3) v[100] += 1e-9; return v; } });
    ok("EXACT-PAGE can fail: a key that differs at one stored frame is recorded there, and only there", r2.flights[0].stored.filter((s) => !s.key.equal).length === 1 && r2.flights[0].stored[2].key.cells === 1 && r2.flights[0].stored[2].key.first === 100);
    const seen4 = [], off = (e) => { const c = Cpu.makeCpuEye(e); return { ...c, view: (sc, P) => { seen4.push(sc); const g = c.view(sc, P); g.values[5] += 1e-9; return g; } }; };
    const r4 = await PG.cpuActOnPage({ units: UXY, flights: [{ arm: "static", kind: "recede", seed: 82 }], cpuOf: off }), s4 = r4.flights[0].stored;
    ok("a CPU eye wrong in one cell: the page's own key (the answer key, not the CPU eye) says so at every stored frame, in that cell only", s4.length > 10 && s4.every((q) => q.key.equal === false && q.key.cells === 1 && q.key.first === 5));
    const armScenes = (log, arm, x, ballKind) => log.length === x.frames && log.every((sc, k) => sc.balls.length === 1 && sc.balls[0].kind === ballKind && JSON.stringify(sc) === JSON.stringify(St.viewScene(arm, D.threatSpec(x.kind, x.seed), k, x.eyes[k])));
    ok("the act sees every frame of STATIC RECEDE 82 in the static arm's scene: the striped ball, rebuilt from the flight and that frame's eye (N_act cannot show the stripes: 13.8)", armScenes(seen4, "static", r4.flights[0], "striped"));
    const seen3 = [], logged = (e) => { const c = Cpu.makeCpuEye(e); return { ...c, view: (sc, P) => { seen3.push(sc); return c.view(sc, P); } }; };
    const r3 = await PG.cpuActOnPage({ units: UXY, flights: [{ arm: "moving", kind: "pass", seed: 83 }], keepFrames: false, keyCheck: false, cpuOf: logged }); ACT_MP83 = r3.flights[0];
    ok("the act sees every frame of MOVING PASS 83 in the moving arm's scene (its bands' phase moving), rebuilt from the flight and that frame's eye", armScenes(seen3, "moving", r3.flights[0], "striped") && new Set(seen3.map((sc) => JSON.stringify(sc.balls[0].q))).size > 10);
    ok("keepFrames off keeps no frame and runs no key", !("stored" in r3.flights[0]) && r3.keySeconds === null && r3.flights[0].frames > 0);
    ok("refusals: no units, no flights, an arm that is not one, a key check with no frames kept", await athrows(() => PG.cpuActOnPage({ units: [], flights: [f] }), /units/) && await athrows(() => PG.cpuActOnPage({ units: UXY, flights: [] }), /flights/)
        && await athrows(() => PG.cpuActOnPage({ units: UXY, flights: [{ arm: "dots", kind: "loom", seed: 81 }] }), /^cpuActOnPage: arm dots -- plain, static or moving/) && await athrows(() => PG.cpuActOnPage({ units: UXY, flights: [f], keepFrames: false }), /keyCheck needs keepFrames/));
    let order = []; await Promise.all([PG.yieldTurn().then(() => order.push("yield")), Promise.resolve().then(() => order.push("micro"))]);
    ok("the act's yield is a turn of the event loop (a message), after the microtasks", eq(order, ["micro", "yield"]));
    const src = read("brain/flyDayCpuPage.mjs"), body = src.slice(src.indexOf("export async function cpuActOnPage"));
    ok("the page module asks for no device and builds no card frame; its values are the CPU eye's, built by makeCpuEye unless scripted; its key is keyValuesFor", !/requestDevice|createFlyEyeFrame|navigator\.gpu/.test(src) && body.includes("values: (view) => cpu.view(view.scene, view.P).values")
        && body.includes("cpuOf = Cpu.makeCpuEye,") && body.includes("cpu = cpuOf(eye)") && body.includes("key = keyOf || ((scene, P) => Cpu.keyValuesFor(scene, P, eye))"));
    ok("the clock is read before the yield, and the key runs after every flight", body.indexOf("rec.ms.whole = rec.ms.frame + rec.ms.draw") < body.indexOf("await yieldTurn()") && body.indexOf("for (const stored of keep)") > body.indexOf("if (onRun) await onRun(res)"));
    ok("its flights: 14.2's lead and takeoff (stage 8's takeoff option defaults to 14.2's), the arm's sceneOf", body.includes("takeoff = Cpu.CPU_EYE.takeoff, onState = null }") && body.includes("spec, takeoff, lead, map") && body.includes("lead = Cpu.CPU_EYE.lead") && body.includes("...(sceneOf ? { sceneOf } : {})"));
}

sec("4. the node runner (tools/flyDayCpuRun.mjs)");
{
    const A = RUN.argsOf;
    ok("its arguments: exactly one of --registered and --tryout, an --out, workers a whole number", A(["--out", "x", "--tryout"]).ok && A(["--out", "x", "--registered", "--workers", "2"]).workers === 2 && !A(["--out", "x"]).ok && !A(["--out", "x", "--tryout", "--registered"]).ok
        && !A(["--tryout"]).ok && !A(["--out", "--tryout"]).ok && !A(["--out", "x", "--tryout", "--workers", "0"]).ok && !A(["--out", "x", "--tryout", "--workers", "1.5"]).ok && !A(["--out", "x", "--tryout", "--fast"]).ok);
    const fl = Cpu.flights6Of(false), sh = [0, 1, 2, 3].map((w) => RUN.shareOf(fl, w, 4));
    ok("the workers' shares cover every flight once", sh.flat().length === 90 && new Set(sh.flat().map((f) => `${f.arm}${f.kind}${f.seed}`)).size === 90);
    const t = Cpu.flights6Of(true), res = t.map((f) => ({ ...f, x: 1 }));
    ok("assemble: in 14.2's order; a doubled, a missing or an extra result is refused", eq(RUN.assemble(t, [...res].reverse()).map((r) => r.seed), t.map((f) => f.seed)) && throws(() => RUN.assemble(t, [...res, res[0]]), /twice/)
        && throws(() => RUN.assemble(t, res.slice(1)), /missing/) && throws(() => RUN.assemble(t.slice(1), res), /no flight asked for/));
    ok("its modules exist, the CPU eye's first", RUN.MODULES[0] === "brain/flyDayCpuEye.mjs" && RUN.MODULES.every((m) => fs.existsSync(path.join(ENG, m))) && RUN.MODULES.includes("brain/flyDayStealth.mjs"));
    const eye = F.makeEye(), env = { eye, units: UNITS, map: B.makeFrameMap(eye, "mosaic"), cpu: Cpu.makeCpuEye(eye) };
    let k = 0;
    const y = await RUN.cpuFlight({ arm: "static", kind: "recede", seed: 82 }, { ...env, keyOf: (s, P) => { const v = Float64Array.from(CPU.view(s, P).values); if (k++ === 60) { v[7] = -1; v[8] = -2; } return v; } });
    ok("EXACT can fail: a key that differs at one frame is recorded there (its frame, cells and first cell)", y.exact.frames === y.frames && y.exact.differ.length === 1 && eq([y.exact.differ[0].k, y.exact.differ[0].cells, y.exact.differ[0].first], [60, 2, 7]));
    ok("the flight's record: whole series, traced pixels every frame, D1 the rule's", y.nAct.length === y.frames && y.traced.length === y.frames && y.traced.every(Number.isInteger) && y.d1 === AG.d1OfFlight(y) && y.eyes.length === y.frames);
    const logKey = (log) => (sc, P) => { log.push(sc); return CPU.view(sc, P).values; }, msc = [], psc = [];
    const mp = await RUN.cpuFlight({ arm: "moving", kind: "pass", seed: 83 }, { ...env, keyOf: logKey(msc) }), pp = await RUN.cpuFlight({ arm: "plain", kind: "pass", seed: 83 }, { ...env, keyOf: logKey(psc) });
    const runScenes = (log, arm, x, ballKind) => log.length === x.frames && log.every((sc, k) => sc.balls.length === 1 && sc.balls[0].kind === ballKind && JSON.stringify(sc) === JSON.stringify(St.viewScene(arm, D.threatSpec(x.kind, x.seed), k, x.eyes[k])));
    ok("the runner's flight is the act's on MOVING PASS 83 (its N_act, spikes and eyes); every frame's scene is the arm's (MOVING's striped ball, PLAIN's plain one), rebuilt from the flight and that frame's eye", !!ACT_MP83 && eq(mp.nAct, ACT_MP83.nAct) && eq(mp.spikes, ACT_MP83.spikes) && eq(mp.eyes, ACT_MP83.eyes)
        && runScenes(msc, "moving", mp, "striped") && runScenes(psc, "plain", pp, "ball"));
    const wrong = Cpu.makeCpuEye(eye), bad = { ...wrong, view: (sc, P) => { const g = wrong.view(sc, P); g.values[9] -= 1e-9; return g; } };
    const z = await RUN.cpuFlight({ arm: "plain", kind: "loom", seed: 84 }, { ...env, cpu: bad, keyOf: (sc, P) => CPU.view(sc, P).values });
    ok("a CPU eye wrong in one cell, against a right key: EXACT counts every frame as differing, in that cell", z.exact.frames === z.frames && z.exact.differ.length === z.frames && z.exact.differ.every((d) => d.cells === 1 && d.first === 9));
    const src = read("tools/flyDayCpuRun.mjs");
    ok("the worker builds the CPU eye and the 57 right-side units, the MOSAIC bridge; the default key is keyValuesFor", src.includes('eye = F.makeEye(), units = loadUnits("R"), map = B.makeFrameMap(eye, "mosaic"), cpu = Cpu.makeCpuEye(eye)')
        && src.includes("keyOf = (scene, P) => Cpu.keyValuesFor(scene, P, eye)") && src.includes("takeoff: Cpu.CPU_EYE.takeoff, lead: Cpu.CPU_EYE.lead"));
    const cli = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayCpuRun.mjs"), "--tryout"], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("the command refuses a run with no --out (exit 2, the usage; asked as a try-out, so no refusal broken can start the registered run)", cli.status === 2 && /usage: node tools\/flyDayCpuRun\.mjs/.test(cli.stderr));
    ok("the command's main refuses by argsOf before it builds anything", src.indexOf('if (!A.ok) { console.error("usage:') > src.indexOf("const A = argsOf(a);") && src.indexOf('if (!A.ok) { console.error("usage:') < src.indexOf("const { out, tryout, workers } = A"));
}

sec("5. the reader (tools/flyDayStage6Agg.mjs) on scripted files");
{
    const ZERO = new Float64Array(757).fill(0.25), Z64 = Cpu.f64ToB64(ZERO), stub = { view: () => ({ values: ZERO }) };
    const flight = (f, page) => {
        const p = D.threatPath(D.threatSpec(f.kind, f.seed), V.makePose(), "sky"), frames = p.rows.length, nAct = new Array(frames).fill(0);
        const x = { ...f, lead: "sky", leadFrames: p.leadFrames, frames, nAct, spikes: [], takeoffFrame: null, firstSpikeFrame: null, theta: p.rows.map((r) => r.theta), eyes: Array.from({ length: frames }, () => [...V.FIELD.eye]) };
        x.d1 = AG.d1OfFlight(x);
        if (page) { x.ms = Array.from({ length: frames }, () => ({ values: 3, bridge: 0.2, step: 1, gf: 0, frame: 5, draw: 2, whole: 7 })); x.stored = AG.storedFramesOf(x).map((k) => ({ k, eye: [...V.FIELD.eye], values: Z64, key: { equal: true, cells: 0, max: 0, first: -1 } })); }
        else { x.traced = new Array(frames).fill(14); x.exact = { frames, differ: [] }; }
        return x;
    };
    const mkNode = () => ({ round: "fly-day-stage6", section: 14, registration: C.registration, path: "node", tryout: false, modules: RUN.shaOf(RUN.MODULES), cpuEye: JSON.parse(JSON.stringify(C)), maxOff: CPU.maxOff, units: 57, n: 757,
        flights: Cpu.flights6Of(false).map((f) => flight(f, false)), workers: 4, seconds: 1 });
    const mkPage = () => { const fl = Cpu.flights6Of(false).map((f) => flight(f, true)); return { round: "fly-day-stage6", section: 14, registration: C.registration, path: "page", tryout: false, cpuEye: JSON.parse(JSON.stringify(C)), nUnits: 57, n: 757, device: null,
        setupMs: 190, maxOff: CPU.maxOff, margin: 0.02, flights: fl, frameMs: fl.flatMap((x) => x.ms.map((m) => m.whole)), keySeconds: 1, pageErrors: [] }; };
    const node = mkNode(), page = mkPage();
    ok("the scripted files pass the files' checks", AG.nodeIntegrity(node).length === 0 && AG.pageIntegrity(page).length === 0, [...AG.nodeIntegrity(node), ...AG.pageIntegrity(page)].slice(0, 2).join(" | "));
    const R0 = AG.rows(node, page, { cpu: stub });
    ok("on them every row holds, and the verdict is SUPPORTED", R0.verdict === "SUPPORTED" && R0.gf.held && R0.exact.held && R0.exactPage.held && R0.d3.held && R0.same.held && R0.d1Same.held && R0.pageVsNode.unequal === 0, R0.lines.filter((l) => /MISSES|DID NOT/.test(l)).join(" | ").slice(0, 200));
    const nb = (fn) => { const x = mkNode(); fn(x); return AG.nodeIntegrity(x); }, pb = (fn) => { const x = mkPage(); fn(x); return AG.pageIntegrity(x); };
    ok("the node file refused: a try-out, other constants, a flight out of order, EXACT's count short, a module's hash missing", nb((x) => { x.tryout = true; }).some((s) => /TRYOUT/.test(s)) && nb((x) => { x.cpuEye.margin = 0.01; }).some((s) => /constants/.test(s))
        && nb((x) => { [x.flights[0], x.flights[1]] = [x.flights[1], x.flights[0]]; }).some((s) => /14\.2's order/.test(s)) && nb((x) => { x.flights[5].exact.frames--; }).some((s) => /EXACT's count/.test(s))
        && nb((x) => { delete x.modules[RUN.MODULES[0]]; }).some((s) => /sha256s/.test(s)) && nb((x) => { x.flights[9].traced.pop(); }).some((s) => /traced/.test(s)));
    ok("the page file refused: a device asked for, a short series, a stored frame missing, an eye moved, a frame with no key, frame times not the flights'", pb((x) => { x.device = "webgpu"; }).some((s) => /device/.test(s))
        && pb((x) => { x.flights[3].nAct.pop(); }).some((s) => /N_act/.test(s)) && pb((x) => { x.flights[40].stored.pop(); }).some((s) => /stored frames/.test(s)) && pb((x) => { x.flights[40].stored[1].eye = [0, 0, 0]; }).some((s) => /eye stored/.test(s))
        && pb((x) => { delete x.flights[41].stored[0].key; }).some((s) => /own key/.test(s)) && pb((x) => { x.frameMs[5] = 99; }).some((s) => /frame times/.test(s)) && pb((x) => { x.keySeconds = null; }).some((s) => /own key was not run/.test(s))
        && pb((x) => { x.pageErrors = ["boom"]; }).some((s) => /errors/.test(s)) && pb((x) => { x.tryout = true; }).some((s) => /TRYOUT/.test(s)));
    const bad = AG.rows({ ...node, tryout: true }, page, { cpu: stub });
    ok("a failed check: nothing is weighed", /^NOT WEIGHED/.test(bad.verdict) && bad.lines[0].startsWith("THE FILES' CHECKS FAILED"));
    { const x = mkNode(); x.flights[12].exact.differ.push({ k: 70, cells: 3, max: 1e-3, first: 5 }); const R = AG.rows(x, page, { cpu: stub });
        ok("EXACT misses on one frame that differs, and the verdict is NOT SUPPORTED", !R.exact.held && R.exact.differFrames === 1 && R.verdict === "NOT SUPPORTED" && R.lines.some((l) => /^EXACT: MISSES/.test(l))); }
    { const x = mkPage(); x.flights[20].stored[3].key = { equal: false, cells: 2, max: 1e-16, first: 9 }; const R = AG.rows(node, x, { cpu: stub });
        ok("EXACT-PAGE misses on one stored frame that differs, and the verdict is NOT SUPPORTED", !R.exactPage.held && R.exactPage.differ.length === 1 && R.verdict === "NOT SUPPORTED"); }
    const withWhole = (fn) => { const x = mkPage(); x.flights.forEach((fl, i) => fl.ms.forEach((m, j) => { m.whole = fn(i, j); m.frame = m.whole - m.draw; })); x.frameMs = x.flights.flatMap((fl) => fl.ms.map((m) => m.whole)); return x; };
    { const R = AG.rows(node, withWhole(() => 20), { cpu: stub }); ok("D3-CPU misses at a median of 20 ms", !R.d3.held && R.d3.median === 20 && R.verdict === "NOT SUPPORTED"); }
    { const x = withWhole((i, j) => (j % 10 === 0 ? 40 : 8)); const R = AG.rows(node, x, { cpu: stub }); ok("D3-CPU misses when a tenth of the frames take 40 ms (the p95)", !R.d3.held && R.d3.p95 === 40 && R.d3.median === 8); }
    ok("D3-CPU at its bounds, by nearest rank: a median of 16.7 and a p95 of 33 hold, 16.8 and 33.1 miss, one frame in 20 over is not the p95, no frames is not held", AG.d3Row({ frameMs: [16.7, 16.7, 16.7, 33] }).held && !AG.d3Row({ frameMs: [16.8, 16.8, 16.8, 1] }).held
        && !AG.d3Row({ frameMs: [...Array(18).fill(1), 33.1, 33.1] }).held && AG.d3Row({ frameMs: [...Array(18).fill(1), 33, 33] }).held && AG.d3Row({ frameMs: [...Array(19).fill(1), 99] }).held && !AG.d3Row({ frameMs: [] }).held);
    { const x = mkPage(), fl = x.flights[50]; fl.nAct[fl.leadFrames + 5] = 1; fl.spikes = X.rerunGf(fl, 57).spikes; fl.d1 = AG.d1OfFlight(fl); const R = AG.rows(node, x, { cpu: stub });
        ok("SAME did not come on one N_act that differs (from its frame), and the verdict is still SUPPORTED (a predicted row)", !R.same.held && R.same.differ[0].k === fl.leadFrames + 5 && R.gf.held && R.verdict === "SUPPORTED" && R.lines.some((l) => /^SAME .*DID NOT COME/.test(l))); }
    { const x = mkPage(); x.flights[60].spikes = [123]; const R = AG.rows(node, x, { cpu: stub }); ok("GF missed: NOT WEIGHED", !R.gf.held && /^NOT WEIGHED \(GF missed\)/.test(R.verdict)); }
    { const a = { flights: Cpu.flights6Of(false).map((f) => ({ ...f, frames: 10, spikes: [], takeoffFrame: null })) }, b = JSON.parse(JSON.stringify(a)); b.flights[0].takeoffFrame = 5;
        ok("D1-SAME compares each flight's D1 by the rule", !AG.d1SameRow(a, b).held && eq(AG.d1SameRow(a, b).differ, ["plain loom 71"]) && AG.d1SameRow(a, a).held); }
    ok("the verdict: GF missed NOT WEIGHED; SUPPORTED iff EXACT, EXACT-PAGE and D3-CPU", /^NOT WEIGHED/.test(AG.verdictOf({ gf: false, exact: true, exactPage: true, d3: true })) && AG.verdictOf({ gf: true, exact: true, exactPage: true, d3: true }) === "SUPPORTED"
        && ["exact", "exactPage", "d3"].every((k) => AG.verdictOf({ gf: true, exact: true, exactPage: true, d3: true, [k]: false }) === "NOT SUPPORTED"));
    const pv = AG.pageVsNode(page, { cpu: { view: () => ({ values: new Float64Array(757).fill(0.5) }) } }), nStored = page.flights.reduce((s, x) => s + x.stored.length, 0);
    ok("the page against node: every stored frame compared; a different eye shows on every one", R0.pageVsNode.frames === nStored && pv.frames === nStored && pv.unequal === nStored && pv.max === 0.25);
    ok("the reported times by arm and kind, and the frames over 16.7 ms by kind", AG.timesBy(page, "whole").length === 9 && AG.timesBy(page, "whole").every((t) => t.median === 7) && eq(AG.overBy(withWhole((i, j) => (j < 3 ? 17 : 7))).map((o) => o.over), [90, 90, 90]));
    ok("the machine line: the recorded cores, load averages and browser; not recorded where the file has none", /^the page run's machine: 4 cores \(the page saw \?\); load average \(1 \/ 5 \/ 15 min\) before 0\.50 \/ 0\.40 \/ 0\.30, after 1\.00 \/ 1\.00 \/ 1\.00; no browser recorded$/.test(AG.machineLine({ machine: { cores: 4, load: { before: [0.5, 0.4, 0.3], after: [1, 1, 1] } } }))
        && /^the page run's machine: \? cores \(the page saw \?\); load average \(1 \/ 5 \/ 15 min\) before not recorded, after not recorded; no browser recorded$/.test(AG.machineLine({})) && /; UA-9$/.test(AG.machineLine({ browser: { userAgent: "UA-9", cores: 4 } })));
    const cli = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayStage6Agg.mjs")], { encoding: "utf8" });
    ok("the reader wants both files (exit 2, the usage)", cli.status === 2 && /usage: node tools\/flyDayStage6Agg\.mjs/.test(cli.stderr));
}

sec("6. the command: tools/ship/flyDay.mjs --stage 6 (a scripted page; every call a try-out, so no broken kit can start the registered run)");
{
    const ro = (v, f = []) => X.readOptions({ "--out": "x.json", ...v }, new Set(f));
    ok("stage 6 is a stage; --lead, --size and --hardware are refused (14.2); stage 7 is not", ro({ "--stage": "6" }).ok && ro({ "--stage": "6" }).opts.stage === "6" && !ro({ "--stage": "6", "--lead": "sky" }).ok && !ro({ "--stage": "6", "--size": "256" }).ok
        && !ro({ "--stage": "6" }, ["--hardware"]).ok && /asks for no device/.test(ro({ "--stage": "6" }, ["--hardware"]).message) && !ro({ "--stage": "7" }).ok && /5 \(section 13\), 6 \(section 14\) or 8 \(section 16\)/.test(ro({ "--stage": "7" }).message));   // stage 8 added its stage to the list
    ok("the flights: the 90 registered, or the four try-outs", eq(X.flights6Of(false), Cpu.flights6Of(false)) && eq(X.flights6Of(true), Cpu.flights6Of(true)) && X.flights6Of(false).length === 90);
    ok("the page script asks for no device and runs the CPU act on stage 1's canvases", !/requestDevice|gfx\/device/.test(X.PAGE_SCRIPT_6) && X.PAGE_SCRIPT_6.includes('import("/brain/flyDayCpuPage.mjs")') && X.PAGE_SCRIPT_6.includes("world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120)")
        && X.PAGE_SCRIPT_6.includes("P.cpuActOnPage({ units: a.units, canvases") && X.PAGE_SCRIPT_6.includes("flights: a.flights"));
    let asked = null;
    const fake = (flights) => ({ n: 757, maxOff: CPU.maxOff, margin: 0.02, setupMs: 190, keySeconds: 3, frameMs: [1, 2], flights: flights.map((f) => ({ ...f, frames: 1 })) });
    const kit = (extra = {}) => { let la = 0; return { units: () => UNITS, loadavg: () => [0.5 + la++, 0.4, 0.3], cores: () => 4, runPage: async (o) => { asked = o; return { ok: true, result: { r: fake(o.args.flights), browser: { userAgent: "UA", cores: 4, gpu: true } }, pageErrors: [] }; }, ...extra }; };
    const t = await X.runDay6({ tryout: true, kit: kit() });
    ok("runDay6 sends the try-out's flights and the 57 units, the page script, no launch arguments, the hour's time-out", !!asked && eq(asked.args.flights, Cpu.flights6Of(true)) && asked.args.units.length === 57 && asked.script === X.PAGE_SCRIPT_6 && !("launchArgs" in asked) && asked.timeoutMs === X.DAY_PAGE_TIMEOUT_MS);
    ok("its file: stage 6's page round, section 14, the constants, no device, the machine and the browser, the page's parts", !!t && t.round === "fly-day-stage6" && t.section === 14 && t.path === "page" && t.tryout === true && eq(t.cpuEye, C) && t.device === null
        && t.nUnits === 57 && t.n === 757 && t.flights.length === 4 && eq(t.machine, { cores: 4, load: { before: [0.5, 0.4, 0.3], after: [1.5, 0.4, 0.3] } }) && t.browser.userAgent === "UA" && t.keySeconds === 3 && t.setupMs === 190 && eq(t.frameMs, [1, 2]) && eq(t.pageErrors, []));
    const src = read("tools/ship/flyDay.mjs"), body = src.slice(src.indexOf("export async function runDay6"), src.indexOf("/** The node re-run of a page run's Giant Fiber"));
    ok("without --tryout it asks for flights6Of(false), the 90 registered (read in its text: nothing registered is run here)", body.includes("flights = flights6Of(tryout)") && body.includes("tryout = false") && !body.includes("launchArgs"));
    ok("a skipped page and a failed page are said, not written", (await X.runDay6({ tryout: true, kit: kit({ runPage: async () => ({ skipped: true, reason: "none" }) }) })).skipped === true
        && (await X.runDay6({ tryout: true, kit: kit({ runPage: async () => ({ ok: false, reason: "bad" }) }) })).failed === true && (await X.runDay6({ tryout: true, kit: kit({ runPage: async () => ({ ok: true, result: {} }) }) })).failed === true);
    const lines = [], wrote = {}, code = await X.main(["--stage", "6", "--tryout", "--out", "y.json"], { out: (l) => lines.push(l), err: (l) => lines.push(l), kit: kit(), writeFile: (p, s) => { wrote[p] = s; } });
    ok("the command writes the file and prints no row", code === 0 && !!wrote["y.json"] && JSON.parse(wrote["y.json"]).round === "fly-day-stage6"
        && /wrote y\.json: 4 page flights on the CPU eye \(TRYOUT: not the registered run\), stage 6, no device asked for/.test(lines.join("\n")) && !/HOLDS|MISSES|VERDICT/.test(lines.join("\n")));
    const l2 = [], c2 = await X.main(["--stage", "6", "--tryout", "--out", "z.json"], { out: (l) => l2.push(l), err: (l) => l2.push(l), kit: kit({ runPage: async () => ({ skipped: true, reason: "no chromium" }) }), writeFile: () => { throw new Error("no write"); } });
    ok("no browser: exit 3, said as no browser page (not as no WebGPU)", c2 === 3 && /no browser page here: no chromium/.test(l2.join("\n")));
    const l3 = [], c3 = await X.main(["--stage", "6", "--tryout", "--hardware", "--out", "z.json"], { out: (l) => l3.push(l), err: (l) => l3.push(l), kit: kit() });
    ok("--hardware with stage 6: refused (exit 2)", c3 === 2 && /asks for no device/.test(l3.join("\n")));
}

sec("7. fly-day.html's eye switch and its start without WebGPU (its text; the page itself is tools/ship/flyDayRun-selfcheck.mjs's 2g and 2h)");
{
    const html = read("fly-day.html"), script = html.slice(html.indexOf('<script type="module">'));
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), dupIds = ids.filter((x, i) => ids.indexOf(x) !== i);
    ok("every id in fly-day.html is used once: the eye switch is eyeKind, and the eye view's canvas keeps the id eye (the page's el(id) finds one element)", ids.length > 40 && dupIds.length === 0 && ids.includes("eyeKind") && /<canvas id="eye" /.test(html), dupIds.join(", "));
    ok("the eye switch, the card or the CPU (since stage 8 in its own controls, for the threat, the orient act and the day: 16.2); the seed box to 85 (14.2), and play's clamp", /<span id="eyeControls"><label>eye <select id="eyeKind"><option value="card">the card \(WebGPU\)<\/option><option value="cpu">the CPU \(no WebGPU\)<\/option><\/select><\/label><\/span>/.test(html)
        && html.includes('<input id="seed" type="number" min="1" max="85" value="1">') && script.includes('Math.min(85, Math.round(Number(el("seed").value) || 1))'));
    ok("the page imports the CPU act and plays and measures on it when the CPU is chosen (before the card's paths), with no frames kept and no key", script.includes('import * as PC from "/brain/flyDayCpuPage.mjs";')
        && script.indexOf('if (el("eyeKind").value === "cpu") { await playCpu(') > 0 && script.indexOf('if (el("eyeKind").value === "cpu") { await playCpu(') < script.indexOf('if (arm !== "plain") { await playStealth(')
        && script.indexOf('if (el("eyeKind").value === "cpu") { try { await measureCpu(') > 0 && script.indexOf('if (el("eyeKind").value === "cpu") { try { await measureCpu(') < script.indexOf('if (el("stealth").value !== "plain") { try { await measureStealth(')
        && (script.match(/keepFrames: false, keyCheck: false/g) || []).length === 2 && script.includes("PC.registeredFlights6().filter((f) => f.arm === arm)"));
    ok("the lead and the jump are set and held while the CPU is chosen, as while stripes are (14.2: stage 5's act); stage 5's own lines are kept word for word", script.includes('if (el("eyeKind").value === "cpu") { el("lead").value = "sky"; el("jump").checked = true; el("lead").disabled = true; el("jump").disabled = true; }')
        && script.includes('if (striped) { el("lead").value = "sky"; el("jump").checked = true; }') && script.includes('el("lead").disabled = striped; el("jump").disabled = striped; showAct();') && script.includes('el("eyeKind").onchange = showStealth;')
        && script.indexOf('el("lead").disabled = striped; el("jump").disabled = striped; showAct();') < script.indexOf('if (el("eyeKind").value === "cpu") { el("lead").value = "sky";'));
    ok("with no device (or ?webgpu=off) the page goes on: the CPU eye and the card's option off; since stage 8 (16.2) no act off; and it says so", script.includes('if (new URLSearchParams(location.search).get("webgpu") === "off") throw new Error(')
        && script.includes('if (!device || device.backend !== "webgpu") throw new Error("no WebGPU adapter: gfx/device answered with its "')
        && script.indexOf('device = await requestDevice(cv, { backend: "webgpu", offscreen: true });') < script.indexOf('if (!device || device.backend !== "webgpu") throw')
        && script.indexOf('if (!device || device.backend !== "webgpu") throw') < script.indexOf("} catch (e) { device = null; noGpu = ")
        && script.includes("} catch (e) { device = null; noGpu = ") && script.includes("if (!device) noCard();") && script.includes(`el("eyeKind").querySelector('option[value="card"]').disabled = true;`)
        && /function noCard\(\) \{\n  el\("eyeKind"\)\.value = "cpu"; el\("eyeKind"\)\.querySelector\('option\[value="card"\]'\)\.disabled = true;\n  showStealth\(\);\n\}/.test(script) && !/\bo\.disabled = true/.test(script)
        && /ready on the CPU eye: \$\{units\.length\} LPLC2 units\. There is no WebGPU device here/.test(script));
    ok("with a device the ready line is stage 1's, unchanged", script.includes("ready: ${units.length} LPLC2 units. Choose a flight and press Play."));
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
