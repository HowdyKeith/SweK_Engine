// WebGLEngine/tools/ship/trainPlainScaleCmd.mjs -- UNNUMBERED. The command line of round 15's training (tools/ship/trainPlainScale.mjs); see there for the arguments (--arm b32|b256 is required).
// THE FIRST-ORDER ORIENTATION STEP: every number of the needs-and-limits series was measured under it (the same line as trainDecisionCircuitCmd.mjs, trainPlainMixCmd.mjs and trainPlainSizeCmd.mjs), so the training, the audit and the calibration are all on the dynamics the series was measured on. (A library does not set it: the gates are for the default.)
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
setOrientationDefault("euler");
const { command } = await import("./trainPlainScale.mjs");
process.exitCode = await command(process.argv.slice(2));
