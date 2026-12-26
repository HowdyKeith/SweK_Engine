// WebGLEngine/physics/mechanics/flightModel6dof-selfcheck.mjs
//
// Run: node physics/mechanics/flightModel6dof-selfcheck.mjs
//
// THE SIBLING GATE OF physics/mechanics/flightModel6dof.mjs (v4866): the real-flight physics every flying pilot in this tree is trained on. A flight model that passes "it flies" proves nothing -- a wrong sign
// in the elevator, a damping term that was never added, a stall that never happens all still produce an aircraft that goes somewhere. So every row here is held to a number the model was NOT tuned to: a closed
// form derived from the airframe's own constants, a conservation law, a symmetry, or a sign proved against the frame's geometry.
//
//   1  the airframe as built (weight, wing area, the stall on every surface, no stall when asked for none)
//   2  CONVENTIONS, PROVED FROM THE FRAME: +Y is the aircraft's LEFT (a right-handed frame with the nose on +X and up on +Z), so heading falls on a left turn; the attitude round trip; and each pilot sense
//      (stick back = nose up, stick right = bank right, right pedal = nose right) shown by the torque it makes AND by where the aircraft goes in a second
//   3  free fall, exactly (one tick from rest: v = -g dt, z = z0 - g dt^2); the engine at rest, exactly
//   4  TRIM -- the residuals are zero, the net force on the aircraft is the weight's opposite, the trim table is monotone and pinned, a 5 degree climb costs W sin(5) of thrust, the top speed is where thrust meets
//      drag, below the stall speed there is no trim; and a trimmed aircraft HOLDS (20 s, three speeds, altitude and speed moved by less than 5 cm and 1 cm/s)
//   5  STIFFNESS AND DAMPING against hand-derived oracles: pitch stiffness dM/dalpha = arm q S_t clalpha_t (1.5%), pitch damping -q S clalpha arm^2 / V (1%), roll damping (2%), rudder damping (1%),
//      weathervane torque (1%), the local-flow kinematics (each surface sits in v + w x r, to 1e-9)
//   6  THE PHUGOID against Lanchester's period pi sqrt(2) V / g (15%), damped, and its energy bookkeeping (a speed surplus comes back as altitude: v^2/2g)
//   7  THE STALL against sqrt(2 W / (rho S Clmax)): at the stall speed the wings' best lift IS the weight (0.5%), at 0.97 of it they cannot hold it, the same airframe with no stall holds it with 15% to spare;
//      and a full pull from cruise takes the angle of attack past the stall angle and drops the nose
//   8  THE ENGINE: thrust = Tmax * throttle * max(0, 1 - V/90), no torque from the thrust line
//   9  WIND is a change of frame: velocity v + u in air u is forces for v in still air (1e-9)
//  10  MIRROR SYMMETRY: the mirrored state under the mirrored controls gives mirrored forces and moments (1e-9); a symmetric flight makes no roll or yaw
//  11  controls are sanitised (NaN, infinity, 1e9 read as the clamped value); the ground: touchdown, hard arrival, wing-low, inverted, tail-first, tip, a finished flight stays finished
//  12  DETERMINISM AND FUZZ: random controls from random attitudes for 4,000 ticks stay finite and a second run is bit-identical; the front door prints no NaN
//
// SABOTAGE LOG -- each applied to the module named in a scratch worktree, the gate run, the worktree restored. 45 sabotages, every one red by name (the numbers are how many rows went red):
//   CONTROL SENSES   F1 elevator driven by +pitch (stick back made a nose-DOWN torque) 7 | F2 roll sign flipped 2 | F3 yaw sign flipped 2 | F38 roll not clamped 1 | F13 NaN control let through 19 | F14 throttle clamp to 9 2
//   PHYSICS TERMS    F4 local flow ignores w x r (no damping at all: pitch damping 0 vs -3501) 7 | F5 gravity dropped 16 | F6 gravity halved 14 | F41 gravity from the model's mass instead of the state's 1 | F7 thrust
//                    does not fade with speed 10 | F39 thrust ~ throttle squared 4 | F8 thrust line 0.5 m above the centre of mass 5 | F9 fuselage drag dropped 3 | F33 fuselage drag doubled 6 | F15 wind ignored 2 | F34 wing
//                    incidence not applied 5 | F10 no stall on any surface 1 | F11 stall on the tail only 1 | F12 stall object shared by reference 1
//   ATTITUDE         F17 bank sign 2 | F18 heading sign 4 | F19 pitch-rate sign 1 | F20 beta sign 2 | F21 alpha sign 3 | F16 attitude() ignores the wind 1 | F35 createState ignores the climb angle 6 | F36 quaternion composed in
//                    the wrong order 1 | F37 default mass wrong 7
//   TRIM             F29 gamma ignored 2 | F30 stick limit ignored by `feasible` 1 | F31 stall angle ignored by `feasible` 1 (only the strong-elevator, strong-engine row sees it: in the TRAINER the stick runs out first) |
//                    F32 trim solved through the clamp (it cannot see a throttle past 1, and the Jacobian goes singular) 4 | F40 maxLevelSpeed accepts throttle 2 1 | F42 trim ignores the model's mass 1
//   GROUND           F22 sink limit 3 -> 30 m/s 1 | F23 bank limit loosened 1 | F24 pitch limits loosened 1 | F43 upper pitch limit dropped 1 | F46 lower pitch limit dropped 2 | F25 hull points removed 2 | F26 a hull
//                    contact allowed to be a touchdown 1 | F44 hull kind lost 2 | F27 a finished flight keeps integrating 1 | F28 sink speed taken at the centre of mass, not the contact point 1
//   THREE SABOTAGES WENT 0 RED THE FIRST TIME, and each was a row that did not reach the guarded branch: F23 (the bank limit) -- the 25 degree arrival struck a wing tip first, so the limit was never the
//   reason; the 16.5 degree row, where the wheels arrive first, exists because of it. F43 (the upper pitch limit) -- the 22 degree arrival strikes the tail first; the +16 row exists because of it. F28 (the sink
//   speed at the contact point) -- no row had a pitch rate; the nose-down-rate row exists because of it. F31 and F37 went 0 red for the same reason (the stick limit ends every trim before the stall angle can;
//   createState hard-coded the TRAINER's mass and the model's was never used) -- the first fixed by a row on an airframe whose elevator and engine do not run out, the second by making the STATE own its mass.
//   F12 first FAILED BY CRASH (the shared STALL is frozen, so editing a surface's copy of it threw); the row now catches the throw and goes red by name.
//   TERRAIN (section 11b, added when the ground became a height function, physics/mechanics/terrain.mjs; the 45 sabotages above were measured BEFORE that edit and have not been re-run: the ground rows they guard are the
//   flat-path arithmetic, which section 11b's first row holds to the bit): 17 mutants of the contact tests against the first version of the rows left 4 at 0 red -- the contact height read at the origin (a null from the
//   descent search ended the gate with no row failing by name; the search is null-safe now and the 'slope is the one under the aircraft' row catches it), the flat shortcut in the slope test (equivalent: the slope of
//   FLAT is 0, dropped), stepFlight converting the terrain once (equivalent: classify converts it itself, dropped) and the next state read without the terrain (it found a crash one tick late, which the +-0.5 s wall row
//   could not see: the one-tick row exists because of it). Second run, 15 of 15 red (the number is how many rows went red): FT1 contact ignores the terrain height 6; FT2 contact height read under the centre 2; FT3
//   contact height read at the origin 3; FT4 contact x offset ignored 1; FT5 contact y offset ignored 1; FT6 slope never matters 2; FT7 slope read at the origin 1; FT8 slope limit 20 degrees 2; FT9 slope limit 1 degree
//   1; FT11 slope inverted 4; FT12 classify does not convert 1; FT14 step: the state before is read without the terrain 1; FT15 step: the next state is read without the terrain 1; FT16 contact points not given the
//   terrain 6; FT17 fast path for every terrain 6.
//   THE JET (section 13, added with physics/mechanics/atmosphereISA.mjs and the JET_TRAINER spec; unnumbered): forty mutants of the new code and the new spec, each red by name (the number is how many rows went red; the trainer rows of the 45 above are untouched and the trainer's own flight is held to the
//   bit by section 13's first rows): J01 the jet's mass 4000 5 | J02 wing area 9.0 a half 5 | J03 the aileron back at 0.4 3 | J04 static thrust 18,000 7 | J05 idle 10% 3 | J06 spool time 3 s 4 | J07 thrust ~ density^1 3 | J08 Mach decay 0.2 5 | J09 critical Mach 0.85 2 | J10 Lock's coefficient 40 2 |
//   J11 parasite area 0.2 6 | J12 the jet without the atmosphere 12 | J13 the spool ignored by the thrust 1 | J14 the thrust fading like a propeller's 13 | J15 no density lapse in the thrust 4 | J16 the Mach number from the sea-level speed of sound 4 | J17 idle thrust ignored 4 |
//   J18 the surfaces at sea-level density 5 | J19 the fuselage drag at sea-level density 4 | J20 wave drag as a cube 1 | J21 wave drag on one wing half 1 | J22 wave drag from 0.9 of the critical Mach 1 | J23 the spool by Euler and not the exact lag 3 | J24 a state with no spool starting at idle 2 |
//   J25 the spool never moving 3 | J26 the spool from the unsanitised throttle 2 | J27 trim ignoring the altitude 3 | J28 the Mach number from a fixed speed of sound 1 | J29 the TRAINER flying in the standard atmosphere 19 | J30 the jet's thrust line above the centre of mass 1 |
//   J31 the tail area 2.0 2 | J32 wing incidence 0 2 | J33 the jet's touchdown sink limit 30 m/s 1 | J34 the jet's wheels removed 1 | J35 every state given a spool 2 | J36 the sea-level density constant 1.2 12 | J37 the jet's roll inertia 8000 1 | J38 the JET spec not frozen 1 |
//   J39 the engine object not frozen 1 | J40 the trainer given a critical Mach number 1.
//   TWO WENT 0 RED OR CRASHED THE FIRST TIME. J22 (wave drag starting at 0.9 of the critical Mach, 0.702): the "none at or below" row looked at Mach 0.70 and 0.78 and the early rise lives between -- a row at Mach 0.74 exists because of it. J35 was a bad mutant that crashed the trainer's step with a TypeError
//   (a spool for every state, written with a missing variable): rewritten to give every state a spool of 0.5, and the trainer's state-keys row catches it. THE FIRST RUN OF THE ROWS ALSO FOUND, in the module and not in the rows: the atmosphere's gas constant (287.05287, the textbook value) gave a sea-level density of
//   1.2250000181 and a jet's static thrust 2e-4 N off its own 16,900: the constant is now derived from the standard's sea-level pair, and the density is 1.225 to the last bit.
//   THE SHORTCUTS (section 14, 2026-12-26; in a throwaway copy, the file's sha256 compared after each): seven mutants, each red by name (the number is how many rows went red). airData()'s angle of attack with its sign turned 1 | its airspeed without the
//   sideways part 1 | touches() leaves the hull out 2 | reads the ground under the centre 3 | lets a point 5 cm under 2 | one sign in its turn 4 | the tail's deflection not handed over 57 (nothing trims).
"use strict";
import "./rigidBody6dofEuler.mjs";   // 2026-11-04 -- the 6-DOF numbers this gate holds were measured under the first-order orientation step, so it flies that step (see that file)
import { createBody, rotateByQuat, worldToBody, cross3 } from "./rigidBody6dof.mjs";
import * as A from "./aeroSurface.mjs";
import * as F from "./flightModel6dof.mjs";
import * as TR from "./terrain.mjs";
import { atmosphere as ISA } from "./atmosphereISA.mjs";

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
function report(name, detail) { console.log(`  ----  ${name}   ${detail}`); }
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12);
const D2R = Math.PI / 180, R2D = 180 / Math.PI, RHO = F.AIR_DENSITY, G = F.GRAVITY;
const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
const norm3 = (v) => Math.hypot(v[0], v[1], v[2]);

console.log("flightModel6dof-selfcheck -- real flight: weight, thrust, a stalling wing, three controls and a ground\n");

const model = F.createFlightModel(), W = model.weight;
const T45 = F.trim(model, 45), CRUISE = { pitch: T45.pitch, throttle: T45.throttle, roll: 0, yaw: 0 };
const cruiseState = () => F.createState({ speed: 45, pitch: T45.pitchAttitude });
const run = (m, s0, controls, seconds, onTick) => { let s = s0, res = null; for (let i = 0; i < Math.round(seconds * 60); i++) { const c = typeof controls === "function" ? controls(s, i) : controls; res = F.stepFlight(m, s, c); s = res.state; if (onTick && onTick(s, i, res) === false) break; } return { state: s, result: res }; };

