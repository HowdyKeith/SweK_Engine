// WebGLEngine/tools/native/useCircuitNative.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND AND THE SWITCH for tools/native/circuitNative.mjs. No exports, on purpose.
//   node tools/native/useCircuitNative.mjs build                                                      compiles the addon for this machine and checks it
//   NODE_OPTIONS="--import <absolute path of this file>" node tools/ship/takeFlyEscapeWary.mjs run    a training, and every process it starts, with the addon
// Without the switch a training uses the WebAssembly in brain/rl/circuitBatch.mjs. The weights are the same to the bit every way, so a round may be begun one way and ended another.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildNative, loadNative } from "./circuitNative.mjs";
import { useNative } from "../../brain/rl/circuitBatch.mjs";

const asked = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (asked && process.argv[2] !== "build") { console.log("usage: node tools/native/useCircuitNative.mjs build"); process.exitCode = 2; }
else {
    const b = asked ? buildNative() : { ok: true }, l = b.ok ? loadNative() : b;
    if (l.ok) useNative(l.addon);
    if (asked) { console.log(l.ok ? `built with ${b.cxx} and checked: ${b.file}` : `NOT USED: ${l.why}`); process.exitCode = l.ok ? 0 : 1; }
    else if (!l.ok) console.error(`[circuitNative] ${l.why}; going on without it`);
}
