// WebGLEngine/tools/ship/takeAtlantisPatch.mjs -- UNNUMBERED (the version is chosen at ship time).
//
//   node tools/ship/takeAtlantisPatch.mjs           prints the sha256 atlantis-host.html would have, and whether the committed one is it
//   node tools/ship/takeAtlantisPatch.mjs --write   writes atlantis-host.html from the vendored sources and tools/ship/atlantisPatch.mjs's patches
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as G from "./atlantisPatch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (rel) => fs.readFileSync(path.join(ENG, G.DIR, rel), "utf8");
const html = G.buildHost(read), out = path.join(ENG, G.HOST_PATH), h = G.sha(html);
if (process.argv.includes("--write")) { fs.writeFileSync(out, html); console.log(`wrote ${G.HOST_PATH}: ${html.length} bytes, sha256 ${h}`); }
else console.log(`${G.HOST_PATH} would be sha256 ${h}; the committed one is ${fs.existsSync(out) && G.sha(fs.readFileSync(out)) === h ? "it" : "NOT it"}`);
