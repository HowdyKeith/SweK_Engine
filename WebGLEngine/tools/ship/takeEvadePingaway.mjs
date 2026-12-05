// WebGLEngine/tools/ship/takeEvadePingaway.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is brain/SUB_EVADE_PINGAWAY_WIP.md, the gates tools/ship/takeEvadePingReach-selfcheck.mjs (the generic command) and tools/ship/takeEvadePingaway-selfcheck.mjs (this spec))
//   node tools/ship/takeEvadePingaway.mjs smoke                 the 88 matchups on geometries 1 to 4; never recorded, free to read: the command runs
//   node tools/ship/takeEvadePingaway.mjs dev  [--write]        the DEV read on geometries 136001 to 136096 (96); --write records brain/subEvadePingawayDev.json once; DEV decides whether HELD is spent (rule R0)
//   node tools/ship/takeEvadePingaway.mjs held --write          the HELD read on geometries 137001 to 137096 (96), flown ONCE: refuses without a recorded DEV that replicates and lists no failed check, refuses without --write, refuses if brain/subEvadePingawayHeld.json exists
// THE QUESTION (brain/SUB_EVADE_PINGAWAY_WIP.md): does league7001 with pingEvery 16.0 or 30.0 do better or worse than league7001 as it is, and exploit7204 with 16.0 or 30.0 than exploit7204 as it is, against each of the fourteen boats that are not itself? (The generic command is takeEvadePingReach.mjs; this file is the spec: the hunters, the values, the sets, the premise R0 and the forecasts.)
"use strict";
import { build, runIfMain } from "./takeEvadePingReach.mjs";

export const SPEC = Object.freeze({
    tool: "takeEvadePingaway", devFile: "brain/subEvadePingawayDev.json", heldFile: "brain/subEvadePingawayHeld.json",
    sets: Object.freeze({ dev: Object.freeze({ first: 136001, count: 96 }), held: Object.freeze({ first: 137001, count: 96 }) }),
    hunters: Object.freeze(["league7001", "exploit7204"]), values: Object.freeze([16.0, 30.0]), r0: Object.freeze({ kind: "own", value: 30.0 }), common: Object.freeze([16.0, 30.0]), across: 30.0, head: "PINGAWAY", prefix: "RP",
    // The forecast quantities of the registration's table (section 5), each its own. `noShared30`: no opponent that BOTH hunters meet (a boat that is neither of the two hunters) is HELPED at 30.0 by both hunters (the literal sentence of the table; the registered RP3 line, which lists the opponents HELPED at 30.0 by every hunter that meets them and so counts a hunter once against the other, is printed as it is).
    forecast: (out) => {
        const L = out.hunters.league7001, E = out.hunters.exploit7204, shared = L.opponents.map((e) => e.opponent).filter((o) => o !== "exploit7204");
        const vs7100 = (h) => h.opponents.find((e) => e.opponent === "league7100").effects[1].status === "HELPS";
        return { narrow30L: L.reach[1].label === "NARROW", general30L: L.reach[1].label === "GENERAL", narrow30E: E.reach[1].label === "NARROW", narrow16L: L.reach[0].label === "NARROW", narrow16E: E.reach[0].label === "NARROW", hurtsSomewhere: out.hurtsSomewhere, helps30Donor: vs7100(L) || vs7100(E), noShared30: !shared.some((o) => L.reach[1].helps.includes(o) && E.reach[1].helps.includes(o)) };
    },
    forecastLine: (q, v2) => { const yn = (b) => (b ? "yes" : "no"); return `league7001 at ${v2(30)} NARROW ${yn(q.narrow30L)}, GENERAL ${yn(q.general30L)}; exploit7204 at ${v2(30)} NARROW ${yn(q.narrow30E)}; league7001 at ${v2(16)} NARROW ${yn(q.narrow16L)}; exploit7204 at ${v2(16)} NARROW ${yn(q.narrow16E)}; hurts somewhere ${yn(q.hurtsSomewhere)}; the effect of ${v2(30)} HELPS against league7100 for a hunter ${yn(q.helps30Donor)}; no opponent HELPED at ${v2(30)} by both hunters ${yn(q.noShared30)}`; },
});
const R = build(SPEC);
export const { SETS, DEV_FILE, HELD_FILE, HUNTERS, VALUES, matchupsOf, equalPair, fly, checksOf, rulesOf, reportLines, command } = R;
await runIfMain(import.meta.url, command);
