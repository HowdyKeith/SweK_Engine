#!/usr/bin/env node
// tools/build-lbmstep.mjs -- simulation/lbm/lbmStep.cpp into the text simulation/lbm/lbmStep.mjs carries, with the source's sha beside it. Needs clang++ and wasm-ld (18 built the one on file).
//   node tools/build-lbmstep.mjs            builds and writes
//   node tools/build-lbmstep.mjs --check    builds, and says whether what is on file is that
"use strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { createHash } from "node:crypto"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), CPP = path.join(ENG, "simulation/lbm/lbmStep.cpp"), MJS = path.join(ENG, "simulation/lbm/lbmStep.mjs"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "swek-lbm-"));
try {
    const out = path.join(dir, "lbmStep.wasm");
    execFileSync("clang++", ["--target=wasm32", "-O3", "-ffp-contract=off", "-msimd128", "-mbulk-memory", "-fno-builtin", "-nostdlib", "-fno-exceptions", "-fno-rtti", "-Wl,--no-entry", "-Wl,--strip-all", "-Wl,--import-memory", "-Wl,--export=step2", "-Wl,--export=heat2", "-Wl,--export=heat3", "-Wl,--export=macros2", "-Wl,--export=step3", "-o", out, CPP], { stdio: "inherit" });
    const b64 = fs.readFileSync(out).toString("base64"), sha = createHash("sha256").update(fs.readFileSync(CPP, "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 16), was = fs.readFileSync(MJS, "utf8");
    const now = was.replace(/(SOURCE_SHA = ")[^"]*/, (_, a) => a + sha).replace(/(WASM_BASE64 = ")[^"]*/, (_, a) => a + b64), same = now === was;
    if (process.argv.includes("--check")) { console.log(`[build-lbmstep] ${same ? "what is on file is this source, built" : "what is on file is NOT this source built here (another clang may say it differently; SOURCE_SHA " + (was.includes(sha) ? "agrees" : "does not") + ")"}`); process.exitCode = same ? 0 : 1; }
    else { fs.writeFileSync(MJS, now); console.log(`[build-lbmstep] ${same ? "unchanged" : "written"}: ${b64.length} characters, source ${sha}`); }
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
