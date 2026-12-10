// WebGLEngine/tools/ship/trainPlainSizeCmd.mjs -- UNNUMBERED. The command line of round 14's training (tools/ship/trainPlainSize.mjs); see there for the arguments.
// THE FIRST-ORDER ORIENTATION STEP: every number of the needs-and-limits series was measured under it (the same line as trainDecisionCircuitCmd.mjs and trainPlainMixCmd.mjs), so the training, the audit and the calibration are all on the dynamics the series was measured on. (A library does not set it: the gates are for the default.)
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
setOrientationDefault("euler");
const { command } = await import("./trainPlainSize.mjs");
process.exitCode = await command(process.argv.slice(2));
