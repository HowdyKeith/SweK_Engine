// WebGLEngine/tools/ship/subFleetVerticalStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFleetVerticalStudy.mjs (a caller beside its gate):
//   node tools\ship\subFleetVerticalStudyCmd.mjs [the same arguments as subFleetVerticalStudy.mjs]
const { command } = await import("./subFleetVerticalStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
