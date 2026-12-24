// WebGLEngine/tools/ship/subRidgePassStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subRidgePassStudy.mjs:
//   node tools\ship\subRidgePassStudyCmd.mjs --set dev|held47 [--write]
import { command } from "./subRidgePassStudy.mjs";
process.exitCode = await command(process.argv.slice(2));