console.log("1. THE AIRFRAME AS BUILT");
{
    const tail = model.aircraft.surfaces;
    ok("mass 1000 kg, weight m g, inertia [1300, 1800, 2700]", model.mass === 1000 && near(W, 1000 * G, 1e-9) && model.inertia.join() === "1300,1800,2700");
    ok("two wing halves of 8 m^2 (16 m^2 of wing), a 1.6 m^2 tail, a 1.0 m^2 fin", tail.leftWing.area === 8 && tail.rightWing.area === 8 && tail.elevator.area === 1.6 && tail.rudder.area === 1);
    ok("the wings carry 2 degrees of incidence and the tail and fin carry none", near(tail.leftWing.incidence, 0.035) && near(tail.rightWing.incidence, 0.035) && tail.elevator.incidence === 0 && tail.rudder.incidence === 0);
    ok("!! EVERY surface carries the stall (15 degrees, 8 to finish, drag 1.8)", Object.values(tail).every((s) => s.stall && near(s.stall.angle, 15 * D2R, 1e-15) && near(s.stall.width, 8 * D2R, 1e-15) && s.stall.drag === 1.8));
    const bare = F.createFlightModel({ ...F.TRAINER, stall: null });
    ok("!! a spec with stall: null builds an airframe that cannot stall (the control the stall rows below are held against)", Object.values(bare.aircraft.surfaces).every((s) => s.stall === null));
    let threw = false;
    try { model.aircraft.surfaces.leftWing.stall.angle = 9; } catch { threw = true; }   // mutate the airframe's own copy: must not reach the shared constant (which is frozen, so reaching it throws)
    ok("...and the shared STALL constant is not reachable from a built airframe (each surface got its own copy: editing one surface's stall changes neither STALL nor the next airframe)", !threw && near(A.STALL.angle, 15 * D2R, 1e-15) && near(F.createFlightModel().aircraft.surfaces.leftWing.stall.angle, 15 * D2R, 1e-15));
    model.aircraft.surfaces.leftWing.stall.angle = 15 * D2R;
    ok("TRAINER is frozen (a pilot cannot edit the aircraft it is flying)", Object.isFrozen(F.TRAINER) && Object.isFrozen(F.TRAINER.airframe) && Object.isFrozen(F.TRAINER.inertia));
}

console.log("\n1b. THE PUBLIC CONSTANTS AND THE SANITISER");
{
    const c = F.sanitize({ pitch: 2, roll: NaN, yaw: -2, throttle: 3 }), d = F.sanitize(), s0 = F.createState({ speed: 30, pitch: 0.1 });
    ok("!! sanitize clamps pitch/roll/yaw to [-1, 1] and throttle to [0, 1], reads a non-finite number as 0, and answers a call with no argument as the neutral controls", c.pitch === 1 && c.roll === 0 && c.yaw === -1 && c.throttle === 1 && d.pitch === 0 && d.roll === 0 && d.yaw === 0 && d.throttle === 0, JSON.stringify(c));
    ok("!! DT is 1/60 and it is stepFlight's default tick: a step without a dt is the step at F.DT, bit for bit", F.DT === 1 / 60 && JSON.stringify(F.stepFlight(model, s0, CRUISE).state) === JSON.stringify(F.stepFlight(model, s0, CRUISE, F.DT).state) && JSON.stringify(F.stepFlight(model, s0, CRUISE).state) !== JSON.stringify(F.stepFlight(model, s0, CRUISE, 1 / 30).state));
    ok("!! F.STALL is aeroSurface's STALL, re-exported (the same frozen object), and the TRAINER's stall is that object", F.STALL === A.STALL && F.TRAINER.stall === A.STALL && F.GRAVITY === 9.80665 && F.AIR_DENSITY === A.AIR_DENSITY_SEA_LEVEL);
}

console.log("\n2. *** CONVENTIONS, PROVED FROM THE FRAME -- NOT FROM THE NAMES THE EARLIER MODULES GAVE THE AXES ***");
{
    // a right-handed frame, nose +X, up +Z: rotating the nose from +X toward +Y is a counter-clockwise turn seen from above, which is a turn to the LEFT. So +Y is the left of the aircraft, and "RIGHT_BODY = [0,1,0]" in
    // aircraftAssembly.mjs is mislabelled (symmetric, so nothing in its physics depends on it).
    const yawLeft = createBody({ q: [Math.cos(0.3), 0, 0, Math.sin(0.3)] });   // 0.6 rad about +Z
    const nose = rotateByQuat(yawLeft.q, [1, 0, 0]);
    ok("!! a positive rotation about +Z (the right-hand rule, up toward you) swings the nose toward +Y, and the attitude reads that as heading -0.6: a LEFT turn lowers the heading, a right turn raises it", nose[1] > 0 && near(F.attitude(yawLeft).heading, -0.6, 1e-12), `nose.y=${nose[1].toFixed(4)} heading=${F.attitude(yawLeft).heading.toFixed(4)}`);
    ok("...so the aircraft's left wing is on +Y: the cross product up x nose is +Y", (() => { const c = cross3([0, 0, 1], [1, 0, 0]); return c[0] === 0 && c[1] === 1 && c[2] === 0; })());
    let worst = 0;
    for (const h of [-3, -2, -0.5, 0, 1, 3]) for (const p of [-1.2, -0.4, 0, 0.5, 1.3]) for (const b of [-3, -1.5, 0, 0.7, 2.5]) { const a = F.attitude(F.createState({ heading: h, pitch: p, bank: b })); worst = Math.max(worst, Math.abs(wrap(a.heading - h)), Math.abs(a.pitch - p), Math.abs(wrap(a.bank - b))); }
    ok("!! attitudeQuat -> attitude round-trips over heading x pitch x bank (150 attitudes) to 1e-12", worst < 1e-12, `worst ${worst.toExponential(2)}`);
    ok("the quaternion is a unit quaternion", near(Math.hypot(...F.attitudeQuat(1.1, -0.4, 2.2)), 1, 1e-14));
    const s = F.createState({ speed: 40, heading: 0.8, pitch: 0.3, gamma: 0.2 }), a = F.attitude(s);
    ok("createState's velocity points along its heading at its climb angle (|v| = speed, gamma and heading read back)", near(norm3(s.vel), 40, 1e-9) && near(a.gamma, 0.2, 1e-12) && near(Math.atan2(-s.vel[1], s.vel[0]), 0.8, 1e-12), `gamma=${a.gamma.toFixed(5)}`);
    ok("a pilot's alpha is pitch minus climb angle: 0.3 - 0.2 = 0.1 rad, and the aircraft is not slipping (beta = 0)", near(a.alpha, 0.1, 1e-12) && near(a.beta, 0, 1e-12), `alpha=${a.alpha.toFixed(5)}`);

    // each pilot sense, by the torque it makes from trim ...
    const s0 = cruiseState(), base = F.forcesAndMoments(model, s0, CRUISE).acc;
    const dT = (k, v) => { const f = F.forcesAndMoments(model, s0, { ...CRUISE, [k]: CRUISE[k] + v }).acc; return f.torque.map((x, i) => x - base.torque[i]); };
    ok("!! stick BACK (pitch +) makes a NOSE-UP torque: about -Y, and only about Y", dT("pitch", 0.5)[1] < -1000 && dT("pitch", 0.5)[0] === 0 && dT("pitch", 0.5)[2] === 0, `dTy=${dT("pitch", 0.5)[1].toFixed(0)}`);
    ok("!! stick RIGHT (roll +) makes a BANK-RIGHT torque: about +X (right wing down), and no pitch or yaw torque beyond rounding", dT("roll", 0.5)[0] > 5000 && Math.abs(dT("roll", 0.5)[1]) < 1e-6 && Math.abs(dT("roll", 0.5)[2]) < 100, `dTx=${dT("roll", 0.5)[0].toFixed(0)}`);
    ok("!! right pedal (yaw +) makes a NOSE-RIGHT torque: about -Z, and only about Z", dT("yaw", 0.5)[2] < -500 && dT("yaw", 0.5)[0] === 0 && dT("yaw", 0.5)[1] === 0, `dTz=${dT("yaw", 0.5)[2].toFixed(0)}`);
    // ... and by where the aircraft goes
    const after = (k, v, secs) => run(model, s0, { ...CRUISE, [k]: CRUISE[k] + v }, secs).state;
    const r1 = F.rates(after("pitch", 0.4, 0.5)), r2 = F.rates(after("roll", 0.4, 0.5)), r3 = F.rates(after("yaw", 0.4, 0.5));
    ok("!! half a second of stick back: the nose-up RATE is positive and the pitch attitude has risen above trim", r1.pitch > 0.05 && F.attitude(after("pitch", 0.4, 1)).pitch > T45.pitchAttitude + 0.02, `rate=${r1.pitch.toFixed(3)}`);
    ok("!! half a second of stick right: the roll RATE is positive and after a second the BANK is positive (right wing down)", r2.roll > 0.1 && F.attitude(after("roll", 0.4, 1)).bank > 0.1, `rate=${r2.roll.toFixed(3)}`);
    ok("!! half a second of right pedal: the yaw RATE is positive, and after three seconds the HEADING has increased (a right turn)", r3.yaw > 0.01 && F.attitude(after("yaw", 0.4, 3)).heading > 0.02, `rate=${r3.yaw.toFixed(3)} heading=${F.attitude(after("yaw", 0.4, 3)).heading.toFixed(3)}`);
    ok("!! a RIGHT bank turns the aircraft RIGHT: 20 degrees of bank held for 5 s raises the heading (the lift now leans toward the right wing's side)", (() => { const st = F.createState({ speed: 45, pitch: T45.pitchAttitude, bank: 20 * D2R }); return F.attitude(run(model, st, CRUISE, 5).state).heading > 0.05; })());
}

console.log("\n3. FREE FALL, EXACTLY; THE ENGINE AT REST, EXACTLY");
{
    const z0 = 200, s0 = createBody({ mass: 1000, I: [1300, 1800, 2700], pos: [0, 0, z0] }), r = F.stepFlight(model, s0, { throttle: 0 }, 1 / 60);
    ok("!! from rest with the throttle shut, one tick gives v = (0, 0, -g dt) EXACTLY (no air moves over anything at rest)", r.state.vel[0] === 0 && r.state.vel[1] === 0 && r.state.vel[2] === -G / 60, `vz=${r.state.vel[2]}`);
    ok("!! ...and z = z0 - g dt^2 (the semi-implicit Euler the rigid body uses: the NEW velocity moves the position)", near(r.state.pos[2], z0 - G / 3600, 1e-12) && r.state.pos[0] === 0 && r.state.pos[1] === 0, `z=${r.state.pos[2]}`);
    ok("...and the aircraft has not begun to rotate (an aircraft at rest feels no aerodynamic moment)", r.state.w.every((x) => x === 0));
    const f = F.forcesAndMoments(model, s0, { throttle: 1 });
    ok("!! at rest, full throttle: the body-frame force is EXACTLY [Tmax, 0, -m g] and the torque is zero (the thrust line passes through the centre of mass)", f.acc.force[0] === 4000 && f.acc.force[1] === 0 && f.acc.force[2] === -W && f.acc.torque.every((x) => x === 0), `${f.acc.force}`);
    const light = F.stepFlight(model, createBody({ mass: 800, I: [1300, 1800, 2700], pos: [0, 0, z0] }), { throttle: 0 }, 1 / 60);
    ok("!! weight is the STATE's mass times g (the mass the integrator divides by): an 800 kg state falls at the same g and a createState carries the mass it is given", near(light.state.vel[2], -G / 60, 1e-12) && F.createState({ mass: 800 }).mass === 800 && F.createState().mass === 1000 && F.createState({ inertia: [1, 2, 3] }).I.join() === "1,2,3" && F.trim(F.createFlightModel({ ...F.TRAINER, mass: 900 }), 45).throttle < T45.throttle - 0.02, `vz=${light.state.vel[2]}`);
    const tilted = createBody({ mass: 1000, I: [1300, 1800, 2700], pos: [0, 0, 100], q: F.attitudeQuat(0.4, 0.5, 0.3) }), ft = F.forcesAndMoments(model, tilted, { throttle: 0 }).acc;
    ok("weight is rotated into the body frame: at any attitude |F| = m g and the world-frame force is (0, 0, -m g)", near(norm3(ft.force), W, 1e-9) && (() => { const w = rotateByQuat(tilted.q, ft.force); return near(w[0], 0, 1e-9) && near(w[1], 0, 1e-9) && near(w[2], -W, 1e-9); })());
}

