// WebGLEngine/tools/ship/subRoughFloorStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subRoughFloorStudy.mjs (a caller beside its gate):
//   node tools\ship\subRoughFloorStudyCmd.mjs [the same arguments as subRoughFloorStudy.mjs]
const { command } = await import("./subRoughFloorStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
