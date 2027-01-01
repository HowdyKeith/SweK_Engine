// WebGLEngine/physics/labScenes.mjs -- v3587
// ---------------------------------------------------------------------------------------------------------------
// CAN THE ROUNDHOUSE WORK ON A LAB SCENE? THE DRILL-DOWN, PER SCENE, WITH THE REFUSALS NAMED.
//
// The question was: pick a preset on physics-lab.html and know whether you could hand it to the roundhouse.
// Three facts answer it, and the first two are measurements rather than opinions:
//
//   1. *** THERE IS NO SUCH BUTTON. *** physics-lab.html contains ZERO references to the roundhouse, to
//      proposers, or to any AI worker. Not hidden, not disabled -- ABSENT.
//   2. *** AND IT WOULD LIGHT UP NOTHING TODAY. *** Six proposers are registered, against schrodinger,
//      landau-zener, percolation, kuramoto and md-pbc. Twelve lab scenes. THE INTERSECTION IS ZERO, so a button
//      built this afternoon would be greyed out for all twelve.
//   3. And the tree ALREADY REFUSED THE PAGE, on record: knobRegistry's NOT_REGISTERED says of physics-lab
//      "an aggregate front door rather than a single measurement with knobs". THAT REFUSAL IS CORRECT AND IT IS
//      ABOUT THE PAGE. Each of its twelve SCENES is a single measurement with knobs, and NOT ONE HAS BEEN
//      ASSESSED -- the page-level "no" was read as a scene-level "no" and the question stopped being asked.
//
// ================================================================================================================
// WHAT THIS FILE IS AND, MORE IMPORTANTLY, WHAT IT IS NOT
// ================================================================================================================
//
// registerProposer REQUIRES AN ADJUDICATOR, and main.js records why that matters: "an invented adjudicator is A
// CONTROL THAT CANNOT FAIL -- it passes whatever it is handed, the ratchet grants tiers on its evidence, and the
// whole structure keeps working while meaning nothing." Of the first seven adjudicators written there, THREE
// PASSED EVERY CANDIDATE THEY WERE GIVEN and had to be withdrawn.
//
// *** SO THIS FILE REGISTERS NOTHING. *** It records, per scene, WHETHER AN INDEPENDENT KEY IS AVAILABLE and what
// it would be -- and every one of those is marked `assessed`, not `measured`, because I have not run them. An
// assessment that wore the word "measured" would be exactly the invented adjudicator one level up: a claim about
// whether a claim can be checked, itself unchecked.
//
// EIGHT OF THE TWELVE HAVE AN INDEPENDENT KEY AVAILABLE, four do not, and the reasons for the four are in
// NOT_REGISTERED's own shape. Eight is eight more than the zero the page currently offers.
//
// *** AND THE KNOB NAMES IN THE TABLE BELOW WERE WRONG IN NINE OF TWELVE ROWS ON THE FIRST PASS. *** The header
// said they were "read from the page, not invented", and I had typed them from the scene LABELS instead --
// "friction" where the page says mu, "temperature" where it says tempK, "eccentricity" where it says e. A claim
// about provenance is a claim like any other, and this one was false in the same paragraph that made it. They
// are now extracted from the params array and checked against it by the gate, so the next drift is caught rather
// than described.
"use strict";
import { pathToFileURL } from "node:url";

/** Marks how a row was arrived at. Nothing here is `measured`; see the header. */
export const PROVENANCE = { ASSESSED: "assessed", MEASURED: "measured", RECORDED: "recorded" };

/**
 * One row per scene on physics-lab.html. `knob` is the parameter the page already exposes -- read from the page,
 * not invented -- and `key` is what an adjudicator would have to check.
 *
 * `eligible` is a JUDGEMENT and says so. "candidate" means an independent key exists and somebody should write
 * the adjudicator; "refused" means the honest answer is no, with the reason attached in the same shape
 * NOT_REGISTERED uses.
 */
