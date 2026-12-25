// WebGLEngine/tools/ship/subFleetRouteStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFleetRouteStudy.mjs (a caller beside its gate):
//   node tools\ship\subFleetRouteStudyCmd.mjs [the same arguments as subFleetRouteStudy.mjs]
const { command } = await import("./subFleetRouteStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
