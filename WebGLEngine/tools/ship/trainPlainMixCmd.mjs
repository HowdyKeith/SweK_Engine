// WebGLEngine/tools/ship/trainPlainMixCmd.mjs -- UNNUMBERED. The command line of round 13's training (tools/ship/trainPlainMix.mjs); see there for the arguments.
// THE FIRST-ORDER ORIENTATION STEP: every number of the needs-and-limits series was measured under it (the same line as trainDecisionCircuitCmd.mjs), so the training, the audit and the calibration are all on the dynamics the series was measured on. (A library does not set it: the gates are for the default.)
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
setOrientationDefault("euler");
const { command } = await import("./trainPlainMix.mjs");
process.exitCode = await command(process.argv.slice(2));