export const SCENE_TRIAGE = [
    { scene: "balloon", knob: "inflation", instrument: "xpbd-compliance", eligible: "refused", provenance: PROVENANCE.MEASURED, responds: "identity",
      key: null,
      reason: "ATTEMPTED AND WITHDRAWN. V/Vrest came back 0.6000, 1.0000, 1.6000, 2.2000 for those exact " +
              "inflations -- and THAT IS THE PROBLEM, NOT THE PROOF. *** THE VOLUME CONSTRAINT'S JOB IS TO MAKE " +
              "THEM EQUAL, so the key IS the knob's setpoint. *** It hits the target to 6e-12 IN A SINGLE " +
              "SUBSTEP and to 6.7e-16 at compliance 5, ten thousand times looser than the scene uses: THE KEY " +
              "CANNOT SAY NO AT ANY SOLVER SETTING. A third flavour of control-that-cannot-fail, after orbit's " +
              "REAL-BUT-DEAF key: this one AGREES BY CONSTRUCTION." },
    { scene: "muscle", knob: "activation", instrument: "xpbd-compliance", eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "identity",
      key: null,
      reason: "INHERITS BALLOON'S OBJECTION and is marked ASSESSED rather than measured, because I ran balloon " +
              "and not this. It drives the same volume constraint through muscleVolumeSubstep, so the same " +
              "setpoint-is-the-key argument applies -- but that is an ARGUMENT, and this session has now had " +
              "one argued candidate (orbit) refuted by measurement. Withdrawn on the structural ground, and the " +
              "provenance says which kind of claim that is." },
    { scene: "flag", knob: "wind", eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "n/a",
      key: null, reason: "cloth in a sampled wind has no closed form at this scale; maxStrain is a diagnostic " +
           "rather than a key, and 'looks like a flag' is the visual comparison splat-lab was refused for" },
    { scene: "pile", knob: "mu", instrument: "contact-keys", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "ANGLE OF REPOSE: tan(theta) = mu is exact, and v3570 already built exactly this adjudicator for " +
           "box3d in physics/mechanics/contactKeys.mjs -- including the finding that the DETECTOR must be " +
           "velocity and not displacement. MEASURED v3590: tan(theta_c) = 0.2104, 0.5112, 0.8127 at " +
           "mu = 0.2, 0.5, 0.8, using v3570's OWN adjudicator against the real box3d -- tracking mu " +
           "with the additive ~0.01 offset that round characterised. THE KEY MOVES WITH THE KNOB.",
      caution: "v3570 also measured an ADDITIVE offset of about 0.0097 in tan that refines to a nonzero limit; " +
               "an adjudicator that expected exact agreement would reject every correct answer " + "MEASURED v3589: tan(theta_c) = 0.2104, 0.5112, 0.8127 at mu = 0.2, 0.5, 0.8, using v3570's OWN adjudicator against the real box3d -- tracking mu with the additive ~0.01 offset that round already characterised." },
    { scene: "stretch", knob: "weft", eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "n/a",
      key: null, reason: "anisotropic cloth stiffness has no independent measurable on this page: the knob and " +
           "the observable are the same quantity, so an adjudicator would be grading the knob against itself" },
    // H102 -- H98's sheets (HANG / DRAPE / TWIST, XPBD or NeDO). Unlike the two cloth rows above, this one HAS an
    // independent measurable: H96's converged implicit-Euler minimiser of the same energy, which NeDO never sees.
    // Registered only by knobRegistry.registerSlow() (minutes per candidate), which the lab-scene route calls.
    // `measured` on H99's run, which drove the knob across all three values on all three sheets (300 steps, H96's
    // reference, the released weights); H102 part I's own 60-step verdicts are at the end of the key.
    { scene: "cloth", knob: "iters", instrument: "nedo-cloth", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "H96'S STEP GAP: each of 300 steps from rest (H104; H102 registered 60) is solved to H96's converged reference (H101's stopping rule) and " +
           "NeDO's step graded as (E(x) - E*) / (E(x_inertial) - E*); a count passes at median <= 0.01 and largest <= 0.1, " +
           "finite and pins on target. One proposer per sheet (nedo-cloth-hang / -drape / -twist), because the route " +
           "is handed no page parameters; the page sends ?sheet= for the one it shows. Registered: H102. MEASURED (H99, 300 " +
           "steps): median gap at 5 / 10 / 20 iterations HANG 0.01996 / 0.000372 / 1.20e-6, DRAPE 0.05011 / 0.05116 / " +
           "0.01658, TWIST 0.03026 / 0.000363 / 6.44e-7 -- the knob moves the key by four orders on HANG and TWIST and " +
           "hardly at all on DRAPE. H102 PART I (60 steps from rest, H101's reference): the greedy 5 is refused on all " +
           "three; the cheapest accepted count is 10 on HANG (median 3.62e-5, largest 9.70e-4) and DRAPE (4.31e-3, " +
           "8.82e-2), 20 on TWIST (10 refused: largest 4.28 in the first turn of the pins); the search's answer matched " +
           "the table on every sheet. H124 (2026-12-11, weighed; Keith chose it as DRAPE's yardstick): judged against NeDO's own fixed point -- NeDO's gradient drops friction's load derivative, so on DRAPE's contact it converges to a different point from the full energy's minimum -- DRAPE passes at 10 iterations (median 6.16e-4, largest 1.24e-2) and 20 (1.82e-6, 4.07e-3), 5 refused (largest 0.147); H128 (2026-12-15, weighed; Keith switched the proposer and the lab to it): NeDO fed the exact gradient, with the released weights unchanged, passes DRAPE on the full energy at 10 iterations (median 4.53e-4, largest 1.19e-2) and 20 (1.63e-6, 2.01e-3), 5 refused (largest 0.139) -- so every sheet's proposer now judges the full energy with that gradient. H104 (the same key over 300 steps on the full energy, on Greener): HANG 10, DRAPE NONE (10 and 20 first go " +
           "over 0.1 at step 80, after H102's window closed), TWIST 20 -- the proposers now judge over 300 steps." },
    // H178 -- the soft block and the rigid bodies. Each has the cloth row's kind of key (a converged minimiser of the same energy), measured by the
    // round; no proposer is registered for either yet, so instrument is null and the panel offers no run.
    { scene: "soft", knob: "iters", instrument: null, eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "H178'S STEP GAP: each of 90 steps of a dropped block solved to a converged reference, NeDO's step graded as (E(x) - E*) / (E(x_inertial) - E*). " +
           "MEASURED (H178, released weights, median at 5 / 10 / 20 iterations): 30 kPa 0.0223 / 0.000591 / 4.15e-6, 600 kPa 0.0141 / 0.00178 / 5.07e-5.",
      caution: "the medians hide single steps around first contact whose gap is near 1 (largest at 10 iterations 0.857 and 0.663), so the cloth row's bar on the largest gap would refuse every count" },
    { scene: "rigid", knob: "iters", instrument: null, eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "H178'S STEP GAP on a chain of six hinged links (240 steps) and three loose boxes (150 steps), against a converged reference of the same energy. " +
           "MEASURED (H178, median at 5 / 10 / 20 iterations): chain 0.0860 / 0.0297 / 0.00964, boxes 0.00174 / 2.14e-5 / 8.23e-9.",
      caution: "on the loose boxes plain L-BFGS is the closer of the two at every count, so a search here should be allowed to pick the solver as well as the count; and these are equal ITERATIONS: at equal time L-BFGS is closer on hinged links too (H197)" },
    { scene: "swirl", knob: "strength", eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "n/a",
      key: null, reason: "a sampled vector field advects particles correctly by construction; there is nothing " +
           "for a knob search to be right or wrong about" },
    // *** NULL, NOT A GUESS: physics/blobKelvin.js HAS NO INSTRUMENT ENTRY. *** I typed "blob-kelvin" from the
    // module name and the explicit-link check caught it within a minute -- which is the whole reason the link
    // stopped being a name match. A scene with no owning instrument says so.
    { scene: "diffusion", knob: "tempK", instrument: null, eligible: "refused", provenance: PROVENANCE.MEASURED, responds: "no",
      // v3598 -- ATTEMPTED, MEASURED, WITHDRAWN, and orbit at v3588 is the precedent. THE ROUND TRIP CANNOT
      // BE WRONG ABOUT THE TEMPERATURE: D cancels out of it. T sets D, D scales sigma, sigma scales a FIXED
      // random stream, the MSD scales with D exactly, and inverting returns D. That/T is ONE NUMBER FOR THE
      // WHOLE SLIDER -- 1.025346630 at 260, 300, 340 and 373 K, spread 4.44e-16 -- and a 16-seed ensemble
      // does not rescue it (mean/T identical to 2.22e-16). *** THIS IS NOT THE SMALL-SAMPLE PROBLEM THE
      // ROUND EXPECTED: the seed spread behaves perfectly well (2.34e-1 -> 2.69e-2 over 256x the samples)
      // and buys nothing, because the quantity it is the spread OF carries no temperature information at any
      // size. *** The caution below was RIGHT that the algebra is a control that cannot fail, and right that
      // the honest key must go through the trajectory -- and the trajectory turns out to be the same control
      // one step along. Proof and the antidote: physics/diffusionKnob.mjs REFUSED.
      reason: "ATTEMPTED AND WITHDRAWN (v3598), orbit's shape at v3588: D CANCELS OUT OF THE ROUND TRIP, so " +
              "That/T is ONE NUMBER FOR THE WHOLE SLIDER (1.025346630 at 260, 300, 340 and 373 K, spread " +
              "4.44e-16; a 16-seed ensemble agrees to 2.22e-16). The measurement cannot be wrong about the " +
              "temperature, which is a control that cannot fail. NOT a small-sample problem: the seed spread " +
              "falls 2.34e-1 -> 2.69e-2 over 256x the samples and buys nothing. Proof: physics/diffusionKnob.mjs",
      // THE KEY THAT WAS PROPOSED AND REFUTED, KEPT UNDER A NAME THAT CANNOT BE READ AS LIVE (v3202:
      // deleting it would lose the fact that the question was asked and settled).
      key: null,
      refutedKey: "Stokes-Einstein: the temperature knob sets D, and a temperature READ BACK FROM THE MEASURED WANDER " +
           "of the blob centres tracks it. warmthOfKelvin responds smoothly across 250-373 K (0.01340 to " +
           "0.01999), so the knob does move the physics.",
      caution: "*** THE OBVIOUS KEY IS ALGEBRA AND WOULD BE A CONTROL THAT CANNOT FAIL: *** composing " +
               "kelvinOfWarmth(warmthOfKelvin(T)) returns T to 5.7e-14, because they are a forward and an " +
               "inverse of the same formula. THE HONEST KEY MUST GO THROUGH THE TRAJECTORY -- recover D from " +
               "the MSD of the simulated walk and THEN invert -- which is a path the module does not expose and " +
               "the scene computes inline. An adjudicator written against the exposed pair would pass " +
               "everything." },
    { scene: "aquarium", knob: "tempK", eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "n/a",
      key: null, reason: "box3d collision plus a thermal drive is two subsystems at once, and a knob moving " +
           "both gives an adjudicator no way to attribute a change -- the same objection cosmic-web was " +
           "refused under" },
    { scene: "centrifuge", knob: "omega", instrument: "centrifuge", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "sedimentation equilibrium in a rotating frame has a closed form: the concentration profile is " +
           "exponential in omega^2 r^2, so the knob enters the ANSWER analytically.",
      key2: "MEASURED v3590: radialSpeed at omega 1, 2, 4, 8, 16 gives ratios of EXACTLY 4.000, 4.000, 4.000, " +
            "4.000 per doubling -- omega^2, over a 16x sweep. The key moves with the knob and the exponent is " +
            "the one the physics predicts.",
      caution: "it needs long enough to reach equilibrium, and a run stopped early looks exactly like a wrong " +
               "omega" },
    { scene: "gyroscope", knob: "omega", instrument: "gyroscope", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "PRECESSION RATE = m g r / (I omega), a closed form the scene's own parameters supply entirely. And " +
           "physics/gyroscope.js is already a gated instrument, so the adjudicator would have a second opinion " +
           "rather than only the scene's. " + "MEASURED v3589: rate x omega = 11.808, 11.938, 11.970, 11.977, 11.979 across omega 10 to 160 -- CONVERGING TO 12, WHICH IS EXACTLY THE APPLIED TORQUE. The rate falls as 1/omega over a 16x sweep, so the key moves with the knob and the constant it converges to is a quantity nobody fed it." },
    { scene: "orbit", knob: "e", instrument: "kepler", eligible: "refused", provenance: PROVENANCE.MEASURED, responds: "no",
      key: null,
      reason: "ATTEMPTED AND WITHDRAWN, and it was the one v3587 called the strongest. Angular momentum IS " +
              "conserved exactly -- AND AT EVERY ECCENTRICITY, because a symplectic integrator conserves it " +
              "regardless of orbit shape. MEASURED at the page's fixed dt = 0.002 over five periods: |dL|/L is " +
              "1.1e-15, 1.1e-14, 3.1e-15, 3.1e-15, 2.4e-14, 8.1e-15 across e = 0 to 0.7 -- FLAT, at machine " +
              "precision. An adjudicator on it would PASS EVERY CANDIDATE: a REAL key pointed at the WRONG " +
              "PARAMETER, which reaches control-that-cannot-fail from a new direction. Energy drift DOES " +
              "respond (2.2e-15 to 1.2e-6) but is O(dt^2) at fixed e, so a high eccentricity legitimately " +
              "drifts more and rejecting it would reject correct physics. THE PAGE EXPOSES A SCENE PARAMETER " +
              "WHERE A PROPOSER WANTS A SOLVER ONE: dt is hardcoded at 0.002 and is what a search should tune." },
    { scene: "vibrations", knob: "mode", instrument: "vibrations", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "normal-mode frequencies of a discrete string are 2*sin(k*pi/2N) times a constant -- an exact " +
           "sequence, and the mode knob selects which one, so a wrong knob is a wrong FREQUENCY and not a " +
           "wrong-looking picture. " + "MEASURED v3589: frequency 0.2411, 0.4786, 0.7092, 1.3262, 1.9854 for modes 1, 2, 3, 6, 12 on a 12-mass chain -- monotone, spread 8.2x, and matching 2*sqrt(w02)*sin(j*pi/2(N+1)) exactly." },
    // v4527 -- Racing city 4: the thirteenth scene, and the first whose knob is a DRIVER rather than a solver or scene
    // parameter. The page's race scene steps physics/raceCar.mjs's car on box3d with brain/drivePolicy.mjs's hand policy
    // at the chosen speed gain, drawn as a schematic (the centreline, the checkpoints, the car and its trail); the
    // adjudication is physics/raceKnob.mjs's and runs in node through the bridge, NOT in real time.
    // v4586 -- THE TWELVE SCENES THE TRIAGE NEVER SAW. labScenes-selfcheck's page parser matched only two-space, unquoted scene
    // keys, and every scene added after v3587 is four-space and quoted, so "every scene on the page has a triage row" held
    // over 13 of 25 scenes. The parser is widened this round and these rows are what it then demanded. Each is MEASURED
    // where a measurement exists (physics/apsidalKnob.mjs, impactKnob.mjs, hologramKnob.mjs, and the probes recorded on
    // the refused rows) and ASSESSED where the refusal is structural.
    { scene: "pendulum-wave", knob: "k", instrument: null, eligible: "refused", provenance: PROVENANCE.MEASURED, responds: "no",
      key: null,
      reason: "THE RE-SYNC IS EXACT BY CONSTRUCTION AND DEAF TO THE KNOB. pendulumWave.js rotates each (theta, v) through " +
              "omega dt exactly, with omega = 2 pi (k + n) / cycle, so every pendulum returns to phase at t = cycle whatever k: " +
              "the spread at t = 60 reads 1.13e-13, 1.12e-13, 1.18e-13 at k = 12, 20, 34, and the half-cycle fold reads " +
              "0.6400 (2 x amp) at all three. k sets the pattern's fineness, and no closed form the scene does not itself " +
              "evaluate says which fineness is right -- balloon's objection (agrees by construction) and orbit's (deaf) at once." },
    { scene: "figure-eight", knob: "trail", instrument: "figure-eight", eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "n/a",
      key: null,
      reason: "the knob is the TRAIL LENGTH, a rendering count of past positions; the choreography's period (FIG8_PERIOD) is " +
              "the instrument's own key and does not depend on how much of the path is drawn. A knob nothing physical " +
              "responds to has no independent measurable a search could be right or wrong about." },
    { scene: "black-hole", knob: "r0", instrument: "black-hole", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "THE APSIDAL ADVANCE PER RADIAL PERIOD: the mean apoapsis-to-apoapsis angle of the Paczynski-Wiita integration " +
           "equals the radial quadrature of the same potential from the launch's (E, L), modulo a turn -- 243.175 vs 243.176 " +
           "deg at r0 = 5, 106.373 vs 106.373 at r0 = 10, parts per million, with a tolerance derived from the apoapsis " +
           "detector's once-per-step sampling. *** THE PAGE'S OWN 'BELOW THE ISCO' LINE (rewritten at v4587) WAS NOT THE KEY: at 1.05 x circular " +
           "speed nothing plunges (rMin = r0 down to 5), and below r0 ~ 4.6 the launch is UNBOUND and escapes; the " +
           "near-circular closed form is 90 degrees wrong at r0 = 6 (130 against 220) because the launch is eccentric. *** Registered: bh-start-radius." },
    { scene: "solar-system", knob: "planets", instrument: null, eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "n/a",
      key: null,
      reason: "the knob is HOW MANY of the real planets are dropped into the N-body engine; Kepler's third law holds for each " +
              "planet's own (a, T) whatever the count, so the observable is deaf to the knob -- orbit's REAL-BUT-DEAF shape, " +
              "and this time the key is real but the knob is not a physical one." },
    { scene: "neutron-star", knob: "r0", instrument: "neutron-star", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "THE SAME APSIDAL ADVANCE under the same potential at 1.02 x circular speed, with the canonical 1.4 M_sun, 11 km " +
           "star's surface at 5.321 (rs = 2 units) as the impact boundary: 346.321 vs 346.320 deg at r0 = 6, and at r0 = 5.4 " +
           "the exact advance is 380.000 deg per radial period, read by the detector as 19.999 -- equal modulo a full turn. " +
           "The surface lies BELOW the page's slider minimum of 5.4, so nothing on the slider impacts (its status line said 'below the ISCO' until v4587); the proposer offers " +
           "r0 = 5 so the refusal branch runs. Registered: ns-start-radius." },
    { scene: "white-dwarf", knob: "mass", instrument: "white-dwarf", eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "identity",
      key: null,
      reason: "the scene EVALUATES the mass-radius relation (whiteDwarf.radiusSolar, R ~ M^-1/3 up to the Chandrasekhar mass) " +
              "and draws it; a key that recovers the exponent from the drawn radii recovers the formula the scene computed " +
              "from -- balloon's AGREES BY CONSTRUCTION. The instrument's own gate holds the relation to its sources; a knob " +
              "search over the mass has nothing independent to be wrong about." },
    { scene: "plasma", knob: "vpar", instrument: null, eligible: "refused", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: null,
      reason: "ATTEMPTED AND WITHDRAWN ON A MEASUREMENT. The closed form is the mirror point of the first adiabatic " +
              "invariant, z_m = L vpar / vperp for Bz = B0 (1 + z^2/L^2): the Boris integration's zMax reads 0.947, 1.855, 3.321, " +
              "4.436, 7.106 against 1.0, 2.0, 3.0, 5.0, 8.0 at vpar = 0.2, 0.4, 0.6, 1.0, 1.6 -- 5 to 11 % off, and IDENTICAL " +
              "at dt = 0.04, 0.02, 0.01, 0.005 (7.26e-2 at every one), so the residual is the adiabatic approximation at a " +
              "gyroradius one fifth of the bottle (vperp = 1, B0 = 1, L = 5), not the integrator. A tolerance wide enough to " +
              "pass is a control that cannot fail; one tight enough to mean anything refuses every candidate. Also found: the " +
              "page's status called zMax > L 'IN THE LOSS CONE -- escaping' until v4587, and this bottle's field grows without bound, " +
              "so every run reflected (4 reflections at vpar = 1.2 and 1.6); there is no loss cone in it." },
    { scene: "impact", knob: "b", instrument: "impact", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "THE CAPTURE BOUNDARY FROM THE START POINT, b_c = R sqrt(v0^2 + 2GM/R - 2GM/r0)/v0 = 1.70294, bisected at 1.70301 " +
           "by the integration; either side of it a closed form of the launch's exact invariants -- a miss's closest approach " +
           "is the (E, L) pericentre (1.0064 vs 1.0063 at b = 1.71), a hit's speed at the radius reached is energy " +
           "conservation's (residual 1.5e-4) -- with the tolerance derived from dt. *** THE PAGE PRINTED 1.73 until v4587: it handed the " +
           "launch speed at r0 = 20 to criticalImpactParameter as the speed at infinity, and an adjudicator built on that " +
           "line would refuse a correct flyby at b = 1.71; the status line now computes the boundary from the start. *** Registered: impact-aim." },
    { scene: "star-catalog", knob: "depth", instrument: null, eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "n/a",
      key: null,
      reason: "the knob blends the view between a flat sky and the recorded distances; the data are a baked catalog (ev/" +
              "starCatalog.js, gated on its own records) and the blend is a camera, not a measurement. splat-lab's refusal " +
              "applies: a visual comparison no knob search can adjudicate headlessly." },
    { scene: "distributed-render", knob: "peers", instrument: null, eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "identity",
      key: null,
      reason: "the frame split across N peers equals the whole frame BY DETERMINISM for every N -- that equality is " +
              "tools/render/render.js's own gate, and it holds identically at 1 peer and at 8. A key that is true at every " +
              "knob value cannot say no to any of them: balloon's shape, on a rendering knob." },
    { scene: "render-cluster", knob: "faulty", instrument: null, eligible: "refused", provenance: PROVENANCE.ASSESSED, responds: "identity",
      key: null,
      reason: "the knob NAMES the faulty peer and the coordinator's job is to recover exactly that index by recomputing each " +
              "band -- so the key is the setpoint, and an adjudicator would grade the scene against its own input. " +
              "renderCluster.js's gate already holds the recovery; a knob search has nothing to add." },
    { scene: "hologram", knob: "sep", instrument: "hologram", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "THE SEPARATION READ BACK FROM THE FRINGES: spacing = lambda D / sep, so hologram.recoverSeparation over the " +
           "scene's own screen scan must return the knob -- 10.008 / 10, 20.017 / 20, 59.835 / 60, every residual under a " +
           "bound derived from the screen's pitch. It refuses below sep = 10, where fewer than three bright fringes fit the " +
           "+-60 screen (one at sep = 4, 6 and 8) and no spacing can be read -- *** and the page's slider started at 8, inside " +
           "that region, until v4587 moved it to 10. *** Registered: hologram-sep." },
    { scene: "race", knob: "speedGain", instrument: "drive-policy", eligible: "candidate", provenance: PROVENANCE.MEASURED, responds: "yes",
      key: "A LAP ON A TRACK THE SCORE NEVER SAW: the score is metres in 30 s on seed 1 and the key is 90 s on seeds 2 " +
           "and 3 -- a lap inside 80 s with at most 1% of wheel samples off the asphalt -- so a driver that memorised " +
           "one track's corners or that takes them across the grass is refused by a track it never trained on. " +
           "MEASURED v4527: laps on seed 2 in 39.8, 37.8, 39.3, 44.8, 56.5, 80.3 s at speedGain 0.15, 0.3, 0.5, 0.8, " +
           "1.2, 2 and no lap at 4 and 8; off-asphalt samples on seed 3 2065, 1351, 70, 0, 0, 0 of 21,600. THE KEY " +
           "MOVES WITH THE KNOB, MONOTONE IN LAP TIME, AND REFUSES AT BOTH ENDS: 0.3 and 0.15 for the grass, 2, 4 and " +
           "8 for the clock. 0.5 is accepted at rank 2, behind the two the score preferred.",
      caution: "the bounds are the lab's, not the physics': 80 s and 1% name what a driver the lab wants looks like, " +
               "and a different lap bound moves the slow-end refusal (2 laps seed 2 in 80.3 s, three tenths over). " +
               "The key runs 2 x 90 s of box3d per candidate, about 0.7 s here; nothing on the page is real time." },
];

