// WebGLEngine/tools/ship/subFleetShortStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFleetShortStudy.mjs (a caller beside its gate):
//   node tools\ship\subFleetShortStudyCmd.mjs [the same arguments as subFleetShortStudy.mjs]
const { command } = await import("./subFleetShortStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
