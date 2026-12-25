#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackBlock.mjs -- read the block a person pasted from sprite-stack-adapters.html (Round P, arm A; docs/sprite-stacking.md 19.2)
//
// WHAT: the page prints one line, `SWEKP1 {json} #hash`, that carries the graphics card's name, the ladder's rungs and the flicker walk's counts and nothing else. A person saves what they paste (or the whole chat message
// it came in) to a text file; this command finds the first block in it, runs the STRICT reader (render/spriteStackAdapters.mjs readBlock: the mark, the hash over the body, every field and the stop rule), and prints
// the readings the register's laptop rows ask for (PA7 to PA12, and PB11 and PB12 when the block has the flicker walk), with the rig's block beside it when --rig names a file that holds one (the rig run's output).
// It prints and exits: it writes nothing and sends nothing. Exit 0 when the block is accepted, 1 when the reader refuses it, 2 for a refused command line.
//
// Run: node tools/ship/spriteStackBlock.mjs <file> [--rig <file>]
"use strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { parseOrExit } from "./cliArgs.mjs";
import { readBlock, adapterRows, adapterWords, rungAt } from "../../render/spriteStackAdapters.mjs";
import { blinkRows, blinkWords } from "../../render/spriteStackBlink.mjs";

const BLOCK_RE = /SWEKP1 \{.*?\} #[0-9a-f]{16}/;
/** The first block in a text (a line of it, or the middle of a line), or null. */
export const findBlock = (text) => { const m = BLOCK_RE.exec(String(text ?? "")); return m ? m[0] : null; };

const verdict = (h) => (h === null ? "NOT READ" : h ? "HELD" : "MISSED");

/** Everything the command prints, as lines, for a laptop block text and an optional rig block text: { code, lines }. */
export function report(laptopText, rigText = null) {
    const lines = [], L = (s) => lines.push(s);
    const found = findBlock(laptopText);
    if (!found) { L("[spriteStackBlock] no SWEKP1 block was found in the file (one line: SWEKP1, a JSON body, a space, # and 16 hex digits)"); return { code: 1, lines }; }
    const lap = readBlock(found);
    if (!lap.ok) { L("[spriteStackBlock] the reader REFUSES this block:"); for (const e of lap.errors) L("  - " + e); return { code: 1, lines }; }
    const b = lap.block;
    L(`[spriteStackBlock] the reader accepts the block: renderer ${b.renderer}`);
    L(`  software ${b.software}, depth bits ${b.depthBits}, max texture ${b.maxTexture}, page ${b.scheme}, ${b.visibility}, ${b.slices} slices`);
    for (const r of b.rungs) L(`  rung ${String(r.N).padStart(6)}: ${r.aborted ? "ABORTED after " + r.thr.length + " blocks" : `median ${r.median.toFixed(3)} ms (fastest ${r.min.toFixed(3)}, slowest ${r.max.toFixed(3)})`}${r.short ? ", short clock" : ""}`);
    if (b.frame) L(`  frame at N = ${b.frame.N}: ${b.frame.covered} covered pixels, hash ${b.frame.hash}`);
    let rig = null;
    if (rigText !== null && rigText !== undefined) {
        const rf = findBlock(rigText);
        if (!rf) L("[spriteStackBlock] --rig: no SWEKP1 block was found in that file, so no rig comparison");
        else { const rr = readBlock(rf); if (rr.ok) { rig = rr.block; L(`  rig block: ${rig.renderer}`); } else { L("[spriteStackBlock] --rig: the reader refuses that block: " + rr.errors.join("; ")); } }
    }
    L("");
    for (const r of adapterRows({ sw: null, rig, laptop: b })) if (!["PA4", "PA5", "PA6"].includes(r.id)) L(`  ${verdict(r.held).padEnd(8)} ${r.id}: ${r.text} -- ${r.detail}`);
    if (b.flicker) for (const r of blinkRows({ laptop: { ...b.flicker, depthBits: b.depthBits }, rig: rig && rig.flicker ? { policies: rig.flicker.policies } : null }).filter((x) => x.id === "PB11" || x.id === "PB12")) L(`  ${verdict(r.held).padEnd(8)} ${r.id}: ${r.text} -- ${r.detail}`);
    L("");
    L("WORDS: " + adapterWords({ laptop: b, rig }));
    if (b.flicker) L("FLICKER: " + blinkWords({ rig: { policies: b.flicker.policies } }));
    return { code: 0, lines };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("spriteStackBlock", { values: { "--rig": "string" }, positional: true });
    if (cli.rest.length !== 1) { console.error("[spriteStackBlock] give exactly one file: node tools/ship/spriteStackBlock.mjs <file> [--rig <file>]"); process.exit(2); }
    let text, rig = null;
    try { text = fs.readFileSync(cli.rest[0], "utf8"); } catch (e) { console.error(`[spriteStackBlock] cannot read ${cli.rest[0]}: ${e.code || e.message}`); process.exit(2); }
    if (cli.values["--rig"]) { try { rig = fs.readFileSync(cli.values["--rig"], "utf8"); } catch (e) { console.error(`[spriteStackBlock] cannot read ${cli.values["--rig"]}: ${e.code || e.message}`); process.exit(2); } }
    const r = report(text, rig);
    for (const l of r.lines) console.log(l);
    process.exit(r.code);
}
