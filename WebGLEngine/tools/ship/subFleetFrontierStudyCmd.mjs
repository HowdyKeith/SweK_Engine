// WebGLEngine/tools/ship/subFleetFrontierStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFleetFrontierStudy.mjs (a caller beside its gate):
//   node tools\ship\subFleetFrontierStudyCmd.mjs [the same arguments as subFleetFrontierStudy.mjs]
const { command } = await import("./subFleetFrontierStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