export const bySceneId = () => new Map(SCENE_TRIAGE.map((r) => [r.scene, r]));
export const candidates = () => SCENE_TRIAGE.filter((r) => r.eligible === "candidate");
export const refused = () => SCENE_TRIAGE.filter((r) => r.eligible === "refused");

/** Join the triage against whatever the proposer registry actually holds. */
/**
 * *** THE LINK IS EXPLICIT NOW, AND IT WAS A GUESS. *** The first version matched the SCENE ID against the
 * proposer's instrument id and happened to work for gyroscope -- only because v3591 registered an instrument
 * with that exact name. It broke the moment pile-friction was pointed at `contact-keys`, WHICH IS WHERE ITS KEY
 * ACTUALLY LIVES (v3570 built the friction-cone adjudicator there, not in a scene). proposers.mjs already
 * carries this lesson at v3286: a stem match reported a false orphan, and A LINK THAT HAS TO BE GUESSED IS NOT
 * A LINK. Rows that own no instrument say so with null rather than matching by luck.
 */
/**
 * v3595 -- THE JOIN NOW CARRIES THE PROPOSER IDS, because the button needs to RUN something and a boolean
 * cannot be run. The page had `registered: true` and no way to say WHICH proposer, so it would have had to
 * re-derive the instrument match in JavaScript -- a second declaration of this resolution, which is the
 * defect this file's own header was written about (a link that has to be guessed is not a link).
 *
 * *** IT IS A LIST AND NOT A SINGLE ID, AND THAT IS NOT DEFENSIVENESS: md-pbc ALREADY HAS TWO (md-timestep
 * and md-box). *** Returning the first match would pick one on a caller's behalf and hide the other, so a
 * scene with two proposers shows two rows and the person decides. No lab scene has two today; the shape does.
 */
