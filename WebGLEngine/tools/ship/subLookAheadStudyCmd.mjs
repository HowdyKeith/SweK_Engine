// WebGLEngine/tools/ship/subLookAheadStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subLookAheadStudy.mjs:
//   node tools\ship\subLookAheadStudyCmd.mjs --set dev|held45 [--seeds N] [--write]
import "./recordedPow.mjs";   // first: the recorded tables are node 22's, so a re-take on any node gives them
import { command } from "./subLookAheadStudy.mjs";
process.exitCode = command(process.argv.slice(2));
