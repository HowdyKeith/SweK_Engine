// WebGLEngine/tools/ship/subFleetSweepStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFleetSweepStudy.mjs (a caller beside its gate):
//   node tools\ship\subFleetSweepStudyCmd.mjs [the same arguments as subFleetSweepStudy.mjs]
const { command } = await import("./subFleetSweepStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
