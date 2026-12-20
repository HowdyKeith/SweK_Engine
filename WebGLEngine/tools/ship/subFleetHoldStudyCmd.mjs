// WebGLEngine/tools/ship/subFleetHoldStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFleetHoldStudy.mjs (a caller beside its gate):
//   node tools\ship\subFleetHoldStudyCmd.mjs [the same arguments as subFleetHoldStudy.mjs]
const { command } = await import("./subFleetHoldStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
