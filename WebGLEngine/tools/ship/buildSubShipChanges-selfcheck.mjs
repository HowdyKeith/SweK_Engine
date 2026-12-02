// WebGLEngine/tools/ship/buildSubShipChanges-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/buildSubShipChanges-selfcheck.mjs      (seconds)
//
// THE GAME'S "WHAT CHANGED", HELD (tools/ship/buildSubShipChanges.mjs, brain/subShipChanges.json).
//   1  THE RULE   a change is taken only when its reading credits its fight (or, with no fight named, the study); a missing reading, or a fight not credited, leaves it out
//   2  THE FILE   brain/subShipChanges.json is what the builder builds now -- every entry a credited study's, in date order (so a study read and not rebuilt is caught)
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import * as B from "./buildSubShipChanges.mjs";

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("buildSubShipChanges-selfcheck -- the game's what-changed note\n");
console.log("1. THE RULE");
ok("!! CREDITED IN ITS FIGHT, OR THE STUDY'S OWN CREDIT WITH NO FIGHT NAMED; NOT WHEN THE FIGHT IS NOT CREDITED OR THE READING IS MISSING",
    B.creditedIn({ A: { credited: true }, B: { credited: false } }, "A") && !B.creditedIn({ A: { credited: true }, B: { credited: false } }, "B") && B.creditedIn({ credited: true }, null) && !B.creditedIn({ credited: false }, null) && !B.creditedIn(null, "A") && !B.creditedIn({ credited: true }, "A"));
console.log("2. THE FILE");
{
    const built = await B.build(), file = JSON.parse(fs.readFileSync(B.OUT, "utf8"));
    ok("!! brain/subShipChanges.json IS WHAT THE BUILDER BUILDS NOW (re-run node tools/ship/buildSubShipChanges.mjs after a study is read)", JSON.stringify(built) === JSON.stringify(file), `${file.length} in the file, ${built.length} built`);
    ok("!! IN DATE ORDER; THE CONVOY ATTACKER'S (credited) IS THERE, THE POOLED SHIP'S (not credited, and with no change to make) IS NOT", file.every((c, i) => i === 0 || c.date >= file[i - 1].date) && file.some((c) => c.study === "tools/ship/takeSubShipConvoyAttacker.mjs") && !file.some((c) => /PoolShip|Mate\.mjs|Round6/.test(c.study)) && file.length >= 6, file.map((c) => c.study.replace("tools/ship/takeSubShip", "")).join(", "));
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-02): 2 mutants, both RED -- the fight ignored; not in date order.
