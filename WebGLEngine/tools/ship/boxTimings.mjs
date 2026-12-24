// WebGLEngine/tools/ship/boxTimings.mjs -- v4679
//
// *** THE CROSS-BOX FALLBACK WRITES A FILE NOBODY READS. ***
//
// v4647 made sweep-timings.json refuse a foreign write, correctly, and for the reason the refusal states:
// "two machines' runtimes in one set of fields is not a record, it is whichever ran last". A foreign box is
// redirected to tools/ship/sweep-timings.local.json instead.
//
// THAT FILE WAS WRITTEN AND NEVER READ. Before this round `LOCAL_TIMINGS` occurred six times in the tree: its
// definition, one default parameter in timingsTarget, and four assertions in two gates that check the
// FILENAME and the ROUTING DECISION. Nothing consulted its contents.
//
// MEASURED CONSEQUENCE, from the rig's own v4667 verify:
//
//     [sweep] NOT writing tools/ship/sweep-timings.json: the record belongs to linux-x64-4c-16096mb-142c0d
//             and this box is win32-x64-12c-32678mb-b70b27 -- writing sweep-timings.local.json instead
//     [verify] NOTE: the membership list came from linux-x64-4c-16096mb-142c0d, not this box. 91 of the 1409
//              gates it named are over the 3000 ms budget HERE
//
// The rig produced 1,409 of its own readings, wrote them to the dead file, selected its gates from a cloud
// container's numbers, and discarded what it had measured. Every sweep it has ever run did this.
//
// *** AND THE SHARED RECORD IS NOW UNWRITABLE BY ANYONE. *** Its host is a LINUX 4-core container. The rig can
// never claim it; the container that could is ephemeral and gone, and a new one hashes differently because
// boxId() includes an md5 of the CPU model and the pool draws different Xeons. So every round that adds a gate
// leaves recordDrift's "sweep timings" row red, permanently, with no action that can clear it.
//
// *** THE REPAIR IS TO SEPARATE TWO QUESTIONS THAT HAVE BEEN ONE. ***
//
//   COVERAGE -- "has this gate ever been timed, anywhere?" A gate with no reading on any box is genuinely
//               unmeasured, and that is what a staleness check is for. ANY box's record answers it, so the
//               question must NOT be host-scoped.
//   COST     -- "what does this gate cost ON THIS BOX?" Only this box's record answers it, and a foreign
//               reading is not an answer; it is the thing hostScale exists to absorb.
//
// Conflating them is why a correct refusal produced a permanently red row: the check asked the COVERAGE
// question of a COST-scoped record.
//
// WHAT THIS ROUND CHANGES: coverage only, and the filename a foreign box writes. THE BUDGET READERS ARE NOT
// TOUCHED -- quickSweep's costOf, sweepCoverage, recordInputs and mechanical all still read the shared file,
// which on the rig still means a foreign box's numbers. That is the larger half, it changes WHICH GATES THE
// SWEEP RUNS, and quickSweep.mjs's own v4647 note already calls it "a different round with a different risk".
// It is task #87 and it is not pretended to be done here.
//
// AND THE OVERLAP IS NAMED RATHER THAN DISCOVERED LATER: origin/claude/v4672-relative-budget solves a
// DIFFERENT defect in this area -- it divides a reading by the measured scale of the capture pass, so a gate
// evicted because the hour was slow is readmitted ("the gate was not slow, the hour was"). It does not address
// an unwritable record or an unread file, and it touches quickSweep.mjs where this touches a new module. If
// both land, the cost half should be built on ITS scale machinery rather than a second copy.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { boxId, canonicalId } from "./hostScale.mjs";
import { parseArgs, refusalLines } from "./cliArgs.mjs";

export const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The three names this module knows. `legacy` is the single-name file v4647 wrote and is still READ, so the
 *  rig's existing measurements are not orphaned by the rename to a per-box name. */
export const FILES = Object.freeze({
    shared: "tools/ship/sweep-timings.json",
    legacy: "tools/ship/sweep-timings.local.json",
    /** Named BY BOX so two machines cannot fight over one filename -- v4647's argument about FIELDS, applied
     *  one level up to FILES. A box that writes its own name can never overwrite another's readings. */
    perBox: (id = boxId()) => `tools/ship/sweep-timings.${id}.json`,
});

