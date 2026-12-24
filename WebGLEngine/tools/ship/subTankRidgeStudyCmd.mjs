// WebGLEngine/tools/ship/subTankRidgeStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subTankRidgeStudy.mjs:
//   node tools\ship\subTankRidgeStudyCmd.mjs --set dev|held46 [--write]
import { command } from "./subTankRidgeStudy.mjs";
process.exitCode = await command(process.argv.slice(2));
