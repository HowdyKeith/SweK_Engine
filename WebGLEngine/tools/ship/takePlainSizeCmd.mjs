// WebGLEngine/tools/ship/takePlainSizeCmd.mjs -- UNNUMBERED. The command line of round 14's reader (tools/ship/takePlainSize.mjs): `plan` prints the registered commands from the B64 ledger, `report` reads the committed ledgers and flights once. See there for the arguments.
import { command } from "./takePlainSize.mjs";
process.exitCode = await command(process.argv.slice(2));
