// WebGLEngine/tools/ship/subFleetWatchdogStudyCmd.mjs -- UNNUMBERED. The command line of tools/ship/subFleetWatchdogStudy.mjs (a caller beside its gate):
//   node tools\ship\subFleetWatchdogStudyCmd.mjs [the same arguments as subFleetWatchdogStudy.mjs]
const { command } = await import("./subFleetWatchdogStudy.mjs");
process.exitCode = await command(process.argv.slice(2));