/** Every timings record present in the tree, shared first, each carrying the host that wrote it. */
// v4839 -- `committed: true` leaves out FILES.legacy, the one record .gitignore carries: the records a FRESH CLONE has.
// v4834 shipped a gate whose only reading was in this box's sweep-timings.local.json; recordDrift's coverage read the
// union and passed here, and the rig's clone -- which has no such file -- stopped at the drift pre-flight. A question a
// clone will be asked is answered from what the clone will hold.
export function records(root = ENG, { committed = false } = {}) {
    const out = [];
    const push = (rel, kind) => {
        try {
            const j = JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
            if (j && j.timings) out.push({ file: rel, kind, host: j.host || null, rec: j });
        } catch { /* absent or unreadable: a box with no record simply has none, which is not an error */ }
    };
    push(FILES.shared, "shared");
    if (!committed) push(FILES.legacy, "legacy");
    let names = [];
    try { names = fs.readdirSync(path.join(root, "tools", "ship")); } catch {}
    for (const n of names.sort()) {
        if (!/^sweep-timings\..+\.json$/.test(n) || n === "sweep-timings.local.json") continue;
        push("tools/ship/" + n, "per-box");
    }
    return out;
}

/**
 * *** THE COVERAGE QUESTION: which gates have a reading on ANY box, and whose. ***
 * `mine` is per entry, so a caller can tell a local measurement from a foreign one WITHOUT being forced to
 * pick -- the distinction v4647's refusal is about, kept rather than collapsed into one number.
 */
export function coverage(root = ENG, { id = boxId(), committed = false } = {}) {
    return coverageOf(records(root, { committed }), { id });
}

/**
 * The same question over records HANDED IN rather than read off disk.
 *
 * *** THIS SPLIT EXISTS BECAUSE THE FIRST VERSION BROKE recordDrift'S OWN SABOTAGES. *** That gate injects a
 * timings record missing a stamp, or missing a reading, and asserts the staleness check notices. Routing the
 * check through a function that reads the REAL FILES made the fixture unreachable: two sabotage rows went red
 * and the check could no longer be driven at all. A staleness check nothing can falsify is a worse defect than
 * the unclearable ratchet this round set out to fix, and the gate caught it on the first run.
 */
export function coverageOf(recs, { id = boxId() } = {}) {
    const by = new Map();
    for (const r of recs) {
        const host = r.host || "(unclaimed)";
        const mine = canonicalId(host) === id;   // v4819: a record naming this box in v4796's megabyte form is this box's
        for (const [gate, ms] of Object.entries(r.rec.timings || {})) {
            if (typeof ms !== "number") continue;
            const prev = by.get(gate);
            // This box's own reading wins when there is one; otherwise the first record carrying the gate.
            if (prev && !(mine && !prev.mine)) continue;
            by.set(gate, { gate, ms, mine, host, from: r.file,
                           at: (r.rec.at || {})[gate] || null, kind: (r.rec.kinds || {})[gate] || null });
        }
    }
    const vals = [...by.values()];
    return {
        thisBox: id,
        records: recs.map((r) => ({ file: r.file, kind: r.kind, host: r.host,
                                    entries: Object.keys(r.rec.timings || {}).length })),
        entries: by,
        covered: (gate) => by.has(gate),
        localCount: vals.filter((e) => e.mine).length,
        foreignCount: vals.filter((e) => !e.mine).length,
    };
}

/**
 * *** THE WRITER A ROUND THAT ADDS A GATE NEEDS. *** Times the named gates ON THIS BOX and merges them into
 * this box's own record. Serial on purpose: a contended sample and an uncontended one are different
 * quantities -- which is why the shared record carries `kinds` at all -- and these are filed as `alone`.
 *
 * A gate killed at the cap is recorded as `capped` with the cap as its ms: a FLOOR, not a runtime, and never
 * silently dropped, because a missing entry and a slow gate are the two things this whole file keeps apart.
 */
