// WebGLEngine/physics/labBench.mjs -- 2026-12-24 -- THE PHYSICS LAB'S EXPERIMENTS, MOVED OUT OF physics-lab.html SO THAT THE LAB'S YARD IN AVATAR TOWN RUNS THE VERY SAME ONES.
//
// Keith: "If we were in avatar town and the physics lab was enabled and active, could we see that represented live?" Two copies of a scene drift apart, so there is one, and both pages import it.
// Nothing in a scene was changed by the move; its comments came with it. A scene is { label, desc, params, build() -> s, step(s, p), status(s) }, and what it looks like is always the same three
// things: s.state.pos (3 numbers a point, the first s.n of them), s.edges (pairs of points) and s.colors when it has its own. build() makes everything a run holds, so two runs never share, but
// for the race, which has one box3d world at a time. Gates: physicsLab-selfcheck.mjs, physics/labScenes-selfcheck.mjs, tools/ship/townLab-selfcheck.mjs.
"use strict";
import { generateIcosphere, buildEdges, enclosedVolume, volumeSubstep } from "./xpbd/volume.js";
import { buildMuscleBelly, contractMuscle, muscleVolumeSubstep, bellyShape } from "./xpbd/muscleVolume.js";
import { buildClothConstraints } from "./xpbd/clothMesh.js";
import { colorConstraints } from "./xpbd/xpbd.js";
import { windClothSubstep, maxStrain } from "./xpbd/windCloth.js";
import { buildVectorGrid, sampledFieldSubstep } from "./xpbd/sampledField.js";
import { frictionalPileSubstep, pileShape } from "./xpbd/frictionalContact.js";
import { buildAnisotropicCloth, anisotropicSubstep, extent } from "./xpbd/anisotropy.js";
import { lcg } from "./blobThermal.js";
import { strictJitterCentres } from "./strictGaussian.js";
import { strictGaussian } from "./strictGaussian.js";
import { warmthOfKelvin, SCENARIOS } from "./blobKelvin.js";
// v4527 -- Racing city 4: the race as a lab scene (physics/raceKnob.mjs is the proposer; this is the schematic view)
import { generateTrack, centreline, checkpoints, cityRects } from "../world/raceTrack.mjs";
import { trackSurface, createCar, stepCar, carPose, lapTracker, addBuildings, foldHash, CAR } from "./raceCar.mjs";
import * as DRIVE from "../brain/drivePolicy.mjs";
import { box3d } from "./box3d/box3dLoader.js";
import { worldFromModule } from "../render/slugTicker.mjs";
let raceWorld = null;   // the previous race scene's box3d world, destroyed when a new one is built
import { measuredT } from "./tempModulator.js";
import { planarFallbackWorld } from "./planarFallbackWorld.js";
import { centrifugeStep, bandR } from "./centrifuge.js";
import { makeGyro, gyroStep } from "./gyroscope.js";
import { makePendulumWave, pendulumStep, angleSpread } from "./pendulumWave.js";
import { keplerPair, orbitStep, totalEnergy, angularMomentum, separation } from "./orbit.js";
import { makeChain, setMode, modeFreq, chainStep, energy as chainEnergy } from "./vibrations.js";
import { makeFigureEight, orbitStep as orbitStepFig, FIG8_PERIOD } from "./figureEight.js";
import { schwarzschildRadius as bhRs3, photonSphere as bhPh3, iscoRadius as bhIsco3, circularSpeed as bhVc3, makeParticle as bhMake3, step as bhStep3 } from "./blackHole.js";
import { makeSolarSystem as makeSolarSys, ELEMENTS as SS_ELEM } from "./solarSystem.js";
import { surfaceGeom as nsSurf3, makeOrbit as nsMake3, stepOrbit as nsStep3, compactness as nsC3, escapeFraction as nsEsc3 } from "./neutronStar.js";
import { chandrasekharMass as wdMch, radiusSolar as wdRadius, radiusKm as wdRadiusKm } from "./whiteDwarf.js";
import { makeParticle as plMake3, step as plStep3, speedSq as plSpeed3 } from "./plasma.js";
import { makeApproach as imMake3, stepApproach as imStep3, criticalImpactParameter as imBcrit, impactSpeed as imVimp } from "./impact.js";
import { STARS as CAT_STARS, position3D as catPos, colorFromTemp as catColor, absoluteMagnitude as catAbsMag, count as catCount } from "../ev/starCatalog.js";
import { renderWhole as rnWhole3, distributedRender as rnDist3, sliceRows as rnSlice3 } from "../tools/render/render.js";
import { planWork as rcPlan, honestTransport as rcHonest, faultyTransport as rcFaulty, renderCluster as rcCluster } from "../tools/render/renderCluster.js";
import { scanScreen as hoScan, twoSources as hoSources, fringeSpacing as hoSpacing, recoverSeparation as hoRecover } from "./hologram.js";
// H98 -- H96's sheets with an XPBD / NeDO switch; NeDO's network on WebGPU where the browser has it
import { labSceneDef } from "./learned/nedoLabScene.mjs";
import { softSceneDef, rigidSceneDef } from "./learned/nedoBodiesLab.mjs";   // H178: soft blocks and rigid bodies
import { loadWeights as nedoLoadWeights } from "./learned/nedoNet.mjs";
// H176 (2026-12-22): NeDO Web Sim's tiled kernel (Apache-2.0, credited in physics/learned/nedo/NOTICE), 0.24x the time of H134's at the lab's
// sheet on a GTX 1080. Not bit-identical: a step from the same state ends within 2.8e-6 m on H176's three sheets.
import { makeNedoGpuTiled } from "./learned/nedoWgslTiled.mjs";
import { makeDatGpu } from "./learned/datWgsl.mjs";
import { makeNedoResident } from "./learned/nedoResident.mjs";
// 2026-12-23 (H179, H181): the whole NeDO step runs on the device, contact pairs included (physics/learned/nedoLabScene.mjs): 0.28x to 0.92x the
// per-iteration path's time on a GTX 1080. It binds 8 storage buffers, so the device asks for 8. edgeForm "cross" (H182): the contact force of nearly
// parallel edges, which the first form lost on flat cloth landing on itself.
// 2026-12-22: the stem names the weight set (physics/learned/nedoLabScene.WEIGHT_SETS): the released weights or Greener's (H114).
async function nedoFiles(stem) {
  const base = new URL("./learned/nedo/" + stem, import.meta.url).href;
  const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u.split("/").pop() + " answered " + r.status); return r; };   // 2026-12-24 -- a page that says "not found" is not a set of weights
  const manifest = await (await get(base + ".manifest.json")).json();
  const bytes = new Uint8Array(await (await get(base + ".f32.bin")).arrayBuffer());
  return { manifest, bytes, weights: nedoLoadWeights(manifest, bytes) };
}
const nedoWeights = async (stem) => (await nedoFiles(stem)).weights;
async function loadNedo(stem = "nedo-2026-12-08") {
  const { manifest, bytes, weights } = await nedoFiles(stem);
  let network = null, dat = null, device = null;
  try {
    const adapter = navigator.gpu ? await navigator.gpu.requestAdapter() : null;
    if (adapter) { const eight = adapter.limits.maxStorageBuffersPerShaderStage >= 8;
      const dev = await adapter.requestDevice(eight ? { requiredLimits: { maxStorageBuffersPerShaderStage: 8 } } : undefined);
      const net = makeNedoGpuTiled(dev, { manifest, bytes }); network = (i, p, g) => net.forward(i, p, g);
      const d = makeDatGpu(dev); dat = { fractions: (...a) => d.fractions(...a) };
      // H133 and H139 had taken an older resident step off this page: it stopped for the host at every contact search. This one does not (H177).
      // If it cannot be built, the per-iteration path above still runs.
      if (eight) try { device = makeNedoResident(dev, { network: "tiled", edgeForm: "cross", manifest, bytes }); } catch (e) { device = null; }
    }
  } catch (e) { network = null; dat = null; device = null; }
  return { weights, network, dat, device };
}

