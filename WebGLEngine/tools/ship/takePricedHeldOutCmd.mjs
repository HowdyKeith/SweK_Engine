// WebGLEngine/tools/ship/takePricedHeldOutCmd.mjs -- UNNUMBERED. The command line of round 12 (tools/ship/takePricedHeldOut.mjs; the registration is brain/PRICED_HELDOUT_WIP.md):
//   node tools/ship/takePricedHeldOutCmd.mjs report [--mixed f] [--matched f] [--audit3 f] [--audit2 f] [--round1 f] [--big f] [--h40 f] [--decision f] [--station f]
// It reads the seven committed flight files and flies nothing. THE REGISTERED READ IS MADE ONCE, after the gate and its sweep (section 6 of the registration).
import { command } from "./takePricedHeldOut.mjs";
process.exitCode = await command(process.argv.slice(2));
