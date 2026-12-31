#!/usr/bin/env node
// WebGLEngine/tools/ship/flyRealThinBake.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealThin-selfcheck.mjs
//
// Makes render/flyRealThin.bin: the two thin lists of triangles (render/flyRealThin.mjs) of the lifelike fly in vendor/flybody, by docs/fly-real-light.md. Run it again when that model or THIN changes; the same model gives the same bytes. Takes about 6 s.
//   node tools/ship/flyRealThinBake.mjs            says what it would write
//   node tools/ship/flyRealThinBake.mjs --write    writes it
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { decodeFly, buildSkin } from "../../render/flyRealMesh.mjs";
import { thinLists, packLists } from "../../render/flyRealThin.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const OUT = "render/flyRealThin.bin";
/** The model as the page builds it, and the parts of its skin. */
export function skinOf(root = ENG) { const json = JSON.parse(fs.readFileSync(path.join(root, "vendor/flybody/fly.json"), "utf8")), raw = fs.readFileSync(path.join(root, "vendor/flybody/fly.bin")), fly = decodeFly(json, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)); return { json, fly, skin: buildSkin(json, fly), meshes: fly.meshes.filter((m) => !/^wing/.test(m.body)) }; }
export function bake({ meshes, skin } = skinOf()) { const lists = thinLists(meshes, skin); return { lists, bytes: packLists(lists, skin) }; }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { lists, bytes } = bake(); console.log(`[flyRealThinBake] for the eye ${(lists.near.length + lists.whole[1]) / 3} triangles, ${lists.whole[1] / 3} of them the eyes' own; for the lamps ${lists.shade.length / 3}; ${bytes.length} bytes`);
    if (process.argv.includes("--write")) { fs.writeFileSync(path.join(ENG, OUT), bytes); console.log("[flyRealThinBake] written to " + OUT); }
}