export function joinRegistered(listProposers) {
    const byInst = new Map();
    for (const p of listProposers || [])
        if (p.instrument) byInst.set(p.instrument, [...(byInst.get(p.instrument) || []), p.id]);
    return SCENE_TRIAGE.map((r) => {
        const proposerIds = (r.instrument && byInst.get(r.instrument)) || [];
        return { ...r, proposerIds, registered: proposerIds.length > 0 };
    });
}

export const MEASURED_V3587 = {
    thereIsNoButton:
        "*** physics-lab.html CONTAINS ZERO REFERENCES TO THE ROUNDHOUSE, TO PROPOSERS, OR TO ANY AI WORKER. *** " +
        "Not hidden, not disabled -- ABSENT. And a button built today would be greyed out for all twelve scenes, " +
        "because six proposers are registered against schrodinger, landau-zener, percolation, kuramoto and " +
        "md-pbc, and THE INTERSECTION WITH THE LAB SCENES IS ZERO.",
    thePageWasRefusedAndTheScenesWereNot:
        "knobRegistry's NOT_REGISTERED already says of physics-lab: 'an aggregate front door rather than a " +
        "single measurement with knobs'. *** THAT REFUSAL IS CORRECT AND IT IS ABOUT THE PAGE. *** Each of its " +
        "twelve SCENES is a single measurement with knobs, and NOT ONE HAD BEEN ASSESSED -- the page-level no " +
        "was read as a scene-level no and the question stopped being asked.",
    nothingIsRegisteredHere:
        "registerProposer REQUIRES AN ADJUDICATOR, and main.js records what happens without one: 'an invented " +
        "adjudicator is A CONTROL THAT CANNOT FAIL', and three of the first seven written there PASSED EVERY " +
        "CANDIDATE and were withdrawn. *** SO THIS FILE REGISTERS NOTHING AND MARKS EVERY ROW `assessed`, NOT " +
        "`measured`. *** An assessment wearing the word measured would be the invented adjudicator one level " +
        "up: a claim about whether a claim can be checked, itself unchecked.",
    eightHaveAKeySittingThere:
        "Eight candidates, four refused with reasons in NOT_REGISTERED's own shape. ORBIT IS THE STRONGEST: " +
        "angular momentum is conserved EXACTLY in a central force, an exact invariant rather than a toleranced " +
        "fit. gyroscope has a closed-form precession rate AND an already-gated instrument to give a second " +
        "opinion; vibrations has an exact frequency sequence; pile's angle of repose adjudicator was ALREADY " +
        "BUILT at v3570 for box3d, including the finding that the detector must be velocity and not displacement.",
};

