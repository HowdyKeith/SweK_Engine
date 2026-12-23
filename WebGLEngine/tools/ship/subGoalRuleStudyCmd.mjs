// WebGLEngine/tools/ship/subGoalRuleStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subGoalRuleStudy.mjs:
//   node tools\ship\subGoalRuleStudyCmd.mjs --set dev|held44 [--seeds N] [--write]
import { command } from "./subGoalRuleStudy.mjs";
process.exitCode = command(process.argv.slice(2));
