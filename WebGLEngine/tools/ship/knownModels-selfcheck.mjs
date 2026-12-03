// WebGLEngine/tools/ship/knownModels-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/knownModels-selfcheck.mjs      (~0.05 s; 53 ms alone in the shared record, 2026-11-30)
//
// A KNOWN DOWNLOAD, RECOGNISED (docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 7, registered before the code). ai-bridge/assetIngest.js (the opt-in Downloads watcher) and render/modelRigs.mjs (the parts maps) must
// agree on the file and its folder, and the watcher must put the file there by the route a user's peer really takes:
//   1  THE WATCHER  the known file sorts to Spaceships/ in any letter case, EVEN WITH A USER'S OWN TEMPLATES (they replace the defaults wholesale) and with none; an unknown file still goes by the templates
//   2  A REAL IMPORT from a temporary Downloads folder into a temporary library (assetIngest.init with a temporary config, importFromDownloads): the known file lands in Spaceships/ and leaves Downloads (the
//                    config's move), an unknown one stays loose in the library root; nothing is fetched
//   3  THE RIG      every rig with a file names one of the watcher's KNOWN_FILES and its folder; findKnown answers the rig and the library url of the file in any letter case, skips malformed entries, and nothing
//                    when the file is not there
// SABOTAGED 2026-11-30, each alone on a backup copy and restored (red rows by name): N1 the known files not checked first 2 | N2 the known file by its exact letter case 1 | N3 the watcher's folder Ships 3 |
//   N4 the rig's folder Ships 1 | N5 findKnown by exact letter case 1 | N6 findKnown without its guards 1.
//   FIRST PASS: N6 went 0 red -- findKnown was called outside its row, so the throw killed the gate before a verdict; the call is inside the row now.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as R from "../../render/modelRigs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const A = createRequire(import.meta.url)(path.join(ENG, "ai-bridge", "assetIngest.js"));
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, FILE = "space_battleship_yamato_2205.glb";

console.log("knownModels-selfcheck -- a known download, recognised\n");
console.log("1. THE WATCHER");
ok("!! the known file sorts to Spaceships/ in any letter case, with the default templates, with NONE, and with a user's own that know nothing of it", holds(() => ["space_battleship_yamato_2205.glb", "SPACE_Battleship_Yamato_2205.GLB"].every((nm) => A.folderFor(nm) === "Spaceships" && A.folderFor(nm, []) === "Spaceships" && A.folderFor(nm, [{ match: "*", folder: "Everything" }]) === "Spaceships")));
ok("!! an unknown file still goes by the templates (a tank to Vehicles; a loose name to nothing), and a near name is not the known file", holds(() => A.folderFor("big_tank.glb") === "Vehicles" && A.folderFor("mystery.glb") === "" && A.folderFor("space_battleship_yamato_2205 (1).glb") === "" && A.knownFolderFor("space_battleship_yamato_2205.gltf") === ""));
console.log("\n2. A REAL IMPORT");
{
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "known-")), dl = path.join(tmp, "Downloads"), lib = path.join(tmp, "GPU_Assets"), cfg = path.join(tmp, "assets-ingest.json");
    fs.mkdirSync(dl, { recursive: true }); fs.mkdirSync(lib, { recursive: true });
    fs.writeFileSync(path.join(dl, FILE), "glTF-not-really"); fs.writeFileSync(path.join(dl, "mystery.glb"), "x"); fs.writeFileSync(path.join(dl, "notes.zip"), "x");
    fs.writeFileSync(cfg, JSON.stringify({ watchDownloads: false, downloadsPath: dl, moveOnImport: true, templates: [{ match: "*dragon*", folder: "Creatures" }] }));   // a user's own templates
    let out = null, err = "";
    try { A.init({ getRoot: () => lib, configPath: cfg }); out = A.importFromDownloads(); } catch (e) { err = e.message; }
    const landed = fs.existsSync(path.join(lib, "Spaceships", FILE)), left = fs.existsSync(path.join(dl, FILE)), loose = fs.existsSync(path.join(lib, "mystery.glb")), zipLeft = fs.existsSync(path.join(dl, "notes.zip"));
    ok("!! the known file is imported from Downloads INTO Spaceships/ (with a user's own templates), and moved out of Downloads as the config says; an unknown one stays loose in the library root; the zip is left", holds(() => out && out.ok && landed && !left && loose && zipLeft && out.sort && out.sort.moved.some((m) => m.name === FILE && m.folder === "Spaceships")), err || J({ imported: out && out.imported, sorted: out && out.sort && out.sort.moved, unknown: out && out.sort && out.sort.unknown }));
    fs.rmSync(tmp, { recursive: true, force: true });
}
console.log("\n3. THE RIG");
{
    const withFile = R.RIGS.filter((r) => r.file);
    ok("!! every rig with a file names one of the watcher's KNOWN_FILES and the same folder (the suggested one: this file, Spaceships)", holds(() => withFile.length >= 1 && withFile.every((r) => A.KNOWN_FILES.some((k) => k.name === r.file && k.folder === r.folder)) && R.RIGS[0].file === FILE && R.RIGS[0].folder === "Spaceships"));
    const url = "/GPU_Assets/Spaceships/" + FILE;
    ok("!! findKnown answers the rig and the library url of the file, in any letter case, skipping malformed entries", holds(() => { const f = R.findKnown([{ name: "other.glb", url: "/GPU_Assets/other.glb" }, null, { name: 5 }, { name: "SPACE_BATTLESHIP_YAMATO_2205.glb", url }]); return f && f.rig === R.RIGS[0] && f.url === url && f.name === "SPACE_BATTLESHIP_YAMATO_2205.glb"; }));
    ok("!! and nothing when the file is not in the library (or there is no list)", holds(() => R.findKnown([{ name: "other.glb", url: "/x" }]) === null && R.findKnown(null) === null && R.findKnown([]) === null));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
