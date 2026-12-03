// WebGLEngine/render/modelRigs.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PARTS MAPS ("RIGS") FOR DOWNLOADED MODELS (docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 2.3). A rig says which nodes of ONE model are which moving parts, so a page can drive them from the fight. It is matched by
// node names: a model that has EVERY name the rig requires gets it; a model short of one gets none and is drawn rigid. A rig carries NO model content -- only names, the model's page, its author, its licence and the
// credit line to show -- so the model itself stays wherever the user downloaded it and is never added to the repository.
//
// A rig: { id, title, author, authorUrl, licence, licenceUrl, source (the model's page), credit (the line to show while it is in use), requires [node names], turrets [{ seat, body [names], barrels [names] }],
// exhaust [names] }. `seat` is a seat id of physics/mechanics/capitalShip.mjs (main-a, main-b, main-c: the fight's main turrets, fore to aft).
// Pure: no clock, no random, no Three.js, no DOM.
"use strict";

const YAMATO_TURRETS = Object.freeze([
    Object.freeze({ seat: "main-a", body: Object.freeze(["NO1-Shock.001_Cube.012_15", "NO1-Shock.001_Cube.001_38"]), barrels: Object.freeze(["Cube.015_Cube.018_0", "Cube.016_Cube.009_1", "Cube.017_Cube.010_2"]) }),
    Object.freeze({ seat: "main-b", body: Object.freeze(["NO2-ShockCannon_Cube.012_16", "NO2-ShockCannon.002_Cube.002_39", "NO2-ShockCannon_Cube.001_40"]), barrels: Object.freeze(["Cube.021_Cube.010_3", "Cube.022_Cube.009_4", "Cube.023_Cube.018_5"]) }),
    Object.freeze({ seat: "main-c", body: Object.freeze(["NO3-ShockCannon_Cube.012_17", "NO3-ShockCannon_Cube.001_41"]), barrels: Object.freeze(["Cube.024_Cube.018_6", "Cube.025_Cube.009_7", "Cube.026_Cube.010_8"]) }),
]);
const YAMATO_EXHAUST = Object.freeze(["YAMATO-Base.041_Mesh.006_44"]);

/** The rigs this tree knows. The first is the space battleship page's SUGGESTED model. */
export const RIGS = Object.freeze([
    Object.freeze({
        id: "yamato-2205-djcheef",
        title: "Space Battleship Yamato 2205",
        // its Sketchfab page's download name and the library folder ai-bridge/assetIngest.js KNOWN_FILES sorts it into (docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 7)
        file: "space_battleship_yamato_2205.glb", folder: "Spaceships",
        author: "DJ-CheeF", authorUrl: "https://sketchfab.com/DJ_CheeF",
        licence: "CC-BY-4.0", licenceUrl: "http://creativecommons.org/licenses/by/4.0/",
        source: "https://sketchfab.com/3d-models/space-battleship-yamato-2205-526cf6c315dd4056848f1431140d1965",
        credit: "This work is based on \"Space Battleship Yamato 2205\" (https://sketchfab.com/3d-models/space-battleship-yamato-2205-526cf6c315dd4056848f1431140d1965) by DJ-CheeF (https://sketchfab.com/DJ_CheeF) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)",
        // the model as Keith's copy has it (2026-11-29): Y up, the bow at -X, so a facing of 180 brings its bow to the fight's +X
        yaw: 180, up: "y",
        requires: Object.freeze([...YAMATO_TURRETS.flatMap((t) => [...t.body, ...t.barrels]), ...YAMATO_EXHAUST]),
        turrets: YAMATO_TURRETS,
        exhaust: YAMATO_EXHAUST,
    }),
]);

/**
 * A node name as three.js's GLTFLoader leaves it (PropertyBinding.sanitizeNodeName: whitespace to "_", and "[", "]", ".", ":", "/" removed): the file says "NO1-Shock.001_Cube.012_15", the loaded scene
 * "NO1-Shock001_Cube012_15". The rigs keep the FILE'S names (what an inspector of the file shows); every comparison is made on this key, so a raw name and a loaded one match alike.
 */
export const nodeKey = (name) => String(name).replace(/\s/g, "_").replace(/[\[\].:\/]/g, "");
/** The rig whose required names are ALL in `names` (an iterable of node names, as the file has them or as the loader left them), else null. The first match wins. */
export function matchRig(names, rigs = RIGS) {
    const have = new Set([...names].map(nodeKey));
    return rigs.find((r) => r.requires.every((n) => have.has(nodeKey(n)))) || null;
}

/**
 * The first library asset that is a rig's KNOWN FILE: `assets` as the bridge's /assets/list?loose=1 lists them ({ name, url }); a name matches the rig's `file` in any letter case. Answers { rig, url, name } or null.
 */
export function findKnown(assets, rigs = RIGS) {
    for (const r of rigs) { if (!r.file) continue; const a = (Array.isArray(assets) ? assets : []).find((x) => x && typeof x.name === "string" && typeof x.url === "string" && x.name.toLowerCase() === r.file.toLowerCase()); if (a) return { rig: r, url: a.url, name: a.name }; }
    return null;
}
/** The names a rig needs that `names` lacks (for the picker's message). */
export const missingNames = (rig, names) => { const have = new Set([...names].map(nodeKey)); return rig.requires.filter((n) => !have.has(nodeKey(n))); };

/**
 * A rig's own faults: { ok, failures }. Every turret names a seat in `seatIds` (once), has a body and barrels; every part node is in `requires`; the credit line names the author, the licence and the source; the
 * licence is stated; the facing is 0/90/180/270 and the up axis one of y, z, -z.
 */
export function checkRig(rig, seatIds) {
    const f = [], req = new Set(rig.requires || []), seats = new Set();
    for (const t of rig.turrets || []) {
        if (!seatIds.includes(t.seat)) f.push(`turret seat ${JSON.stringify(t.seat)} is not a seat of the ship`);
        if (seats.has(t.seat)) f.push(`seat ${t.seat} is driven twice`); seats.add(t.seat);
        if (!(t.body && t.body.length) || !(t.barrels && t.barrels.length)) f.push(`turret ${t.seat}: a body and barrels are needed`);
        for (const n of [...(t.body || []), ...(t.barrels || [])]) if (!req.has(n)) f.push(`turret ${t.seat}: ${n} is not in requires`);
    }
    for (const n of rig.exhaust || []) if (!req.has(n)) f.push(`exhaust ${n} is not in requires`);
    if (!(typeof rig.licence === "string" && rig.licence.trim())) f.push("no licence");
    for (const k of ["author", "licence", "source"]) if (!(typeof rig.credit === "string" && rig.credit.includes(rig[k]))) f.push(`the credit line does not name the ${k}`);
    if (![0, 90, 180, 270].includes(rig.yaw)) f.push(`facing ${rig.yaw}`);
    if (!["y", "z", "-z"].includes(rig.up)) f.push(`up ${rig.up}`);
    return { ok: f.length === 0, failures: f };
}

export function reportLines() {
    return [`[modelRigs] ${RIGS.length} rig(s): ${RIGS.map((r) => `${r.title} by ${r.author} (${r.licence}; ${r.turrets.length} turrets, ${r.exhaust.length} exhaust; ${r.requires.length} names required)`).join("; ")}; no model content`];
}
