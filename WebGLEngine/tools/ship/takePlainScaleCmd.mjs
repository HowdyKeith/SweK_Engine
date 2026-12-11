// WebGLEngine/tools/ship/takePlainScaleCmd.mjs -- UNNUMBERED. The command line of round 15's reader (tools/ship/takePlainScale.mjs): `plan` prints the registered commands from an arm's ledger, `report` reads the committed ledgers and flights once. See there for the arguments.
import { command } from "./takePlainScale.mjs";
process.exitCode = await command(process.argv.slice(2));