export function recordLocal(gates, { root = ENG, id = boxId(), capMs = 200000, run = null, now = null } = {}) {
    const rel = FILES.perBox(id);
    const abs = path.join(root, rel);
    let rec = null;
    try { const j = JSON.parse(fs.readFileSync(abs, "utf8")); if (j && j.timings) rec = j; } catch {}
    if (!rec) rec = { host: id, note: "", captured: null, timings: {}, at: {}, kinds: {}, codes: {} };
    rec.host = id;
    rec.note = "THIS BOX'S OWN gate runtimes, written by tools/ship/boxTimings.mjs. The shared " +
        "sweep-timings.json is host-claimed and a foreign box cannot write it (v4647, and that refusal is " +
        "right); this is how a box records what IT measured without overwriting another machine's numbers. " +
        "`kinds` says which quantity each ms is, as in the shared record: `alone` is an uncontended serial " +
        "reading, `capped` is a FLOOR and not a runtime. Read for COVERAGE -- has this gate ever been timed " +
        "-- and NOT for the ship-time budget, which still reads the shared file. See task #87. `serialRing` " +
        "holds the last three alone readings; recordReach's margin row reads it on a box that does not own the " +
        "shared record, because that row asks what a gate costs HERE and nothing here can refresh another box's ring.";
    const stamp = now || new Date().toISOString();
    rec.captured = stamp;
    const wrote = [];
    for (const g of gates) {
        const t0 = Date.now();
        const r = run ? run(g, capMs)
                      : spawnSync(process.execPath, [g], { cwd: root, timeout: capMs, stdio: "ignore" });
        const ms = Date.now() - t0;
        const capped = !!(r && (r.signal || r.error?.code === "ETIMEDOUT"));   // 2026-12-23: a gate that catches the stop leaves by its own exit code, with no signal; three runs cut at 200 s were filed as `alone`
        rec.timings[g] = ms;
        rec.at[g] = stamp;
        rec.kinds[g] = capped ? "capped" : "alone";
        rec.codes[g] = capped ? null : (r && typeof r.status === "number" ? r.status : null);
        // v4781 -- and the last three ALONE readings, as the shared record keeps them (quickSweep's SERIAL_RING): one
        // reading is an hour, not a property. A capped run is a floor, so it never enters the ring.
        if (!capped) { rec.serialRing = rec.serialRing || {}; rec.serialRing[g] = (rec.serialRing[g] || []).concat(ms).slice(-3); }
        wrote.push({ gate: g, ms, capped, code: rec.codes[g] });
    }
    fs.writeFileSync(abs, JSON.stringify(rec, null, 1) + "\n");
    return { file: rel, host: id, wrote, total: Object.keys(rec.timings).length };
}

// 2026-12-09 -- THE BOX'S SWEEP FILES IN THE USER PROFILE (Keith: "Isn't the prior sweep timing stored in local profile, instead of copying old timing from folder?"; "Yes, add the profile
// fallback"). The sweep reads this box's readings from two git-ignored files IN THE CHECKOUT (BOX_FILES), so a new clone started with none and the Windows route had to copy them from the
// last verified folder by hand (v4935's verdict without them: 82 minutes, 480 gates called over budget). The peer runner already kept them in the profile, at <SWEK_HOME or ~/.swek>/peerjobs/box/.
// Now every entry point that reads them (shipVerdict, afterVerdict, sweepRotation) SEEDS a checkout that has none from that folder, and the two that write them (shipVerdict, sweepRotation)
// SAVE them back when they finish, so a manual clone and a runner job share one copy per box. A checkout that has its own files keeps them: a seed never overwrites.
export const BOX_FILES = Object.freeze(["tools/ship/sweep-timings.local.json", "tools/ship/sweep-rotation.local.json"]);
export const profileBoxDir = (env = process.env) => path.join(env.SWEK_HOME || path.join(os.homedir(), ".swek"), "peerjobs", "box");
/** Copies each BOX_FILES entry the checkout lacks from the profile folder; returns the names it copied. Never throws. */
export function seedBoxFiles(root = ENG, dir = profileBoxDir()) {
    const got = [];
    for (const rel of BOX_FILES) {
        const tree = path.join(root, ...rel.split("/")), mine = path.join(dir, path.basename(rel));
        try { if (!fs.existsSync(tree) && fs.existsSync(mine)) { fs.copyFileSync(mine, tree); got.push(path.basename(rel)); } } catch (e) { /* a seed is a convenience: the sweep works without one */ }
    }
    return got;
}
/** Copies each BOX_FILES entry the checkout HAS to the profile folder; returns the names it saved. Never throws. */
export function saveBoxFiles(root = ENG, dir = profileBoxDir()) {
    const put = [];
    for (const rel of BOX_FILES) {
        const tree = path.join(root, ...rel.split("/"));
        try { if (fs.existsSync(tree)) { fs.mkdirSync(dir, { recursive: true }); fs.copyFileSync(tree, path.join(dir, path.basename(rel))); put.push(path.basename(rel)); } } catch (e) { /* as above */ }
    }
    return put;
}