export const SCENES = {
  balloon: {
    label: "Balloon  (volume / pressure)",
    desc: "A closed mesh under a single global volume constraint. Drive the pressure to inflate or deflate; at rest it conserves volume.",
    params: [{ name: "inflation", label: "Inflation", min: 0.4, max: 2.4, default: 1.6, step: 0.05 }],
    build() {
      const sph = generateIcosphere(2);
      const edges = buildEdges(sph.pos, sph.tris, 0.0004), batches = colorConstraints(edges);
      const restVol = enclosedVolume(sph.pos, sph.tris);
      const state = { pos: Float64Array.from(sph.pos), vel: new Float64Array(sph.n * 3), invMass: new Float64Array(sph.n).fill(1) };
      return { state, edges, tris: sph.tris, n: sph.n, batches, restVol };
    },
    step(s, p) { volumeSubstep(s.state, s.edges, s.batches, s.tris, s.restVol, { dt: 0.016, iterations: 8, inflation: p.inflation, gravity: [0, 0, 0] }); },
    status(s) { return "volume " + enclosedVolume(s.state.pos, s.tris).toFixed(2) + " / rest " + s.restVol.toFixed(2); },
  },
  muscle: {
    label: "Muscle  (volume + contractile fibres)",
    desc: "An elongated closed mesh whose axial fibres contract. Volume is conserved, so shortening forces the belly to bulge -- a biological actuator composed from two constraints.",
    params: [{ name: "activation", label: "Activation", min: 0, max: 1, default: 0.7, step: 0.05 }],
    build() {
      const belly = buildMuscleBelly(2, 2.2), batches = colorConstraints(belly.edges);
      const restVol = enclosedVolume(belly.pos, belly.tris);
      const state = { pos: Float64Array.from(belly.pos), vel: new Float64Array(belly.n * 3), invMass: new Float64Array(belly.n).fill(1) };
      return { state, edges: belly.edges, tris: belly.tris, n: belly.n, batches, restVol };
    },
    step(s, p) { contractMuscle(s.edges, p.activation, 0.35); muscleVolumeSubstep(s.state, s.edges, s.batches, s.tris, s.restVol, { dt: 0.016, iterations: 10, useVolume: true }); },
    status(s) { const sh = bellyShape(s.state.pos, s.n); return "length " + sh.length.toFixed(2) + "  girth " + sh.girth.toFixed(2) + "  vol " + enclosedVolume(s.state.pos, s.tris).toFixed(2); },
  },
  flag: {
    label: "Flag  (cloth in a sampled wind)",
    desc: "A cloth pinned at its pole in a sampled wind field. The wind and the edge constraints negotiate into a billow; the fabric flaps but holds together.",
    params: [{ name: "wind", label: "Wind", min: 0, max: 9, default: 5, step: 0.5 }],
    build() {
      const W = 14, H = 9, SP = 0.18, N = W * H;
      const { cons } = buildClothConstraints(W, H, SP, { structural: 0.0, shear: 0.0005, bending: 0.002 });
      const batches = colorConstraints(cons);
      const pos = new Float64Array(3 * N), vel = new Float64Array(3 * N), invMass = new Float64Array(N).fill(1);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; pos[3 * i] = x * SP - 1.2; pos[3 * i + 1] = 0.8 - y * SP; pos[3 * i + 2] = 0; if (x === 0) invMass[i] = 0; }
      const g = { nx: 8, ny: 8, nz: 8, ox: -2, oy: -2, oz: -1.5, sp: 0.6 };
      const field = { grid: buildVectorGrid(g.nx, g.ny, g.nz, g.ox, g.oy, g.oz, g.sp, () => [0, 0, 1]), dims: g };
      const edges = cons.map((c) => [c.i, c.j]);
      return { state: { pos, vel, invMass }, edges, cons, n: N, batches, field };
    },
    step(s, p) { windClothSubstep(s.state, s.cons, s.batches, s.field, { dt: 0.016, iterations: 12, gravity: [0, -2, 0], windStrength: p.wind }); },
    status(s) { return "strain " + maxStrain(s.state.pos, s.cons).toFixed(3) + "  (fabric holding)"; },
  },
  pile: {
    label: "Pile  (granular friction / repose)",
    desc: "Grains dropped onto a floor, each a two-way frictional contact. Friction lets them stack into a heap with an angle of repose instead of spreading flat -- chaotic but bit-reproducible.",
    params: [{ name: "mu", label: "Friction", min: 0.05, max: 0.9, default: 0.5, step: 0.05 }],
    ground: true, pointR: 3.2,
    build() {
      const cols = 5, rows = 5, layers = 5, N = cols * rows * layers, R = 0.09;
      const pos = new Float64Array(3 * N), vel = new Float64Array(3 * N), invMass = new Float64Array(N).fill(1);
      let k = 0; for (let ly = 0; ly < layers; ly++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { pos[3 * k] = (c - 2) * R * 2.05 + (ly % 2) * 0.01; pos[3 * k + 1] = 0.5 + ly * R * 2.1; pos[3 * k + 2] = (r - 2) * R * 2.05; k++; }
      return { state: { pos, vel, invMass }, edges: [], n: N, R };
    },
    step(s, p) { frictionalPileSubstep(s.state, [0, 1, 0], 0, p.mu, { dt: 0.016, iterations: 6, gravity: [0, -10, 0], radius: s.R }); },
    status(s) { const sh = pileShape(s.state.pos, s.n); return "height " + sh.height.toFixed(2) + "  radius " + sh.radius.toFixed(2) + "  aspect " + (sh.height / (sh.radius + 1e-6)).toFixed(2); },
  },
  stretch: {
    label: "Stretch  (anisotropic cloth)",
    desc: "A cloth hung from its top edge with a stiff warp and a soft weft. Under its own weight it sags far more along the compliant direction than the stiff one -- direction-dependent stiffness from a per-edge compliance.",
    params: [{ name: "weft", label: "Weft give", min: 0.00002, max: 0.003, default: 0.0015, step: 0.00002 }],
    build() {
      const W = 12, H = 12, SP = 0.16, N = W * H;
      const cons = buildAnisotropicCloth(W, H, SP, 0.00001, 0.0015), batches = colorConstraints(cons);
      const pos = new Float64Array(3 * N), vel = new Float64Array(3 * N), invMass = new Float64Array(N).fill(1);
      for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const i = z * W + x; pos[3 * i] = (x - W / 2) * SP; pos[3 * i + 1] = 0; pos[3 * i + 2] = z * SP; if (z === 0) invMass[i] = 0; }
      const edges = cons.map((c) => [c.i, c.j]);
      return { state: { pos, vel, invMass }, edges, cons, batches, n: N, W, H };
    },
    step(s, p) { for (const c of s.cons) if (c.dir === "weft") c.compliance = p.weft; anisotropicSubstep(s.state, s.cons, s.batches, { dt: 0.016, iterations: 14, force: [0, 0, 3] }); },
    status(s) { return "warp " + extent(s.state.pos, s.n, 0).toFixed(2) + "  weft " + extent(s.state.pos, s.n, 2).toFixed(2) + "  (soft dir stretches more)"; },
  },
  cloth: labSceneDef(loadNedo),
  soft: softSceneDef(nedoWeights),
  rigid: rigidSceneDef(nedoWeights),
  swirl: {
    label: "Swirl  (sampled vector field)",
    desc: "Particles carried by an external volumetric field, sampled trilinearly at each point -- the OpenStorm coupling. Here the field is a rotation, so the particles circulate as if caught in an eddy.",
    params: [{ name: "strength", label: "Field", min: 0.3, max: 3, default: 1.4, step: 0.1 }],
    pointR: 2.6,
    build() {
      const g = { nx: 8, ny: 8, nz: 8, ox: -1.4, oy: -1.4, oz: -1.4, sp: 0.4 };
      const field = { grid: buildVectorGrid(g.nx, g.ny, g.nz, g.ox, g.oy, g.oz, g.sp, (x, y, z) => [-z, 0.12, x]), dims: g };
      const N = 90, pos = new Float64Array(3 * N), vel = new Float64Array(3 * N), invMass = new Float64Array(N).fill(1);
      for (let i = 0; i < N; i++) { const a = (i * 2.399963), rr = 0.25 + (i % 9) * 0.09; pos[3 * i] = Math.cos(a) * rr; pos[3 * i + 1] = -0.9 + (i % 7) * 0.25; pos[3 * i + 2] = Math.sin(a) * rr; }
      return { state: { pos, vel, invMass }, edges: [], field, n: N };
    },
    step(s, p) { sampledFieldSubstep(s.state, s.field, { dt: 0.016, strength: p.strength, damping: 0.008 }); },
    status(s) { let r = 0; for (let i = 0; i < s.n; i++) { const x = s.state.pos[3 * i], z = s.state.pos[3 * i + 2]; r += Math.sqrt(x * x + z * z); } return "mean radius " + (r / s.n).toFixed(2) + "  (circulating)"; },
  },
  diffusion: {
    label: "Diffusion  (thermal coupling: warmth drives Brownian motion)",
    desc: "The Blobarium's thermal coupling. A temperature sets a diffusion coefficient by Stokes-Einstein, which sets the Brownian kick on the blob centres; a temperature read back from their measured wander tracks the one you dialled in. The Brownian kick uses the strict-libm Gaussian (erfinv on the proven strict erf), so this coupling is now cross-architecture bit-identical -- fingerprint subsystem thermal-diffusion.",
    params: [{ name: "tempK", label: "Temp (K)", min: 250, max: 373, default: 300, step: 1 }],
    pointR: 4.5, blobs: true, blobR: 0.5,
    build() {
      const scen = SCENARIOS.bacterium, rnd = lcg(20260715), N = 7;
      const centres = []; for (let i = 0; i < N; i++) centres.push({ x: (i - 3) * 0.12, y: ((i % 3) - 1) * 0.12, z: ((i % 2) - 0.5) * 0.24 });
      return { state: { pos: new Float64Array(3 * N), vel: new Float64Array(3 * N), invMass: new Float64Array(N).fill(1) }, edges: [], n: N, centres, rnd, scen, ring: [], box: 1.4, commandedK: 300, measK: null, D: null };
    },
    step(s, p) {
      s.commandedK = p.tempK; const D = warmthOfKelvin(p.tempK, s.scen); s.D = D;
      strictJitterCentres(s.centres, { D, dt: 1 / 60, rnd: s.rnd });
      for (const b of s.centres) for (const k of ["x", "y", "z"]) { if (b[k] > s.box) b[k] = 2 * s.box - b[k]; else if (b[k] < -s.box) b[k] = -2 * s.box - b[k]; }
      for (let i = 0; i < s.n; i++) { s.state.pos[3 * i] = s.centres[i].x; s.state.pos[3 * i + 1] = s.centres[i].y; s.state.pos[3 * i + 2] = s.centres[i].z; }
      s.ring.push(s.centres.map((b) => [b.x, b.y, b.z])); const W = 120; if (s.ring.length > W) s.ring.shift();
      if (s.ring.length === W) { const old = s.ring[0], disp = []; for (let i = 0; i < s.n; i++) disp.push([s.centres[i].x - old[i][0], s.centres[i].y - old[i][1], s.centres[i].z - old[i][2]]); s.measK = measuredT(disp, W / 60, s.scen); }
    },
    status(s) { return "commanded " + s.commandedK.toFixed(0) + "K   measured " + (s.measK == null ? "\u2026" : s.measK.toFixed(0) + "K") + "   D " + (s.D == null ? "\u2026" : s.D.toExponential(2)); },
  },
  aquarium: {
    label: "Aquarium  (box3d collision + thermal drive)",
    desc: "The full Blobarium physics minus the blobby render: seven centres as colliding rigid bodies, warmth driving their Brownian jostle against a soft trap. Collisions keep them from overlapping. RUNS ON box3d WASM ON THE RIG; here (and anywhere the WASM is not built) it uses the planar-fallback world the lockstep gate proves deterministic, so bodies collide in the x-z plane.",
    params: [{ name: "tempK", label: "Temp (K)", min: 250, max: 373, default: 320, step: 1 }],
    pointR: 3, bodyRadius: 0.16, blobs: true, blobR: 0.34,
    build() {
      const w = planarFallbackWorld(), N = 7, rnd = lcg(20260715), scen = SCENARIOS.bacterium, half = 0.16;
      for (let i = 0; i < N; i++) { const a = i / N * 6.283185; w.addBox({ pos: [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], half }); }
      return { state: { pos: new Float64Array(3 * N), vel: new Float64Array(3 * N), invMass: new Float64Array(N).fill(1) }, edges: [], n: N, world: w, rnd, scen, kTrap: 6, damp: 0.9, commandedK: 320 };
    },
    step(s, p) {
      s.commandedK = p.tempK; const D = warmthOfKelvin(p.tempK, s.scen), dt = 1 / 60, kick = Math.sqrt(2 * D * dt) * 7;
      const tr = s.world.readTransforms(), vel = s.world.readVelocities();
      for (let i = 0; i < s.n; i++) { const px = tr[i * 7], pz = tr[i * 7 + 2], vx = vel[i * 3], vz = vel[i * 3 + 2];
        s.world.impulse(i, [strictGaussian(s.rnd) * kick - s.kTrap * px * dt - s.damp * vx * dt, 0, strictGaussian(s.rnd) * kick - s.kTrap * pz * dt - s.damp * vz * dt]); }
      s.world.step(dt);
      const t2 = s.world.readTransforms(); for (let i = 0; i < s.n; i++) { s.state.pos[3 * i] = t2[i * 7]; s.state.pos[3 * i + 1] = t2[i * 7 + 1]; s.state.pos[3 * i + 2] = t2[i * 7 + 2]; }
    },
    status(s) { let mind = Infinity, sp = 0; const p = s.state.pos; for (let i = 0; i < s.n; i++) { sp += Math.sqrt(p[3 * i] ** 2 + p[3 * i + 2] ** 2); for (let j = i + 1; j < s.n; j++) { const dx = p[3 * i] - p[3 * j], dz = p[3 * i + 2] - p[3 * j + 2], d = Math.sqrt(dx * dx + dz * dz); if (d < mind) mind = d; } } return "commanded " + s.commandedK.toFixed(0) + "K   cloud " + (sp / s.n).toFixed(2) + "   nearest pair " + mind.toFixed(2) + " (>= 2*radius = collision holding)"; },
  },
  centrifuge: {
    label: "Centrifuge  (rotating-frame sedimentation)",
    desc: "A mixture spun in a fluid. Centrifugal force flings each particle outward against Stokes drag, and the balance gives a sedimentation coefficient s = 2a\u00b2\u0394\u03c1/9\u03b7 that grows with the square of size and with excess density -- so the heavy-big particles (red) race to the wall, the light-small (cyan) lag near the axis, and the mixture separates into bands. Pure mechanics, not chemistry. Cross-architecture bit-identical.",
    params: [{ name: "omega", label: "Spin \u03c9", min: 0.3, max: 1.3, default: 0.7, step: 0.02 }],
    pointR: 3.4,
    build() {
      const spec = [{ a: 0.6, rho: 1.5, c: "#33ccff" }, { a: 0.9, rho: 2.0, c: "#ffcc44" }, { a: 1.3, rho: 2.6, c: "#ff5533" }];
      const parts = [], colors = []; let k = 0;
      for (let sp = 0; sp < 3; sp++) for (let i = 0; i < 14; i++) { parts.push({ r: 0.1 + 0.004 * i, theta: k * 2.399963, a: spec[sp].a, rho: spec[sp].rho, species: sp }); colors.push(spec[sp].c); k++; }
      const N = parts.length;
      return { state: { pos: new Float64Array(3 * N), vel: new Float64Array(3 * N), invMass: new Float64Array(N).fill(1) }, edges: [], n: N, parts, colors, rMax: 1, rotor: 0, ground: true };
    },
    step(s, p) {
      centrifugeStep(s.parts, { omega: p.omega, dt: 1 / 60, rhoF: 1, eta: 1, rMax: s.rMax }); s.rotor += 0.02;
      for (let i = 0; i < s.n; i++) { const pt = s.parts[i], th = pt.theta + s.rotor; s.state.pos[3 * i] = pt.r * Math.cos(th); s.state.pos[3 * i + 1] = 0; s.state.pos[3 * i + 2] = pt.r * Math.sin(th); }
    },
    status(s) { return "bands (mean r):  light " + bandR(s.parts, 0).toFixed(2) + "   medium " + bandR(s.parts, 1).toFixed(2) + "   heavy " + bandR(s.parts, 2).toFixed(2) + "   \u2014 separated by s"; },
  },
  gyroscope: {
    label: "Gyroscope  (precession)",
    desc: "A spinning flywheel pivoted at one end. Gravity should tip it over, but its angular momentum turns the pull sideways: the axis sweeps a cone around the vertical instead of falling -- precession. Raise the spin and the precession SLOWS (rate = mg\u2113/|L|), the gyroscope's counterintuitive signature. Pure angular-momentum mechanics, cross-architecture bit-identical.",
    params: [{ name: "omega", label: "Spin \u03c9", min: 20, max: 90, default: 40, step: 1 }],
    build() {
      const g = makeGyro({ omega: 40, I: 1, axis: [0.48, 0.88, 0] }), ringN = 18, N = 2 + ringN;
      const edges = [[0, 1]]; for (let i = 0; i < ringN; i++) edges.push([2 + i, 2 + (i + 1) % ringN]); for (let i = 0; i < ringN; i += 3) edges.push([1, 2 + i]);
      return { state: { pos: new Float64Array(3 * N), vel: new Float64Array(3 * N), invMass: new Float64Array(N).fill(1) }, edges, n: N, gyro: g, ringN, phase: 0, len: 1.15, discR: 0.42 };
    },
    step(s, p) {
      const g = s.gyro, cur = Math.sqrt(g.L[0] ** 2 + g.L[1] ** 2 + g.L[2] ** 2), k = p.omega / cur;
      g.L[0] *= k; g.L[1] *= k; g.L[2] *= k;                 // set |L| = I*omega live (I = 1) so the slider changes the rate
      gyroStep(g, { tipTorque: 12, dt: 1 / 60 }); s.phase += p.omega * 0.015;
      const mag = Math.sqrt(g.L[0] ** 2 + g.L[1] ** 2 + g.L[2] ** 2), ax = [g.L[0] / mag, g.L[1] / mag, g.L[2] / mag];
      const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      let u = cr(ax, [0, 1, 0]); let un = Math.sqrt(u[0] ** 2 + u[1] ** 2 + u[2] ** 2); if (un < 1e-6) { u = cr(ax, [1, 0, 0]); un = Math.sqrt(u[0] ** 2 + u[1] ** 2 + u[2] ** 2); } u = [u[0] / un, u[1] / un, u[2] / un];
      const v = cr(ax, u), P = s.state.pos;
      P[0] = 0; P[1] = 0; P[2] = 0; const tip = [ax[0] * s.len, ax[1] * s.len, ax[2] * s.len]; P[3] = tip[0]; P[4] = tip[1]; P[5] = tip[2];
      for (let i = 0; i < s.ringN; i++) { const a = s.phase + i / s.ringN * 6.283185, c = Math.cos(a), sn = Math.sin(a), o = 3 * (2 + i); P[o] = tip[0] + s.discR * (c * u[0] + sn * v[0]); P[o + 1] = tip[1] + s.discR * (c * u[1] + sn * v[1]); P[o + 2] = tip[2] + s.discR * (c * u[2] + sn * v[2]); }
    },
    status(s) { const g = s.gyro, mag = Math.sqrt(g.L[0] ** 2 + g.L[1] ** 2 + g.L[2] ** 2); return "spin |L| " + mag.toFixed(0) + "   axis tilt cos " + (g.L[1] / mag).toFixed(2) + " (held)   \u2014 faster spin precesses slower"; },
  },
  "pendulum-wave": {
    label: "Pendulum wave",
    desc: "Fifteen pendulums whose lengths are tuned so the longest does k swings each cycle, the next k+1, and so on. Released together they start in step, fan into a travelling wave, fold into two groups and finer patterns, then -- because every one completes a whole number of swings at once -- snap back into step and repeat. Each is an exact harmonic oscillator (strict-trig rotation), so the re-sync is perfect and cross-architecture bit-identical.",
    params: [{ name: "k", label: "Swings k", min: 12, max: 34, default: 20, step: 1 }],
    pointR: 4,
    build() {
      const s = { N: 15, kCur: 0, spacing: 0.16, top: 0.85, dispL: [], wave: null };
      s.rebuild = (k) => { s.wave = makePendulumWave({ N: s.N, k, cycle: 60, amp: 0.32, dt: 1 / 60 }); const Ls = s.wave.pend.map((p) => p.L), mx = Math.max(...Ls); s.dispL = Ls.map((L) => 0.5 + 0.95 * (L / mx)); };
      s.rebuild(20); s.kCur = 20;
      const pts = 2 * s.N, edges = []; for (let i = 0; i < s.N; i++) edges.push([2 * i, 2 * i + 1]);
      s.state = { pos: new Float64Array(3 * pts), vel: new Float64Array(3 * pts), invMass: new Float64Array(pts).fill(1) }; s.edges = edges; s.n = pts;
      return s;
    },
    step(s, p) {
      if (p.k !== s.kCur) { s.rebuild(p.k); s.kCur = p.k; }
      pendulumStep(s.wave);
      const off = (s.N - 1) / 2, P = s.state.pos;
      for (let i = 0; i < s.N; i++) { const th = s.wave.pend[i].theta, L = s.dispL[i], x = (i - off) * s.spacing, pv = 3 * (2 * i), bb = 3 * (2 * i + 1); P[pv] = x; P[pv + 1] = s.top; P[pv + 2] = 0; P[bb] = x; P[bb + 1] = s.top - L * Math.cos(th); P[bb + 2] = L * Math.sin(th); }
    },
    status(s) { return "cycle t " + s.wave.t.toFixed(1) + " / " + s.wave.cycle + "   spread " + angleSpread(s.wave).toFixed(3) + "   (0 = in step; re-syncs every cycle)"; },
  },
  orbit: {
    label: "Orbit  (two-body gravity)",
    desc: "Two bodies under Newton's gravity, integrated by symplectic velocity-Verlet. The light body traces a closed ellipse with the heavy one at a focus; the trail shows the path. Energy stays bounded and angular momentum is conserved, so the orbit does not spiral -- a forward-Euler step would open it into a spiral within a few laps. Only +,-,*,/,sqrt, so it is cross-architecture bit-identical.",
    params: [{ name: "e", label: "Eccentricity", min: 0, max: 0.7, default: 0.4, step: 0.02 }],
    pointR: 3,
    build() {
      const s = { eCur: 0, trail: [], K: 150 };
      s.rebuild = (e) => { s.sys = keplerPair({ G: 1, m1: 1, m2: 0.001, a: 1, e }); s.trail = []; };
      s.rebuild(0.4); s.eCur = 0.4;
      const pts = 2 + s.K;
      s.state = { pos: new Float64Array(3 * pts), vel: new Float64Array(3 * pts), invMass: new Float64Array(pts).fill(1) };
      s.edges = []; for (let i = 0; i < s.K - 1; i++) s.edges.push([2 + i, 2 + i + 1]);
      s.n = pts; s.colors = ["#ffcc44", "#33ccff"]; for (let i = 0; i < s.K; i++) s.colors.push("#215038");
      return s;
    },
    step(s, p) {
      if (p.e !== s.eCur) { s.rebuild(p.e); s.eCur = p.e; }
      for (let k = 0; k < 12; k++) orbitStep(s.sys, 0.002);
      const b = s.sys.bodies, P = s.state.pos;
      P[0] = b[0].r[0]; P[1] = b[0].r[1]; P[2] = b[0].r[2]; P[3] = b[1].r[0]; P[4] = b[1].r[1]; P[5] = b[1].r[2];
      s.trail.push([b[1].r[0], b[1].r[1], b[1].r[2]]); if (s.trail.length > s.K) s.trail.shift();
      for (let i = 0; i < s.K; i++) { const t = s.trail[i] || s.trail[0] || [0, 0, 0], o = 3 * (2 + i); P[o] = t[0]; P[o + 1] = t[1]; P[o + 2] = t[2]; }
    },
    status(s) { return "separation " + separation(s.sys).toFixed(3) + "   energy " + totalEnergy(s.sys).toFixed(4) + " (bounded)   L " + angularMomentum(s.sys).toFixed(4) + " (conserved)"; },
  },
  vibrations: {
    label: "Vibrations  (normal modes)",
    desc: "A row of masses on springs, ends pinned. Set it in a normal mode -- shape sin(j\u03c0n/(N+1)) -- and the whole string oscillates at one frequency with its pattern frozen in space, a standing wave. Mode j has j humps and rings at \u03c9_j = 2\u221a(k/m)\u00b7sin(j\u03c0/2(N+1)); higher modes ring faster. Any vibration is a sum of these. Symplectic and cross-architecture bit-identical.",
    params: [{ name: "mode", label: "Mode j", min: 1, max: 12, default: 3, step: 1 }],
    pointR: 4,
    build() {
      const s = { N: 12, jCur: 0, amp: 0.5 };
      s.rebuild = (j) => { s.chain = makeChain({ N: s.N, k: 1, m: 1 }); setMode(s.chain, j, s.amp); };
      s.rebuild(3); s.jCur = 3;
      const pts = s.N + 2, im = new Float64Array(pts).fill(1); im[0] = 0; im[pts - 1] = 0;
      s.edges = []; for (let i = 0; i < pts - 1; i++) s.edges.push([i, i + 1]);
      s.state = { pos: new Float64Array(3 * pts), vel: new Float64Array(3 * pts), invMass: im }; s.n = pts;
      return s;
    },
    step(s, p) {
      if (p.mode !== s.jCur) { s.rebuild(p.mode); s.jCur = p.mode; }
      for (let k = 0; k < 3; k++) chainStep(s.chain, 1 / 240);
      const N = s.N, P = s.state.pos, spacing = 1.8 / (N + 1);
      P[0] = -0.9; P[1] = 0; P[2] = 0;
      for (let n = 0; n < N; n++) { const o = 3 * (n + 1); P[o] = -0.9 + spacing * (n + 1); P[o + 1] = s.chain.x[n]; P[o + 2] = 0; }
      const r = 3 * (N + 1); P[r] = 0.9; P[r + 1] = 0; P[r + 2] = 0;
    },
    status(s) { return "mode " + s.jCur + "   frequency " + modeFreq(s.chain, s.jCur).toFixed(3) + "   energy " + chainEnergy(s.chain).toFixed(3) + " (bounded)  \u2014 a standing wave"; },
  },
  "figure-eight": {
    label: "Figure-eight  (three-body)",
    desc: "Three equal masses given exactly the right push chase each other forever around a single figure-eight curve -- never colliding, never escaping, each a third of a period behind the next on the same track. Found numerically in 1993, proved to exist in 2000, and stable only for one precise set of initial conditions. Same N-body gravity and symplectic step as the orbit scene, so it is cross-architecture bit-identical.",
    params: [{ name: "trail", label: "Trail", min: 40, max: 400, default: 220, step: 20 }],
    pointR: 5,
    build() {
      const s = { sys: makeFigureEight(), trails: [[], [], []], K: 220, cols: ["#ff5a5a", "#5affa0", "#5a9cff"] };
      const maxPts = 3 + 3 * 400;   // the Trail slider's longest: room for 220 only left a longer trail's points off the end of the array, not finite (2026-12-24)
      s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
      s.n = 3; s.edges = []; s.colors = [...s.cols];
      return s;
    },
    step(s, p) {
      s.K = p.trail | 0;
      for (let k = 0; k < 6; k++) orbitStepFig(s.sys, 0.0005);
      const P = s.state.pos, b = s.sys.bodies;
      for (let i = 0; i < 3; i++) { s.trails[i].push([b[i].r[0], b[i].r[1], b[i].r[2]]); if (s.trails[i].length > s.K) s.trails[i].shift(); }
      // layout: 3 bodies, then each body's trail
      const cols = [], edges = []; let idx = 0;
      for (let i = 0; i < 3; i++) { P[3 * idx] = b[i].r[0]; P[3 * idx + 1] = b[i].r[1]; P[3 * idx + 2] = b[i].r[2]; cols[idx] = s.cols[i]; idx++; }
      for (let i = 0; i < 3; i++) { const tr = s.trails[i]; for (let j = 0; j < tr.length; j++) { const o = 3 * idx; P[o] = tr[j][0]; P[o + 1] = tr[j][1]; P[o + 2] = tr[j][2]; cols[idx] = s.cols[i]; if (j > 0) edges.push([idx - 1, idx]); idx++; } }
      s.n = idx; s.colors = cols; s.edges = edges;
    },
    status(s) { return "three-body figure-eight   period " + FIG8_PERIOD.toFixed(3) + "   one curve, three dancers a third of a period apart"; },
  },
    "black-hole": {
      label: "Black hole  (Paczynski-Wiita)",
      desc: "A black hole with nothing imaginary in it. The gravity is real; a Paczynski-Wiita potential reproduces the true relativistic structure a Newtonian point mass cannot -- an event horizon (the dark ring), a photon sphere, an innermost stable circular orbit at 6GM/c^2, and orbits that PRECESS instead of closing. Start outside the ISCO and the orbit is stable and slowly precesses; start inside and it plunges through the horizon and is captured. Pure arithmetic, so it is cross-architecture bit-identical.",
      params: [{ name: "r0", label: "Start radius", min: 4, max: 20, default: 10, step: 0.5 }],
      pointR: 5,
      build() {
        const G = 1, M = 1, c = 1, rs = bhRs3(M, G, c);
        const s = { G, M, c, rs, r0: 10, K: 320, trail: [], p: null };
        s.reset = (r0) => { s.r0 = r0; s.p = bhMake3(r0, 1.05 * bhVc3(r0, M, G, rs)); s.trail = []; };
        s.reset(10);
        const maxPts = 2 + s.K + 48;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 2; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        if (Math.abs((p.r0 || 10) - s.r0) > 1e-6) s.reset(p.r0 || 10);
        for (let k = 0; k < 8 && !s.p.captured; k++) bhStep3(s.p, 0.01, s.M, s.G, s.rs);
        s.trail.push([s.p.r[0], 0, s.p.r[1]]); if (s.trail.length > s.K) s.trail.shift();
        const P = s.state.pos, cols = [], edges = []; let idx = 0;
        P[0] = 0; P[1] = 0; P[2] = 0; cols[idx] = "#0a0c10"; idx++;                                  // the hole
        P[3 * idx] = s.p.r[0]; P[3 * idx + 1] = 0; P[3 * idx + 2] = s.p.r[1]; cols[idx] = s.p.captured ? "#ff5a5a" : "#ffcc66"; idx++;   // the star
        const ringStart = idx;                                                                        // event-horizon ring
        for (let a = 0; a < 48; a++) { const th = a / 48 * Math.PI * 2; P[3 * idx] = s.rs * Math.cos(th); P[3 * idx + 1] = 0; P[3 * idx + 2] = s.rs * Math.sin(th); cols[idx] = "#7a2a2a"; if (a > 0) edges.push([idx - 1, idx]); idx++; }
        edges.push([idx - 1, ringStart]);
        for (let j = 0; j < s.trail.length; j++) { const t = s.trail[j]; P[3 * idx] = t[0]; P[3 * idx + 1] = t[1]; P[3 * idx + 2] = t[2]; cols[idx] = "#33ccff"; if (j > 0) edges.push([idx - 1, idx]); idx++; }   // precession trail
        s.n = idx; s.colors = cols; s.edges = edges;
      },
      status(s) {
        // v4587 -- the old line said "inside the ISCO -- unstable" for r0 < 6, and physics/apsidalKnob.mjs measured that this
        // launch (1.05 x circular speed) NEVER plunges: rMin = r0 down to 5, and below r0 ~ 4.6 the orbit is UNBOUND and escapes.
        // The ISCO is a circular orbit's stability limit; what this slider changes is the precession per orbit and, at the bottom,
        // whether the orbit is bound at all. The energy is the page's own (bhEnergy), so the word on screen is the measurement's.
        const E = 0.5 * (s.p.v[0] * s.p.v[0] + s.p.v[1] * s.p.v[1]) - s.G * s.M / (Math.hypot(s.p.r[0], s.p.r[1]) - s.rs);
        return "horizon " + s.rs.toFixed(2) + "   photon sphere " + bhPh3(s.M, s.G, s.c).toFixed(2) + "   ISCO " + bhIsco3(s.M, s.G, s.c).toFixed(2) + " (a circular orbit's limit; this launch is 1.05 x circular)   r0 " + s.r0.toFixed(1) + "   E " + E.toFixed(3) + "   " + (s.p.captured ? "CAPTURED -- plunged through the horizon" : (E >= 0 ? "UNBOUND at this start radius -- escaping, not plunging" : "bound -- precessing, apoapsis " + s.p.rMax.toFixed(1)));
      },
    },
    "solar-system": {
      label: "Solar system  (real orbital elements)",
      desc: "The real solar system, built from standard orbital elements -- each planet's true semi-major axis, eccentricity and mass -- dropped into the same N-body gravity engine. Real data, baked from a JPL-style element set rather than fetched live, so it stays deterministic and needs no internet. Kepler's laws are not imposed here, they emerge: the inner planets sweep fast, the outer ones crawl, and period-squared grows as radius-cubed. Pure arithmetic, cross-architecture bit-identical.",
      params: [{ name: "planets", label: "Planets", min: 2, max: 8, default: 6, step: 1 }],
      pointR: 4,
      build() {
        const SC = 0.15;
        const s = { np: 6, SC, sys: null, trails: [], K: 380, cols: ["#ffd94a", "#b0b0b0", "#e8c07a", "#4a90d9", "#d9603a", "#e8b96a", "#e6d59a", "#8fd9e6", "#5a7de6"] };
        s.reset = (n) => { s.np = n; s.sys = makeSolarSys(n); s.trails = Array.from({ length: n + 1 }, () => []); };
        s.reset(6);
        const maxPts = 9 + 9 * s.K;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 7; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        const n = p.planets | 0; if (n !== s.np) s.reset(n);
        for (let k = 0; k < 4; k++) orbitStep(s.sys, 0.004);
        const b = s.sys.bodies, P = s.state.pos, SC = s.SC, cols = [], edges = []; let idx = 0;
        for (let i = 0; i < b.length; i++) { s.trails[i].push([b[i].r[0] * SC, b[i].r[1] * SC, b[i].r[2] * SC]); if (s.trails[i].length > s.K) s.trails[i].shift(); }
        for (let i = 0; i < b.length; i++) { P[3 * idx] = b[i].r[0] * SC; P[3 * idx + 1] = b[i].r[1] * SC; P[3 * idx + 2] = b[i].r[2] * SC; cols[idx] = s.cols[i] || "#fff"; idx++; }
        for (let i = 1; i < b.length; i++) { const tr = s.trails[i]; for (let j = 0; j < tr.length; j++) { const o = 3 * idx; P[o] = tr[j][0]; P[o + 1] = tr[j][1]; P[o + 2] = tr[j][2]; cols[idx] = s.cols[i] || "#fff"; if (j > 0) edges.push([idx - 1, idx]); idx++; } }
        s.n = idx; s.colors = cols; s.edges = edges;
      },
      status(s) { return s.np + " planets on real orbital elements   inner sweep fast, outer crawl   Kepler III: T^2 grows as a^3"; },
    },
    "neutron-star": {
      label: "Neutron star  (real 1.4 M-sun, 11 km)",
      desc: "A canonical neutron star with real documented specs -- Schwarzschild radius ~4 km, compactness ~0.2, escape velocity ~0.6c. The same relativistic gravity as the black hole, but with a SURFACE (the dark ring): its innermost stable orbit sits just above that surface, so an orbit that plunges IMPACTS the surface rather than falling through a horizon. Start high and it precesses; start low and it hits the ground. Pure arithmetic, cross-architecture bit-identical.",
      params: [{ name: "r0", label: "Start radius (rs=2 units)", min: 5.4, max: 16, default: 9, step: 0.5 }],
      pointR: 5,
      build() {
        const M = 1.4, R = 11, surf = nsSurf3(M, R);
        const s = { M, R, surf, r0: 9, K: 320, trail: [], p: null };
        s.reset = (r0) => { s.r0 = r0; s.p = nsMake3(r0, 1.02); s.trail = []; };
        s.reset(9);
        const maxPts = 2 + s.K + 48;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 2; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        if (Math.abs((p.r0 || 9) - s.r0) > 1e-6) s.reset(p.r0 || 9);
        for (let k = 0; k < 8 && !s.p.impacted; k++) nsStep3(s.p, 0.008, s.surf);
        s.trail.push([s.p.r[0], 0, s.p.r[1]]); if (s.trail.length > s.K) s.trail.shift();
        const P = s.state.pos, cols = [], edges = []; let idx = 0;
        P[0] = 0; P[1] = 0; P[2] = 0; cols[idx] = "#dfe8ff"; idx++;                                   // the neutron star (bright)
        P[3 * idx] = s.p.r[0]; P[3 * idx + 1] = 0; P[3 * idx + 2] = s.p.r[1]; cols[idx] = s.p.impacted ? "#ff5a5a" : "#ffcc66"; idx++;   // the orbiter
        const ringStart = idx;                                                                        // the SURFACE ring
        for (let a = 0; a < 48; a++) { const th = a / 48 * Math.PI * 2; P[3 * idx] = s.surf * Math.cos(th); P[3 * idx + 1] = 0; P[3 * idx + 2] = s.surf * Math.sin(th); cols[idx] = "#3a5a9a"; if (a > 0) edges.push([idx - 1, idx]); idx++; }
        edges.push([idx - 1, ringStart]);
        for (let j = 0; j < s.trail.length; j++) { const t = s.trail[j]; P[3 * idx] = t[0]; P[3 * idx + 1] = t[1]; P[3 * idx + 2] = t[2]; cols[idx] = "#33ccff"; if (j > 0) edges.push([idx - 1, idx]); idx++; }
        s.n = idx; s.colors = cols; s.edges = edges;
      },
      status(s) { return "surface " + s.surf.toFixed(2) + " (rs=2 units)   ISCO 6   compactness " + nsC3(s.M, s.R).toFixed(2) + "   v_esc " + nsEsc3(s.M, s.R).toFixed(2) + "c   " + (s.p.impacted ? "IMPACTED the surface" : "bound -- precessing (the surface at " + s.surf.toFixed(2) + " sits below the slider; at 1.02 x circular speed nothing here plunges, v4587)"); },
    },
    "white-dwarf": {
      label: "White dwarf -> supernova  (real Chandrasekhar physics)",
      desc: "A white dwarf held up by electron degeneracy pressure, with the real mass-radius relation that runs BACKWARDS: drag the mass up and the star gets SMALLER (R ~ M^-1/3), the counterintuitive but documented signature of degenerate matter. Push it past the Chandrasekhar limit (~1.44 solar masses) and degeneracy pressure loses -- the star collapses and its ejecta expand outward, a real Type Ia supernova triggered by a threshold, not an effect. No fireball painted on; the physics is the whole show. (Gated but honestly NOT in the cross-arch fingerprint -- its fractional powers are not bit-identical guaranteed like sqrt is.)",
      params: [{ name: "mass", label: "Mass (solar masses)", min: 0.3, max: 1.6, default: 0.6, step: 0.02 }],
      pointR: 4,
      build() {
        const s = { mass: 0.6, Mch: wdMch(2), boom: 0, K: 64 };
        const maxPts = 2 * s.K + 4;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 0; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        const m = p.mass || 0.6;
        if (m >= s.Mch) s.boom += 1; else s.boom = 0;                         // collapsed: eject shell grows with time
        const P = s.state.pos, cols = [], edges = []; let idx = 0;
        const SCALE = 40;
        if (m < s.Mch) {
          const R = wdRadius(m) * SCALE;                                       // the star: a disc that SHRINKS as mass rises
          const ringStart = idx;
          for (let a = 0; a < s.K; a++) { const th = a / s.K * Math.PI * 2; P[3 * idx] = R * Math.cos(th); P[3 * idx + 1] = 0; P[3 * idx + 2] = R * Math.sin(th); cols[idx] = "#eaf0ff"; if (a > 0) edges.push([idx - 1, idx]); idx++; }
          edges.push([idx - 1, ringStart]);
          P[3 * idx] = 0; P[3 * idx + 1] = 0; P[3 * idx + 2] = 0; cols[idx] = "#dfe8ff"; idx++;   // core
        } else {
          const R = 0.15 + s.boom * 0.02;                                      // ejecta shell expanding outward (real, not a fireball)
          const ringStart = idx;
          for (let a = 0; a < s.K; a++) { const th = a / s.K * Math.PI * 2; P[3 * idx] = R * Math.cos(th); P[3 * idx + 1] = 0; P[3 * idx + 2] = R * Math.sin(th); cols[idx] = "#ffcc66"; if (a > 0) edges.push([idx - 1, idx]); idx++; }
          edges.push([idx - 1, ringStart]);
          P[3 * idx] = 0; P[3 * idx + 1] = 0; P[3 * idx + 2] = 0; cols[idx] = "#ff7a3a"; idx++;   // collapsed remnant
        }
        s.n = idx; s.colors = cols; s.edges = edges; s.mass = m;
      },
      status(s) { return s.mass < s.Mch ? ("stable white dwarf   radius " + wdRadiusKm(s.mass).toFixed(0) + " km   (heavier = smaller)   Chandrasekhar limit " + s.Mch.toFixed(2)) : ("PAST THE CHANDRASEKHAR LIMIT (" + s.Mch.toFixed(2) + ") -- collapsed, ejecta expanding: a Type Ia supernova"); },
    },
    "plasma": {
      label: "Plasma -- a charged particle in a magnetic bottle",
      desc: "A charged particle spiralling along the field lines of a magnetic bottle under the Lorentz force F = qv x B. The field is weak in the middle and strong at both ends; drag the pitch down (more motion along the field) and the particle sits in the LOSS CONE and runs straight out the end, drag it up and the particle mirrors, reflects, and stays trapped, bouncing back and forth. A magnetic force does no work, so the speed never changes -- the trajectory only turns. Real confinement, pure arithmetic (Boris pusher, no trig), cross-architecture bit-identical.",
      params: [{ name: "vpar", label: "Along-field velocity (pitch)", min: 0.2, max: 1.6, default: 0.4, step: 0.05 }],
      pointR: 3,
      build() {
        const s = { vpar: 0.4, K: 900, trail: [], p: null, B0: 1, L: 5 };
        s.reset = (vpar) => { s.vpar = vpar; s.p = plMake3(1.0, vpar); s.trail = []; };
        s.reset(0.4);
        const maxPts = s.K + 40;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 0; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        if (Math.abs((p.vpar || 0.4) - s.vpar) > 1e-6) s.reset(p.vpar || 0.4);
        for (let k = 0; k < 6; k++) plStep3(s.p, 0.02, s.B0, s.L);
        s.trail.push([s.p.r[0], s.p.r[2], s.p.r[1]]); if (s.trail.length > s.K) s.trail.shift();     // z along horizontal for view
        const P = s.state.pos, cols = [], edges = []; let idx = 0;
        // the two mirror "ends" of the bottle, as reference markers on the axis
        for (const zz of [-s.L, s.L]) { P[3 * idx] = zz; P[3 * idx + 1] = 0; P[3 * idx + 2] = 0; cols[idx] = "#3a5a9a"; idx++; }
        for (let j = 0; j < s.trail.length; j++) { const t = s.trail[j]; P[3 * idx] = t[0]; P[3 * idx + 1] = t[1]; P[3 * idx + 2] = t[2]; cols[idx] = j === s.trail.length - 1 ? "#ffcc66" : "#33ccff"; if (j > 0) edges.push([idx - 1, idx]); idx++; }
        s.n = idx; s.colors = cols; s.edges = edges;
      },
      // v4587 -- the old line called zMax > L "IN THE LOSS CONE -- escaping": this bottle's field grows without bound (Bz = B0 (1 + z^2/L^2)),
      // so it has no loss cone and every run reflects (physics/labScenes.mjs's plasma row: 4 reflections at vpar = 1.2 and 1.6). The
      // markers at +-L are reference marks, not ends. The mirror-point law z_m = L vpar/vperp is shown as the estimate it is: 5-11 % off
      // at this gyroradius, measured, which is why the scene has no adjudicator.
      status(s) { const zm = s.L * s.vpar / 1.0; return "speed^2 " + plSpeed3(s.p).toFixed(3) + " (constant -- no work done)   reflections " + s.p.reflections + "   max|z| " + s.p.zMax.toFixed(1) + " (adiabatic estimate " + zm.toFixed(1) + ", 5-11 % off at this gyroradius)   " + (s.p.zMax > s.L ? "mirroring beyond the +-L marks -- the field keeps growing, there is no loss cone" : "TRAPPED -- mirroring inside the bottle"); },
    },
    "impact": {
      label: "Asteroid impact -- approach, entry, energy (no theatre)",
      desc: "An asteroid approaching a planet, with gravity bending its path. Aim it with the impact-parameter slider: inside the capture radius (which is WIDER than the planet, because gravity focuses the approach) it curves in and hits; outside it, gravity slings it past on a hyperbolic flyby. The thin ring is the sliver of atmosphere. No fireball is drawn -- the physics is the approach, the escape-speed floor on the impact, the one-half m v-squared energy and the cube-root crater scaling, all in the gate. The vacuum approach is sqrt-only and fingerprinted; the exponential atmosphere and crater law are gated-only.",
      params: [{ name: "b", label: "Impact parameter (aim)", min: 0, max: 3.2, default: 1.3, step: 0.1 }],
      pointR: 4,
      build() {
        const s = { b: 1.3, K: 700, trail: [], p: null, GM: 1, R: 1 };
        s.reset = (b) => { s.b = b; s.p = imMake3(-20, b, 1, 0); s.trail = []; };
        s.reset(1.3);
        const maxPts = s.K + 100;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 0; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        if (Math.abs((p.b || 1.3) - s.b) > 1e-6) s.reset(p.b || 1.3);
        for (let k = 0; k < 6 && !s.p.hit && !s.p.missed; k++) imStep3(s.p, 0.02, s.GM, s.R);
        s.trail.push([s.p.r[0], 0, s.p.r[1]]); if (s.trail.length > s.K) s.trail.shift();
        const P = s.state.pos, cols = [], edges = []; let idx = 0;
        const planetStart = idx;                                                              // the planet surface
        for (let a = 0; a < 40; a++) { const th = a / 40 * Math.PI * 2; P[3 * idx] = s.R * Math.cos(th); P[3 * idx + 1] = 0; P[3 * idx + 2] = s.R * Math.sin(th); cols[idx] = "#33ccff"; if (a > 0) edges.push([idx - 1, idx]); idx++; }
        edges.push([idx - 1, planetStart]);
        const atmStart = idx;                                                                 // the sliver of atmosphere
        for (let a = 0; a < 40; a++) { const th = a / 40 * Math.PI * 2; P[3 * idx] = 1.14 * s.R * Math.cos(th); P[3 * idx + 1] = 0; P[3 * idx + 2] = 1.14 * s.R * Math.sin(th); cols[idx] = "#2a6a5a"; if (a > 0) edges.push([idx - 1, idx]); idx++; }
        edges.push([idx - 1, atmStart]);
        for (let j = 0; j < s.trail.length; j++) { const t = s.trail[j]; P[3 * idx] = t[0]; P[3 * idx + 1] = 0; P[3 * idx + 2] = t[2]; cols[idx] = s.p.hit ? "#ff5a5a" : "#ffcc66"; if (j > 0) edges.push([idx - 1, idx]); idx++; }
        s.n = idx; s.colors = cols; s.edges = edges;
      },
      // v4587 -- the old line passed the LAUNCH speed at x0 = -20 to criticalImpactParameter as the speed at infinity and printed 1.73;
      // the boundary from this start point is R sqrt(v0^2 + 2GM/R - 2GM/r0)/v0 = 1.703 (physics/impactKnob.mjs, bisected at 1.70301),
      // and b = 1.71 MISSES where 1.73 said capture. The speed at infinity is v0^2 - 2GM/r0 by energy conservation, so both printed
      // numbers now come from the launch that actually happens.
      status(s) { const r0 = 20, vInf = Math.sqrt(1 - 2 * s.GM / r0), bc = s.R * Math.sqrt(1 + 2 * s.GM / s.R - 2 * s.GM / r0); return "capture radius " + bc.toFixed(3) + " from this start (planet radius 1 -- gravity focuses; v_inf " + vInf.toFixed(3) + ")   impact speed " + imVimp(s.GM, s.R, vInf).toFixed(3) + " (>= escape)   " + (s.p.hit ? "IMPACT" : s.p.missed ? "flyby -- missed" : (s.b < bc ? "inside capture radius -- will hit" : "outside -- slinging past")); },
    },
    "star-catalog": {
      label: "Star catalog -- real recorded stars (baked snapshot)",
      desc: "A baked snapshot of real stars -- position, distance, brightness, temperature -- loaded with no live fetch. Each point sits in its recorded direction and glows in its true colour, hot stars blue and cool stars red. Drag the slider from the flat celestial sphere (the sky as seen from Earth, all stars pinned to one dome) out to their true distances: the pattern you know from the ground pulls apart into real 3D, and Deneb -- modest to the eye -- sails far out past everything, because it only looks faint from fifteen hundred light-years away.",
      params: [{ name: "depth", label: "Flat sky  <->  true distance", min: 0, max: 1, default: 1, step: 0.05 }],
      pointR: 5,
      build() {
        const stars = CAT_STARS.map((st) => {
          const p = catPos(st); const r = Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]) || 1;
          return { st, dir: [p[0] / r, p[1] / r, p[2] / r], logD: Math.log10(st.distLy + 2), col: catColor(st.tempK) };
        });
        const s = { depth: 1, stars };
        const maxPts = stars.length + 4;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 0; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        const depth = p.depth !== undefined ? p.depth : 1;
        const P = s.state.pos, cols = []; let idx = 0;
        const toHex = (c) => "#" + c.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
        for (const e of s.stars) {
          const rad = 8 * (1 - depth) + e.logD * 3.2 * depth;
          P[3 * idx] = e.dir[0] * rad; P[3 * idx + 1] = e.dir[2] * rad; P[3 * idx + 2] = e.dir[1] * rad;
          cols[idx] = e.st.name === "Sun" ? "#ffe08a" : toHex(e.col); idx++;
        }
        s.n = idx; s.colors = cols; s.edges = [];
      },
      status(s) {
        const noSun = s.stars.filter((e) => e.st.name !== "Sun");
        const lum = noSun.reduce((a, b) => (catAbsMag(a.st) < catAbsMag(b.st) ? a : b));
        return catCount() + " real stars, baked (no live fetch)   most luminous: " + lum.st.name + " (abs mag " + catAbsMag(lum.st).toFixed(1) + ", " + lum.st.distLy.toFixed(0) + " ly)   hot=blue, cool=red";
      },
    },
    "distributed-render": {
      label: "Distributed render -- one frame split across peers",
      desc: "A deterministic raytraced frame, split into horizontal bands and handed to that many peers. Each cyan line marks a seam between two peers' slices -- and the image runs straight through it, because determinism makes the bands fit flush with no blending and no data exchanged between machines. Drag the peer count: the seams move, but the picture never changes by a single pixel, because the assembled frame is bit-for-bit what one machine would render alone. This is the whole lockstep story as a picture -- split the work, verify by recompute, get the identical result.",
      params: [{ name: "peers", label: "Peers (slices)", min: 1, max: 8, default: 4, step: 1 }],
      pointR: 3,
      build() {
        const W = 44, H = 32;
        const s = { W, H, peers: 4, solo: rnWhole3(W, H), dist: null };
        s.reset = (peers) => { s.peers = peers; s.dist = rnDist3(W, H, peers); };
        s.reset(4);
        const maxPts = W * H + 4;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 0; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        const peers = p.peers || 4;
        if (peers !== s.peers) s.reset(peers);
        const seamRows = new Set(rnSlice3(s.H, s.peers).map((b) => b[0]));    // first row of each band
        const P = s.state.pos, cols = []; let idx = 0; const SC = 0.28;
        for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) {
          const inten = s.dist[y * s.W + x];
          P[3 * idx] = (x - s.W / 2) * SC; P[3 * idx + 1] = 0; P[3 * idx + 2] = (y - s.H / 2) * SC;
          if (seamRows.has(y) && y > 0) { cols[idx] = "#33ccff"; }            // mark the seam between peers
          else { const g = Math.round((0.15 + 0.85 * inten) * 255); const hx = g.toString(16).padStart(2, "0"); cols[idx] = "#" + hx + hx + hx; }
          idx++;
        }
        s.n = idx; s.colors = cols; s.edges = [];
      },
      status(s) {
        let same = s.dist.length === s.solo.length; for (let i = 0; i < s.solo.length && same; i++) if (s.dist[i] !== s.solo[i]) same = false;
        return s.peers + (s.peers === 1 ? " peer" : " peers") + "   assembled == solo render: " + (same ? "TRUE (bit-identical)" : "MISMATCH") + "   frame " + s.W + "x" + s.H + "   seams (cyan) are invisible in the image";
      },
    },
    "render-cluster": {
      label: "Render cluster -- peers verified, a fault caught",
      desc: "The distributed render wired to a coordinator that does not trust its peers. Eight bands are handed to four peers; each returned band is verified by recomputing it and comparing, and any band that fails -- garbage from a dishonest peer, or nothing from an offline one -- is caught and rebuilt by the coordinator itself. Pick a faulty peer with the slider: its bands light up amber (caught and recovered) but the image behind them does not change by a single pixel, because a peer that lies about its pixels cannot corrupt the frame. This is the piece that makes it safe to hand render work to machines you do not control.",
      params: [{ name: "faulty", label: "Faulty peer (0 = all honest)", min: 0, max: 4, default: 0, step: 1 }],
      pointR: 3,
      build() {
        const W = 44, H = 32, nPeers = 4, nSlices = 8;
        const s = { W, H, nPeers, nSlices, faulty: 0, solo: rnWhole3(W, H), r: null };
        s.rowPeer = new Array(H).fill(0);
        for (const b of rcPlan(H, nSlices, nPeers)) for (let y = b.y0; y < b.y1; y++) s.rowPeer[y] = b.peer;
        s.reset = (faulty) => { s.faulty = faulty; s.r = rcCluster(W, H, nSlices, nPeers, faulty > 0 ? rcFaulty(faulty - 1) : rcHonest()); };
        s.reset(0);
        const maxPts = W * H + 4;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 0; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        const faulty = p.faulty || 0;
        if (faulty !== s.faulty) s.reset(faulty);
        const P = s.state.pos, cols = []; let idx = 0; const SC = 0.28; const f = s.r.frame;
        for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) {
          P[3 * idx] = (x - s.W / 2) * SC; P[3 * idx + 1] = 0; P[3 * idx + 2] = (y - s.H / 2) * SC;
          const inten = f[y * s.W + x];
          if (faulty > 0 && s.rowPeer[y] === faulty - 1) { const g = Math.round((0.2 + 0.8 * inten) * 255); cols[idx] = "#" + g.toString(16).padStart(2, "0") + Math.round(g * 0.7).toString(16).padStart(2, "0") + "22"; }  // amber = caught + recovered
          else { const g = Math.round((0.15 + 0.85 * inten) * 255); const hx = g.toString(16).padStart(2, "0"); cols[idx] = "#" + hx + hx + hx; }
          idx++;
        }
        s.n = idx; s.colors = cols; s.edges = [];
      },
      status(s) {
        let same = true; for (let i = 0; i < s.solo.length && same; i++) if (s.r.frame[i] !== s.solo[i]) same = false;
        return s.nPeers + " peers, " + s.nSlices + " slices   verified " + s.r.verified + "   recovered " + s.r.recovered + "   frame == solo: " + (same ? "TRUE" : "MISMATCH") + (s.faulty > 0 ? "   (peer " + (s.faulty - 1) + " faulty -- caught, rebuilt)" : "   (all honest)");
      },
    },
    "hologram": {
      label: "Hologram -- interference fringes (real wave optics)",
      desc: "The optics under a hologram: two coherent point sources (an object beam and a reference beam) overlapping on a screen. Where their waves arrive in step they add and brighten; where they arrive out of step they cancel -- so the screen fills with fringes, drawn here as the bright curve, spaced exactly lambda*D/d. Drag the source separation: wider sources write finer fringes. The whole thing exists only because light adds as amplitude, carrying phase, not as intensity -- and because the spacing encodes the geometry, the separation reads straight back out of the pattern. Record, then reconstruct. Real physics, gated (but trig-based, so not in the cross-arch fingerprint).",
      // v4587 -- the minimum was 8: below 10 one fringe fills the screen and the separation cannot be read back (physics/hologramKnob.mjs)
      params: [{ name: "sep", label: "Source separation", min: 10, max: 60, default: 20, step: 2 }],
      pointR: 3,
      build() {
        const s = { sep: 20, lambda: 0.5, D: 1000, HW: 60, N: 240, scan: null };
        s.reset = (sep) => { s.sep = sep; s.scan = hoScan(hoSources(sep), s.lambda, s.D, s.HW, s.N); };
        s.reset(20);
        const maxPts = s.N + 4;
        s.state = { pos: new Float64Array(3 * maxPts), vel: new Float64Array(3 * maxPts), invMass: new Float64Array(maxPts).fill(1) };
        s.n = 0; s.edges = []; s.colors = [];
        return s;
      },
      step(s, p) {
        const sep = p.sep || 20;
        if (Math.abs(sep - s.sep) > 1e-6) s.reset(sep);
        const P = s.state.pos, cols = [], edges = []; let idx = 0; const SC = 0.13;
        const maxI = Math.max(...s.scan.I) || 1;
        // two source markers below the screen
        P[3 * idx] = -sep / 2 * SC; P[3 * idx + 1] = 0; P[3 * idx + 2] = -3; cols[idx] = "#9fe6c0"; idx++;
        P[3 * idx] = sep / 2 * SC; P[3 * idx + 1] = 0; P[3 * idx + 2] = -3; cols[idx] = "#9fe6c0"; idx++;
        // the fringe pattern: intensity as height + colour along the screen
        const first = idx;
        for (let i = 0; i < s.N; i++) {
          const t = s.scan.I[i] / maxI;
          P[3 * idx] = s.scan.xs[i] * SC; P[3 * idx + 1] = t * 3; P[3 * idx + 2] = 0;
          const g = Math.round((0.15 + 0.85 * t) * 255); cols[idx] = "#" + g.toString(16).padStart(2, "0") + Math.round(g * 0.72).toString(16).padStart(2, "0") + "33";
          if (i > 0) edges.push([idx - 1, idx]); idx++;
        }
        s.n = idx; s.colors = cols; s.edges = edges;
      },
      status(s) {
        const recovered = hoRecover(s.scan.spacing, s.lambda, s.D);
        return "fringe spacing " + s.scan.spacing.toFixed(1) + " (formula " + hoSpacing(s.lambda, s.D, s.sep).toFixed(1) + ")   " + s.scan.peaks.length + " bright fringes   reconstructed separation " + recovered.toFixed(1) + " (actual " + s.sep + ")";
      },
    },
  race: {
    label: "Race  (a driver as a knob)",
    desc: "Racing city 4: Kenney's grid track (seed 2, the lab's held-out track) as a schematic -- the centreline, the checkpoints, the car and its trail -- with physics/raceCar.mjs's car on box3d driven by brain/drivePolicy.mjs's hand policy at the chosen speed gain. A small gain is a fast driver. NOT REAL TIME: the frame steps the car at whatever rate the browser allows, and the lab's adjudication (Initiate AI workers) runs in node through the bridge, on tracks this view never shows.",
    params: [{ name: "speedGain", label: "Speed gain", min: 0.15, max: 8, default: 1.2, step: 0.05 }],
    pointR: 3,
    build() {
      const seed = 2, track = generateTrack({ seed }), line = centreline(track), cps = checkpoints(track), rects = cityRects(track);
      const K = 240, n = line.length + cps.length + 1 + K, cp0 = cps[0];
      const s = { seed, track, line, cps, rects, K, trail: [], phys: null, car: null, driver: null, tracker: null, surface: trackSurface(track), gain: null,
                  hash: 0x811c9dc5, ticks: 0, lapTime: null, loading: "box3d loading", n: 0, edges: [], colors: [], carIdx: line.length + cps.length };
      s.state = { pos: new Float64Array(3 * n), vel: new Float64Array(3 * n), invMass: new Float64Array(n) };
      let idx = 0;
      for (let i = 0; i < line.length; i++) { s.state.pos[3 * idx] = line[i][0]; s.state.pos[3 * idx + 2] = line[i][1]; s.colors[idx] = "#3a5a9a"; s.edges.push([idx, (i + 1) % line.length]); idx++; }
      for (const c of cps) { s.state.pos[3 * idx] = c.x; s.state.pos[3 * idx + 2] = c.z; s.colors[idx] = "#ffcc44"; idx++; }
      s.state.pos[3 * idx] = cp0.x + 5; s.state.pos[3 * idx + 1] = 1; s.state.pos[3 * idx + 2] = cp0.z; s.colors[idx] = "#ff5533"; idx++;
      s.n = idx;
      s.reset = () => {
        if (raceWorld) { try { raceWorld.destroy(); } catch {} }
        raceWorld = s.phys = worldFromModule(box3d._mod, [0, -9.81, 0]); addBuildings(s.phys, rects);
        s.car = createCar(s.phys, { x: cp0.x + 5, z: cp0.z, yaw: Math.PI / 2 }); s.tracker = lapTracker(s.surface);
        s.gain = null; s.hash = 0x811c9dc5; s.ticks = 0; s.lapTime = null; s.trail = []; s.n = s.carIdx + 1;
      };
      box3d.init().then((st) => { if (!st.ready) s.loading = "box3d: " + st.reason; else s.reset(); }).catch((e) => { s.loading = "box3d: " + e.message; });
      return s;
    },
    step(s, p) {
      if (!s.phys) return;
      if (p.speedGain !== s.gain) { s.gain = p.speedGain; s.driver = DRIVE.policyDriver(DRIVE.handWeights({ speed: s.gain }), s.surface, s.car); }
      const r = stepCar(s.phys, s.car, s.surface, s.driver(carPose(s.phys, s.car)), CAR.dt);
      s.hash = foldHash(s.hash, s.phys.stateHash()); s.ticks++;
      const tk = s.tracker.update(r.pose); if (tk.laps >= 1 && s.lapTime === null) s.lapTime = s.ticks * CAR.dt;
      const P = s.state.pos, c = s.carIdx, q = r.pose.pos;
      P[3 * c] = q[0]; P[3 * c + 1] = q[1]; P[3 * c + 2] = q[2];
      if (s.ticks % 4 === 0) { s.trail.push([q[0], q[1], q[2]]); if (s.trail.length > s.K) s.trail.shift(); }
      for (let j = 0; j < s.trail.length; j++) { const t = s.trail[j], k = c + 1 + j; P[3 * k] = t[0]; P[3 * k + 1] = t[1]; P[3 * k + 2] = t[2]; s.colors[k] = j > s.trail.length - 40 ? "#cc4433" : "#5a2a22"; }
      s.n = c + 1 + s.trail.length;
    },
    status(s) {
      if (!s.phys) return s.loading;
      const pose = carPose(s.phys, s.car);
      return `speed ${Math.max(0, pose.speed).toFixed(1)} m/s  checkpoints ${s.tracker.hit}  laps ${s.tracker.laps}${s.lapTime ? "  first lap " + s.lapTime.toFixed(1) + " s" : ""}  ${(s.ticks * CAR.dt).toFixed(1)} s simulated  fingerprint ${(s.hash >>> 0).toString(16).padStart(8, "0")}  (not real time)`;
    },
  },
};

