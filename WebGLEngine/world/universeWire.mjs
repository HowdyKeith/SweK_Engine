// WebGLEngine/world/universeWire.mjs -- v4316
//
// THE WIRE A PAGE PICKS, AND THE HASH ANOTHER BROWSER CAN CHECK. Level 16 shared one universe between two tabs
// over a BroadcastChannel and left two remainders: a real WebRTC wire between two machines, and whether two
// DIFFERENT browsers reach the same hash. This module is what the sandbox can build of both:
//
//   wireFromParams()  -- one call that turns a page's query string into a wire in the shape the lockstep peer
//                        takes (send, onMessage): `peer=a|b` alone is the BroadcastChannel (two tabs, one
//                        browser); `peer=a&webrtc=<rendezvous>&room=<room>` is ev/p2p.js's WebRTC transport
//                        (two machines, the ai-bridge rendezvous for SDP/ICE, the data channel for the rest).
//                        The transport is INJECTED so the gate drives the mapping with a mock; the real one is
//                        browser-only and is a rig question.
//   hashKey()          -- the state hash of a fresh economy after N ticks from a seed, as a KEY another browser
//                        can compute and compare. The hash is over integers on purpose (positions are sines and
//                        cosines that engines may round differently), so the claim is: every browser that runs
//                        the sim to tick N from seed S prints this string. The gate writes Node's value to
//                        tools/ship/universe-hash-expected.json; the page prints its own beside it, and a person
//                        on Firefox or Safari reads AGREES or DIFFERS. This sandbox has one engine (V8), and says so.
"use strict";

/** The wire a page's params ask for: { kind, wire, room, rendezvous } or { kind: "none" }. `transports.p2p` is p2pTransport's signature. */
export function wireFromParams(params, transports = {}) {
    const get = (k) => (typeof params.get === "function" ? params.get(k) : params[k]) || null;
    const peer = get("peer");
    if (peer !== "a" && peer !== "b") return { kind: "none", peer: null, wire: null, why: peer ? `peer must be a or b, not ${JSON.stringify(peer)}` : "no peer named" };
    const rendezvous = get("webrtc"), room = get("room") || "swek-universe";
    if (rendezvous) {
        if (typeof transports.p2p !== "function") throw new Error("universeWire: a webrtc wire was asked for and no p2p transport was handed over (ev/p2p.js p2pTransport is browser-only)");
        const t = transports.p2p(rendezvous.replace(/\/$/, ""), room, peer, transports.p2pOpts || {});
        const w = { send: (m) => t.send(m), onMessage: null, close: () => t.close && t.close(), connections: () => (t.connections ? t.connections() : 0), kind: "webrtc" };
        t.onMessage((m) => { if (w.onMessage) w.onMessage(m); });
        return { kind: "webrtc", peer, wire: w, room, rendezvous };
    }
    if (typeof transports.broadcast !== "function") throw new Error("universeWire: a broadcast wire was asked for and no BroadcastChannel factory was handed over");
    const w = transports.broadcast(room); w.kind = "broadcast";
    return { kind: "broadcast", peer, wire: w, room, rendezvous: null };
}

/**
 * The key: a fresh economy from `makeEconomy(seed)` stepped `ticks` times at `dt`, its hash. Deterministic by
 * construction -- PROVIDED the world is the same: the orrery's orbits depend on the day the ages are measured
 * against (buildOrrery's `today`), and a different day is a different sky, different flight times, different
 * trades. So the key names its `today`, and a page building its key must build the sky for that day, not its own.
 */
export const KEY_TODAY = "2026-09-01";

