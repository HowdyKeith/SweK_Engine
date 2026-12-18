// WebGLEngine/tools/ship/takePlainMixCmd.mjs -- UNNUMBERED. The command line of the round 13 reader (tools/ship/takePlainMix.mjs). The training is tools/ship/trainPlainMixCmd.mjs and the flights are the existing flight command's; `plan` prints every command of the registration from the ledgers:
//   node tools/ship/takePlainMixCmd.mjs plan          (after the two ledgers are in: one flight for each eligible new search)
//   node tools/ship/takePlainMixCmd.mjs report        (READ ONCE; OFFLINE)
import { command } from "./takePlainMix.mjs";
process.exitCode = await command(process.argv.slice(2));