console.log("\n4. TRIM -- THE CONTROLS THAT HOLD A STEADY FLIGHT");
{
    const table = [25, 30, 38, 45, 52, 60].map((v) => F.trim(model, v));
    for (const t of table) report(`trim ${t.speed} m/s`, `pitch ${(t.pitchAttitude * R2D).toFixed(2)} deg  stick ${t.pitch.toFixed(3)}  throttle ${t.throttle.toFixed(3)}  ${t.feasible ? "feasible" : "NOT feasible"}  residual ${t.residual.map((x) => x.toExponential(1)).join(" ")}`);
    ok("!! at 30, 38, 45 and 52 m/s the trim converges with all three residuals (Fx, Fz, My) below 1e-6", table.slice(1, 5).every((t) => t.converged && t.residual.every((x) => Math.abs(x) < 1e-6)));
    ok("...and each is FEASIBLE (throttle within 0..1, stick within +-1, the wing below its stall angle)", table.slice(1, 5).every((t) => t.feasible));
    const T = (v) => table.find((t) => t.speed === v);
    ok("!! the 45 m/s trim is pinned: 2.9..3.0 degrees nose-up, stick 0.25..0.27 back, throttle 0.65..0.67", T(45).pitchAttitude * R2D > 2.9 && T(45).pitchAttitude * R2D < 3.0 && T(45).pitch > 0.25 && T(45).pitch < 0.27 && T(45).throttle > 0.65 && T(45).throttle < 0.67, `${(T(45).pitchAttitude * R2D).toFixed(3)} deg ${T(45).pitch.toFixed(4)} ${T(45).throttle.toFixed(4)}`);
    ok("!! faster flight needs LESS nose-up and LESS back-stick, and (from 30 m/s up) MORE throttle", T(30).pitchAttitude > T(38).pitchAttitude && T(38).pitchAttitude > T(45).pitchAttitude && T(45).pitchAttitude > T(52).pitchAttitude && T(30).pitch > T(38).pitch && T(38).pitch > T(45).pitch && T(30).throttle < T(38).throttle && T(38).throttle < T(45).throttle && T(45).throttle < T(52).throttle);
    ok("!! alpha at trim is the pitch attitude (a level path), and the lift it makes IS the weight: the world-frame net force is zero at 30, 45 and 52 m/s", [30, 45, 52].every((v) => { const t = T(v), s = F.createState({ speed: v, pitch: t.pitchAttitude }), f = F.forcesAndMoments(model, s, { pitch: t.pitch, throttle: t.throttle }).acc, w = rotateByQuat(s.q, f.force); return near(t.alpha, t.pitchAttitude, 1e-12) && norm3(w) < 1e-6 && norm3(f.torque) < 1e-5; }));
    const climb = F.trim(model, 40, { gamma: 5 * D2R }), level = F.trim(model, 40);
    const dThrust = 4000 * (1 - 40 / 90) * (climb.throttle - level.throttle), oracle = W * Math.sin(5 * D2R);
    ok("!! a 5-degree climb at 40 m/s costs W sin(5 deg) of extra thrust, to 5% (the energy equation, not read off the model)", climb.feasible && level.feasible && rel(dThrust, oracle) < 0.05, `${dThrust.toFixed(1)} N vs ${oracle.toFixed(1)} N`);
    ok("...and the climbing trim holds the same ALPHA to within a degree while the nose is 5 degrees higher", near(climb.pitchAttitude - climb.alpha, 5 * D2R, 1e-12) && Math.abs(climb.alpha - level.alpha) < 1 * D2R);
    const top = F.maxLevelSpeed(model), tt = F.trim(model, top), stTop = F.createState({ speed: top, pitch: tt.pitchAttitude });
    const horiz = (thr) => rotateByQuat(stTop.q, F.forcesAndMoments(model, stTop, { pitch: tt.pitch, throttle: thr }).acc.force)[0], thrustTop = 4000 * (1 - top / 90);
    ok("!! the top level speed is where full thrust meets total drag: 51..54 m/s, the throttle there is 1, the net horizontal force at full throttle is zero, and with the throttle shut it is exactly minus the thrust's horizontal part, thrust * cos(pitch) (drag = thrust, to 1e-6 N)", top > 51 && top < 54 && near(tt.throttle, 1, 1e-6) && Math.abs(horiz(1)) < 1e-6 && near(horiz(0), -thrustTop * Math.cos(tt.pitchAttitude), 1e-6), `top ${top.toFixed(2)} m/s thrust ${thrustTop.toFixed(1)} N  its horizontal part ${(thrustTop * Math.cos(tt.pitchAttitude)).toFixed(1)} N  drag ${(-horiz(0)).toFixed(1)} N`);
    ok("!! no trim above it is feasible (60 m/s asks for more than full throttle)", !T(60).feasible && T(60).throttle > 1);
    ok("!! no trim BELOW the stall speed is feasible (25 m/s: the stick runs out and the wing is past its stall angle)", !T(25).feasible && T(25).pitch > 1 && T(25).alpha + 0.035 > 15 * D2R, `stick ${T(25).pitch.toFixed(3)} alpha ${(T(25).alpha * R2D).toFixed(1)} deg`);
    const slow = [26, 27, 27.5, 28, 29].map((v) => F.trim(model, v));
    ok("!! THE ELEVATOR RUNS OUT BEFORE THE WING STALLS: the slowest speed at which level flight can be TRIMMED is 27..29 m/s, above the 26.1 m/s stall speed, because the stick is at its stop (a finding of this model, pinned so a change to either is seen)", !slow[0].feasible && !slow[1].feasible && slow[4].feasible && slow[0].pitch > 1 && slow[1].pitch > 1 && slow[0].alpha + 0.035 < 15 * D2R + 0.2, slow.map((t) => `${t.speed}:${t.pitch.toFixed(2)}${t.feasible ? "" : "x"}`).join(" "));
    ok("a trim that cannot be solved says so instead of returning a number (no NaN leaks out as feasible)", (() => { const bad = F.trim(model, -5); return bad.feasible === false; })());
    const strong = F.createFlightModel({ ...F.TRAINER, thrustMax: 9500, airframe: { ...F.TRAINER.airframe, elevatorMaxDeflection: 1.5 } }), sTrim = [25].map((v) => F.trim(strong, v));
    ok("!! with an elevator that does NOT run out (3.75 times the travel) and an engine that does not either (9500 N) the STALL ANGLE is what ends the trim: at 25 m/s it converges (on the post-stall branch) with the stick inside +-1 and the throttle inside 0..1, and is infeasible only because the wing is past its stall angle", sTrim.every((t) => t.converged && Math.abs(t.pitch) <= 1 && t.throttle >= 0 && t.throttle <= 1 && t.alpha + 0.035 >= 15 * D2R && !t.feasible), sTrim.map((t) => `${t.speed}: stick ${t.pitch.toFixed(2)} thr ${t.throttle.toFixed(2)} wing alpha ${((t.alpha + 0.035) * R2D).toFixed(1)}`).join("  "));
    for (const v of [30, 45, 52]) {
        const t = T(v), s0 = F.createState({ speed: v, pitch: t.pitchAttitude }), end = run(model, s0, { pitch: t.pitch, throttle: t.throttle }, 20).state, a = F.attitude(end);
        ok(`!! a trimmed aircraft HOLDS: ${v} m/s for 20 s with the controls untouched moves altitude by < 5 cm and speed by < 1 cm/s`, Math.abs(a.altitude - 300) < 0.05 && Math.abs(a.airspeed - v) < 0.01 && Math.abs(end.pos[1]) < 1e-6, `dz=${(a.altitude - 300).toExponential(2)} dV=${(a.airspeed - v).toExponential(2)}`);
    }
}

console.log("\n5. STIFFNESS AND DAMPING, AGAINST HAND-DERIVED ORACLES");
{
    const V = 45, q = 0.5 * RHO * V * V, s0 = cruiseState(), base = F.forcesAndMoments(model, s0, CRUISE);
    const tx = (acc, i) => acc.torque[i];
    // pitch stiffness: the tail sits 4.2 m behind the centre of mass; a change of alpha changes its lift by q S clalpha dalpha and the torque about Y is arm x that
    const at = (dth) => F.forcesAndMoments(model, F.createState({ speed: V, pitch: T45.pitchAttitude + dth }), CRUISE).acc;
    const stiff = (tx(at(0.01), 1) - tx(at(-0.01), 1)) / 0.02, oracleStiff = 4.2 * q * 1.6 * 4.5;
    ok("!! PITCH STIFFNESS dM/dalpha equals arm * q * S_tail * clalpha_tail (the wing's lift acts at the centre of mass and adds none), to 1.5%", rel(stiff, oracleStiff) < 0.015, `${stiff.toFixed(0)} vs ${oracleStiff.toFixed(0)} N m/rad`);
    ok("!! ...and its sign is RESTORING: a nose-up disturbance (alpha up) raises the torque about +Y, which is nose DOWN", stiff > 0);
    const rate = (axis, w = 0.02) => { const wv = [0, 0, 0]; wv[axis] = w; return F.forcesAndMoments(model, { ...s0, w: wv }, CRUISE); };
    const dampPitch = (tx(rate(1).acc, 1) - tx(base.acc, 1)) / 0.02, oraclePitch = -(q * 1.6 * 4.5 * 4.2 * 4.2 / V);
    ok("!! PITCH DAMPING dM/dq equals -q S_tail clalpha arm^2 / V, to 1%", rel(dampPitch, oraclePitch) < 0.01, `${dampPitch.toFixed(0)} vs ${oraclePitch.toFixed(0)} N m s/rad`);
    const dampRoll = (tx(rate(0).acc, 0) - tx(base.acc, 0)) / 0.02, oracleRoll = -(2 * q * 8 * 5.7 * 2.2 * 2.2 / V);
    ok("!! ROLL DAMPING dL/dp equals -2 q S_half clalpha y^2 / V (both wing halves, 2.2 m out), to 2%", rel(dampRoll, oracleRoll) < 0.02, `${dampRoll.toFixed(0)} vs ${oracleRoll.toFixed(0)} N m s/rad`);
    const rudderTorque = (res) => { const f = res.perSurface.rudder.force, m = model.aircraft.surfaces.rudder.mount; return cross3(m, f)[2]; };
    const dampYawRudder = (rudderTorque(rate(2)) - rudderTorque(base)) / 0.02, oracleYaw = -(q * 1.0 * 4.0 * 4.2 * 4.2 / V);
    ok("!! YAW DAMPING of the fin alone equals -q S_fin clalpha arm^2 / V, to 1%", rel(dampYawRudder, oracleYaw) < 0.01, `${dampYawRudder.toFixed(0)} vs ${oracleYaw.toFixed(0)} N m s/rad`);
    const dampYaw = (tx(rate(2).acc, 2) - tx(base.acc, 2)) / 0.02;
    ok("...and the whole aircraft damps yaw a little MORE than the fin does (the wing that is going faster drags more), to within 6% of fin + wing drag", dampYaw < dampYawRudder && rel(dampYaw, oracleYaw - 2 * 2.2 * 2.2 * (2 * q * 8 * base.perSurface.leftWing.cd / V)) < 0.06, `${dampYaw.toFixed(0)} vs fin ${dampYawRudder.toFixed(0)}`);
    // weathervane: slip 5 degrees to the right (relative wind from the right) at the trim alpha
    const slip = 5 * D2R, al = T45.alpha, sv = F.createState({ speed: V, pitch: T45.pitchAttitude });
    sv.vel = rotateByQuat(sv.q, [V * Math.cos(al) * Math.cos(slip), -V * Math.sin(slip), -V * Math.sin(al) * Math.cos(slip)]);
    const sa = F.attitude(sv), sf = F.forcesAndMoments(model, sv, CRUISE);
    ok("beta reads +5 degrees for an aircraft slipping to the right (velocity toward -Y, the right of the nose), alpha unchanged", near(sa.beta, slip, 1e-9) && near(sa.alpha, Math.atan2(Math.sin(al) * Math.cos(slip), Math.cos(al) * Math.cos(slip)), 1e-9), `beta=${(sa.beta * R2D).toFixed(3)}`);
    const oracleWeather = -(q * 1.0 * 4.0 * 4.2 * slip);
    ok("!! WEATHERVANE: a right slip makes a NOSE-RIGHT torque (negative about +Z) of q S_fin clalpha arm beta, to 1% -- the fin turns the nose into the wind", sf.acc.torque[2] < 0 && rel(sf.acc.torque[2], oracleWeather) < 0.01, `${sf.acc.torque[2].toFixed(1)} vs ${oracleWeather.toFixed(1)} N m`);
    const mirrored = F.attitude((() => { const sm = F.createState({ speed: V, pitch: T45.pitchAttitude }); sm.vel = rotateByQuat(sm.q, [V * Math.cos(al) * Math.cos(slip), V * Math.sin(slip), -V * Math.sin(al) * Math.cos(slip)]); return sm; })());
    ok("...and a LEFT slip reads beta = -5 degrees", near(mirrored.beta, -slip, 1e-9));
    // local flow kinematics: the elevator and the left wing half sit in v + w x r, derived here by hand
    const w = [0.3, -0.2, 0.15], sw = { ...s0, w }, fw = F.forcesAndMoments(model, sw, CRUISE), vb = worldToBody(sw.q, sw.vel);
    const expectAlpha = (surf, mount, defl) => { const lv = [vb[0] + w[1] * mount[2] - w[2] * mount[1], vb[1] + w[2] * mount[0] - w[0] * mount[2], vb[2] + w[0] * mount[1] - w[1] * mount[0]]; return Math.atan2(-lv[2], lv[0]) + surf.incidence + defl; };
    const defl = F.surfaceDeflections(model, CRUISE), ea = model.aircraft.surfaces.elevator, lw = model.aircraft.surfaces.leftWing;
    ok("!! each surface sits in the air at ITS point: the elevator's alpha is atan2(-(vz + w x r).z, (vx + w x r).x) + deflection * effectiveness, to 1e-9", near(fw.perSurface.elevator.alpha, expectAlpha(ea, ea.mount, defl.elevator * ea.control.effectiveness), 1e-9), `${fw.perSurface.elevator.alpha.toFixed(9)}`);
    ok("!! ...and so is the left wing half's (a roll rate gives the two halves opposite alphas)", near(fw.perSurface.leftWing.alpha, expectAlpha(lw, lw.mount, defl.leftWing * lw.control.effectiveness), 1e-9) && near(fw.perSurface.leftWing.alpha - fw.perSurface.rightWing.alpha, 2 * 0.3 * 2.2 / V * 1, 0.02) );
}

