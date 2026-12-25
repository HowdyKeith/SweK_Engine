// WebGLEngine/tools/ship/subFilterVariantsStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFilterVariantsStudy.mjs (a caller beside its gate):
//   node tools\ship\subFilterVariantsStudyCmd.mjs [the same arguments as subFilterVariantsStudy.mjs]
const { command } = await import("./subFilterVariantsStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
