// WebGLEngine/tools/ship/engineBake.mjs -- 2026-12-27 -- records the town car's engine out of github.com/Meenic/firing-order (MIT), which works an engine's sound out from its cylinders, valves and pipes.
//
//   node tools/ship/engineBake.mjs --from <a clone of it> [--check]      writes vendor/firing-order/car.bin and car.json, or with --check says whether they come out the same; needs g++ and, on Linux, libasound2-dev
//
// The program is compiled as it is, with a main() of ours beside it that holds the engine at one speed after another (its own hold(), made "for another program that has its own car") and writes down what a
// microphone outside hears. Each piece is a whole number of the engine's cycles and its end runs into its beginning, so that it can go round without a click. One channel, 24,000 numbers a second, 16 bits.
// Gate: tools/ship/townEngine-selfcheck.mjs.
"use strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), OUT = path.join(ENG, "vendor", "firing-order"), RATE = 24000, LONG = 1.5, FADE = 0.12;
export const UPSTREAM = Object.freeze({ repo: "https://github.com/Meenic/firing-order", commit: "e4ee0402936cb94761ddd2bfd2aec2778f4606e6", engine: "1.9 TDI" }), SPEEDS = Object.freeze([900, 1400, 2000, 2800, 3800]);
const MAIN = `
int main(int argc, char** argv) {
    flushDenormals(); const auto specs = makeEngines(); const EngineSpec* s = nullptr; for (const auto& x : specs) if (x.name == argv[1]) s = &x; if (!s) return 2;
    std::FILE* f = std::fopen(argv[2], "wb"); if (!f) return 3; Engine e(*s); Studio st; st.mic = 0; st.volume = 0.9; e.warmStart(); std::vector<float> buf(512);
    for (int i = 3; i < argc; ++i) { const double rpm = std::atof(argv[i]); for (int k = 0; k < 48000 * 5 / 256; ++k) { e.hold(rpm, rpm < 1000 ? 0.06 : 0.35, false, true, k ? 0.006 : 0.0); st.render(e, buf.data(), 256); if (k >= 48000 * 2 / 256) std::fwrite(buf.data(), 4, 512, f); } }
    std::fclose(f); return 0;
}
`;
export function bake(from) {
    const src = path.join(from, "firing-order.cpp"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "swek-engine-")); try {
        const text = fs.readFileSync(src, "utf8"); if (!/int main\(int argc, char\*\* argv\) \{/.test(text)) throw new Error("this is not the firing-order.cpp that was read"); fs.writeFileSync(path.join(dir, "a.cpp"), text.replace("int main(int argc, char** argv) {", "int its_main(int argc, char** argv) {") + MAIN);
        execFileSync("g++", ["-O2", "-std=c++17", path.join(dir, "a.cpp"), "-o", path.join(dir, "a"), ...(process.platform === "linux" ? ["-lasound"] : []), "-lpthread"], { stdio: "inherit" }); execFileSync(path.join(dir, "a"), [UPSTREAM.engine, path.join(dir, "raw"), ...SPEEDS.map(String)], { stdio: "inherit" });
        const b = fs.readFileSync(path.join(dir, "raw")), raw = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), each = raw.length / 2 / SPEEDS.length, loops = [], parts = []; let at = 0;
        SPEEDS.forEach((rpm, i) => {
            const half = (n) => { const j = 2 * (i * each + 2 * n); return (raw[j] + raw[j + 1] + raw[j + 2] + raw[j + 3]) / 4; }, cycle = 120 / rpm, n = Math.round(Math.round(LONG / cycle) * cycle * RATE), fade = Math.round(FADE * RATE), x = new Float32Array(n);
            for (let k = 0; k < n; k++) { const u = k < n - fade ? 0 : (k - n + fade) / fade; x[k] = half(fade + k) * Math.cos(u * Math.PI / 2) + (u ? half(fade + k - n) * Math.sin(u * Math.PI / 2) : 0); }   // the last bit of it goes over into what came before its first
            const mean = x.reduce((a, v) => a + v, 0) / n, loud = Math.sqrt(x.reduce((a, v) => a + (v - mean) ** 2, 0) / n), top = x.reduce((a, v) => Math.max(a, Math.abs(v - mean)), 0), k = Math.min(0.13 / loud, 0.95 / top); parts.push(Buffer.from(Int16Array.from(x, (v) => Math.round((v - mean) * k * 32767)).buffer)); loops.push({ rpm, at, n }); at += n;
        });
        return { bin: Buffer.concat(parts), json: JSON.stringify({ from: `${UPSTREAM.repo} ${UPSTREAM.commit.slice(0, 7)}, ${UPSTREAM.engine}`, rate: RATE, loops }) + "\n" };
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const i = process.argv.indexOf("--from"); if (i < 0) { console.log("node tools/ship/engineBake.mjs --from <a clone of firing-order> [--check]"); process.exit(1); } const o = bake(process.argv[i + 1]);
    if (process.argv.includes("--check")) { const same = fs.readFileSync(path.join(OUT, "car.bin")).equals(o.bin) && fs.readFileSync(path.join(OUT, "car.json"), "utf8") === o.json; console.log(same ? "the same" : "NOT the same"); process.exit(same ? 0 : 1); }
    fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, "car.bin"), o.bin); fs.writeFileSync(path.join(OUT, "car.json"), o.json); console.log(`${o.bin.length} bytes: ${o.json}`);
}