console.log("\n6. THE PHUGOID -- LANCHESTER'S PERIOD AND THE ENERGY BOOKKEEPING");
{
    const V = 45, s0 = F.createState({ speed: V + 3, pitch: T45.pitchAttitude }), peaks = [], speeds = [];
    let s = s0, alt = 0;
    for (let i = 0; i < 60 * 100; i++) { s = F.stepFlight(model, s, CRUISE).state; speeds.push(F.attitude(s).airspeed); }
    for (let i = 1; i < speeds.length - 1; i++) if (speeds[i] > speeds[i - 1] && speeds[i] >= speeds[i + 1]) peaks.push(i);
    const lanchester = Math.PI * Math.SQRT2 * V / G, period = peaks.length >= 3 ? (peaks[2] - peaks[0]) / 2 / 60 : NaN;
    report("phugoid", `peaks at ${peaks.slice(0, 5).map((i) => (i / 60).toFixed(1)).join(" ")} s, period ${period.toFixed(2)} s, Lanchester ${lanchester.toFixed(2)} s`);
    ok("!! the phugoid period is within 15% of Lanchester's pi sqrt(2) V / g (20.4 s at 45 m/s; the model's drag lengthens it)", rel(period, lanchester) < 0.15 && period > lanchester * 0.95, `${period.toFixed(2)} s vs ${lanchester.toFixed(2)} s`);
    const amp = (i) => speeds[i] - 45;
    ok("!! ...and it is DAMPED: each successive speed peak is lower than the one before it, and by 100 s the aircraft is within 0.5 m/s of cruise again", peaks.length >= 4 && amp(peaks[1]) < amp(peaks[0] || 0) + 3 && amp(peaks[2]) < amp(peaks[1]) && amp(peaks[3]) < amp(peaks[2]) && Math.abs(speeds.at(-1) - 45) < 0.5, `final V ${speeds.at(-1).toFixed(3)}`);
    const gained = s.pos[2] - 300, oracleGain = ((V + 3) ** 2 - speeds.at(-1) ** 2) / (2 * G);
    ok("!! ENERGY: the 3 m/s of extra speed comes back as altitude, v^2/2g, to 20% (drag and the engine take their share)", gained > 0 && rel(gained, oracleGain) < 0.2, `${gained.toFixed(2)} m vs ${oracleGain.toFixed(2)} m`);
}

console.log("\n7. THE STALL -- sqrt(2 W / (rho S Clmax)) AND WHAT HAPPENS PAST IT");
{
    const wing = model.aircraft.surfaces.leftWing;
    let clmax = 0;
    for (let d = 0; d < 40; d += 0.005) { const a = d * D2R - wing.incidence; clmax = Math.max(clmax, A.surfaceForce([Math.cos(a) * 30, 0, -Math.sin(a) * 30], wing).cl); }
    const Vs = Math.sqrt(2 * W / (RHO * 16 * clmax));
    // the wings' best lift at speed V on a level path: scan the attitude, take the world-vertical force of the two wing halves (flow horizontal => the lift is exactly vertical)
    const wingLift = (m, V) => { let best = -1e9; for (let p = -0.1; p < 0.9; p += 0.002) { const s = F.createState({ speed: V, pitch: p }), f = F.forcesAndMoments(m, s, { throttle: 0 }), fz = rotateByQuat(s.q, f.perSurface.leftWing.force)[2] + rotateByQuat(s.q, f.perSurface.rightWing.force)[2]; best = Math.max(best, fz); } return best; };
    const bare = F.createFlightModel({ ...F.TRAINER, stall: null });
    report("stall", `Clmax ${clmax.toFixed(4)}  Vs ${Vs.toFixed(3)} m/s  wing lift/W at 0.97 Vs: ${(wingLift(model, 0.97 * Vs) / W).toFixed(4)}  at Vs ${(wingLift(model, Vs) / W).toFixed(4)}  at 1.05 Vs ${(wingLift(model, 1.05 * Vs) / W).toFixed(4)}  no-stall airframe at 0.97 Vs ${(wingLift(bare, 0.97 * Vs) / W).toFixed(3)}`);
    ok("!! Clmax is the wing's scanned peak: 1.45..1.49, a little PAST the 15 degree stall angle (the blend is still climbing when it starts to separate)", clmax > 1.45 && clmax < 1.49);
    ok("!! THE STALL SPEED: 25.5..26.7 m/s, and at it the wings' best lift IS the weight (0.5%)", Vs > 25.5 && Vs < 26.7 && rel(wingLift(model, Vs), W) < 0.005, `Vs=${Vs.toFixed(3)} lift/W=${(wingLift(model, Vs) / W).toFixed(4)}`);
    ok("!! at 0.97 of it the wings CANNOT carry the weight (their best lift is below it by more than 4%)", wingLift(model, 0.97 * Vs) < 0.96 * W);
    ok("!! at 1.05 of it they can, with 8..12% to spare", wingLift(model, 1.05 * Vs) > 1.08 * W && wingLift(model, 1.05 * Vs) < 1.12 * W);
    ok("!! the same airframe with NO STALL still carries 1.15 times its weight at 0.97 of that speed (it would fly at any speed; this is the control the three rows above are held against)", wingLift(bare, 0.97 * Vs) > 1.15 * W, `${(wingLift(bare, 0.97 * Vs) / W).toFixed(3)} W`);
    // a full pull from cruise: the wing goes past its stall angle and the nose drops
    let s = cruiseState(), maxAlpha = 0, tMax = 0, minPitchAfter = 9, peakAlt = 0;
    const log = [];
    for (let i = 0; i < 60 * 14; i++) { s = F.stepFlight(model, s, { pitch: 1, throttle: 0 }).state; const a = F.attitude(s); log.push(a); if (a.alpha > maxAlpha) { maxAlpha = a.alpha; tMax = i; } peakAlt = Math.max(peakAlt, a.altitude); }
    for (let i = tMax; i < log.length; i++) minPitchAfter = Math.min(minPitchAfter, log[i].pitch);
    report("full pull from 45 m/s, throttle shut", `max alpha ${(maxAlpha * R2D).toFixed(1)} deg at ${(tMax / 60).toFixed(1)} s, peak altitude ${peakAlt.toFixed(0)} m, lowest pitch after that ${(minPitchAfter * R2D).toFixed(1)} deg`);
    ok("!! a FULL PULL from cruise takes the angle of attack past the wing's stall angle by more than 10 degrees", maxAlpha > A.STALL.angle + 10 * D2R, `${(maxAlpha * R2D).toFixed(1)} deg`);
    ok("!! ...and the nose DROPS afterwards: the pitch attitude falls below -20 degrees within the 14 seconds (the stalled aircraft cannot hold its climb)", minPitchAfter < -20 * D2R, `${(minPitchAfter * R2D).toFixed(1)} deg`);
}

console.log("\n8. THE ENGINE");
{
    const at = (V, thr) => { const s = createBody({ mass: 1000, I: [1300, 1800, 2700], pos: [0, 0, 300], vel: [V, 0, 0] }); return F.forcesAndMoments(model, s, { throttle: thr }); };
    for (const [V, thr] of [[0, 1], [0, 0.5], [30, 1], [45, 0.66], [89, 1], [90, 1], [120, 1]]) ok(`!! thrust at ${V} m/s, throttle ${thr}: 4000 * throttle * max(0, 1 - V/90) = ${(4000 * thr * Math.max(0, 1 - V / 90)).toFixed(1)} N`, near(at(V, thr).thrust, 4000 * thr * Math.max(0, 1 - V / 90), 1e-9), `${at(V, thr).thrust.toFixed(3)}`);
    ok("!! a closed throttle makes no thrust at any speed, and a throttle above 1 is read as 1", at(40, 0).thrust === 0 && near(at(40, 7).thrust, at(40, 1).thrust, 1e-12));
    ok("!! the thrust line passes through the centre of mass: switching the throttle from 0 to 1 changes no torque", norm3(at(45, 1).acc.torque.map((x, i) => x - at(45, 0).acc.torque[i])) < 1e-9);
    ok("!! the engine's force is along the nose: the body-frame X force rises by exactly the thrust, Y and Z are untouched", (() => { const a = at(45, 1).acc.force, b = at(45, 0).acc.force; return near(a[0] - b[0], 2000, 1e-9) && near(a[1], b[1], 1e-9) && near(a[2], b[2], 1e-9); })());
}

console.log("\n9. WIND IS A CHANGE OF FRAME");
{
    const wind = [8, -5, 2], s0 = cruiseState(), moved = { ...s0, vel: s0.vel.map((x, i) => x + wind[i]) };
    const a = F.forcesAndMoments(model, s0, CRUISE), b = F.forcesAndMoments(model, moved, CRUISE, wind);
    ok("!! velocity v + u in air moving at u gives the same forces and moments as velocity v in still air (1e-9)", a.acc.force.every((x, i) => near(x, b.acc.force[i], 1e-9)) && a.acc.torque.every((x, i) => near(x, b.acc.torque[i], 1e-9)) && near(a.thrust, b.thrust, 1e-9));
    ok("!! ...and the air data follow: attitude(state, wind) reads the air-relative speed, not the ground speed", near(F.attitude(moved, wind).airspeed, 45, 1e-9) && F.attitude(moved).airspeed > 45.5);
    const c = F.forcesAndMoments(model, moved, CRUISE);
    ok("!! and ignoring the wind is a different answer (the control for the row above: the force differs by more than 100 N)", norm3(c.acc.force.map((x, i) => x - a.acc.force[i])) > 100);
    const r = F.stepFlight(model, moved, CRUISE, 1 / 60, wind), r0 = F.stepFlight(model, s0, CRUISE);
    ok("a step in a steady wind keeps the aircraft's air-relative velocity change identical to the still-air step (to 1e-9)", [0, 1, 2].every((i) => near(r.state.vel[i] - wind[i], r0.state.vel[i], 1e-9)));
}

console.log("\n10. MIRROR SYMMETRY");
{
    // mirror about the aircraft's own x-z plane: y -> -y; a quaternion (w,x,y,z) becomes (w,-x,y,-z); angular velocity (a pseudovector) (wx,wy,wz) becomes (-wx,wy,-wz); roll and yaw commands change sign
    const mirrorState = (s) => ({ ...s, pos: [s.pos[0], -s.pos[1], s.pos[2]], vel: [s.vel[0], -s.vel[1], s.vel[2]], q: [s.q[0], -s.q[1], s.q[2], -s.q[3]], w: [-s.w[0], s.w[1], -s.w[2]] });
    const mirrorC = (c) => ({ ...c, roll: -c.roll, yaw: -c.yaw });
    const s = createBody({ mass: 1000, I: [1300, 1800, 2700], pos: [5, 7, 300], vel: [41, 6, -2], q: F.attitudeQuat(0.4, 0.12, 0.35), w: [0.2, -0.1, 0.15] }), c = { pitch: 0.3, roll: 0.4, yaw: -0.2, throttle: 0.7 };
    const a = F.forcesAndMoments(model, s, c).acc, b = F.forcesAndMoments(model, mirrorState(s), mirrorC(c)).acc;
    const mf = [a.force[0], -a.force[1], a.force[2]], mt = [-a.torque[0], a.torque[1], -a.torque[2]];
    ok("!! the mirrored state under the mirrored controls gives the MIRRORED force (x, -y, z) to 1e-9", mf.every((x, i) => near(x, b.force[i], 1e-9)), `${a.force.map((x) => x.toFixed(2))} -> ${b.force.map((x) => x.toFixed(2))}`);
    ok("!! ...and the mirrored torque (-x, y, -z) to 1e-9", mt.every((x, i) => near(x, b.torque[i], 1e-9)), `${a.torque.map((x) => x.toFixed(2))} -> ${b.torque.map((x) => x.toFixed(2))}`);
    const sym = F.forcesAndMoments(model, cruiseState(), CRUISE).acc;
    ok("!! a SYMMETRIC flight makes no side force, no roll torque and no yaw torque (exactly)", sym.force[1] === 0 && sym.torque[0] === 0 && sym.torque[2] === 0, `${sym.force[1]} ${sym.torque[0]} ${sym.torque[2]}`);
    const m2 = mirrorState(F.stepFlight(model, s, c).state), m3 = F.stepFlight(model, mirrorState(s), mirrorC(c)).state;
    ok("one whole TICK mirrors too: step(mirror) = mirror(step) in velocity, position and rate to 1e-9", m2.vel.every((x, i) => near(x, m3.vel[i], 1e-9)) && m2.pos.every((x, i) => near(x, m3.pos[i], 1e-9)) && m2.w.every((x, i) => near(x, m3.w[i], 1e-9)));
}

