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
{   // (2026-12-03) rival changes of one study: the credited one shown; both credited, only the larger lead's; neither, none
    const R = (a, ma, b, mb) => ({ A: { credited: a, pooled: { mean: ma } }, B: { credited: b, pooled: { mean: mb } } }), gA = { fight: "A", over: "B" }, gB = { fight: "B", over: "A" }, shown = (r) => [B.shownIn(r, gA), B.shownIn(r, gB)].join();
    ok("!! RIVAL CHANGES: one credited, that one shown; both credited, only the larger lead's; neither, none; with no rival, credit alone decides",
        shown(R(true, 0.2, false, 0.5)) === "true,false" && shown(R(false, 0.2, true, 0.1)) === "false,true" && shown(R(true, 0.3, true, 0.2)) === "true,false" && shown(R(true, 0.1, true, 0.4)) === "false,true" && shown(R(false, 0, false, 0)) === "false,false" && B.shownIn(R(true, 0.1, true, 0.4), { fight: "A" }), JSON.stringify([shown(R(true, 0.3, true, 0.2)), shown(R(true, 0.1, true, 0.4))]));
}
{   // (2026-12-05) two changes on one date: the one read later comes after, whatever the names
    const x = [{ date: "2026-12-05", read: "2026-12-05T07:00:00Z", study: "tools/ship/takeSubShipMateMid.mjs" }, { date: "2026-12-05", read: "2026-12-05T05:00:00Z", study: "tools/ship/takeSubShipMateShort.mjs" }, { date: "2026-12-04", read: "2026-12-05T08:00:00Z", study: "tools/ship/takeSubShipMateClose.mjs" }];
    ok("!! ONE DATE, THE ORDER THEY WERE READ: by date first, then by the reading's time, then by name", [...x].sort(B.changeOrder).map((c) => c.study.slice(26, -4)).join() === "Close,Short,Mid", [...x].sort(B.changeOrder).map((c) => c.study).join());
}
console.log("2. THE FILE");
{
    const built = await B.build(), file = JSON.parse(fs.readFileSync(B.OUT, "utf8"));
    ok("!! brain/subShipChanges.json IS WHAT THE BUILDER BUILDS NOW (re-run node tools/ship/buildSubShipChanges.mjs after a study is read)", JSON.stringify(built) === JSON.stringify(file), `${file.length} in the file, ${built.length} built`);
    ok("!! IN DATE ORDER; THE CONVOY ATTACKER'S (credited) IS THERE, THE POOLED SHIP'S (not credited, and with no change to make) IS NOT", file.every((c, i) => i === 0 || c.date >= file[i - 1].date) && file.some((c) => c.study === "tools/ship/takeSubShipConvoyAttacker.mjs") && !file.some((c) => /PoolShip|Mate\.mjs|Round6/.test(c.study)) && file.length >= 6, file.map((c) => c.study.replace("tools/ship/takeSubShip", "")).join(", "));
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-02): 2 mutants, both RED -- the fight ignored; not in date order.
// SABOTAGE LOG (2026-12-05, two changes on one date): 3 mutants, all RED -- the reading's time ignored (the one-date row, and the file row: the file was built
//   in read order); the reading's time left in the file (the file row); read order reversed (both rows).
