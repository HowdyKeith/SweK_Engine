// WebGLEngine/tools/native/circuitNative.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE EIGHT-LIVES CIRCUIT AS A NODE ADDON FOR THIS MACHINE: brain/rl/circuitBatch.cpp, the same source its WebAssembly is built from, compiled here with the processor's own wide numbers. It is an option for long
// trainings; nothing needs it. The built file is kept outside the repository (<SWEK_HOME or ~/.swek>/native), named by the source's sha, so a changed source never meets an old build. Before an addon is used it is asked
// 400 questions and must give the JavaScript's answers to the bit, or it is refused. The command, and how to switch it on for a training, is tools/native/useCircuitNative.mjs.
//
//   nativePath(dir?)           where this machine's build goes
//   buildNative({ dir, cxx })  compiles it: { ok, file, cxx } or { ok: false, why }. Linux and macOS with clang++ or g++; elsewhere it says so and the WebAssembly is used
//   loadNative(dir?, open?)    { ok, addon } checked, or { ok: false, why }; `open` loads the file (node's own require unless a gate hands in another)
//   agrees(addon | null)       the 400 questions (null: put to the WebAssembly): "" when every answer is the JavaScript's, else what differed
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { SOURCE_SHA, LIVES, circuitBatch, useNative, nativeInUse } from "../../brain/rl/circuitBatch.mjs";
import { MaskedCircuitPolicy } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { mulberry32 } from "../../brain/rl/paintCircuitPolicy.mjs";

const SOURCE = fileURLToPath(new URL("../../brain/rl/circuitBatch.cpp", import.meta.url));
const HOME = () => path.join(process.env.SWEK_HOME || path.join(os.homedir(), ".swek"), "native");
export const nativePath = (dir = HOME()) => path.join(dir, `circuitBatch-${SOURCE_SHA}-${process.platform}-${process.arch}.node`);

export function buildNative({ dir = HOME(), cxx = ["clang++", "g++"] } = {}) {
    if (process.platform === "win32") return { ok: false, why: "no build for Windows yet: trainings here use the WebAssembly" };
    const headers = path.join(path.dirname(fs.realpathSync(process.execPath)), "..", "include", "node"); if (!fs.existsSync(path.join(headers, "node_api.h"))) return { ok: false, why: `node's own headers are not at ${headers}` };
    const found = cxx.find((c) => spawnSync(c, ["--version"], { stdio: "ignore" }).status === 0); if (!found) return { ok: false, why: `no C++ compiler (looked for ${cxx.join(", ")})` };
    const file = nativePath(dir), part = `${file}.${process.pid}`; fs.mkdirSync(dir, { recursive: true });
    const r = spawnSync(found, ["-w", "-std=c++17", "-O3", "-ffp-contract=off", "-fPIC", "-shared", "-DCIRCUIT_NODE", `-I${headers}`, ...(process.arch === "x64" ? ["-mavx2"] : []), ...(process.platform === "darwin" ? ["-undefined", "dynamic_lookup"] : []), "-o", part, SOURCE], { encoding: "utf8" });
    if (r.status !== 0) return { ok: false, why: `${found} failed: ${(r.stderr || "").trim().slice(0, 400)}` };
    fs.renameSync(part, file); return { ok: true, file, cxx: found };
}
export function agrees(addon) {
    const before = nativeInUse(), r = mulberry32(20270101), some = (n) => Math.floor(r() * n); useNative(addon);
    try {
        for (let q = 0; q < 50; q++) {
            const units = 1 + some(50), obsDim = 1 + some(20), pairs = (n, m, keep) => [...new Map(Array.from({ length: n }, () => [some(units), some(m)]).filter(keep).map((e) => [e.join(), e])).values()];
            const inputs = pairs(some(60), obsDim, () => true), edges = pairs(some(200), units, (e) => e[0] !== e[1]);
            const p = new MaskedCircuitPolicy({ obsDim, units, inputs, edges, outputs: [some(units)], seed: q + 1 }); p.setParams(Float32Array.from({ length: p.paramCount() }, () => (r() * 2 - 1) * 1.5));
            const b = circuitBatch(p), obs = Array.from({ length: LIVES }, () => Float32Array.from({ length: obsDim }, () => r() * 2 - 1)); b.load(); const got = Array.from(b.act(obs, LIVES));
            for (let j = 0; j < LIVES; j++) if (!Object.is(got[j], p.act(obs[j])[0])) return `question ${q * LIVES + j}: the addon says ${got[j]}, the JavaScript ${p.act(obs[j])[0]}`;
        }
        return "";
    } catch (e) { return String((e && e.message) || e); } finally { useNative(before); }
}
export function loadNative(dir = HOME(), open = createRequire(import.meta.url)) {
    const file = nativePath(dir); if (!fs.existsSync(file)) return { ok: false, why: "not built for this source on this machine (node tools/native/useCircuitNative.mjs build)" };
    let addon; try { addon = open(file); } catch (e) { return { ok: false, why: `it does not load: ${e.message}` }; }
    const bad = agrees(addon); return bad ? { ok: false, why: `refused: ${bad}` } : { ok: true, addon };
}