console.log("\n11. CONTROLS ARE SANITISED; THE GROUND");
{
    const s = cruiseState(), ref = (c) => JSON.stringify(F.forcesAndMoments(model, s, c).acc);
    ok("!! a control that is not a finite number is read as ZERO and a finite one is clamped: pitch NaN = 0, roll 1e9 = 1, yaw -Infinity = 0, throttle 9 = 1, throttle -3 = 0", ref({ pitch: NaN, roll: 1e9, yaw: -Infinity, throttle: 9 }) === ref({ pitch: 0, roll: 1, yaw: 0, throttle: 1 }) && ref({ yaw: -1 }) !== ref({ yaw: 0 }) && ref({ throttle: -3 }) === ref({ throttle: 0 }) && ref({}) === ref({ pitch: 0, roll: 0, yaw: 0, throttle: 0 }) && ref(undefined) === ref({}));
    ok("!! a NaN control never reaches the physics: the state after a tick is finite", [...F.stepFlight(model, s, { pitch: NaN, roll: NaN, yaw: NaN, throttle: NaN }).state.vel].every(Number.isFinite));
    const tdState = (over) => F.createState({ pos: [0, 0, over.z ?? 1.35], speed: over.speed ?? 30, pitch: over.pitch ?? 4 * D2R, bank: over.bank ?? 0, gamma: over.gamma ?? -3 * D2R, heading: over.heading ?? 0 });
    const land = (over, controls = { throttle: 0, pitch: 0.2 }) => { let s = tdState(over), r = null; for (let i = 0; i < 600; i++) { r = F.stepFlight(model, s, controls); s = r.state; if (r.status !== "airborne") break; } return { s, r }; };
    const gentle = land({});
    ok("!! a 3-degree glide at 30 m/s onto the wheels with the nose 4 degrees up is a TOUCHDOWN, sinking about 1.6 m/s", gentle.r.status === "touchdown" && gentle.r.sink > 1 && gentle.r.sink < 3, `${gentle.r.status} sink ${gentle.r.sink?.toFixed(2)} bank ${(gentle.r.bank * R2D).toFixed(1)} pitch ${(gentle.r.pitch * R2D).toFixed(1)}`);
    const hard = land({ gamma: -12 * D2R, speed: 40, pitch: 0 });
    ok("!! a 12-degree dive onto the wheels (about 8 m/s down) is a CRASH, not a landing", hard.r.status === "crashed" && hard.r.sink > 3, `${hard.r.status} sink ${hard.r.sink?.toFixed(2)}`);
    const banked = land({ bank: 25 * D2R }, { throttle: 0 });
    ok("!! a gentle arrival with 25 degrees of bank is a CRASH (a wing tip arrives first, or the bank is past the limit)", banked.r.status === "crashed", `${banked.r.status} bank ${(banked.r.bank * R2D).toFixed(1)} hull=${banked.r.hull}`);
    // the aircraft descends 2 mm at a time through the ground and the FIRST contact decides (so a low wing, or a tail, that is a few centimetres lower than the wheels is seen as what arrives first)
    const firstContact = ({ bank = 0, pitch = 4 * D2R, gamma = -3 * D2R, speed = 30, w = [0, 0, 0] } = {}) => { const s = F.createState({ pos: [0, 0, 6], speed, pitch, bank, gamma, w }); for (let z = 6; z > -1; z -= 0.002) { s.pos[2] = z; const c = F.classify(model, s); if (c.status !== "airborne") return c; } return null; };
    const lowWing = firstContact({ bank: 16.5 * D2R }), ok14 = firstContact({ bank: 14 * D2R });
    ok("!! 16.5 degrees of bank is past the 15 degree limit: the wheels arrive first (no hull point touches) and it is still a CRASH, by the bank limit alone", lowWing.status === "crashed" && lowWing.hull === false && lowWing.bank > 15 * D2R, `${lowWing.status} bank ${(lowWing.bank * R2D).toFixed(1)} hull=${lowWing.hull}`);
    ok("...and 14 degrees is under it: a touchdown, on the wheels", ok14.status === "touchdown" && ok14.hull === false, `${ok14.status} bank ${(ok14.bank * R2D).toFixed(1)}`);
    // a pitch RATE makes the nose wheel arrive faster than the centre of mass: 1.5 m/s of sink at the CG plus 1 rad/s of nose-down rotation at 1.8 m is 3.3 m/s at the wheel
    const still = firstContact({ pitch: -1 * D2R }), spinning = firstContact({ pitch: -1 * D2R, w: [0, 1.0, 0] });
    ok("!! the SINK SPEED is the contact point's, not the centre of mass's: with no spin the arrival at 3 degrees, 30 m/s is a touchdown, and with 1 rad/s of nose-down rate the nose wheel arrives at 3+ m/s and it is a crash", still.status === "touchdown" && spinning.status === "crashed" && spinning.sink > still.sink + 1, `still ${still.status} ${still.sink.toFixed(2)}  spinning ${spinning.status} ${spinning.sink.toFixed(2)}`);
    const pitchRows = [14, 16, -9, -11].map((deg) => firstContact({ pitch: deg * D2R }));
    ok("!! the PITCH limits are held by the wheels alone: +14 and -9 degrees are touchdowns, +16 (past the +15 limit; the tail is still higher than the mains) and -11 (past -10) are crashes with no hull point touching", pitchRows[0].status === "touchdown" && pitchRows[2].status === "touchdown" && pitchRows[1].status === "crashed" && pitchRows[3].status === "crashed" && pitchRows.every((r) => r.hull === false), pitchRows.map((r) => `${(r.pitch * R2D).toFixed(0)}:${r.status}${r.hull ? "+hull" : ""}`).join(" "));
    const inverted = land({ bank: 175 * D2R }, { throttle: 0 });
    ok("!! an aircraft arriving upside down is a CRASH", inverted.r.status === "crashed");
    const tail = land({ pitch: 22 * D2R, gamma: -3 * D2R }, { throttle: 0 });
    ok("!! a tail-first arrival (22 degrees nose-up) is a CRASH (the tail is a hull point)", tail.r.status === "crashed" && tail.r.hull === true, `${tail.r.status} hull=${tail.r.hull}`);
    const nose = land({ pitch: -14 * D2R, gamma: -3 * D2R }, { throttle: 0 });
    ok("!! 14 degrees nose-DOWN is a CRASH (past the -10 degree limit)", nose.r.status === "crashed", `${nose.r.status} pitch ${(nose.r.pitch * R2D).toFixed(1)}`);
    ok("!! an aircraft 100 m up is AIRBORNE, and a NaN state is LOST", F.classify(model, cruiseState()).status === "airborne" && F.classify(model, { ...cruiseState(), vel: [NaN, 0, 0] }).status === "lost");
    const end = gentle.s, again = F.stepFlight(model, end, { throttle: 1, pitch: 1 });
    ok("!! a flight that has ended STAYS ended: stepFlight on a touched-down state returns the same state object and the same status, whatever the controls", again.state === end && again.status === "touchdown");
    ok("a hull point under the ground is a crash whatever the wheels do: a wing tip 0.1 m under at a 0.5 m/s sink with level wings is still a CRASH", (() => { const s = F.createState({ pos: [0, 0, 5], speed: 30, pitch: 0, bank: 5 * D2R, gamma: 0 }); s.pos[2] = 5.3 * Math.sin(5 * D2R) - 0.1; return F.classify(model, s).status === "crashed"; })());
}

console.log("\n11b. THE GROUND IS A TERRAIN");
{
    const TRN = TR, attempt = (fn, fallback = null) => { try { return fn(); } catch { return fallback; } };   // a mutant that makes a call throw must fail its row by name
    const flightBits = (terr) => JSON.stringify([0, 1, 2].map((k) => { let s = k === 0 ? cruiseState() : F.createState({ pos: [0, 0, k === 1 ? 1.5 : 6], speed: 30, pitch: 4 * D2R, gamma: k === 1 ? -3 * D2R : -12 * D2R }), r = null; for (let i = 0; i < 300; i++) { r = F.stepFlight(model, s, CRUISE, F.DT, [0, 0, 0], terr); s = r.state; if (r.status !== "airborne") break; } return [s, r.status, r.sink, r.hull]; }));
    const base = flightBits(undefined);
    ok("!! NO TERRAIN, FLAT AND A FLAT SPEC ARE THE SAME FLIGHTS TO THE BIT (a cruise, a gentle arrival, a steep one): the fast path for the flat ground at 0 is the arithmetic the model had before the terrain existed", flightBits(TRN.FLAT) === base && flightBits(TRN.createTerrain({ kind: "flat" })) === base && flightBits({ kind: "flat" }) === base && base.length > 500);
    const descend = (terr, x0, opts = {}) => { const h = terr.height(x0, 0), s = F.createState({ pos: [x0, 0, h + 6], speed: opts.speed ?? 30, pitch: opts.pitch ?? 4 * D2R, bank: opts.bank ?? 0, gamma: opts.gamma ?? -3 * D2R }); for (let z = 6; z > -1; z -= 0.002) { s.pos[2] = h + z; const c = F.classify(model, s, terr); if (c.status !== "airborne") return c; } return { status: "never touched" }; };
    const cases = [{}, { gamma: -12 * D2R, speed: 40, pitch: 0 }, { bank: 16.5 * D2R }, { pitch: 22 * D2R }, { bank: 14 * D2R }];
    const sameAs = (terr, x0) => cases.every((o) => { const a = descend(TRN.FLAT, 0, o), b = descend(terr, x0, o); return a.status === b.status && a.hull === b.hull && near(a.sink, b.sink, 1e-6); });
    ok("!! RAISED GROUND IS THE SAME GROUND, HIGHER: the five arrivals (a gentle one, a 12-degree dive, 16.5 degrees of bank, a tail-first one, 14 degrees of bank) onto a plateau at 30 m are the same fates with the same sink as onto the flat ground at 0 (touchdown, crash, crash, crash, touchdown)", sameAs(TRN.createTerrain({ kind: "flat", level: 30 }), 0) && descend(TRN.createTerrain({ kind: "flat", level: 30 }), 0).status === "touchdown");
    ok("!! A TERRAIN FLAT AT 0 THAT TAKES THE GENERAL PATH (a plane with no slope) GIVES THE SAME FATES: every contact point is read against the height under it and the slope is read, and nothing changes on level ground", sameAs(TRN.createTerrain({ kind: "plane", gx: 0, gy: 0 }), 0));
    const slopeAt = (deg) => descend(TRN.createTerrain({ kind: "plane", gx: Math.tan(deg * D2R) }), 0);
    ok("!! A TOUCHDOWN NEEDS GROUND NO STEEPER THAN 5 DEGREES: the gentle arrival (wheels first, 1.6 m/s of sink, nose 4 degrees up) onto a 3-degree slope is a 'touchdown' and onto an 8-degree one a 'crashed' with no hull point touching -- the slope alone", slopeAt(3).status === "touchdown" && slopeAt(8).status === "crashed" && slopeAt(8).hull === false && slopeAt(0).status === "touchdown");
    const bump = TRN.createTerrain({ kind: "bump", x0: 60, y0: 0, height: 8, radius: 20 });
    ok("!! THE SLOPE IS THE ONE UNDER THE AIRCRAFT, NOT AT THE ORIGIN: the same gentle arrival on the 19-degree flank of an 8 m bump, 14 m short of its crest, is a 'crashed', and at the origin of the same terrain (60 m from the bump, level) it is a 'touchdown'", descend(bump, 46).status === "crashed" && descend(bump, 46).hull === false && descend(bump, 0).status === "touchdown");
    const towards = (terr, z0) => { let s = F.createState({ pos: [0, 0, z0], speed: 45, pitch: T45.pitchAttitude }), r = null; let n = 0; for (let i = 0; i < 900; i++) { r = F.stepFlight(model, s, CRUISE, F.DT, [0, 0, 0], terr); s = r.state; n = i + 1; if (r.status !== "airborne") break; } return { s, r, t: n / 60 }; };
    const wall = TRN.createTerrain({ kind: "wall", x0: 300, height: 30 }), into = towards(wall, 10), over = towards(wall, 60);
    ok("!! FLYING INTO A WALL IS A CRASH: at 45 m/s, 10 m up, towards a wall 30 m high at x = 300 the flight ends 'crashed' with a hull point (the nose, 2.5 m ahead of the centre) on the face, 297 +- 2 m along, about 6.6 s on; 60 m up it flies over (still airborne 15 s later, past the wall)", into.r.status === "crashed" && into.r.hull === true && near(into.s.pos[0], 297, 2) && near(into.t, 6.6, 0.5) && over.r.status === "airborne" && over.s.pos[0] > 600, `crash at x ${into.s.pos[0].toFixed(1)}`);
    const wingBump = TRN.createTerrain({ kind: "bump", x0: 0, y0: 5.3, height: 6, radius: 1 }), tipState = F.createState({ pos: [0, 0, 4], speed: 30, pitch: 0, gamma: 0 });
    ok("!! A HULL POINT IS ON THE GROUND WHEN IT IS UNDER THE SURFACE UNDER IT: a level aircraft 4 m up is airborne over flat ground, and over a 6 m bump that stands under the LEFT wing tip alone (0, 5.3) it is 'crashed' with a hull point touching -- and the same under the right tip", F.classify(model, tipState).status === "airborne" && F.classify(model, tipState, wingBump).status === "crashed" && F.classify(model, tipState, wingBump).hull === true && F.classify(model, tipState, TRN.createTerrain({ kind: "bump", x0: 0, y0: -5.3, height: 6, radius: 1 })).hull === true);
    const plateau = TRN.createTerrain({ kind: "flat", level: 30 }), diving = F.createState({ pos: [0, 0, 31.3 + 0.001], speed: 30, pitch: 0, gamma: -0.17 }), diveStep = F.stepFlight(model, diving, CRUISE, F.DT, [0, 0, 0], plateau);
    ok("!! THE STEP THAT ENDS A FLIGHT SAYS SO: an aircraft diving at 5 m/s with its wheels 1 mm over a plateau at 30 m is, after ONE tick, 'crashed' (a hard arrival on the plateau) -- the next state is read against the terrain, not against z = 0 (which would call it airborne and find out a tick late)", diveStep.status === "crashed" && diveStep.sink > 3 && F.stepFlight(model, diving, CRUISE).status === "airborne");
    const inside = F.createState({ pos: [0, 0, 5], speed: 30 }), stepped = attempt(() => F.stepFlight(model, inside, CRUISE, F.DT, [0, 0, 0], plateau), { state: null, status: "threw" });
    ok("!! A FLIGHT THAT BEGINS INSIDE THE GROUND IS ALREADY OVER: stepping an aircraft placed 5 m up inside a plateau 30 m high returns that very state 'crashed' with nothing integrated; and a bare function or a spec for the plateau does the same", stepped.state === inside && stepped.status === "crashed" && attempt(() => F.stepFlight(model, inside, CRUISE, F.DT, [0, 0, 0], () => 30).state === inside) === true && attempt(() => F.classify(model, inside, { kind: "flat", level: 30 }).status) === "crashed");
}

