// WebGLEngine/tools/ship/buildSubShipChanges.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GAME'S "WHAT CHANGED", FROM THE STUDIES' OWN READINGS (Keith, 2026-12-02: "add the newest study changes to the in-game note automatically from the studies'
// readings, instead of by hand"). Every sub-against-ship study whose credited result changed sub-vs-ship3d.html exports GAME_CHANGE { fight, date, text }; this
// collects each whose reading (tools/ship/<study>.reading.json) credits it -- `fight` names the fight ("A", "B") or is null for a one-fight study -- into
// brain/subShipChanges.json [{ date, text, study }], in date order. The page shows the ones newer than the date the player last dismissed.
//
//   node tools/ship/buildSubShipChanges.mjs        writes brain/subShipChanges.json (run after a study is read)
// Held by tools/ship/buildSubShipChanges-selfcheck.mjs: the file is what this builds.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "subShipChanges.json");
/** Whether a reading credits `fight` (null: the reading's own `credited`). Pure. */
export function creditedIn(reading, fight) { return fight ? !!(reading && reading[fight] && reading[fight].credited === true) : !!(reading && reading.credited === true); }
/** The changes: every study in `here` with a GAME_CHANGE whose reading credits it. */
export async function build(here = HERE) {
    const out = [];
    for (const f of fs.readdirSync(here).filter((f) => /^takeSubShip\w*\.mjs$/.test(f) && !f.includes("-selfcheck")).sort()) {
        const mod = await import(pathToFileURL(path.join(here, f)).href), gc = mod.GAME_CHANGE; if (!gc) continue;
        const rp = path.join(here, f.replace(/\.mjs$/, ".reading.json")); if (!fs.existsSync(rp)) continue;
        if (creditedIn(JSON.parse(fs.readFileSync(rp, "utf8")), gc.fight)) out.push({ date: gc.date, text: gc.text, study: `tools/ship/${f}` });
    }
    return out.sort((a, b) => a.date.localeCompare(b.date) || a.study.localeCompare(b.study));
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    const list = await build(); fs.writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
    console.log(`[buildSubShipChanges] ${list.length} changes -> ${path.relative(path.resolve(HERE, "..", ".."), OUT)}`); for (const c of list) console.log(`  ${c.date}  ${c.text}  (${c.study})`);
}
