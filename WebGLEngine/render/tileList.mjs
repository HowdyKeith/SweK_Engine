// WebGLEngine/render/tileList.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/tileList-selfcheck.mjs. Register: docs/stray-slow-frames.md section 16.
//
// THE LAND'S TILES BY THEIR KEY, brought up to date and never emptied. The renderer emptied its list and filled it anew in every frame, and each time the browser gave the list new memory; that alone was half of
// what made it stop a frame to clear the page's memory. While the view turns, the tiles in it change: only those that left are taken out and only those that came are put in.
//   fillTiles(map, tiles) -> how many were put in or taken out; map: key -> tile, afterwards of exactly these tiles (of two with one key the last); tiles: anything that can be walked through. A tile gets a mark, `_listed`.
"use strict";
let round = 0;

export function fillTiles(map, tiles) {
    let changed = 0, n = 0; round++;
    for (const t of tiles) { n++; t._listed = round; if (map.get(t._key) !== t) { map.set(t._key, t); changed++; } }
    if (map.size !== n) { const now = round; map.forEach((t, key) => { if (t._listed !== now) { map.delete(key); changed++; } }); }
    return changed;
}