// *** v4460 -- THE KEY WAS WRONG FOR FORTY-TWO SHIPPED VERSIONS, AND THE ONLY GATE THAT COULD SAY SO
// OVERWROTE IT EVERY RUN. *** universeWire-selfcheck computed the key, WROTE it to
// tools/ship/universe-hash-expected.json, and then asserted against the file it had just written -- so the
// row could not fail on a hash change, and the browser half read AGREES because it fetched a file the same
// run had produced. THE WHOLE CHAIN AGREED WITH ITSELF. The gate was green, exit 0, and is in no red
// register because it was never red.
//
// *** AND v4316's OWN SABOTAGE LOG NAMED THE DEFECT AND THE FIX, AND THE FIX WAS NEVER MADE. *** Its
// sabotage B reads: "The page's key, built by the same code, still AGREED with the file the same sabotaged
// code wrote -- ... and why the file another engine checks against is the one COMMITTED, not the one a page
// computes." True of the intent, false of the mechanism, for 144 rounds.
//
// WHAT ACTUALLY MOVED IT, BISECTED FILE BY FILE AND THEN FIELD BY FIELD. Both moves are orrery.json and
// NEITHER ROUND WAS ABOUT THE ECONOMY.
//
// *** AND MY FIRST TWO ATTRIBUTIONS WERE WRONG, BOTH READ OFF A DIFF HUNK INSTEAD OF MEASURED. *** I wrote
// that a body's radius is the cube root of its byte count -- which is true, radiusFor does exactly that --
// and concluded the key moved because bodies changed size. IT DOES NOT. Adding 964 bytes to each of the
// fifteen bodies IN TURN moves the hash NOT AT ALL: `bytes` feeds `radius`, and the economy never reads
// either. The sabotage that reproduced the historical change went 0 RED and that is how the story got
// corrected -- the plant that "failed" was the one saying the explanation was wrong.
//
//   v4409  2ac2a467   the last correct key, and the last time the file was committed
//
//   v4414  43f055b1   "papered is not attributed". Every body's `arrived` DATE was rewritten to 2026-08-31 --
//                     14 of 15 -- and a body's orbit is set by its age (buildOrrery: days since `arrived`,
//                     floored, into orbitFor). *** THE WHOLE SKY MOVED. *** Different orbits, different
//                     flight times, different trades. Confirmed by changing one body's `arrived` on today's
//                     tree: box3d at 2026-08-30 gives b6fd8ff5, at 2026-08-19 gives 6715cd16.
//
//   v4416  df581d2d   "five narrow patterns in one function". PROVENANCE.txt ATTRIBUTION FILES were added to
//                     six vendored dependencies -- and gitEconomy's stockOfFiles turns EVERY FILE INTO CARGO:
//                     `stock[goodOf(f.path)] += Math.max(1, Math.round(f.bytes / BYTES_PER_TON))`. Every one
//                     of the six is under 1 KB against a BYTES_PER_TON of 4096, so each rounds to ZERO and is
//                     lifted to a full ton by that Math.max. *** SIX TONS OF `docs` APPEARED IN THE SYSTEM,
//                     ONE PER LICENCE NOTE. *** draco 964 B, heerich 525 B, jolt 909 B, keyhunt 789 B,
//                     three 902 B, three-webgpu 960 B -- 4,049 bytes of attribution, six tons of freight.
//
// *** WRITING DOWN WHO OWNS A DEPENDENCY PUT CARGO ON SIX PLANETS. *** Not a defect in either round: the
// economy is stocked from the tree and the tree gained files. The defect is that the key nobody could
// re-derive went stale and the gate that published it re-baked itself green.
export const KEY_DRIFT_V4460 = Object.freeze({
    at: "v4460",
    lastCommittedCorrect: Object.freeze({ version: "v4409", commit: "2b693ec8", hash: "2ac2a467" }),
    moves: Object.freeze([
        Object.freeze({ version: "v4414", commit: "aefc87ad", hash: "43f055b1", file: "orrery.json",
            field: "arrived", bodiesTouched: 14,
            cause: "every body's arrival date rewritten to 2026-08-31, so every ORBIT moved -- a body's " +
                   "orbit is set by its age, and the economy's flight times come from the orbits",
            control: "on today's tree, box3d arrived=2026-08-30 gives b6fd8ff5 and 2026-08-19 gives 6715cd16" }),
        Object.freeze({ version: "v4416", commit: "7e680f96", hash: "df581d2d", file: "orrery.json",
            field: "files", bodiesTouched: 6,
            cause: "PROVENANCE.txt attribution files added to six vendored dependencies, and stockOfFiles " +
                   "turns every file into cargo at Math.max(1, round(bytes / 4096)) -- all six are under 1 KB " +
                   "so each rounds to ZERO and is lifted to one ton",
            cargoAdded: 6, cargoGood: "docs", attributionBytes: 4049,
            control: "adding one file entry to draco on today's tree gives deaa019b, WITH OR WITHOUT the " +
                     "body's `bytes` field updated -- so it is the file list, not the size" }),
        // *** v4534 -- AND THEN IT MOVED TWICE MORE WITHOUT ANYBODY SEEING IT, PAST THE ROW BUILT TO CATCH
        // EXACTLY THIS. *** v4460 fixed the write-then-check that had hidden the first two moves, and the
        // fixed row DID go red -- on main, from 13afafec onward. Nothing read it: this gate runs 7.1s against
        // the sweep's 3,000 ms budget, so it is not in the ship-time sweep, and the exit code beside its name
        // in sweep-timings.json is a 0 captured "before v4408" -- a STALE GREEN of the species sweepCoverage
        // counted 371 of at v4460. THE REPAIR AT v4460 WAS REAL AND THE DRIFT STILL SHIPPED SEVENTEEN ROUNDS,
        // THREE OF THEM VERSIONED, BECAUSE A GATE THAT IS NOT RUN CANNOT FAIL.
        Object.freeze({ version: "v4504", commit: "13afafec", hash: "3f8b285e", file: "orrery.json",
            field: "bodies", bodiesTouched: 3,
            cause: "Kenney's two starter kits and morphicons vendored -- kenney-city, kenney-racing and " +
                   "morphicons arrived in vendor/ and were baked in as three new BODIES, each with its own " +
                   "orbit, stock and prices. Landed on main out of version order through the racing-city " +
                   "branch, which is why the version above is that branch's and not main's",
            control: "on today's tree, dropping those three bodies gives 6516282c; dropping kenney-city " +
                     "alone gives 54a993c9 -- so it is the bodies, and each of them" }),
        Object.freeze({ version: "v4487", commit: "149ef33a", hash: "73e6ee41", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "the v4526 merge brought v4484's EIGHT KTX2/basis files into `three`'s file list -- " +
                   "basis_transcoder.js and .wasm, its PROVENANCE.txt and README.md, ktx-parse, zstddec, " +
                   "KTX2Loader and WorkerPool. stockOfFiles turns each into cargo, WHICH IS v4416'S " +
                   "MECHANISM ARRIVING A SECOND TIME, this round through a merge rather than a commit",
            control: "on today's tree, removing those eight entries from `three`'s files gives d70cf6a5" }),
        // *** v4534 -- THE MOVE THIS SHIP MADE ON PURPOSE, AND THE GATE MADE IT OWE THIS ENTRY FIRST. ***
        // The ship ritual's step 3 says to re-bake orrery.json when vendor/ has changed and it had; the baked
        // arrival dates had also drifted from git (box3d read 2026-08-31 where git says 2026-08-19), which is
        // what orreryView-selfcheck was red about and what gpuGitTime-selfcheck's arrival ORDER follows from.
        // `--write` refuses to bake a hash the record does not already name, so this entry existed before the
        // key could move -- the one place in this file where the mechanism was tested by using it.
        Object.freeze({ version: "v4534", commit: "v4534's own commit", hash: "6ab551e0", file: "orrery.json",
            field: "arrived", bodiesTouched: 16,
            cause: "the step-3 re-bake corrected every drifted arrival date against git, and a body's " +
                   "ARRIVAL sets its orbit -- v4414's field, moving for the opposite reason: that round " +
                   "flattened the dates to one day, this one restored them to what git says",
            alsoFixed: "orreryView-selfcheck and gpuGitTime-selfcheck, both red on the stale bake",
            control: "on today's tree, reverting `arrived` to the pre-bake values gives 73e6ee41, and " +
                     "setting any single body's arrived to 2026-01-02 moves the hash -- 18 of 18 tried" }),
        // *** v4560 -- THE FIRST MOVE THIS RECORD HAS EVER CAUGHT ON THE ROUND THAT CAUSED IT. *** Every
        // entry above was written after the fact, two of them seventeen rounds after. This one was owed
        // before the bake: vendoring xatlas made vendoredLicences, importPosition and orreryView go red in
        // the same minute, `--write` refuses a hash this record does not already name, and so the entry
        // came first and the key moved second. The gate is still over budget and still outside the
        // ship-time sweep -- that has not changed and is not claimed to have.
        Object.freeze({ version: "v4560", commit: "v4560's own commit", hash: "d35d45dc", file: "orrery.json",
            field: "bodies", bodiesTouched: 1,
            cause: "vendor/xatlas arrived -- jpcy/xatlas's two source files and its licence, vendored as a " +
                   "REFERENCE ORACLE for physics/mesh/uvLscm.mjs rather than as a dependency -- and a new " +
                   "directory under vendor/ is a new BODY with its own orbit, stock and prices. v4504's " +
                   "field, moving for the same reason and by one body instead of three",
            control: "on today's tree, dropping the xatlas body gives 6ab551e0 back -- EXACTLY the previous " +
                     "key, so this move is that body and nothing else" }),
        // *** AND IT MOVED A SECOND TIME IN THE SAME ROUND, FOR A REASON THE FIRST ENTRY COULD NOT HAVE
        // KNOWN: A BODY'S ARRIVAL DATE COMES FROM THE COMMIT THAT VENDORS IT, AND THAT COMMIT DOES NOT EXIST
        // WHILE THE BODY IS BEING VENDORED. *** orreryBake reads `arrived` and `sha` from git, so at the
        // first bake xatlas had neither -- the body was in the fleet with a null arrival, which is an ORBIT
        // of its own, and the key was d35d45dc. The moment the vendoring commit existed the next bake gave
        // the body its real date and the orbit moved again. Two entries for one round is the honest shape:
        // both keys were real, both were committed, and the first is not a mistake to fold away.
        Object.freeze({ version: "v4560", commit: "6b1a0686", hash: "fdc0bd02", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "the re-bake AFTER xatlas's vendoring commit existed gave that body its real arrival date " +
                   "(null -> 2026-09-09) and therefore its real orbit. v4414's field again, for one body " +
                   "instead of fourteen, and reached this time by the ordinary two-step of vendoring rather " +
                   "than by a correction",
            control: "on today's tree, setting xatlas's `arrived` back to null gives d35d45dc -- the key this " +
                     "round committed an hour earlier -- and dropping the body entirely gives 6ab551e0. " +
                     "Setting its `sha` to null ALONE leaves the hash at fdc0bd02, so it is `arrived` and " +
                     "not `sha`, which is the same probe shaDoesNotReachTheEconomy records" }),
        // *** v4535 -- THREE MORE MOVES, NONE OF THEM SEEN UNTIL THIS GATE WAS RE-RUN AGAINST THE LIVE TREE.
        // *** Same failure mode as v4534/v4560: the gate is still over the ship-time budget (see
        // unseenBecause), so nothing ran it between fdc0bd02 being committed and now. All three verified
        // against this repository's actual commits and this tree's actual file sizes, not against the
        // gate's own failure text -- `git log --format=%H -- WebGLEngine/vendor/<name>` for each body, and
        // `ls -la` against each changed file, both re-run here.
        Object.freeze({ version: "v4535", commit: "f100cf68", hash: "9e121456", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "three-webgpu's own commit says \"WIP, DO NOT MERGE: three-webgpu re-vendored to 0.185.1, " +
                   "breaks the TSL transplant pipeline\" -- it changed byte counts on five ALREADY-LISTED " +
                   "files (PROVENANCE.txt, README.md, three.core.js, three.tsl.js, three.webgpu.js), no file " +
                   "added or removed. stockOfFiles still turns each file's bytes into cargo at " +
                   "Math.max(1, round(bytes / 4096)) per file, so a big enough byte delta crosses that " +
                   "rounding boundary and moves cargo even with the file list unchanged -- v4416's mechanism, " +
                   "reached this time by a size change rather than a new entry",
            control: "on today's tree, reverting three-webgpu's five changed file byte counts (and its " +
                     "top-level `bytes`) to their pre-f100cf68 values gives cdc34cbb" }),
        Object.freeze({ version: "v4535", commit: "01fe7f4e", hash: "70cb223f", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "\"box3d: add wasm-opt post-link pass, rebuild\" (Task 42) actually rebuilt box3d.wasm, " +
                   "973188 bytes to 829117 -- a real recompilation, verified against the file on disk, not a " +
                   "record edit. stockOfFiles rounds that file's cargo at 4096 bytes: 238 tons before, 202 " +
                   "after. Same per-file-bytes mechanism as the f100cf68 move above, this time a shrink",
            control: "on today's tree, reverting box3d's wasm file byte count (and its top-level `bytes`) to " +
                     "its pre-01fe7f4e value gives e6408d4d" }),
        Object.freeze({ version: "v4535", commit: "9c1d4e76", hash: "f4cf12e5", file: "orrery.json",
            field: "bodies", bodiesTouched: 1,
            cause: "vendor/draco-encoder arrived -- google/draco's own encoder build, vendored for Task 53 " +
                   "so tools/export/dracoEncode.mjs can compress voxel/welded GLB exports; a distinct body " +
                   "from vendor/draco (the decoder). A new directory under vendor/ is a new BODY with its " +
                   "own orbit, stock and prices -- v4504/v4560's field, moving the same way for one more body",
            control: "on today's tree, dropping the draco-encoder body gives 96f868f7" }),
        // *** v4621 -- A FOURTH MOVE THE SAME ROUND THIS GATE WAS RE-RUN, AND THE ONLY ONE STILL UNCOMMITTED
        // AT THE TIME THIS ENTRY WAS WRITTEN. *** "Vendor FBXLoader.js + dependency closure at r160" (b5fccadb)
        // touched vendor/three on disk; orrery.json's re-bake for it was sitting in the working tree with no
        // entry here yet, which is exactly the gap this record exists to close before it ships rather than
        // seventeen rounds after. world/orreryFleet.mjs's COMMIT_BELT_DRIFT_V4621 records the same commit
        // against the same body, independently, for a different gate.
        Object.freeze({ version: "v4621", commit: "b5fccadb", hash: "0322b336", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "the FBX loader's dependency closure -- FBXLoader.js, NURBSCurve.js, NURBSUtils.js and " +
                   "fflate.module.js -- was added to `three`'s file list (four new cargo-bearing files) and " +
                   "its PROVENANCE.txt grew from 902 to 3001 bytes. v4416's mechanism a third time (after " +
                   "v4487's merge), this time from an ordinary new-loader vendoring commit",
            control: "on today's tree, reverting `three`'s file list and PROVENANCE.txt bytes to their " +
                     "pre-b5fccadb values gives f4cf12e5 -- EXACTLY the previous key, so this move is that " +
                     "body's files and nothing else" }),
        // *** v4776 -- A FIFTH MOVE, AND IT SHIPPED PAST THIS GATE THE WAY unseenBecause SAYS THE FIRST ONES DID. ***
        // ce276dff re-vendored three and re-baked orrery.json in the same commit, with no entry here. The gate is over
        // the ship-time budget, so no verify ran it: it was red at v4697 when v4697 shipped, and red on the other
        // line, and it surfaced at the v4776 merge only because every gate reading the timing records was run by hand.
        Object.freeze({ version: "v4776", commit: "ce276dff", hash: "37739d8c", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "vendor/three was re-vendored from r160 to 0.185.1: `three`'s file list went from 22 files to 24 " +
                   "and its cargo, at max(1, bytes/4096) per file, from 582 tons to 810. v4416's mechanism a fourth " +
                   "time. Its top-level `bytes` moved too (2,396,670 to 3,344,827) and reaches nothing, as recorded",
            control: "on today's tree, reverting ONLY `three`'s `files` to cc229351's value gives 0322b336 -- exactly " +
                     "the previous key -- and reverting only its `bytes` leaves 37739d8c" }),
        // *** v4778 -- TWO BODIES AT ONCE, BROUGHT BY A MERGE, AND OWED HERE BEFORE THE KEY WAS RE-BAKED. *** The rtx
        // line vendored vendor/male-cns (46cc1d5c, its second circuit at bb162233) and vendor/mikktspace (9d6c904e)
        // and never re-baked orrery.json, so the merge carried neither body; the re-bake at the merge added both.
        Object.freeze({ version: "v4778", commit: "888f776d", hash: "1719b169", file: "orrery.json",
            field: "bodies", bodiesTouched: 2,
            cause: "the rtx merge brought two new directories under vendor/ -- male-cns, the Janelia FlyEM " +
                   "connectome data for the fly-connectome demo, and mikktspace, the C reference that grades " +
                   "physics/mesh/mikktSpace.mjs -- and each is a new BODY with its own orbit, stock and prices. " +
                   "v4504's field, for two bodies. Both are CAPTURED now where the filename search had called them " +
                   "unpapered, and that state reaches nothing: forcing both back to unpapered leaves 1719b169",
            control: "on today's tree, dropping both bodies gives 37739d8c -- exactly the previous key -- and " +
                     "dropping male-cns alone gives daf22678, mikktspace alone 43eeee4b" }),
        // *** v4819 -- TWO MOVES ON THE EXPORTED-FUNCTIONS LINE, FOUND AT ITS MERGE WITH MAIN. *** That line moved vendor/three-webgpu
        // to r186 at v4805 (its r185 files kept as a new body) and vendor/three to r186 at v4807, re-baking orrery.json each time --
        // and never ran this gate, which is over the sweep's budget, so the key it owed was never re-baked. Measured on the merged
        // tree, each move by itself against main's orrery.json (whose key is 1719b169), not read off a diff.
        Object.freeze({ version: "v4807", commit: "31ab299b", hash: "35e84789", file: "orrery.json",
            field: "files", bodiesTouched: 2,
            cause: "three-webgpu (v4805, 7462bbb6) and three (v4807, 31ab299b) re-vendored from 0.185.1 to 0.186.1: the same 24 and 6 files at new sizes, so " +
                   "their cargo at max(1, bytes/4096) per file moved -- v4416's mechanism again, on two bodies. Their " +
                   "top-level `bytes` moved too and reaches nothing: putting both back leaves 35e84789",
            control: "on today's tree with three-webgpu-r185 dropped, putting both bodies' `files` back to main's gives " +
                     "1719b169 -- exactly the previous key -- and three's alone gives 7436f85d, three-webgpu's alone 058ed485" }),
        Object.freeze({ version: "v4805", commit: "7462bbb6", hash: "bcb7d3bc", file: "orrery.json",
            field: "bodies", bodiesTouched: 1,
            cause: "vendor/three-webgpu-r185, the r185 build kept for the r185 drafts and their patches, is a new BODY with " +
                   "its own orbit, stock and prices -- v4504's field, for one body. Nothing in the engine imports it",
            control: "on today's tree, dropping three-webgpu-r185 alone gives 35e84789, the key of the move above" }),
        // *** v4880 -- ONE NEW BODY, BROUGHT BY THE OCEAN SPIKE, AND OWED HERE BEFORE THE KEY WAS RE-BAKED. *** vendor/web-ocean (noniv/web-ocean, MIT) is a new directory under vendor/,
        // so orrery.json gained a body with its own orbit, stock and prices -- v4504's field, for one body. Measured on the merged tree by dropping it, not read off a diff.
        Object.freeze({ version: "v4880", commit: "085367af", hash: "f0fde581", file: "orrery.json",
            field: "bodies", bodiesTouched: 1,
            cause: "vendor/web-ocean, the WebGPU sea the ocean spike frames, is a new BODY with its own orbit, stock and prices -- v4504's field, for one body. " +
                   "Only ocean-spike.html and its gate depend on it",
            control: "on today's tree, dropping web-ocean alone gives bcb7d3bc, the key of the move above" }),
        // v4895 -- ONE NEW BODY, BROUGHT BY THE SNOW GPU LIFT: vendor/snowflow (Noniv/snowflow_demo, MIT), 23 pinned originals, is a new directory under vendor/, so orrery.json
        // gained a body with its own orbit, stock and prices -- v4504's field, for one body. The control below is measured on this tree by dropping it.
        Object.freeze({ version: "v4895", commit: "171f3111", hash: "fa9b80eb", file: "orrery.json",
            field: "bodies", bodiesTouched: 1,
            cause: "vendor/snowflow, the snow pieces the GPU lift read and adapted, is a new BODY with its own orbit, stock and prices -- v4504's field, for one body. " +
                   "Nothing in the engine loads it; the adaptations in render/ and their gates read it",
            control: "on today's tree, dropping snowflow alone gives f0fde581, the key of the move above" }),
        // v4898 -- THREE NEW BODIES AT ONE MERGE (the fish and submarine branches): vendor/hemibrain, vendor/zebrafish and vendor/zebrafish-vestibular are new directories under vendor/, so orrery.json
        // gained three bodies, each with its own orbit, stock and prices -- v4504's field, for three bodies. Measured on this tree by dropping the three: the hash goes back to fa9b80eb.
        Object.freeze({ version: "v4898", commit: "ship", hash: "d4d55077", file: "orrery.json",
            field: "bodies", bodiesTouched: 3,
            cause: "vendor/hemibrain, vendor/zebrafish and vendor/zebrafish-vestibular, the connectome and article data the fish and fly submarine pilots read, are three new BODIES with their own orbits, stock and prices -- v4504's field, for three bodies. " +
                   "Only the circuit commands, trainers and their gates depend on them (zebrafish-vestibular on none)",
            control: "on today's tree, dropping hemibrain, zebrafish and zebrafish-vestibular together gives fa9b80eb, the key of the move above" }),
        // v4905 -- ONE NEW FILE IN ONE BODY: vendor/zebrafish-vestibular gained the article's Source Data workbook (41467_2022_32824_MOESM11_SourceData.xlsx, 86,497 bytes), so its `files` list went from four entries to five and its cargo,
        // at max(1, bytes/4096) per file, grew by one file's worth -- v4416's mechanism, for one body. MEASURED here (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks) and not read off the diff.
        Object.freeze({ version: "v4905", commit: "ship", hash: "d10dceab", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "vendor/zebrafish-vestibular, the paper-only supplementary files, gained the article's Source Data workbook: its `files` list grew by one entry (86,497 bytes) and PROVENANCE.md grew from 13,054 to 14,279 bytes. " +
                   "v4416's mechanism a fifth time, from an ordinary vendoring commit. Its top-level `bytes` moved too (2,491,929 to 2,579,651) and reaches nothing, as recorded",
            control: "on today's tree, dropping ONLY the workbook's entry from `files` gives d4d55077 -- exactly the previous key -- and putting back only `bytes` or only PROVENANCE.md's size leaves d10dceab" }),
        // 2026-11-03 (unnumbered) -- ONE REBUILT FILE IN ONE BODY: the spinning body's build (5fed473f) rebuilt vendor/box3d/box3d.wasm with four new shim exports, 829,117 to 830,021
        // bytes, and its cargo at max(1, round(bytes/4096)) went from 202 to 203 -- v4416's mechanism, for one body. The bake was left behind at that commit (orrerySeed and orreryView
        // went red, unseen until a baseline run two rounds later) and is made here. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks), not read off the diff.
        Object.freeze({ version: "unnumbered, 2026-11-03", commit: "5fed473f", hash: "f51215a5", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "vendor/box3d/box3d.wasm rebuilt from box3d v0.1.0 with four new exports (angular velocity, damping, inertia), 829,117 to 830,021 bytes, so its cargo went from 202 to 203; " +
                   "PROVENANCE.md grew from 2,106 to 3,414 bytes and stays at one ton. Its top-level `bytes` moved too (1,082,363 to 1,084,575) and reaches nothing, as recorded",
            control: "on today's tree, putting back ONLY box3d.wasm's size gives d10dceab -- exactly the previous key -- and putting back only PROVENANCE.md's size or only `bytes` leaves f51215a5" }),
        // v4933 -- FOUR BODIES' FILE LISTS, ONE OF THEM A NEW BODY. The fly pathways line baked more files into hemibrain (hemibrain-cx-steering.json) and male-cns (twelve circuit and position files) and zebrafish, and the SMAA pass vendored vendor/smaa
        // (smaaLookup.mjs: a new body, so also a new `arrived`). MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks), not read off the diff.
        Object.freeze({ version: "v4933", commit: "ca358ce1", hash: "75d804b9", file: "orrery.json",
            field: "files", bodiesTouched: 4,
            cause: "hemibrain, male-cns and zebrafish gained data files (stockOfFiles turns every file into cargo at max(1, round(bytes / 4096))) and vendor/smaa arrived as a new body with its own files and arrival date; " +
                   "`sha` and a body's top-level `bytes` reach nothing, as recorded",
            control: "on today's tree, main's bake with ONLY hemibrain's current form gives 5e9fa610, only male-cns's 6a6ad5a4, only smaa's 5455f533 and only zebrafish's fde3cee0; putting each one back into today's gives eac8bd5a, faadafb1, caf8f577 and 6a0eee99 -- none is the previous key f51215a5, so all four move it together" }),
        // v4936 -- TWO BODIES, ONE OF THEM NEW. The fly line shipped in the publish merge baked three more circuit files into vendor/male-cns (the ring neurons onto the compass neurons, the mushroom body,
        // the projection neurons onto the Kenyon cells), and vendor/santon2025 (Santon et al. 2025's crab treadmill data) arrived as a new body with its own files and arrival date. MEASURED (world/orrery.mjs
        // through makeGitEconomy, seed 7, 400 ticks, against the committed v4935 bake), not read off the diff.
        Object.freeze({ version: "v4936", commit: "ship", hash: "d4ce9a58", file: "orrery.json",
            field: "files", bodiesTouched: 2,
            cause: "male-cns gained three baked circuit files (cargo at max(1, round(bytes / 4096)) each) and santon2025 arrived as a new body with its files and arrival date; smaa's `files` and `bytes` moved too " +
                   "(its LICENSE is PlayCanvas's file again and SMAA's notice moved into PROVENANCE.md) and reach nothing, as `bytes` never has",
            control: "on the v4935 bake (75d804b9), ONLY today's male-cns gives 96d4da60 and ONLY santon2025 added gives bff892fc; putting male-cns's v4935 form back into today's gives bff892fc and taking santon2025 out gives 96d4da60 -- " +
                     "so the two move it together; ONLY today's smaa gives 75d804b9 and putting smaa's v4935 form back into today's leaves d4ce9a58" }),
        // v4937 -- ONE BODY. claude/code-review-nr3a0i's fly Parts baked seven more files into vendor/male-cns (the eye lattice's landmarks, the Giant Fiber's inhibition and
        // input signs, LPLC2's lobula-plate subfields and LPi inputs on both sides), 22 -> 29 files. That branch re-baked orrery.json and did not re-take this key, so it
        // arrived red. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks, against the committed v4936 bake), not read off the diff.
        Object.freeze({ version: "v4937", commit: "ship", hash: "d16a5b3f", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "male-cns gained seven baked data files (cargo at max(1, round(bytes / 4096)) each); its `bytes` moved too (8,137,530 to 10,112,699) and reaches nothing, as recorded",
            control: "on the v4936 bake (d4ce9a58), ONLY today's male-cns gives d16a5b3f, and putting male-cns's v4936 form back into today's gives d4ce9a58; no other body changed" }),
        // v4939 -- THREE BODIES, TWO OF THEM NEW. The publish merge baked one more file into vendor/male-cns (lc-inhibition.json, 29 -> 30 files) and the garden lift vendored
        // vendor/atlantis (21 files) and vendor/abyssal-garden (13 files) as new bodies, each arriving 2026-12-05. vendor/vonreyn2017 came and went inside the round and is in neither bake.
        // MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks, against main's committed v4937 bake), not read off the diff; found by afterVerdict, past a SHIP verdict, as step 4b exists to.
        Object.freeze({ version: "v4939", commit: "ship", hash: "48b761e9", file: "orrery.json",
            field: "files", bodiesTouched: 3,
            cause: "male-cns gained one baked data file (cargo at max(1, round(bytes / 4096))) and atlantis and abyssal-garden arrived as new bodies with their files and arrival dates; male-cns's `bytes` moved too and reaches nothing, as recorded",
            control: "on the v4937 bake (d16a5b3f), ONLY today's male-cns gives 25d618e0, ONLY atlantis added 80c9dba6 and ONLY abyssal-garden added 2b2bed94; on today's, male-cns's v4937 form gives c02484af, " +
                     "taking out atlantis 89892c54, abyssal-garden 0518c885 and both 25d618e0 -- none is the previous key, so all three move it together" }),
        // v4942 -- ONE BODY, MY OWN LINE'S. claude/code-review-nr3a0i's Round 5 (fly-left-reconstruction-check) and T4/T5 status check (Parts 129/130) baked two more files
        // into vendor/male-cns, 30 -> 32. That branch re-baked orrery.json (c1f296e8, 5d2bbaba) and did not re-take this key -- v4937's miss, made again by the same line --
        // so afterVerdict found it red past a SHIP verdict. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks, against main's committed v4939 bake), not read off the diff.
        Object.freeze({ version: "v4942", commit: "ship", hash: "218d821e", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "male-cns gained two baked data files, lplc2-reconstruction.json (252,535 bytes) and t4t5-status.json (174,596), cargo at max(1, round(bytes / 4096)) each; its `bytes` and PROVENANCE.md's size " +
                   "moved too (31,444 -> 33,582, 8 tons either way) and reach nothing, as recorded",
            control: "on main's v4939 bake (48b761e9), ONLY today's male-cns gives 218d821e and putting male-cns's v4939 form back into today's gives 48b761e9; ONLY lplc2-reconstruction.json added gives e1345ec3, " +
                     "ONLY t4t5-status.json 4703e63d, and ONLY the two size changes 48b761e9 -- so the two files move it together and nothing else does; no other body differs from main" }),
        // v4947 -- ONE BODY, NEW. vendor/drerup2025 (Drerup et al. 2025's crab after-effect data, the stealth line's round 103) arrived as a new body with its files and arrival date, and reached orrery.json at
        // v4947's re-bake. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks, against main's committed v4942 bake), not read off the diff; found by the v4947 ship verdict's phase 2.
        Object.freeze({ version: "v4947", commit: "ship", hash: "56084ece", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "drerup2025 arrived as a new body (two CSVs and a README) with its files and arrival date; santon2025's `files` and `bytes` moved too (its PROVENANCE.md grew, 1,490 -> 1,623 bytes) and reach nothing, as `bytes` never has",
            control: "on main's v4942 bake (218d821e), ONLY drerup2025 added gives 56084ece and taking drerup2025 out of today's gives 218d821e; ONLY today's santon2025 gives 218d821e and putting santon2025's v4942 form back into today's leaves 56084ece -- so the arrival moves it and nothing else does" }),
        // v4950 -- TWO BODIES, BOTH NEW. vendor/hyparquet and vendor/hyparquet-compressors (the fly-brain branch's loader for the FlyWire parquet files) arrived as new bodies with their files and arrival dates, and
        // reached orrery.json at that branch's re-bake; the key was not re-taken. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks, against main's committed v4949 bake, 33 bodies, whose key is
        // 56084ece), not read off the diff; found by afterVerdict, past a SHIP verdict, as step 4b exists to.
        Object.freeze({ version: "v4950", commit: "ship", hash: "2cae9e6e", file: "orrery.json",
            field: "arrived", bodiesTouched: 2,
            cause: "hyparquet and hyparquet-compressors arrived as new bodies (35 now, 33 on main) with their files and arrival dates; no body present on both sides differs in any field",
            control: "on main's v4949 bake (56084ece), ONLY hyparquet added gives ba49743e and ONLY hyparquet-compressors added gives 1c82e1b9; on today's, taking out ONLY hyparquet gives 1c82e1b9, ONLY hyparquet-compressors ba49743e and both 56084ece -- " +
                     "so the two arrivals move it together and nothing else does" }),
        // v4951 -- TWO BODIES, BOTH NEW. vendor/nightglass-afterstrike (123 files) and vendor/openultron (5 files) arrived with the v4951 ship's branch merges as new bodies, each arriving 2026-12-21,
        // and reached orrery.json at the ship's re-bake; the key was not re-taken. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks, against main's committed v4950 bake, 35 bodies, whose
        // key is 2cae9e6e), not read off the diff; found by afterVerdict, past a SHIP verdict, as step 4b exists to.
        Object.freeze({ version: "v4951", commit: "ship", hash: "6775c558", file: "orrery.json",
            field: "arrived", bodiesTouched: 2,
            cause: "nightglass-afterstrike and openultron arrived as new bodies (37 now, 35 on main) with their files and arrival dates; no body present on both sides differs in any field",
            control: "on main's v4950 bake (2cae9e6e), ONLY nightglass-afterstrike added gives ef7a5157 and ONLY openultron added gives 8286c92a; on today's, taking out ONLY nightglass-afterstrike gives 8286c92a, " +
                     "ONLY openultron ef7a5157 and both 2cae9e6e -- so the two arrivals move it together and nothing else does" }),
        // 2026-12-22 -- TWO BODIES, BOTH NEW. vendor/handcraft (7 files) and vendor/emotes (4 files) arrived for finger-layer.html, in one commit, and orrery.json was re-baked with them; the key is re-taken in
        // the same round. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks, against main's committed v4951 bake, 37 bodies, whose key is 6775c558), not read off the diff.
        Object.freeze({ version: "unnumbered, 2026-12-22", commit: "a6582129", hash: "308a4ead", file: "orrery.json",
            field: "arrived", bodiesTouched: 2,
            cause: "handcraft and emotes arrived as new bodies (39 now, 37 on main) with their files and arrival dates; no body present on both sides differs in any field",
            control: "on main's v4951 bake (6775c558), ONLY handcraft added gives 08bc8475 and ONLY emotes added gives dffd34f6; on today's, taking out ONLY handcraft gives dffd34f6, " +
                     "ONLY emotes 08bc8475 and both 6775c558 -- so the two arrivals move it together and nothing else does" }),
        // 2026-12-23 -- ONE BODY, NEW. vendor/visi (24 files, the server.html avatar choice "visi") arrived 2026-12-23. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks,
        // against the v4951 bake, 37 bodies, whose key is 6775c558), not read off the diff. Dated rather than numbered: this line does not choose version numbers.
        Object.freeze({ version: "2026-12-23", commit: "20db0480", hash: "86d7cce7", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "visi arrived as a new body (38 now, 37 at v4951) with its files and arrival date; no body present on both sides differs in any field",
            control: "taking ONLY visi out of today's bake gives 6775c558, v4951's key, and the other 37 bodies are identical on both sides -- so the arrival moves it and nothing else does" }),
        // 2026-12-23 -- THE TWO BRANCHES MERGED. The two entries above were each measured on their own branch against v4951's bake; the merged bake has all three arrivals (40 bodies).
        Object.freeze({ version: "2026-12-23, the merge", commit: "20db0480", hash: "1298f5e5", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "visi (from claude/busy-wozniak-3g5zgb) joins handcraft and emotes (from claude/tier-2-keys-patch-4lwhzk): 40 bodies; no body present on both sides differs in any field",
            control: "measured with the merged bake (seed 7, 400 ticks): taking out ONLY visi gives 308a4ead and taking out handcraft and emotes gives 86d7cce7, the two branches' own keys; ONLY handcraft out gives e25a41ae, ONLY emotes 21bec53d, all three 6775c558, v4951's" }),
        // 2026-12-23 -- the same merge, re-baked: vendor/male-cns's three new data files (claude/swek-engine-upgrade-ugijhw's fly-day stages 7 and 12a, whose branch did not re-bake the orrery).
        Object.freeze({ version: "2026-12-23, the merge re-baked", commit: "4694f68ad", hash: "f252c01d", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "male-cns gained three data files (lc4-direction-circuit.json, ear-circuit.json, jo-outputs.json) and its PROVENANCE.md grew, 33,582 to 39,267 bytes, cargo at max(1, round(bytes / 4096)) each; its `bytes` moved too and reaches nothing, as recorded",
            control: "with the three files out AND PROVENANCE.md at its old size the key is 1298f5e5 again; the files out alone gives bd90d2f4, the old PROVENANCE.md alone 669cde02, and the body's `bytes` put back changes nothing (f252c01d)" }),
        // 2026-12-24 -- vendor/three gained the one addon that Spark imports (jsm/postprocessing/Pass.js), without which splat_viewer.html could not start.
        Object.freeze({ version: "2026-12-24, three's Pass.js", commit: "fa3fe589f", hash: "f2c5d127", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "three gained jsm/postprocessing/Pass.js (4,218 bytes, cargo 1); its PROVENANCE.txt grew, 15,888 to 16,371 bytes, which is cargo 4 before and after, and its `bytes` moved and reaches nothing, as recorded",
            control: "ONLY Pass.js out of today's bake gives f252c01d, v4952's key; PROVENANCE.txt at its old size alone, and `bytes` put back alone, each leave f2c5d127; the other 39 bodies are identical on both sides" }),
        // 2026-12-24 -- ONE BODY, NEW. vendor/flybody (4 files, the published fruit fly, the body of the server.html avatar choice "flyreal") arrived 2026-12-24. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7,
        // 400 ticks, against the bake before it, 40 bodies, whose key is f252c01d), not read off the diff.
        Object.freeze({ version: "2026-12-24, flybody", commit: "622f38731", hash: "b13f1cb9", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "flybody arrived as a new body (41 now, 40 before) with its files and arrival date; no body present on both sides differs in any field",
            control: "taking ONLY flybody out of today's bake gives f252c01d, the key before it, ONLY flybody added to the bake before gives b13f1cb9, and the other 40 bodies are identical on both sides -- so the arrival moves it and nothing else does" }),
        // 2026-12-26 -- EVERY OPEN BRANCH MERGED FOR ONE PUBLISH. The two entries above were each measured on their own branch against v4952's bake; the merged bake has both, two more arrivals and four more files of
        // male-cns, whose branch did not re-bake the orrery. MEASURED (world/orrery.mjs through makeGitEconomy, seed 7, 400 ticks, against v4952's bake, 40 bodies, whose key is f252c01d), not read off the diff.
        Object.freeze({ version: "2026-12-26, the merge of every open branch", commit: "e0d9e9c45", hash: "f397873a", file: "orrery.json",
            field: "arrived", bodiesTouched: 5,
            cause: "flybody, plume and papers-stage17 arrived as new bodies (43 now, 40 at v4952); male-cns gained gf-two-step.json, gf-outputs.json, wind-outputs.json and taste-circuit.json; three gained its Pass.js; every other body is v4952's in every field",
            control: "on the merged bake, ONLY flybody out gives 81d04ffc, ONLY plume 5492f3fa, ONLY papers-stage17 2e157fe6, all three 0b5abef1; ONLY male-cns at v4952's gives dbf22161, ONLY three 81e0df51; with all five undone it is f252c01d, v4952's, with Pass.js alone left " +
                     "f2c5d127 and with flybody alone left b13f1cb9, the two branches' own keys -- so these five move it together and nothing else does" }),
        // 2026-12-29 -- ONE BODY, NEW: vendor/opencities (6 files, the loader behind bomber-city.html). It was re-baked into orrery.json that day and this key was forgotten until later the same day. MEASURED as above, against v4953's bake (43 bodies, f397873a).
        Object.freeze({ version: "2026-12-29, opencities", commit: "87e61bd77", hash: "bd2d29da", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "opencities arrived as a new body (44 now, 43 before) with its files and arrival date; no body present on both sides differs in any field",
            control: "taking ONLY opencities out of today's bake gives f397873a, the key before it, and the other 43 bodies are identical on both sides -- so the arrival moves it and nothing else does" }),
        // 2026-12-29 -- THE CHATS' WORK MERGED FOR A TEST VERSION: one more body, and four more files of one that was there. MEASURED as above, against the same v4953 bake (43 bodies, f397873a).
        Object.freeze({ version: "2026-12-29, the chats' work merged", commit: "ec1c2322f", hash: "dabab6fd", file: "orrery.json",
            field: "arrived", bodiesTouched: 2,
            cause: "firing-order arrived as a new body (45 now, 44 with opencities alone) and flybody gained the pictures made from it (8 files, 4 before); every other body is identical",
            control: "on the merged bake, ONLY firing-order out gives 011ea84e, ONLY flybody as it was 4affb14f, ONLY opencities out 7d1ade0f; all three undone it is f397873a, v4953's, and with opencities alone left bd2d29da, the entry above -- so these move it and nothing else does" }),
        // 2026-12-30 -- ONE FILE, in a body that was there: the fly's sugar circuit (the meal in its day). MEASURED as above, against the bake before it (45 bodies, dabab6fd).
        Object.freeze({ version: "2026-12-30, the fly's meal", commit: "9b9158758", hash: "ff5cab07", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "male-cns gained sugar-circuit.json (40 files, 39 before); no other body differs in any field",
            control: "on today's bake, ONLY sugar-circuit.json out of male-cns gives dabab6fd, the key before it, and male-cns whole as it was gives the same -- so the file moves it and nothing else does" }),
        // 2026-12-31 -- ONE BODY, NEW: vendor/astrobotany (the alien plants of Avatar Town). MEASURED as above, against v4955's bake (45 bodies, ff5cab07).
        Object.freeze({ version: "2026-12-31, astrobotany", commit: "6a7e67082", hash: "56563a27", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "astrobotany arrived as a new body (46 now, 45 before) with its files and arrival date; no body present on both sides differs in any field",
            control: "taking ONLY astrobotany out of today's bake gives ff5cab07, the key before it, ONLY astrobotany added to the bake before gives 56563a27, and the other 45 bodies are identical on both sides -- so the arrival moves it and nothing else does" }),
        // 2027-01-01 -- ONE FILE, in the same body: what feeds the looming cells' inputs (fly Part 207). MEASURED as above, against the bake before it (45 bodies, ff5cab07).
        Object.freeze({ version: "2027-01-01, fly Part 207", commit: "b9493ab7e", hash: "fb34ecd9", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "male-cns gained lplc2-drives.json (41 files, 40 before); no other body differs in any field",
            control: "on the bake before astrobotany came (45 bodies) it was bf016f76 with the file and ff5cab07 without; taken again with astrobotany there, when the chats' work was joined: fb34ecd9 with it, 56563a27, the key before it, without -- so the file moves it and nothing else does" }),
        // 2027-01-01, the chats' work joined for v4956 -- FOUR FILES, in the same body: A Day in the Life's song and clock. MEASURED as above.
        Object.freeze({ version: "2027-01-01, the day's song and clock", commit: "f31ef30af", hash: "f94bc49c", file: "orrery.json",
            field: "files", bodiesTouched: 1,
            cause: "male-cns gained song-circuit.json, song-cut.json, clock-circuit.json and readout-cells.json (45 files, 41 before); no other body differs in any field",
            control: "on today's bake, those four out of male-cns give fb34ecd9, the key before it; male-cns whole as v4955 had it gives 56563a27, the key with astrobotany alone; and without astrobotany as well, ff5cab07, v4955's -- so the files move it and nothing else does" }),
        // 2027-01-02 -- ONE BODY, NEW: vendor/cloud-lab (the towns' real clouds). MEASURED as above, against the bake before it (46 bodies, f94bc49c).
        Object.freeze({ version: "2027-01-02, cloud-lab", commit: "7304fd5b5", hash: "6e8ce34e", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "cloud-lab arrived as a new body (47 now, 46 before) with its files and arrival date; no body present on both sides differs in any field",
            control: "taking ONLY cloud-lab out of today's bake gives f94bc49c, the key before it, ONLY cloud-lab added to the bake before gives 6e8ce34e, and the other 46 bodies are identical on both sides -- so the arrival moves it and nothing else does" }),
        // 2027-01-02, later -- ONE BODY, NEW: vendor/procthreetree (the towns' real trees). MEASURED as above, against the bake before it (47 bodies, 6e8ce34e).
        Object.freeze({ version: "2027-01-02, procthreetree", commit: "740a8f8aa", hash: "bd4b123d", file: "orrery.json",
            field: "arrived", bodiesTouched: 1,
            cause: "procthreetree arrived as a new body (48 now, 47 before) with its files and arrival date; no body present on both sides differs in any field",
            control: "taking ONLY procthreetree out of today's bake gives 6e8ce34e, the key before it, ONLY procthreetree added to the bake before gives bd4b123d, and the other 47 bodies are identical on both sides -- so the arrival moves it and nothing else does" }),
    ]),
    current: "bd4b123d",
    // *** MEASURED AND NEGATIVE, AND IT CORRECTS MY OWN FIRST WRITING OF THE ENTRY ABOVE. *** The re-bake's
    // diff moved TWO fields on 16 bodies each, `arrived` and `sha`, and I wrote "arrived + sha" into this
    // record straight off that diff -- the exact mistake bytesDoNotReachTheEconomy exists to record, made
    // again in the same file four moves later. `sha` reaches NOTHING: each of the 18 bodies' sha set to
    // forty zeros in turn, one at a time, and the hash never moved. A DIFF NAMES WHAT CHANGED, NOT WHAT
    // COUNTED, and the only way to tell them apart is to run it.
    shaDoesNotReachTheEconomy: Object.freeze({ bodiesTried: 48, movedTheHash: 0,
        note: "against `arrived`, the same probe on the same 22 bodies: 22 of 22 moved the hash. 18 at " +
              "v4534; xatlas made it 19 at v4560; draco-encoder made it 20 at v4535; male-cns and mikktspace " +
              "made it 22 at v4778; three-webgpu-r185 made it 23 at v4819; web-ocean made it 24 at v4880; snowflow made it 25 at v4895 and hemibrain, zebrafish and zebrafish-vestibular made it 28 at v4898 and smaa made it 29 at v4933 and santon2025 made it 30 at v4936 and atlantis and abyssal-garden made it 32 at v4939 and drerup2025 made it 33 at v4947 and hyparquet and hyparquet-compressors made it 35 at v4950 and nightglass-afterstrike and openultron made it 37 at v4951 and handcraft and emotes made it 39 on 2026-12-22 and visi made it 40 on 2026-12-23 and flybody made it 41 on 2026-12-24 and plume and papers-stage17 made it 43 on 2026-12-26 and opencities made it 44 on 2026-12-29 and firing-order made it 45 the same day and astrobotany made it 46 on 2026-12-31 and cloud-lab made it 47 on 2027-01-02 and procthreetree made it 48 the same day, and the probe is re-run rather than the count adjusted" }),
    // WHY THE 2026-09-07 DRIFT SHIPPED ANYWAY, read from tools/ship/sweep-timings.json rather than argued:
    // the gate is over the ship-time budget, so quickSweep does not run it, so its recorded verdict is a
    // snapshot of a tree that no longer exists. The RELATION (gate slower than budget) is asserted live in
    // universeWire-selfcheck; the readings below are the observation that prompted it, dated, not asserted.
    unseenBecause: Object.freeze({
        gate: "tools/ship/universeWire-selfcheck.mjs", observedMs: 7071, budgetMs: 3000,
        recordedCode: 0, recordedAt: "unknown -- before v4408", capturedAt: "2026-09-07T16:57:55.695Z",
        roundsShippedPast: 17, versionedShipsPast: 3,   // 13afafec..f5ab4c4d on main, first-parent; v4531-v4533
        note: "v4460's repair made this gate ABLE to fail and it did fail; nothing ran it. The stale-green " +
              "species sweepCoverage counted 371 of, arriving in the gate that documents key drift.",
    }),
    // MEASURED AND NEGATIVE, kept because it is what corrected this record: `bytes` (and so `radius`) do not
    // reach the economy. 964 bytes added to each of the 15 bodies in turn, one at a time: the hash never moved.
    bytesDoNotReachTheEconomy: Object.freeze({ bodiesTried: 25, movedTheHash: 0,
        note: "radiusFor(bytes) sets a body's drawn size and nothing the economy integrates. 15 at v4460; " +
              "every arrival since (kenney-city/-racing, morphicons, xatlas, draco-encoder, and at v4778 " +
              "male-cns and mikktspace, and at v4819 three-webgpu-r185) also defines `bytes`, so re-run against today's 23 bodies rather " +
              "than left at the old count" }),
    staleFor: 42,             // shipped changelog entries strictly after v4416 up to v4459, COUNTED not subtracted
    // The gate reads the file and compares. Writing is behind --write, and the default mode is asserted to
    // have left the bytes alone -- v3698's rule, the one claimCheck states about itself: A LOOP THAT BOTH
    // WRITES THE RECORD AND GRADES IT CAN MARK ITS OWN WORK PASSED.
    writeIsExplicit: "node tools/ship/universeWire-selfcheck.mjs --write",
    notClaimed: "that df581d2d is right on any engine but this one. It is Node/V8 here, and the cross-engine " +
                "answer is still a person on Firefox or Safari reading the page's line -- unchanged from " +
                "v4316. What changed is that the file they read is now the COMMITTED key rather than one " +
                "this gate wrote a second earlier.",
});
export function hashKey(makeEconomy, { seed = 7, ticks = 400, dt = 0.25, today = KEY_TODAY } = {}) {
    const e = makeEconomy(seed, today);
    for (let i = 0; i < ticks; i++) e.step(dt);
    return { seed, ticks, dt, today, hash: e.hash(), tick: e.tick };
}
/** Compare a browser's key against the recorded one: the verdict a person reads. */
export function compareKey(mine, expected) {
    if (!expected) return { verdict: "NO KEY", detail: "no tools/ship/universe-hash-expected.json to compare with -- run node tools/ship/universeWire-selfcheck.mjs first" };
    if (expected.seed !== mine.seed || expected.ticks !== mine.ticks || expected.dt !== mine.dt || (expected.today || KEY_TODAY) !== (mine.today || KEY_TODAY)) return { verdict: "DIFFERENT QUESTION", detail: `the key is seed ${expected.seed}, ${expected.ticks} ticks at ${expected.dt}, the sky of ${expected.today || KEY_TODAY}; this ran seed ${mine.seed}, ${mine.ticks} at ${mine.dt}, the sky of ${mine.today || KEY_TODAY}` };
    return mine.hash === expected.hash ? { verdict: "AGREES", detail: `hash ${mine.hash} at tick ${mine.ticks}, the same as ${expected.engine || "the recorded engine"}` }
                                       : { verdict: "DIFFERS", detail: `hash ${mine.hash} here, ${expected.hash} on ${expected.engine || "the recorded engine"} -- an integer in the sim moved differently on this engine; paste this into a round` };
}