/**
 * v3595 -- *** THE REPORT'S OWN HEADLINE WENT STALE THE MOMENT THE ROUND SUCCEEDED. *** It printed
 * "registered today 0" and "NOTHING HERE IS REGISTERED" as LITERAL TEXT, true at v3587 and false from v3591
 * on, in the front door whose entire subject is claims about the registry. A number nothing derives is a
 * memory, and this one was a memory about the thing sitting one import away.
 *
 * `listed` is INJECTED rather than imported, and that is not fastidiousness: this module is the triage and
 * knobRegistry is what registers, so importing it here would make the file that describes the registry depend
 * on the registry it describes. The main block below supplies it; a caller that supplies nothing gets a line
 * saying THE REGISTRY WAS NOT CONSULTED, which is a different fact from "nothing is registered" and the two
 * were exactly what this round had to pull apart.
 */
export function reportLines(listed = null) {
    const L = [];
    const joined = listed ? joinRegistered(listed) : null;
    const reg = joined ? joined.filter((r) => r.registered) : null;
    L.push("[labScenes] can the roundhouse work on a lab scene? per scene, with the refusals named");
    L.push("");
    L.push("  scenes " + SCENE_TRIAGE.length + "   candidates " + candidates().length +
           "   refused " + refused().length + "   registered " +
           (reg ? reg.length + (reg.length ? " (" + reg.map((r) => r.scene + " -> " +
                                                                  r.proposerIds.join("+")).join(", ") + ")" : "")
                : "-- REGISTRY NOT CONSULTED"));
    const meas = SCENE_TRIAGE.filter((r) => r.provenance === PROVENANCE.MEASURED);
    const withdrawn = meas.filter((r) => r.responds === "no");
    // *** DERIVED, INCLUDING THE GRAMMAR. *** The first version hard-coded "1 is measured ... and running it is
    // what WITHDREW it", which read as nonsense the moment four rows were measured and only one was withdrawn.
    // A sentence that describes the data has to be built from the data, singular and plural included.
    // *** DERIVED, INCLUDING WHETHER THE HEADLINE IS STILL TRUE. *** "This file registers nothing" is a fact
    // about THIS FILE and stays true forever; "nothing is registered" was a fact about the REGISTRY and stopped
    // being one at v3591. They had been one sentence.
    L.push("  *** THIS FILE REGISTERS NOTHING (registerProposer is not called here)" +
           (reg ? "; " + reg.length + " of these scenes " + (reg.length === 1 ? "is" : "are") +
                  " registered elsewhere." : ".") + " " +
           (SCENE_TRIAGE.length - meas.length) + " rows are `assessed`" +
           (meas.length ? " and " + meas.length + (meas.length === 1 ? " is" : " are") + " `measured` (" +
                          meas.map((r) => r.scene).join(", ") + ")." : ".") +
           (withdrawn.length ? " Running " + withdrawn.map((r) => r.scene).join(", ") + " is what WITHDREW " +
                               (withdrawn.length === 1 ? "it." : "them.") : "") +
           " Candidates on reasoning alone: " +
           SCENE_TRIAGE.filter((r) => r.eligible === "candidate" && r.provenance === PROVENANCE.ASSESSED).length +
           ". ***");
    L.push("");
    for (const r of SCENE_TRIAGE)
        L.push("  " + (r.eligible === "candidate" ? "CAND " : "ref  ") + r.scene.padEnd(12) +
               (r.knob || "-").padEnd(15) + (r.key || r.reason || "").slice(0, 70));
    return L;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    // The front door consults the live registry, so the printed count is a reading rather than a memory.
    let listed = null;
    try {
        const P = await import("./proposers.mjs");
        const K = await import("./knobRegistry.mjs");
        P.resetRegistry(); K.registerAll();
        listed = P.listProposers();
    } catch { /* no registry is not an error here: the report says it was not consulted */ }
    for (const l of reportLines(listed)) console.log(l);
    process.exit(0);
}
