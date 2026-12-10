// WebGLEngine/brain/crabCellsDump80.mjs -- writes brain/crabCells80.json: the four Round 64 cases' committed cells R[stim][contrast] (same loader as Round 79), for tools/crabInteraction80Agg.py. Reads committed runs only; no simulation.
import fs from "node:fs";
const src = fs.readFileSync("brain/crabOffsets64Agg.mjs", "utf8"), body = src.slice(src.indexOf("const CS"), src.indexOf("// design rows per model")).replace(/const trials[\s\S]*?(?=const cellsOf)/, "");
const { CASES } = new Function("fs", body + "\nreturn { CS, CASES };")(fs);
fs.writeFileSync("brain/crabCells80.json", JSON.stringify(CASES.map((k) => ({ geo: k.geo, R: k.R })), null, 1)); console.log("wrote", CASES.length, "cases");