// Per-scene governing formula and coupling chain (field -> ... -> result), shown in the Coupling panel.
export const FORMULAS = {
  balloon:   { formula: "C_vol = V/V\u2080 \u2212 inflation,  one global constraint over all vertices", chain: ["pressure", "volume constraint", "whole mesh"] },
  muscle:    { formula: "rest \u2190 rest\u2080\u00b7(1 \u2212 contraction\u00b7activation),  volume conserved \u21d2 bulge", chain: ["activation", "fibre rest length", "volume constraint", "girth bulge"] },
  flag:      { formula: "v += (gravity + wind\u00b7sampled)\u00b7dt,  then the XPBD cloth solve", chain: ["wind field", "sampled force", "cloth constraints", "billow"] },
  pile:      { formula: "Coulomb:  |\u0394v_tangential| \u2264 \u03bc\u00b7depth", chain: ["gravity", "grain contacts", "friction \u03bc", "angle of repose"] },
  stretch:   { formula: "compliance(edge) = warp or weft, by edge direction", chain: ["edge direction", "per-edge compliance", "XPBD", "directional sag"] },
  soft:      { formula: "min over x of  m|x \u2212 x\u0303|\u00b2/2dt\u00b2 + \u222b(\u03bc/2(|F|\u00b2\u22123) + \u03bb/2(J\u22121\u2212\u03bc/\u03bb)\u00b2) + floor + friction + contact", chain: ["free fall", "tetrahedra", "floor contact", "learned or L-BFGS step"] },
  rigid:     { formula: "min over poses of  inertia/dt\u00b2 + k/2|anchor gap|\u00b2 + k/2|axis gap|\u00b2 + floor + friction + contact", chain: ["free motion", "hinges", "floor contact", "learned or L-BFGS step"] },
  swirl:     { formula: "z = trilinear(field, position),  v += z\u00b7strength\u00b7dt", chain: ["sampled field", "trilinear", "force", "advection"] },
  diffusion: { formula: "D = k_B\u00b7T / (6\u03c0\u00b7\u03b7\u00b7r)  [Stokes\u2013Einstein],   \u03c3 = \u221a(2D\u00b7dt),   z = \u221a2\u00b7erfinv(2u\u22121)", chain: ["temperature T", "diffusion D", "Brownian step \u03c3", "measured T"] },
  aquarium:  { formula: "impulse = kick(T) \u2212 trap\u00b7x \u2212 damp\u00b7v,  box3d resolves overlaps", chain: ["temperature", "Brownian impulse", "box3d collision", "jostling cloud"] },
  race:      { formula: "drive = drive\u2080 \u2212 turn\u00b7|turn\u2081\u2082| \u2212 speedGain\u00b7v/20;  a lap on a track the score never saw is the key", chain: ["speed gain", "hand policy", "box3d car", "lap on the held-out track"] },
  centrifuge:{ formula: "s = 2a\u00b2(\u03c1_p\u2212\u03c1_f)/9\u03b7  [Svedberg],   dr/dt = s\u00b7\u03c9\u00b2\u00b7r", chain: ["spin \u03c9", "centrifugal force", "Stokes drag", "sedimentation by s"] },
  gyroscope: { formula: "dL/dt = \u03c4 = \u2212mg\u2113(\u00e2 \u00d7 \u1e91),   \u03a9 = mg\u2113/|L|", chain: ["spin |L|", "gravity torque", "dL/dt \u22a5 axis", "precession"] },
  "pendulum-wave": { formula: "T_n = cycle/(k+n),   \u03b8_n\u2033 = \u2212\u03c9_n\u00b2\u03b8_n  (exact rotation)", chain: ["tuned lengths", "staggered periods", "travelling wave", "re-sync each cycle"] },
  orbit:     { formula: "a = \u2212G\u00b7M\u00b7r/|r|\u00b3,  velocity-Verlet;   T\u00b2 \u221d a\u00b3", chain: ["gravity 1/r\u00b2", "symplectic step", "closed ellipse", "conserved E, L"] },
  vibrations:{ formula: "m\u00b7x\u2099\u2033 = k(x\u2099\u208b\u2081 \u2212 2x\u2099 + x\u2099\u208a\u2081),   \u03c9_j = 2\u221a(k/m)\u00b7sin(j\u03c0/2(N+1))", chain: ["springs couple", "normal modes", "standing wave", "\u03c9 climbs with j"] },
  "figure-eight": { formula: "three equal masses, a = \u2212G\u00b7\u03a3 m\u00b7r/|r|\u00b3,  one shared curve", chain: ["exact push", "N-body gravity", "periodic orbit", "choreography"] },
};
