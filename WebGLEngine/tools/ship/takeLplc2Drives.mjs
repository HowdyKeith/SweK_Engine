// WebGLEngine/tools/ship/takeLplc2Drives.mjs -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it prints a round; its library is brain/lplc2Drives.mjs, whose gate holds the table)
//
//   node tools/ship/takeLplc2Drives.mjs     Part 207: what feeds LPLC2's optic-lobe inputs, from vendor/male-cns/lplc2-drives.json
import fs from "node:fs";
import { parseOrExit } from "./cliArgs.mjs";
import { PUBLISHED208, report207 } from "../../brain/lplc2Drives.mjs";

parseOrExit("takeLplc2Drives", { flags: [] });
console.log(report207(JSON.parse(fs.readFileSync(new URL("../../vendor/male-cns/lplc2-drives.json", import.meta.url), "utf8")), PUBLISHED208).join("\n"));
