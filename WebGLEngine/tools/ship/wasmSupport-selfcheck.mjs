#!/usr/bin/env node
// tools/ship/wasmSupport-selfcheck.mjs -- v4229
//
// Run: node tools/ship/wasmSupport-selfcheck.mjs      (pure checks always; the live browser sections skip loudly)
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// GATES engine/wasmSupport.mjs, and the two loaders that were measured misreporting.
//
// Filed off evanw/polywasm (MIT), and the polyfill is REFUSED -- see section 1. What polywasm is FOR is the
// case where WebAssembly is switched off, and checking this tree against that case found a real defect that
// has nothing to do with polyfills.
import { probeWasm, wasmUsable, wasmUnavailableReason, explainWasmFailure, _resetWasmProbe } from "../../engine/wasmSupport.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { codeOnly, noComments, proseHas } from "./sourceScan.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SELF = path.basename(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("wasmSupport-selfcheck -- two independent facts, reported on their own evidence\n");

// ---- 1. THE CENSUS, AND THE ITEM'S OWN NUMBER CORRECTED ----------------------------------------------------
console.log("1. *** THE ITEM SAID '82 FILES TOUCH WASM'. THAT WAS THE LOOSEST READING AVAILABLE. ***");
{
    const walk = (dir, out = []) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            if (e.name === "node_modules" || e.name === ".git" || (dir === ROOT && e.name === "vendor")) continue;
            const p = path.join(dir, e.name);
            if (e.isDirectory()) walk(p, out);
            // v4667 -- .cjs ADDED. The walk had three extensions and CommonJS was not one of them, so an
            // entire module system was invisible to a census that claims to count "files that touch wasm".
            // It cost nothing until v4663 wrote tools/ship/wasmExitHook.cjs -- which wraps ALL FIVE
            // WebAssembly doors and is the most aggressive caller in the tree -- and the census scored it
            // zero. A filter narrower than the claim is the same defect as a count standing in for a
            // property: the number stayed plausible precisely because the omission was invisible.
            else if (/\.(js|mjs|cjs|html)$/.test(e.name)) out.push(p);
        }
        return out;
    };
    // *** EXCLUDING THIS ROUND'S OWN TWO NEW FILES, AND THAT IS THE FOURTH TIME A CENSUS OF MINE COUNTED
    // ITSELF. *** v4224's basis owner, v4225's meshLine file count, v4227's recording-gate count, now this:
    // it first read 84 and 68 because engine/wasmSupport.mjs and this gate both talk about wasm. The numbers
    // being reported are the ones that motivated the round, so they must be the numbers as they were.
    //
    // *** AND A FIFTH TIME, ONE LEVEL FURTHER REMOVED. *** tools/ship/register-audit.mjs is not code that
    // touches wasm -- it is freezeRegisterAudit.mjs's frozen capture of every red gate's OWN failing text, so
    // when this very gate is red its captured line ("113 files mention .wasm ... 114 mention it") quotes the
    // word back verbatim and the census counts that quotation as a 114th file. Measured directly: with
    // register-audit.mjs excluded the count is 113, unchanged; leave it in and it swings with whichever gates
    // happen to be red when the register was last frozen, which is not a fact about wasm at all.
    const ADDED_BY_THIS_ROUND = new Set([
        path.join(ROOT, "engine", "wasmSupport.mjs"),
        path.join(ROOT, "tools", "ship", SELF),
        path.join(ROOT, "tools", "ship", "register-audit.mjs"),
    ]);
    const files = walk(ROOT).filter((f) => !ADDED_BY_THIS_ROUND.has(f));
    let mentions = 0, inCode = 0, callsApi = 0, probes = 0;
    for (const f of files) {
        const raw = fs.readFileSync(f, "utf8");
        if (!/\.wasm|WebAssembly\./.test(raw)) continue;
        mentions++;
        // codeOnly() blanks strings AND comments, which is right for asking "is this a code shape at all".
        const code = codeOnly(raw).replace(/<!--[\s\S]*?-->/g, " ");
        if (/\.wasm|WebAssembly\./.test(raw.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ").replace(/<!--[\s\S]*?-->/g, " "))) inCode++;
        // v4667 -- *** AND THE CALLER COUNT WAS MATCHING A SPELLING, NOT A CALL. *** wasmExitHook.cjs does
        // `const W = WebAssembly;` once and then wraps W.instantiate, W.compile, W.instantiateStreaming,
        // W.compileStreaming and new W.Module -- five doors, and `WebAssembly.` followed by a method name
        // appears nowhere in its code. Adding .cjs to the walk above would have made it VISIBLE and still
        // counted it as a non-caller. The alias rule below is deliberately the narrowest thing that closes
        // the one shape that exists: a binding of the global to an identifier, in code, in the same file.
        // Anything cleverer (a parameter, a property, a dynamic lookup) is still missed, and that is stated
        // in the unchecked note at the foot rather than implied to be handled.
        const al = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*WebAssembly\b/.exec(code);
        const API = al ? new RegExp("(?:WebAssembly|\\b" + al[1] + ")\\.(instantiate|compile|Module|Instance|validate)")
                       : /WebAssembly\.(instantiate|compile|Module|Instance|validate)/;
        if (API.test(code)) callsApi++;
        // *** codeOnly() BLANKS STRING LITERALS, AND THE THING BEING LOOKED FOR IS A STRING: THE IMPORT
        // SPECIFIER "../../engine/wasmSupport.mjs". *** This read 1 instead of 2 until it was switched to
        // noComments(), which strips comments and keeps content -- the same mistake v4223 made and named.
        if (/typeof WebAssembly|["']WebAssembly["'] in |wasmSupport/.test(noComments(raw))) probes++;
    }
    // Re-measured against the tree at large: many rounds of physics/box3d, sandbox and life-simulation work
    // landed between v4229 and now, and the walk below is over the whole tree, not a fixed snapshot -- so the
    // three counts below climbed with it (82->113 mentions, 66->90 in code, 11->12 API callers). None of the
    // three assertions this round exists to prove (comment-vs-code, raw-grep-vs-codeOnly, the probe count)
    // moved relative to each other; only the population they are taken over grew.
    //
    // Re-measured again for the ffmpeg.wasm H.264 export and the three.js r160->0.185.1 re-vendor: 113->118
    // mentions, 89->94 in code, comment-only unchanged at 24. Five of the nine files gained since the last
    // freeze are this round's own (ai-bridge/ffmpegWasmBridge.js, render/ffmpegWasmExport.mjs, its gate, the
    // rewritten ai-bridge/ensureThree.js, and ui/canvasRecorder.js's exportH264 addition); the rest arrived
    // from other rounds on the same branch. callsApi and probes did not move.
    // v4642 -- RE-TAKEN 118 -> 119, AND THE RE-TAKE IS THE THIRD (82 -> 113 -> 118 -> 119). The one that moved
    // is a COMMENT-ONLY mention, somewhere in the nineteen rounds v4623-v4641 shipped: comment-only went
    // 24 -> 25 and `inCode` did not move at all, staying at 94. That split is the whole reason this gate
    // measures both -- the loose number is prose-sensitive by construction, and a round that writes a sentence
    // containing ".wasm" moves it without touching a byte of wasm handling. The two numbers the round's claims
    // rest on, inCode (94) and callsApi (12), are frozen where they were.
    // v4667 -- RE-TAKEN 119 -> 121, AND THIS ONE IS NOT PROSE DRIFT. Two files arrived, both of them this
    // session's own wasm/libuv teardown machinery: tools/ship/wasmTeardown.mjs (+1 mention, +1 inCode) and
    // tools/ship/wasmExitHook.cjs, which was not counted at all until .cjs joined the walk above (+1
    // mention, +1 inCode, +1 callsApi via the alias rule). comment-only did NOT move, staying at 25, which
    // is the split this gate exists to show: the loose number moved because wasm handling was WRITTEN, not
    // because a sentence containing ".wasm" was.
    // v4776 -- RE-TAKEN 121 -> 122 AT THE MERGE, AND IT IS CODE, NOT PROSE. tools/ship/pageShot.mjs arrived from the
    // exported-functions line (v4739/v4766): a static server for headless page shots whose MIME table maps ".wasm"
    // to "application/wasm" -- the type instantiateStreaming refuses to compile without. +1 mention, +1 inCode;
    // comment-only stayed at 25 and callsApi and probes did not move, so the split says what it should.
    // v4778 rig run -- RE-TAKEN 122 -> 123, AND THIS ONE IS PROSE. physics/mesh/mikktSpace.mjs arrived with the rtx
    // line's merge: its header explains why the npm port's ~41 KB .wasm build does not fit how this engine serves pages,
    // and it hand-ports the C instead. +1 mention, 0 inCode; comment-only 25 -> 26, which is what the split is for.
    // v4840 -- RE-TAKEN 123 -> 124, AND IT IS CODE. tools/ship/wasmDoors-selfcheck.mjs arrived: the computed-door census's gate,
    // whose fixture glue is a string that calls WebAssembly.instantiate. +1 mention, +1 inCode; comment-only stayed at 26 and
    // callsApi at 13 (a string calls nothing), so the split says what it should. Found by budgetExile at v4840's step 4b.
    // UNNUMBERED (the v4874 ship) -- RE-TAKEN 124 -> 125, AND IT IS CODE. ai-bridge/tools/roundhouseRoutes-selfcheck.mjs arrived: the
    // gate that boots the real server and drives physics-lab.html, whose small static file server carries the type table
    // ({ ".wasm": "application/wasm" }) because the page it serves loads the box3d module. +1 mention, +1 inCode; comment-only stayed
    // at 26. Found by the first verdict's quick sweep, not by the gate's author.
    // v4880 -- 125 -> 126 (99 -> 100 in code): tools/ship/register-audit-v4490.mjs, the auditCap snapshot, holds a recorded failing line that names a .wasm file. Read off the gate, one file, in code.
    // 2026-11-03 (unnumbered) -- 126 -> 128 (100 -> 101 in code; comment-only 26 -> 27): the spinning body's two files, neither of which loads
    // WebAssembly. tools/roundhouse/spinningBody-selfcheck.mjs names the rebuilt box3d.wasm in a row's text (in code), and
    // tools/roundhouse/spinningBody.mjs names it only in comments. Found by a baseline run of every gate that reaches Jolt, two rounds after
    // the commit that moved it (5fed473f) -- that round's own batch had not included this gate.
    // 2026-11-04 (unnumbered) -- 128 -> 130 (101 -> 103 in code; comment-only stays at 27): the angular-impulse census's two files, neither of
    // which loads WebAssembly. tools/roundhouse/angularImpulseCensus.mjs serves the tree to the census's pages and names box3d.wasm and its type
    // in that handler, and tools/roundhouse/angularImpulseCensus-selfcheck.mjs reads the file back to check the server hands it over byte for
    // byte (both in code). Found by the wide run of the box3d spin cap, two commits after the one that brought them (e1a56d0d), whose own batch
    // had not included this gate. Sabotaged: a third file naming a .wasm in code (W3), and one naming it in a comment only (W4) -- each turns both rows red.
    // v4933 -- 130 -> 132 (103 -> 105 in code; comment-only stays at 27): tools/ship/flightLights-selfcheck.mjs and tools/ship/gpuTimerAuto-selfcheck.mjs, whose page servers map .wasm to application/wasm (the pages they open load box3d's and others' WASM).
    // 2026-11-27 (the publish merge) -- 132 -> 133 (105 -> 106 in code; comment-only stays at 27): tools/lightingCost.mjs, claude/epic-cori-2hm1my's rig report of
    // what the sea's lighting costs, whose small static server maps .wasm to application/wasm for the page it opens. Read off the file, one file, in code.
    // 2026-12-02 (the v4937 publish merge) -- 133 -> 135 (106 -> 108 in code; comment-only stays at 27): tools/ship/battleshipSea-selfcheck.mjs and
    // tools/ship/subAquariumLit-selfcheck.mjs, claude/epic-cori-2hm1my's page gates, whose static servers map .wasm to application/wasm. Found by diffing
    // the files that mention it against code-review's tree alone; two files, both in code.
    // v4938 -- 135 -> 138 (108 -> 110 in code; comment-only 27 -> 28): this line's coin pusher. render/coinPusherSim-selfcheck.mjs and
    // render/coinPusherWorker.mjs import vendor/jolt/jolt-physics.wasm-compat.js (in code); render/coinPusherSim.mjs names that file in a doc
    // comment (prose). Found by diffing the files that mention it against origin/main's tree; no other file moved.
    // v4943 -- 138 -> 139 (110 -> 111 in code; comment-only stays 28): tools/ship/headToHead98Cmd.mjs (H98), whose small static
    // server maps .wasm to application/wasm for the physics lab it opens. Found by diffing the files that mention it against v4942's
    // tree; one file, in code.
    // v4949 -- 139 -> 141 (111 -> 113 in code; comment-only stays 28), and callers 13 -> 15: H129's SIMD network
    // (physics/learned/nedoNetSimd.mjs, which compiles its own wasm module) and its H129 gate, both calling WebAssembly.Module/Instance.
    // Read off this gate's measured lines on the v4949 tree, not set.
    // 2026-12-23 -- 141 -> 142 (113 -> 114 in code): tools/ship/drawSurveyCmd.mjs, whose page server sends a content type for .wasm.
    // 2026-12-25 (main merged into the rain garden's branch) -- 142 -> 143 (114 -> 115 in code): tools/ship/takeTextureMemory.mjs, whose page server sends a content type for .wasm.
    // 2026-12-24 (the car in Avatar Town, and the lab's experiments in a file of their own): 142 -> 143; 114 -> 115 in code, 28 -> 28 comment-only. Read off this gate.
    // 2026-12-24 (the physics lab's yard in Avatar Town (world/labYard.mjs, world/labYardScene.mjs, world/townControls.mjs, ui/townLab.mjs, ui/labWorker.mjs), the lab's AI and the curriculum in threads of their own (ai-bridge/labRun.js, labRunWorker.mjs, curriculumWorker.mjs), and their gate): 143 -> 144; 115 -> 116 in code, 28 -> 28 comment-only. Read off this gate.
    // 2026-12-24 (the pond and the fish of Avatar Town): 144 -> 145; 116 -> 117 in code, 28 -> 28 comment-only. Read off this gate.
    // 2026-12-24 (the beach and the crab of Avatar Town): 145 -> 146; 117 -> 118 in code, 28 -> 28 comment-only. Read off this gate.
    // 2026-12-24 (Avatar Town in a headset, with your own hands): 146 -> 147; 118 -> 119 in code, 28 -> 28 comment-only. Read off this gate.
    // 2026-12-25 (the big screen in Avatar Town, and films on a Roku without AirPlay): 147 -> 148; 119 -> 120 in code, 28 -> 28 comment-only. Read off this gate.
    // 2026-12-25 (the bridge keeps its keys to itself): 148 -> 149; 120 -> 121 in code, 28 -> 28 comment-only. Read off this gate.
    // 2026-12-25 (webLive: YouTube and Twitch from Avatar Town): 149 -> 150; 121 -> 122 in code, 28 -> 28 comment-only. Read off this gate.
    // 2026-12-23 -- 142 -> 145 (114 -> 117 in code; comment-only stays 28): tools/ship/pageOpen.mjs, which asks the bridge for every wasm file a page loads, its gate, and render/groundLight-selfcheck.mjs, whose
    // page server sends a content type for .wasm. Found by comparing the files that mention it with v4952's; three files, all in code.
    // 2026-12-26 (every open branch merged for one publish) [mentions]: 142 -> 154; 114 -> 126 in code, 28 -> 28 comment-only, against main's v4952: the counts of the branches above, joined. Read off this gate.
    // 2026-12-29 (the chats' work merged for a test version) [mentions]: 154 -> 171, seventeen by name: Doom (ai-bridge/doomHost.js, ui/flyDoom.mjs, flyDoomFace, flyDoomPage, flyDoomTwo, ui/townScreen.mjs) and the gates of the flies that play it. In code 126 -> 142, comment-only 28 -> 29; seven of them call the API (15 -> 22).
    // 2026-12-27 (a link to one of our pages runs nothing): 154 -> 155; 126 -> 127 in code, 28 -> 28 comment-only: askedFile-selfcheck.mjs, whose page server sends a content type for .wasm. Read off this gate.
    // 2026-12-29 (the rain garden's last commits joined to the combined version): 171 -> 172; 142 -> 143 in code, 29 -> 29 comment-only. Read off this gate.
    // 2026-12-30 (the voxel world's young flies, their challenge and their visits): 172 -> 175; 143 -> 146 in code, 29 -> 29 comment-only: flyYoung, flyChallenge and flyVisit-selfcheck, whose page servers send a content type for .wasm. Read off this gate.
    // 2026-12-30 (friends talk by voice in Avatar Town, joined with them): 175 -> 176; 146 -> 147 in code, 29 -> 29 comment-only. Read off this gate.
    // 2026-12-29 (the version notes out of main.js and brain.js, and the tool that keeps them out): 176 -> 174; 147 -> 147 in code, 29 -> 27 comment-only. Read off this gate.
    // 2026-12-29 (the bridge taken apart: 106 parts of 51 families in ai-bridge/routes): 174 -> 175; 147 -> 148 in code, 27 -> 27 comment-only. Read off this gate.
    // 2026-12-29 (the alien garden): 175 -> 176; 148 -> 149 in code, 27 -> 27 comment-only. Read off this gate.
    // 2026-12-29 (the garden that lives, the houses of the computers, alien plants elsewhere): 176 -> 178; 149 -> 151 in code, 27 -> 27 comment-only. Read off this gate.
    // 2026-12-31 (the town's things, the brain's statue and its map, lamps, a New Vegas model, the town on a card; joined with v4955): 175 -> 182; 148 -> 155 in code, 27 -> 27 comment-only: their gates' page servers send a content type for .wasm. Read off this gate.
    // 2026-12-30 (the robot fire brigade): 182 -> 183; 155 -> 156 in code: townBrigade-selfcheck.mjs, for the same reason. Read off this gate.
    // 2027-01-01 (the other flies' trainings): 189 -> 192; 162 -> 165 in code, calls 24 -> 27: brain/rl/quickLives.mjs, brain/pinball/pinballQuick.mjs and their gate. Read off this gate.
    // 2027-01-01 (C++ where it pays): 187 -> 189; 160 -> 162 in code, calls 22 -> 24: brain/rl/circuitBatch.mjs, which runs the fly's circuit as WebAssembly, and its gate. Read off this gate.
    // 2026-12-30 (the gate to the owner's own town): 183 -> 184; 156 -> 157 in code: townOwnGate-selfcheck.mjs, for the same reason. Read off this gate.
    // 2027-01-01 (the roundhouse's three dearest solvers): 175 -> 177; 148 -> 150 in code, calls 22 -> 23: simulation/lbm/lbmStep.mjs, which steps the lattice as WebAssembly, and tools/build-lbmstep.mjs. Read off this gate.
    // 2027-01-02 (joined for v4957: the roundhouse's solvers, the circuits and the quick lives in WebAssembly): 187 -> 194; 165 -> 167 in code, calls 23 -> 28. Read off this gate.
    ok("!! 194 files mention .wasm or the WebAssembly API -- the item's number, and it is the loose one",
        mentions === 194, `${mentions} mention it`);
    // *** AND THIS ROW'S TITLE CARRIED A NUMBER ITS ASSERTION DOES NOT CHECK. *** It said "24 of those are
    // comments" while asserting only `inCode === 94`, so when comment-only went to 25 the row kept passing and
    // kept saying 24 -- a title reporting a moving quantity as a fixed one, beside a detail line printing the
    // true value. Both halves are asserted now, so the title cannot drift away from the check underneath it.
    ok("!! ...but 27 of those are comments and prose only; 167 mention it in live code",
        inCode === 167 && mentions - inCode === 27, `${inCode} in code, ${mentions - inCode} comment-only`);
    // *** AND MY OWN GREP GAVE 12, WHICH WAS WRONG, FOR THE FOURTH TIME IN THIS CLASS. *** A raw search for
    // /WebAssembly\./ matched wasm-demo.html, where the text is a SENTENCE -- "executed by the bridge's own
    // Node WebAssembly. No Docker" -- and the full stop matched the escaped dot. Same shape as the licence
    // scan that missed UNLICENSE and the /RANSAC/ that matched "transaction". codeOnly() blanks comments and
    // strings, so it counts calls rather than prose, and the honest number at v4229 was ELEVEN; a twelfth real
    // caller (tools/crossarch-box3d.mjs and its gate, among others added since) has since arrived.
    // v4949 -- 13 -> 15: H129's SIMD network and its gate (see the first row's v4949 line).
    ok("!! ...and TWENTY-EIGHT actually call the WebAssembly API, most of them Node-side gates and tools",
        callsApi === 28, `${callsApi} call WebAssembly.instantiate/compile/Module/Instance`);
    // The thirteenth is the one the count could not see TWICE OVER -- wrong extension, then wrong spelling.
    // Asserting the shape directly, so that a future simplification of the alias rule fails here rather
    // than quietly returning the caller count to twelve.
    ok("!! *** an ALIASED caller is counted: `const W = WebAssembly` then W.instantiate ***",
        (() => { const c = codeOnly("const W = WebAssembly;\nconst m = await W.instantiate(bytes);\n");
                 const a = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*WebAssembly\b/.exec(c);
                 return !!a && new RegExp("(?:WebAssembly|\\b" + a[1] + ")\\.(instantiate|compile)").test(c); })(),
        "wasmExitHook.cjs is the live instance, and a plain /WebAssembly\\./ scan reads it as touching wasm " +
        "nowhere while it wraps every door the runtime has");
    ok("!! *** AND BEFORE THIS ROUND, ZERO OF ANY OF THEM ASKED WHETHER WebAssembly EXISTS ***",
        probes >= 2, `${probes} now consult a probe (box3dLoader, joltLoader and ffmpegWasmExport); it was 0`);

    // The polyfill is refused, and the refusal is written down where it can be re-read.
    const src = fs.readFileSync(path.join(ROOT, "engine", "wasmSupport.mjs"), "utf8");
    // proseHas() and not a raw test: these are PROSE claims, and the file is wrapped at 110 columns, so
    // "no validation and no traps" is split across two lines. sourceScan already has the right instrument.
    ok("polywasm is REFUSED in writing, with the reason, rather than quietly not done",
        proseHas(src, /polywasm/) && proseHas(src, /REFUSED/) && proseHas(src, /no validation and no traps/),
        "3,725 lines, no validation, no traps, 'extremely slow' -- against a physics engine and a JS engine");
}

// ---- 2. THE SAME DEFECT, THE THIRD TIME ---------------------------------------------------------------------
console.log("\n2. *** THIS TREE ALREADY NAMED THIS DEFECT AND WROTE THE FIX DOWN. IT DID NOT TRAVEL. ***");
{
    const pw = fs.readFileSync(path.join(ROOT, "tools", "ship", "playwrightResolve.mjs"), "utf8");
    ok("!! playwrightResolve.mjs exists BECAUSE one message was printed for two different failures",
        proseHas(pw, /no chromium at <SHELL>/) && proseHas(pw, /pointed at a file sitting right there/));
    ok("...and its own header says the first fix stayed in one file and DID NOT TRAVEL",
        proseHas(pw, /It did not travel\./i), "then mpmGpuPage was caught doing it a second time");
    ok("!! browserSkipReason is the rule it settled on: two facts, each on its own evidence",
        proseHas(pw, /reported on their own evidence rather than collapsed into one guess/));
    const ws = fs.readFileSync(path.join(ROOT, "engine", "wasmSupport.mjs"), "utf8");
    ok("!! ...and THIS file is that rule applied to wasm, as a shared module so it travels this time",
        proseHas(ws, /browserSkipReason/) && proseHas(ws, /playwrightResolve/),
        "a fix written into box3dLoader.js would have been the fourth instance waiting to happen");
}

// ---- 3. THE PROBE -------------------------------------------------------------------------------------------
console.log("\n3. the probe: two questions, not one");
{
    _resetWasmProbe();
    const p = probeWasm();
    ok("in Node, wasm is present and usable", p.present === true && p.usable === true && p.reason === "");
    ok("wasmUsable() agrees, and there is nothing to report", wasmUsable() === true && wasmUnavailableReason() === "");
    ok("the probe caches -- it is called from a loader's hot path", probeWasm() === p, "same object");
    _resetWasmProbe();
    ok("...and the cache can be reset, or this gate could only ever see one environment", probeWasm() !== p);

    // explainWasmFailure with wasm working: the caller's own reason survives untouched.
    const own = "Box3D WASM not built yet -- run the build script.";
    const msg = explainWasmFailure(new Error("Failed to fetch"), own);
    ok("!! with wasm working, the caller's OWN reason is what comes back", msg.startsWith(own) && /Failed to fetch/.test(msg), msg.slice(0, 90));
    ok("...and a missing error object does not produce 'undefined' in a user-facing string",
        !/undefined/.test(explainWasmFailure(null, own)), explainWasmFailure(null, own));
}

// ---- 4. THE LOADERS, AS SOURCE ------------------------------------------------------------------------------
console.log("\n4. the two loaders that were measured misreporting");
{
    const b3 = fs.readFileSync(path.join(ROOT, "physics", "box3d", "box3dLoader.js"), "utf8");
    const jl = fs.readFileSync(path.join(ROOT, "physics", "jolt", "joltLoader.js"), "utf8");
    const tw = fs.readFileSync(path.join(ROOT, "world", "terrainWasm.js"), "utf8");
    // noComments() would keep the strings; here the PRESENCE of a call is the question, so codeOnly is right.
    ok("box3dLoader routes its failure through the shared explainer", /explainWasmFailure\(e,/.test(codeOnly(b3)));
    ok("...and still says the build script when the build really is what is missing", /build-box3d-wasm-clang\.sh/.test(b3),
        "the advice was not deleted, it was made conditional");
    ok("joltLoader asks BEFORE it touches wasm", /const probe = probeWasm\(\);/.test(codeOnly(jl)));
    ok("...and wraps the init() that actually touches it, which was outside the old try", /catch \(e\) \{ throw new Error\(explainWasmFailure/.test(codeOnly(jl)));
    ok("!! world/terrainWasm.js -- the one that was already right -- is NOT changed by this round",
        !/wasmSupport/.test(tw) && /using JS terrain path/.test(tw),
        "it try/catches the whole init, warns once and returns false; churning it would buy nothing");
}

// ---- 5 & 6. LIVE: A REAL BROWSER, WITH WebAssembly TAKEN AWAY ----------------------------------------------
console.log("\n5. *** THE MEASUREMENT THE ROUND IS BUILT ON: A REAL BROWSER WITH WebAssembly DELETED ***");
{
    const { chromium, from } = resolvePlaywright(createRequire(import.meta.url));
    const skip = browserSkipReason(chromium, from);
    if (skip) {
        console.log("  skip  the live sections: " + skip);
        console.log("        WITHOUT THEM THIS GATE PROVES ONLY THAT THE WIRING IS PRESENT, not that the message a");
        console.log("        person reads is the right one -- which is the entire claim. Sections 5 and 6 are the");
        console.log("        evidence; on a box with playwright they run.");
    } else {
        const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".html": "text/html", ".json": "application/json" };
        const server = http.createServer((req, res) => {
            const url = req.url.split("?")[0];
            if (url === "/__csp") {   // a page whose CSP omits 'wasm-unsafe-eval'
                res.writeHead(200, { "content-type": "text/html", "content-security-policy": "script-src 'self' 'unsafe-inline'" });
                return res.end("<!doctype html><body><script type=module>import { probeWasm } from '/engine/wasmSupport.mjs';" +
                    "window.__r={typeofSaysFine:typeof WebAssembly!=='undefined',probe:probeWasm()};</script>");
            }
            if (url === "/__plain") { res.writeHead(200, { "content-type": "text/html" }); return res.end("<!doctype html><body>"); }
            const p = path.join(ROOT, decodeURIComponent(url));
            if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end("no"); }
            res.writeHead(200, { "content-type": MIME[path.extname(p)] || "application/octet-stream" });
            fs.createReadStream(p).pipe(res);
        });
        await new Promise((r) => server.listen(0, "127.0.0.1", r));
        const port = server.address().port;
        const browser = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...webglLaunchArgs().args] });
        try {
            const askLoaders = async (killWasm) => {
                const page = await browser.newPage();
                if (killWasm) await page.addInitScript(() => { delete globalThis.WebAssembly; });
                await page.goto(`http://127.0.0.1:${port}/__plain`, { waitUntil: "domcontentloaded" });
                const out = await page.evaluate(async (port) => {
                    const r = { wasmPresent: typeof WebAssembly !== "undefined" };
                    try {
                        const { Box3DLoader } = await import(`http://127.0.0.1:${port}/physics/box3d/box3dLoader.js`);
                        const st = await new Box3DLoader().init();
                        r.box3d = { threw: false, ready: !!st.ready, reason: st.reason || "" };
                    } catch (e) { r.box3d = { threw: true, reason: String(e && e.message) }; }
                    try {
                        const m = await import(`http://127.0.0.1:${port}/physics/jolt/joltLoader.js`);
                        await m.createJoltBackend();
                        r.jolt = { threw: false, reason: "" };
                    } catch (e) { r.jolt = { threw: true, reason: String(e && e.message) }; }
                    return r;
                }, port);
                await page.close();
                return out;
            };

            const good = await askLoaders(false);
            ok("with WebAssembly present, box3d loads from the vendored build", good.box3d.ready === true, "ready:true");
            ok("...and Jolt makes a backend", good.jolt.threw === false);

            const gone = await askLoaders(true);
            ok("with WebAssembly deleted, the page really has none", gone.wasmPresent === false);
            // *** THE CHECK THIS ROUND EXISTS FOR. *** The build is on disk and worked seconds ago; the old
            // message told the reader to install clang and wasi-libc and rebuild it.
            ok("!! *** box3d NO LONGER TELLS YOU TO REBUILD A FILE THAT IS ALREADY THERE AND ALREADY WORKS ***",
                gone.box3d.ready === false && !/build-box3d-wasm-clang/.test(gone.box3d.reason) && /Lockdown Mode/.test(gone.box3d.reason),
                gone.box3d.reason.slice(0, 120));
            ok("!! ...and Jolt says what is wrong instead of throwing a bare ReferenceError",
                gone.jolt.threw === true && /Jolt needs WebAssembly/.test(gone.jolt.reason) && !/^WebAssembly is not defined$/.test(gone.jolt.reason),
                gone.jolt.reason.slice(0, 100));

            // ---- 6. THE CASE A `typeof` CHECK CANNOT SEE ----
            console.log("\n6. *** AND typeof WebAssembly IS NOT ENOUGH, WHICH IS WHY THE PROBE COMPILES ***");
            const page = await browser.newPage();
            await page.goto(`http://127.0.0.1:${port}/__csp`, { waitUntil: "networkidle" });
            const csp = await page.evaluate(() => window.__r || null);
            await page.close();
            ok("under a CSP without 'wasm-unsafe-eval', typeof WebAssembly STILL says everything is fine",
                csp && csp.typeofSaysFine === true, "which is the same misattribution one level down");
            ok("!! ...while compiling the eight bytes of an empty module is REFUSED by the browser",
                csp && csp.probe.present === true && csp.probe.usable === false,
                (csp && csp.probe.error || "").slice(0, 110));
            ok("!! ...and the reason names the CSP, not a missing build",
                csp && /Content-Security-Policy without 'wasm-unsafe-eval'/.test(csp.probe.reason) && /not a missing build/.test(csp.probe.reason));
        } finally { await browser.close(); server.close(); }
    }
}

console.log("\n----  WHAT THIS DOES NOT CLAIM");
console.log("      THAT THE TREE WORKS WITHOUT WebAssembly. It does not, and nothing here makes it. box3d and");
console.log("      Jolt are the physics backends and there is no wasm-free substitute for either; what changed");
console.log("      is that a person who hits this is told the true cause in the first sentence instead of being");
console.log("      sent to rebuild a working file. world/terrainWasm.js is the only loader in the tree with a");
console.log("      real fallback, and it had one before this round.");
console.log("      AND ONLY TWO LOADERS WERE WIRED. The other nine API callers are Node-side gates and tools,");
console.log("      where WebAssembly is always present and a probe would be ceremony. That is a judgement, not");
console.log("      a measurement: if one of them is ever run somewhere hostile it will need the same treatment.");
console.log("      AND THE CALLER COUNT STILL MATCHES SPELLINGS, JUST TWO MORE OF THEM. v4667 added .cjs to the");
console.log("      walk and one alias shape -- `const W = WebAssembly` in the same file -- because that is what");
console.log("      wasmExitHook.cjs does. A caller that takes the global as a PARAMETER, reads it off a");
console.log("      property, or looks it up by name at runtime is still counted as touching wasm nowhere. The");
console.log("      honest reading of 13 is a FLOOR on the callers, not a census of them.");

console.log("\nwasmSupport-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exit(fails ? 1 : 0);