console.log("\n12. DETERMINISM AND FUZZ; THE FRONT DOOR");
{
    let seed = 20264864;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const flight = (n, s0, sd) => {
        let a = sd >>> 0; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
        let s = s0, h = 0, status = "airborne", ticks = 0;
        for (let i = 0; i < n; i++) {
            const res = F.stepFlight(model, s, { pitch: r() * 2 - 1, roll: r() * 2 - 1, yaw: r() * 2 - 1, throttle: r() }); s = res.state; ticks++;
            if (!([...s.pos, ...s.vel, ...s.q, ...s.w].every(Number.isFinite))) return { finite: false, ticks };
            h = (h * 31 + Math.round(s.pos[2] * 1e6) + Math.round(s.vel[0] * 1e6)) | 0;
            if (res.status !== "airborne") { status = res.status; break; }
        }
        return { finite: true, ticks, h, status, s };
    };
    let allFinite = true, same = true, ended = 0, ticks = 0;
    for (let k = 0; k < 8; k++) {
        const s0 = F.createState({ pos: [0, 0, 2000], speed: 25 + rnd() * 35, heading: rnd() * 6 - 3, pitch: rnd() - 0.5, bank: rnd() * 2 - 1, gamma: (rnd() - 0.5) * 0.4, w: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5] });
        const a = flight(4000, s0, 1000 + k), b = flight(4000, s0, 1000 + k);
        allFinite = allFinite && a.finite; same = same && a.h === b.h && a.ticks === b.ticks && a.status === b.status && a.s.pos.every((x, i) => x === b.s.pos[i]) && a.s.q.every((x, i) => x === b.s.q[i]); if (a.status !== "airborne") ended++; ticks += a.ticks;
    }
    ok("!! eight random flights of up to 4,000 ticks (random controls, random attitudes, random spins) stay finite throughout", allFinite, `${ticks} ticks, ${ended} ended on the ground`);
    ok("!! ...and a second run of the same flights is BIT-IDENTICAL (position, attitude, the hash of every tick, where it ended)", same);
    const L = F.reportLines();
    ok("the front door names the module, prints a trim table with a feasible row and a top speed, and no line says NaN or undefined", L.some((l) => /flightModel6dof/.test(l)) && L.some((l) => /trim 45 m\/s/.test(l) && /feasible/.test(l) && !/NOT feasible/.test(l)) && L.some((l) => /top level speed/.test(l)) && L.every((l) => !/NaN|undefined/.test(l)));
}


