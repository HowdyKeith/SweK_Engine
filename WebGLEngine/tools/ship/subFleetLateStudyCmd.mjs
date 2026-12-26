// WebGLEngine/tools/ship/subFleetLateStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFleetLateStudy.mjs (a caller beside its gate):
//   node tools\ship\subFleetLateStudyCmd.mjs [the same arguments as subFleetLateStudy.mjs]
const { command } = await import("./subFleetLateStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