// *** RIG RUN 2 -- A COMMAND FOR IT. *** recordLocal had no front door, so a box whose readings a gate wants (recordReach's
// margin row reads this box's own ring wherever another box measured the shared one) had no way to give them but code.
//     node tools/ship/boxTimings.mjs --record <gate>,<gate>[,...] [--times N] [--cap-s 200]   (a gate that needs longer than 200 s: raise the cap)
//     node tools/ship/boxTimings.mjs --record missing [--times N]     (v4943: every gate neither record has a reading of)
// runs each gate alone N times (default 3, the ring's depth) and writes this box's per-box record. Parsed by cliArgs, the
// tree's one parser (rig run 3: the first draft read argv by hand and cliArgs-selfcheck counted it, 13 -> 14).
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
    const CLI = { values: { "--record": "string", "--times": "number", "--cap-s": "number" }, flags: [] };
    const cli = parseArgs(process.argv.slice(2), CLI);
    if (cli.errors.length) { for (const l of refusalLines("boxTimings", cli.errors, CLI)) console.error(l); process.exit(2); }
    let gates = String(cli.values["--record"] || "").split(",").map((g) => g.trim().split(path.sep).join("/")).filter(Boolean);
    // v4943 -- `--record missing`: every gate with no reading in the shared record AND none in this box's own record. A box that
    // does not own the shared record (the rig) has no reading of a gate that arrived through a merge until it takes one, and
    // without one the quick sweep runs it under the 20 s cap and declaredCost names it as having no record. 62 such gates at v4943.
    if (gates.length === 1 && gates[0] === "missing") {
        const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(ENG, "tools", "ship", f), "utf8")).timings || {}; } catch { return {}; } };
        const shared = read("sweep-timings.json"), mine = read(`sweep-timings.${boxId()}.json`);
        const { enumerateGates } = await import("./gateSweep.mjs");
        gates = enumerateGates().map((g) => (typeof g === "string" ? g : g.file || g.rel || g.path)).filter((g) => !(g in shared) && !(g in mine));
        console.log(`boxTimings: ${gates.length} gate(s) with no reading in the shared record or this box's (${boxId()})`);
        if (!gates.length) process.exit(0);
    }
    if (!gates.length) { console.log("boxTimings: usage: node tools/ship/boxTimings.mjs --record <gate>,<gate>[,...] [--times N] [--cap-s 200]"); process.exit(2); }
    // v4943: a name that is not a file was timed as a failed launch (~35 ms) and written as if it were the gate's cost. Refuse it.
    const missing = gates.filter((g) => !fs.existsSync(path.join(ENG, g)));
    if (missing.length) { console.log("boxTimings: no such gate (give the path from WebGLEngine/): " + missing.join(", ")); process.exit(2); }
    const times = cli.values["--times"] || 3;
    let res = null;
    for (let k = 0; k < times; k++) {
        res = recordLocal(gates, { capMs: (cli.values["--cap-s"] || 200) * 1000 });
        console.log(`boxTimings: pass ${k + 1}/${times} -> ` + res.wrote.map((w) => `${path.basename(w.gate)} ${w.ms} ms${w.capped ? " (CAPPED)" : ""}`).join(", "));
    }
    console.log(`boxTimings: wrote ${res.file} for ${res.host}`);
}