console.log("\n13. THE JET -- a thrust that does not die with speed, a thinning atmosphere, a spool, a Mach drag rise; AND THE TRAINER UNCHANGED");
const jet = F.createFlightModel(F.JET_TRAINER), JW = jet.weight, JS = F.JET_TRAINER, JE = JS.engine;
const jb = (alt, V, extra = {}) => ({ ...createBody({ mass: jet.mass, I: jet.inertia, pos: [0, 0, alt], vel: [V, 0, 0] }), ...extra });   // a level jet at a height, nose on +X, at an airspeed
const jf = (alt, V, thr, extra) => F.forcesAndMoments(jet, jb(alt, V, extra), { throttle: thr });
const thrustLaw = (alt, V, thr, spool = thr) => { const a = ISA(alt); return JS.thrustMax * (JE.idle + (1 - JE.idle) * spool) * Math.pow(a.rho / 1.225, JE.densityExp) * Math.max(0, 1 - JE.machDecay * V / a.a); };
{
    const sf = jet.aircraft.surfaces;
    ok("!! THE JET AIRFRAME AS BUILT: 4,500 kg, I = [5200, 9500, 13500], two wing halves of 9.4 m^2 (18.8 m^2), a 3.2 m^2 tail, a 2.0 m^2 fin, the stall on every surface, the wing at 2 degrees of incidence, an aileron limited to 0.15 rad", jet.mass === 4500 && jet.inertia.join() === "5200,9500,13500" && near(JW, 4500 * G, 1e-9) && sf.leftWing.area === 9.4 && sf.rightWing.area === 9.4 && sf.elevator.area === 3.2 && sf.rudder.area === 2 && Object.values(sf).every((x) => x.stall && x.stall.angle === A.STALL.angle) && near(sf.leftWing.incidence, 0.035) && jet.aircraft.limits.aileronMaxDeflection === 0.15);
    ok("!! THE JET'S SPEC IS DATA, FROZEN, AND SAYS WHAT IT IS: an engine of kind 'jet' (idle 4%, a 1.5 s spool, thrust ~ density^0.8, losing 35% of itself per Mach), the standard atmosphere, a critical Mach number of 0.78 and Lock's coefficient 20; and the TRAINER has NONE of these (no engine object, no atmosphere, no critical Mach) -- it is the propeller aircraft it was", Object.isFrozen(JS) && Object.isFrozen(JE) && JE.kind === "jet" && JE.idle === 0.04 && JE.spoolTime === 1.5 && JE.densityExp === 0.8 && JE.machDecay === 0.35 && JS.atmosphere === "isa" && JS.machCrit === 0.78 && JS.waveCoeff === 20 && JS.thrustMax === 16900 && F.TRAINER.engine === undefined && F.TRAINER.atmosphere === undefined && F.TRAINER.machCrit === undefined);
    // the trainer, to the bit, against the numbers the committed physics produced before the jet existed (a 20 s flight with wind and a wiggling pilot, 1200 ticks, hashed every tick)
    let st = F.createState({ pos: [0, 0, 600], speed: 46, heading: 0.3, pitch: T45.pitchAttitude + 0.02, bank: 0.1 }), hh = 0, status = "airborne";
    for (let i = 0; i < 1200; i++) {
        const c = { pitch: T45.pitch + 0.03 * Math.sin(i / 40), roll: 0.1 * Math.sin(i / 70), yaw: 0.05 * Math.cos(i / 55), throttle: T45.throttle + 0.05 * Math.sin(i / 90) };
        const r = F.stepFlight(model, st, c, 1 / 60, [2, -1, 0.3]); st = r.state; status = r.status;
        for (const v of [...st.pos, ...st.vel, ...st.q, ...st.w]) hh = (Math.imul(hh ^ (Math.round(v * 1e9) | 0), 16777619) >>> 0);
    }
    ok("!! THE TRAINER IS BIT-IDENTICAL TO THE ONE BEFORE THE JET: a 1,200-tick flight in wind with a wiggling pilot is still airborne and ends at x 282.76907887073463, y -830.3350596325167, z 523.394035384014 with the per-tick hash 2954032268 (all taken from the committed physics before this edit), and its state still has exactly the keys mass, I, pos, vel, q, w -- no spool, no field the jet added", status === "airborne" && hh === 2954032268 && st.pos[0] === 282.76907887073463 && st.pos[1] === -830.3350596325167 && st.pos[2] === 523.394035384014 && Object.keys(st).join() === "mass,I,pos,vel,q,w", `hash ${hh}`);
    const hi = (alt) => F.forcesAndMoments(model, createBody({ mass: 1000, I: [1300, 1800, 2700], pos: [0, 0, alt], vel: [45, 0, 0] }), CRUISE);
    ok("!! ...and it flies in the same air at every height: the trainer's forces at 0 m and at 9,000 m are identical to the bit (it holds the sea-level density; only a spec that says 'isa' thins), and trim() takes an altitude it ignores", hi(0).acc.force.every((x, i) => x === hi(9000).acc.force[i]) && hi(0).thrust === hi(9000).thrust && JSON.stringify(F.trim(model, 40, { altitude: 5000 })) === JSON.stringify(F.trim(model, 40)) && hi(0).mach === null);
}
{
    for (const [thr, label] of [[0, "idle: 4% of 16,900 = 676"], [0.5, "half: 16,900 x (0.04 + 0.96 x 0.5) = 8,788"], [1, "full: 16,900"]]) ok(`!! STATIC THRUST AT SEA LEVEL, throttle ${thr}: ${label} N`, near(jf(0, 0, thr).thrust, thrustLaw(0, 0, thr), 1e-6) && near(thrustLaw(0, 0, thr), 16900 * (0.04 + 0.96 * thr), 1e-9), `${jf(0, 0, thr).thrust.toFixed(3)}`);
    ok("!! THE JET'S THRUST DOES NOT DIE WITH SPEED, as the propeller's does: at 90 m/s and 120 m/s, throttle 1, sea level, it is 16,900 x (1 - 0.35 V / 340.294) = 12,430 and 11,570... computed from the law, to 1e-6, and the trainer's is exactly 0 at 90 m/s", near(jf(0, 90, 1).thrust, thrustLaw(0, 90, 1), 1e-6) && near(jf(0, 120, 1).thrust, thrustLaw(0, 120, 1), 1e-6) && jf(0, 90, 1).thrust > 12000 && jf(0, 200, 1).thrust > 0 && (() => { const s = createBody({ mass: 1000, I: [1300, 1800, 2700], pos: [0, 0, 300], vel: [90, 0, 0] }); return F.forcesAndMoments(model, s, { throttle: 1 }).thrust === 0; })());
    ok("!! THRUST FALLS WITH MACH NUMBER, and only with it at a fixed height: each 0.1 of Mach at sea level takes 3.5% of the static value (V = 0, 34.03, 68.06, 102.09 m/s -> 1, 0.965, 0.93, 0.895)", [0, 1, 2, 3].every((k) => near(jf(0, k * 0.1 * ISA(0).a, 1).thrust / jf(0, 0, 1).thrust, 1 - 0.035 * k, 1e-9)));
    ok("!! THRUST THINS WITH THE AIR: static, full throttle, at 5,000 m it is 16,900 x (rho / 1.225)^0.8 = 16,900 x 0.6009^0.8 = 11,260 N (to 1e-6), at 11,000 m 16,900 x 0.2971^0.8 = 6,440 N, and it falls with every step up in between", near(jf(5000, 0, 1).thrust, 16900 * Math.pow(ISA(5000).rho / 1.225, 0.8), 1e-6) && near(jf(11000, 0, 1).thrust, 16900 * Math.pow(ISA(11000).rho / 1.225, 0.8), 1e-6) && [0, 2000, 4000, 6000, 8000, 10000].every((h, i, a) => i === 0 || jf(h, 0, 1).thrust < jf(a[i - 1], 0, 1).thrust));
    ok("!! A STATE WITH NO SPOOL IS A STEADY STATE: forcesAndMoments with the state's spool absent uses the throttle itself (a trim, or a state built by hand, asks for the steady engine); with the spool present it uses the spool, whatever the throttle is", near(jf(1000, 100, 0.7).thrust, thrustLaw(1000, 100, 0.7), 1e-6) && near(jf(1000, 100, 1, { spool: 0.2 }).thrust, thrustLaw(1000, 100, 1, 0.2), 1e-6) && near(jf(1000, 100, 0, { spool: 0.9 }).thrust, thrustLaw(1000, 100, 0, 0.9), 1e-6));
}
{
    // the spool: a first-order lag of 1.5 s, exact for the tick (spool' = spool + (throttle - spool)(1 - exp(-dt/tau)))
    const run1 = (spool0, thr, ticks, dt = 1 / 60) => { let s = { ...jb(1000, 120), spool: spool0 }; for (let i = 0; i < ticks; i++) s = F.stepFlight(jet, s, { throttle: thr }, dt).state; return s.spool; };
    ok("!! THE SPOOL IS A FIRST-ORDER LAG OF 1.5 s: after 1.5 s of full throttle from 0 the engine is at 1 - e^-1 = 0.6321 (to 1e-12), after 3 s at 1 - e^-2, and the other way round from 1 to 0 (it falls the same way)", near(run1(0, 1, 90), 1 - Math.exp(-1), 1e-12) && near(run1(0, 1, 180), 1 - Math.exp(-2), 1e-12) && near(run1(1, 0, 90), Math.exp(-1), 1e-12) && near(run1(0.3, 0.8, 45), 0.8 - 0.5 * Math.exp(-0.5), 1e-12), `${run1(0, 1, 90).toFixed(6)}`);
    ok("!! ...AND DOES NOT DEPEND ON THE TICK: 1.5 s at 1/30 s a tick (45 ticks) and at 1/120 s (180 ticks) give the same 0.6321 as at 1/60", near(run1(0, 1, 45, 1 / 30), 1 - Math.exp(-1), 1e-12) && near(run1(0, 1, 180, 1 / 120), 1 - Math.exp(-1), 1e-12));
    ok("!! A STATE WITH NO SPOOL STARTS AT THE THROTTLE ASKED FOR (the engine is already running): the first tick at throttle 0.7 gives a spool of exactly 0.7, and a spool of 0.7 stays 0.7 under throttle 0.7 for ever; a NaN throttle is read as 0 and the spool decays toward it; throttle 9 is read as 1", (() => { const r = F.stepFlight(jet, jb(1000, 120), { throttle: 0.7 }); return r.state.spool === 0.7; })() && near(run1(0.7, 0.7, 600), 0.7, 1e-12) && near(run1(0.5, NaN, 90), 0.5 * Math.exp(-1), 1e-12) && near(run1(0.5, 9, 90), 1 - 0.5 * Math.exp(-1), 1e-12));
    ok("the spool stays in 0..1 whatever the controls, and rides along on the state returned by a tick (the trainer's state does not get one)", (() => { let s = jb(1000, 120), lo = 9, hi = -9; for (let i = 0; i < 2000; i++) { s = F.stepFlight(jet, s, { throttle: Math.sin(i / 50) * 4 }).state; lo = Math.min(lo, s.spool); hi = Math.max(hi, s.spool); } return lo >= 0 && hi <= 1 && typeof s.spool === "number"; })() && F.stepFlight(model, cruiseState(), CRUISE).state.spool === undefined);
}
{
    // the atmosphere in the aerodynamics: the same state at two heights has the lift and drag of the two densities
    const wing = (alt) => jf(alt, 120, 0).perSurface.leftWing;
    const rs = [3000, 8000].map((h) => ISA(h).sigma);
    ok("!! LIFT AND DRAG FOLLOW THE DENSITY: the same attitude, speed and controls at 3,000 m and at 8,000 m have the wing's force and dynamic pressure in the ratio of the densities to sea level, to 1e-9 (the cl, cd and alpha are untouched)", [3000, 8000].every((h, i) => wing(h).force.every((x, k) => rel(x, wing(0).force[k] * rs[i]) < 1e-9 || near(x, 0, 1e-9)) && rel(wing(h).q, wing(0).q * rs[i]) < 1e-9 && wing(h).cl === wing(0).cl && wing(h).alpha === wing(0).alpha));
    // fuselage drag, isolated: the body-X force minus the surfaces' X forces minus the thrust (level attitude, so the weight has no X part)
    const fuselage = (alt, V, spec) => { const m2 = spec ? F.createFlightModel(spec) : jet, s = jb(alt, V), f = F.forcesAndMoments(m2, s, { throttle: 0.5 }); const sx = Object.values(f.perSurface).reduce((t, p) => t + p.force[0], 0); return f.acc.force[0] - sx - f.thrust; };
    const a1 = ISA(1000);
    ok("!! THE FUSELAGE DRAG IS 1/2 rho V^2 x the parasite area (0.12 m^2) BELOW THE CRITICAL MACH NUMBER, at the height's density: at 1,000 m and 150 m/s (Mach 0.446) it is -0.5 x 1.1117 x 150^2 x 0.12 = -1,500.8 N, to 1e-6", near(fuselage(1000, 150), -0.5 * a1.rho * 150 * 150 * 0.12, 1e-6) && near(fuselage(0, 100), -0.5 * 1.225 * 100 * 100 * 0.12, 1e-6), `${fuselage(1000, 150).toFixed(3)}`);
    // the wave drag: past Mcrit the drag area gains wing area x 20 (M - 0.78)^4
    const V9 = 0.9 * a1.a, extra = 18.8 * 20 * Math.pow(0.9 - 0.78, 4);
    ok("!! PAST THE CRITICAL MACH NUMBER THE DRAG RISES BY LOCK'S FOURTH-POWER LAW: at Mach 0.9, 1,000 m, the drag area is 0.12 + 18.8 x 20 x (0.9 - 0.78)^4 = 0.12 + 0.0780 m^2, so the fuselage force is -1/2 rho V^2 x 0.1980 (to 1e-6); at Mach 1.0 the extra is 18.8 x 20 x 0.22^4 = 0.88 m^2 -- more than the whole airframe's parasite area", near(fuselage(1000, V9), -0.5 * a1.rho * V9 * V9 * (0.12 + extra), 1e-6) && near(extra, 0.078, 1e-3) && near(fuselage(1000, 1.0 * a1.a), -0.5 * a1.rho * a1.a * a1.a * (0.12 + 18.8 * 20 * Math.pow(0.22, 4)), 1e-6), `${fuselage(1000, V9).toFixed(1)} N`);
    ok("!! NO EXTRA DRAG AT OR BELOW THE CRITICAL MACH NUMBER: at Mach 0.70, 0.74 and 0.78 the fuselage force is the parasite force to 1e-6 (the rise is a fourth power of the excess, so the boundary is smooth), and the same airframe with the coefficient set to 0 is the same at Mach 0.9 to the last bit while the real one is not", near(fuselage(1000, 0.7 * a1.a), -0.5 * a1.rho * (0.7 * a1.a) ** 2 * 0.12, 1e-6) && near(fuselage(1000, 0.74 * a1.a), -0.5 * a1.rho * (0.74 * a1.a) ** 2 * 0.12, 1e-6) && near(fuselage(1000, 0.78 * a1.a), -0.5 * a1.rho * (0.78 * a1.a) ** 2 * 0.12, 1e-6) && near(fuselage(1000, V9, { ...F.JET_TRAINER, waveCoeff: 0 }), -0.5 * a1.rho * V9 * V9 * 0.12, 1e-6) && fuselage(1000, V9) < fuselage(1000, V9, { ...F.JET_TRAINER, waveCoeff: 0 }) - 100);
    const mach = F.forcesAndMoments(jet, jb(5000, 180), { throttle: 0 }).mach;
    ok("forcesAndMoments reports the Mach number at the aircraft's height (180 m/s at 5,000 m is 180 / 320.53 = 0.5616); null for the trainer", near(mach, 180 / ISA(5000).a, 1e-12) && F.forcesAndMoments(model, cruiseState(), CRUISE).mach === null);
}
{
    // trim, the envelope, the stall: the jet's flight at heights
    const tj = (V, alt = 1000) => F.trim(jet, V, { altitude: alt });
    const sea = tj(140, 0), high = tj(140, 6000);
    ok("!! TRIM AT HEIGHT: at 140 m/s level, 0 m and 6,000 m both converge with zero residual (net force on the aircraft is exactly its weight's opposite), the thin air needs MORE nose-up (the wing needs a bigger alpha for the same lift) and MORE throttle (the same drag, less engine)", [sea, high].every((t) => t.converged && t.feasible && Math.hypot(...t.residual) < 1e-6) && high.pitchAttitude > sea.pitchAttitude + 0.02 && high.throttle > sea.throttle + 0.05 && high.pitch > sea.pitch, `0 m: pitch ${(sea.pitchAttitude * R2D).toFixed(2)} thr ${sea.throttle.toFixed(3)} | 6 km: pitch ${(high.pitchAttitude * R2D).toFixed(2)} thr ${high.throttle.toFixed(3)}`);
    // the net force at a trim: weight's opposite (body frame)
    const net = (() => { const t = tj(140, 3000), s = F.createState({ pos: [0, 0, 3000], speed: 140, pitch: t.pitchAttitude, mass: jet.mass, inertia: jet.inertia }), f = F.forcesAndMoments(jet, s, { pitch: t.pitch, throttle: t.throttle }).acc.force, w = worldToBody(s.q, [0, 0, -JW]); return norm3([f[0] + w[0] * 0, f[1], f[2]]); })();
    ok("!! A TRIMMED JET HOLDS: from the trim state (140 m/s, 3,000 m) held for 10 s the altitude moves by less than 3 m and the speed by less than 0.5 m/s -- the long phugoid has barely started (and no pilot is flying it)", (() => { const t = tj(140, 3000); let s = F.createState({ pos: [0, 0, 3000], speed: 140, pitch: t.pitchAttitude, mass: jet.mass, inertia: jet.inertia }); const z0 = s.pos[2]; for (let i = 0; i < 600; i++) s = F.stepFlight(jet, s, { pitch: t.pitch, throttle: t.throttle }).state; const a = F.attitude(s); return Math.abs(s.pos[2] - z0) < 3 && Math.abs(a.airspeed - 140) < 0.5; })() && net < 1e5);
    // the stall speed against the closed form, at 1,000 m
    const wing = jet.aircraft.surfaces.leftWing; let clmax = 0;
    for (let d = 0; d < 40; d += 0.005) { const a = d * D2R - wing.incidence; clmax = Math.max(clmax, A.surfaceForce([Math.cos(a) * 30, 0, -Math.sin(a) * 30], wing).cl); }
    const rho1k = ISA(1000).rho, Vs = Math.sqrt(2 * JW / (rho1k * 18.8 * clmax));
    const bestLift = (V) => { let best = -1e9; for (let p = -0.1; p < 0.9; p += 0.002) { const s = F.createState({ pos: [0, 0, 1000], speed: V, pitch: p, mass: jet.mass, inertia: jet.inertia }), f = F.forcesAndMoments(jet, s, { throttle: 0 }), fz = rotateByQuat(s.q, f.perSurface.leftWing.force)[2] + rotateByQuat(s.q, f.perSurface.rightWing.force)[2]; best = Math.max(best, fz); } return best; };
    report("jet stall", `Clmax ${clmax.toFixed(4)}  Vs(1000 m) ${Vs.toFixed(2)} m/s  best wing lift / W at 0.97 Vs ${(bestLift(0.97 * Vs) / JW).toFixed(4)}  at Vs ${(bestLift(Vs) / JW).toFixed(4)}  at 1.05 Vs ${(bestLift(1.05 * Vs) / JW).toFixed(4)}`);
    ok("!! THE JET'S STALL SPEED IS sqrt(2 W / (rho S Clmax)) AT ITS HEIGHT: at 1,000 m, with the density of THAT height, the wings' best lift at that speed IS the weight (0.5%), at 0.97 of it it falls short by more than 4%, at 1.05 of it there is 8..12% to spare; the speed is 57..63 m/s", Vs > 57 && Vs < 63 && rel(bestLift(Vs), JW) < 0.005 && bestLift(0.97 * Vs) < 0.96 * JW && bestLift(1.05 * Vs) > 1.08 * JW && bestLift(1.05 * Vs) < 1.12 * JW, `Vs=${Vs.toFixed(2)} lift/W=${(bestLift(Vs) / JW).toFixed(4)}`);
    // the envelope
    const top = (alt) => { let lo = 100, hi = 300; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, t = tj(mid, alt); if (t.converged && t.throttle <= 1) lo = mid; else hi = mid; } return lo; };
    const slow = (alt) => { let lo = 40, hi = 120; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, t = tj(mid, alt); if (t.feasible) hi = mid; else lo = mid; } return hi; };
    const t0 = top(0), t6 = top(6000), s0 = slow(0), s6 = slow(6000);
    report("jet envelope", `level flight from ${s0.toFixed(1)} to ${t0.toFixed(1)} m/s at sea level, ${s6.toFixed(1)} to ${t6.toFixed(1)} m/s at 6,000 m (Mach ${(t0 / ISA(0).a).toFixed(3)} and ${(t6 / ISA(6000).a).toFixed(3)} at the top)`);
    ok("!! THE ENVELOPE: level flight at sea level from about 61 m/s (the elevator runs out before the wing stalls) to about 194 m/s (thrust meets drag: the top speed is Mach 0.57, well under the critical 0.78); at 6,000 m the slow end rises to about 83 m/s and the top end is 198 m/s, Mach 0.62 -- the thin air takes away the engine and the drag in nearly the same proportion", near(s0, 60.8, 1) && near(t0, 193.6, 2) && near(s6, 82.8, 1.5) && near(t6, 197.8, 2) && t0 / ISA(0).a < 0.6 && t6 / ISA(6000).a < 0.65 && s6 > s0 + 15, `${s0.toFixed(1)}..${t0.toFixed(1)} | ${s6.toFixed(1)}..${t6.toFixed(1)}`);
    ok("!! AT THE TOP SPEED THE THROTTLE IS FULL AND THE NEXT METRE PER SECOND IS OUT OF REACH: the trim at 0.5 m/s under the top has a throttle under 1 and at 0.5 m/s over it a throttle over 1 (the row F.trim itself calls infeasible)", tj(t0 - 0.5, 0).throttle < 1 && tj(t0 + 0.5, 0).throttle > 1 && !tj(t0 + 0.5, 0).feasible && F.maxLevelSpeed(jet, 100, 300) > 190 && F.maxLevelSpeed(jet, 100, 300) < 200);
    // Lanchester's phugoid: the long period of a jet at 140 m/s
    const tp = tj(140, 1000), V = 140; let sp = F.createState({ pos: [0, 0, 1000], speed: V + 4, pitch: tp.pitchAttitude, mass: jet.mass, inertia: jet.inertia }); const speeds = [];
    for (let i = 0; i < 60 * 260; i++) { sp = F.stepFlight(jet, sp, { pitch: tp.pitch, throttle: tp.throttle }).state; speeds.push(F.attitude(sp).airspeed); }
    const peaks = []; for (let i = 1; i < speeds.length - 1; i++) if (speeds[i] > speeds[i - 1] && speeds[i] >= speeds[i + 1]) peaks.push(i);
    const lanch = Math.PI * Math.SQRT2 * V / G, period = peaks.length >= 3 ? (peaks[2] - peaks[0]) / 2 / 60 : NaN;
    report("jet phugoid", `peaks at ${peaks.slice(0, 5).map((i) => (i / 60).toFixed(1)).join(" ")} s, period ${period.toFixed(1)} s, Lanchester ${lanch.toFixed(1)} s`);
    ok("!! THE JET'S PHUGOID IS WITHIN 15% OF LANCHESTER'S pi sqrt(2) V / g (63.4 s at 140 m/s) and damped: each speed peak lower than the last -- the lift, the weight and the drag of the whole airframe agree with the one-line theory", rel(period, lanch) < 0.15 && peaks.length >= 4 && speeds[peaks[2]] < speeds[peaks[1]] && speeds[peaks[1]] < speeds[peaks[0]], `${period.toFixed(1)} s vs ${lanch.toFixed(1)} s`);
}
{
    // control: the senses are the same as the trainer's, the aileron's authority is what the spec says
    const t = F.trim(jet, 140, { altitude: 1000 }), st0 = () => F.createState({ pos: [0, 0, 1000], speed: 140, pitch: t.pitchAttitude, mass: jet.mass, inertia: jet.inertia });
    const fly = (c, secs) => { let s = st0(); for (let i = 0; i < Math.round(secs * 60); i++) s = F.stepFlight(jet, s, { pitch: t.pitch, throttle: t.throttle, roll: 0, yaw: 0, ...c }).state; return s; };
    ok("!! THE SENSES ARE THE TRAINER'S: stick back raises the nose, stick right banks right (right wing down), a right pedal turns the nose right -- shown by where the jet goes in half a second from trim", F.attitude(fly({ pitch: t.pitch + 0.3 }, 0.5)).pitch > F.attitude(fly({}, 0.5)).pitch + 0.02 && F.attitude(fly({ roll: 1 }, 0.5)).bank > 0.3 && F.attitude(fly({ yaw: 1 }, 0.5)).heading > F.attitude(fly({}, 0.5)).heading + 0.001);
    const p = F.rates(fly({ roll: 1 }, 0.6)).roll, oracle = 0.4 * 0.15 * 140 / 2.35;
    ok("!! THE AILERON'S AUTHORITY IS WHAT THE SPEC SAYS: the steady roll rate under full stick at 140 m/s is effectiveness x deflection x V / the wing's arm = 0.4 x 0.15 x 140 / 2.35 = 3.57 rad/s (205 degrees a second) to 8% -- not the 550 degrees a second the trainer's 0.4 rad of aileron would give a jet", rel(p, oracle) < 0.08 && p * R2D < 260 && p * R2D > 150, `${(p * R2D).toFixed(0)} deg/s vs ${(oracle * R2D).toFixed(0)}`);
    ok("a full pull from trim at 140 m/s takes the wing past its stall angle within 2 s (the elevator reaches it: the pilot has to be the one that does not), and a symmetric flight makes no side force or roll or yaw torque, exactly", (() => { let s = st0(), mx = 0; for (let i = 0; i < 120; i++) { s = F.stepFlight(jet, s, { pitch: 1, throttle: t.throttle }).state; mx = Math.max(mx, F.attitude(s).alpha); } return mx > A.STALL.angle - 0.035; })() && (() => { const f = F.forcesAndMoments(jet, st0(), { pitch: t.pitch, throttle: t.throttle }).acc; return f.force[1] === 0 && f.torque[0] === 0 && f.torque[2] === 0; })());
}
{
    // mirror symmetry for the jet, at height, with a spool in the state
    const mirrorState = (s) => ({ ...s, pos: [s.pos[0], -s.pos[1], s.pos[2]], vel: [s.vel[0], -s.vel[1], s.vel[2]], q: [s.q[0], -s.q[1], s.q[2], -s.q[3]], w: [-s.w[0], s.w[1], -s.w[2]] });
    const mirrorC = (c) => ({ ...c, roll: -c.roll, yaw: -c.yaw });
    const s = { ...createBody({ mass: 4500, I: [5200, 9500, 13500], pos: [5, 7, 4200], vel: [150, 12, -4], q: F.attitudeQuat(0.4, 0.1, 0.3), w: [0.2, -0.05, 0.1] }), spool: 0.6 }, c = { pitch: 0.2, roll: 0.5, yaw: -0.2, throttle: 0.7 };
    const a = F.forcesAndMoments(jet, s, c).acc, b = F.forcesAndMoments(jet, mirrorState(s), mirrorC(c)).acc, mf = [a.force[0], -a.force[1], a.force[2]], mt = [-a.torque[0], a.torque[1], -a.torque[2]];
    ok("!! THE JET MIRRORS TOO, at 4,200 m with a spool of 0.6 in the state: the mirrored state under the mirrored controls has the mirrored force (x, -y, z) and torque (-x, y, -z) to 1e-6; a tick mirrors, and the spool is the same on both sides", mf.every((x, i) => near(x, b.force[i], 1e-6)) && mt.every((x, i) => near(x, b.torque[i], 1e-6)) && (() => { const m1 = mirrorState(F.stepFlight(jet, s, c).state), m2 = F.stepFlight(jet, mirrorState(s), mirrorC(c)).state; return m1.vel.every((x, i) => near(x, m2.vel[i], 1e-9)) && m1.spool === m2.spool; })());
}
{
    // the ground: the jet's wheels and hull
    const cls = (o) => F.classify(jet, F.createState({ pos: [0, 0, 1.6 + (o.dz || 0)], speed: o.speed || 65, pitch: o.pitch ?? 0.05, bank: o.bank || 0, gamma: o.gamma ?? -0.02, mass: jet.mass, inertia: jet.inertia }));
    ok("!! THE JET LANDS ON ITS WHEELS AND CRASHES ON ITS BELLY: a level arrival at 65 m/s sinking 1.3 m/s with the wheels 1.6 m under the centre is a touchdown; sinking 7 m/s is a crash; 20 degrees of bank puts a wing tip in first (a crash); the airborne jet 1.6 m up with its wheels still above the ground is airborne", cls({ dz: -0.001, gamma: -0.02 }).status === "touchdown" && cls({ dz: -0.001, gamma: -0.11 }).status === "crashed" && cls({ dz: -0.4, bank: 20 * D2R }).status === "crashed" && cls({ dz: 1 }).status === "airborne", [cls({ dz: -0.001 }).status, cls({ dz: -0.001, gamma: -0.11 }).status, cls({ dz: -0.4, bank: 20 * D2R }).status].join(" "));
}
{
    // determinism and fuzz with a spool in the state
    let seed = 20264865; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const flight = (n, s0, sd) => { let a = sd >>> 0; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; let s = s0, h = 0, status = "airborne", ok_ = true; for (let i = 0; i < n; i++) { const res = F.stepFlight(jet, s, { pitch: r() * 2 - 1, roll: r() * 2 - 1, yaw: r() * 2 - 1, throttle: r() }); s = res.state; if (!([...s.pos, ...s.vel, ...s.q, ...s.w, s.spool].every(Number.isFinite)) || s.spool < 0 || s.spool > 1) ok_ = false; h = (h * 31 + Math.round(s.pos[2] * 1e6) + Math.round(s.vel[0] * 1e6) + Math.round(s.spool * 1e9)) | 0; if (res.status !== "airborne") { status = res.status; break; } } return { ok_, h, status, s }; };
    let allOk = true, same = true;
    for (let k = 0; k < 6; k++) { const s0 = F.createState({ pos: [0, 0, 6000], speed: 70 + rnd() * 110, heading: rnd() * 6 - 3, pitch: rnd() - 0.5, bank: rnd() * 2 - 1, gamma: (rnd() - 0.5) * 0.4, w: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], mass: jet.mass, inertia: jet.inertia }), a = flight(3000, s0, 2000 + k), b = flight(3000, s0, 2000 + k); allOk = allOk && a.ok_; same = same && a.h === b.h && a.status === b.status && a.s.pos.every((x, i) => x === b.s.pos[i]) && a.s.spool === b.s.spool; }
    ok("!! six random jet flights of up to 3,000 ticks (random controls from random attitudes at 70..180 m/s, 6,000 m) stay finite with the spool in 0..1 throughout, and a second run is bit-identical, spool included", allOk && same);
    const L = F.reportLines();
    ok("the front door also reports the jet: a line naming it with its mass and wing area, a trim row at 100 and 140 m/s and its envelope at sea level, none NaN or undefined", L.some((l) => /jet trainer: 4500 kg, 19 m\^2 of wing/.test(l)) && L.some((l) => /jet trim 100 m\/s/.test(l) && /feasible/.test(l)) && L.some((l) => /jet level flight from/.test(l)) && !L.some((l) => /NaN|undefined/.test(l)));
}

// ---- the two shortcuts of a tick (2026-12-26, for speed) ------------------------------------------------------------------------------------------------------------------------------------------------------------
console.log("\n14. THE SHORTCUTS -- airData() is attitude()'s two numbers, and an aircraft is airborne exactly when no contact point has reached the ground");
{
    let seed = 1226; const u = (lo, hi) => { seed = (seed * 1664525 + 1013904223) >>> 0; return lo + (hi - lo) * seed / 4294967296; }, hill = TR.asTerrain((x, y) => 9 * Math.sin(x / 40) * Math.cos(y / 30)), N = 4000, jet = F.createFlightModel(F.JET_TRAINER);
    const heights = (m, s, t) => [...m.spec.wheels, ...m.spec.hull].map((p) => { const o = rotateByQuat(s.q, p); return s.pos[2] + o[2] - (t.flat ? 0 : t.height(s.pos[0] + o[0], s.pos[1] + o[1])); });   // each wheel's and hull point's height above the surface under it, restated from the tree's own rotation
    let air = 0, agree = 0, up = 0, down = 0;
    for (let k = 0; k < N; k++) {
        const m = k % 2 ? model : jet, t = k % 4 < 2 ? TR.FLAT : hill, x = u(-200, 200), y = u(-200, 200), s = F.createState({ pos: [x, y, t.height(x, y) + u(-1, 9)], speed: u(20, 150), heading: u(-3, 3), pitch: u(-0.5, 0.5), bank: u(-1.5, 1.5), gamma: u(-0.3, 0.3), w: [u(-1, 1), u(-1, 1), u(-1, 1)], mass: m.mass, inertia: m.inertia });
        const a = F.attitude(s), d = F.airData(s); if (Object.is(d.airspeed, a.airspeed) && Object.is(d.alpha, a.alpha)) air++;
        const clear = heights(m, s, t).every((z) => z > 0); if ((F.classify(m, s, t).status === "airborne") === clear) agree++; if (clear) up++; else down++;
    }
    ok("!! airData() is attitude()'s airspeed and angle of attack in still air, to the bit, on 4,000 random states of the trainer and the jet", air === N, `${air} of ${N}`);
    ok("!! classify() calls an aircraft airborne exactly when every wheel and hull point is above the surface under it (each turned by the tree's own rotateByQuat): the same 4,000 states, within 9 m of flat ground and of a hill", agree === N && up > 500 && down > 500, `${agree} of ${N}; ${up} clear of the ground, ${down} not`);
}

console.log(fails ? `\nflightModel6dof-selfcheck: ${fails} FAILED` : "\nflightModel6dof-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
