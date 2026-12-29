// WebGLEngine/tools/ship/engineBake.mjs -- 2026-12-27 -- records the town car's engine, and two for the aircraft, out of github.com/Meenic/firing-order (MIT), which works an engine's sound out from its cylinders, valves and pipes.
//
//   node tools/ship/engineBake.mjs --from <a clone of it> [--check]      writes vendor/firing-order/car.* and planes.*, or with --check says whether they come out the same; needs g++ and, on Linux, libasound2-dev
//
// The program is compiled as it is, with a main() of ours beside it that holds the engine at one speed after another (its own hold(), made "for another program that has its own car") and writes down what a
// microphone outside hears. Each piece is a whole number of the engine's cycles and its end runs into its beginning, so that it can go round without a click. One channel, 24,000 numbers a second, 16 bits.
// Gates: tools/ship/townEngine-selfcheck.mjs, tools/ship/planeEngines-selfcheck.mjs.
"use strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url"; import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), OUT = path.join(ENG, "vendor", "firing-order"), RATE = 24000, LONG = 1.5, FADE = 0.12;
export const UPSTREAM = Object.freeze({ repo: "https://github.com/Meenic/firing-order", commit: "e4ee0402936cb94761ddd2bfd2aec2778f4606e6", engine: "1.9 TDI" }), SPEEDS = Object.freeze([900, 1400, 2000, 2800, 3800]);
/** 2026-12-27 -- the aircraft (audio/planeEngines.mjs): three speeds each, "speed:how far the throttle is open". */
export const PLANES = Object.freeze({ radial: { engine: "Radial Aircraft", at: ["1000:0.3", "1500:0.6", "2100:0.9"] }, v12: { engine: "Fighter-plane V12", at: ["1400:0.35", "2000:0.6", "2700:0.9"] } });
const MAIN = `
int main(int argc, char** argv) {
    flushDenormals(); const auto specs = makeEngines(); const EngineSpec* s = nullptr; for (const auto& x : specs) if (x.name == argv[1]) s = &x; if (!s) return 2;
    std::FILE* f = std::fopen(argv[2], "wb"); if (!f) return 3; Engine e(*s); Studio st; st.mic = 0; st.volume = 0.9; e.warmStart(); std::vector<float> buf(512);
    for (int i = 3; i < argc; ++i) { const double rpm = std::atof(argv[i]); const char* colon = std::strchr(argv[i], ':'); const double gas = colon ? std::atof(colon + 1) : rpm < 1000 ? 0.06 : 0.35; for (int k = 0; k < 48000 * 5 / 256; ++k) { e.hold(rpm, gas, false, true, k ? 0.006 : 0.0); st.render(e, buf.data(), 256); if (k >= 48000 * 2 / 256) std::fwrite(buf.data(), 4, 512, f); } }
    std::fclose(f); return 0;
}
`;
export function bake(from) {
    const src = path.join(from, "firing-order.cpp"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "swek-engine-")); try {
        const text = fs.readFileSync(src, "utf8"); if (!/int main\(int argc, char\*\* argv\) \{/.test(text)) throw new Error("this is not the firing-order.cpp that was read"); fs.writeFileSync(path.join(dir, "a.cpp"), text.replace("int main(int argc, char** argv) {", "int its_main(int argc, char** argv) {") + MAIN);
        execFileSync("g++", ["-O2", "-std=c++17", path.join(dir, "a.cpp"), "-o", path.join(dir, "a"), ...(process.platform === "linux" ? ["-lasound"] : []), "-lpthread"], { stdio: "inherit" }); const made = (engine, asked) => {
        execFileSync(path.join(dir, "a"), [engine, path.join(dir, "raw"), ...asked.map(String)], { stdio: "inherit" }); const SPEEDS = asked.map(parseFloat);
        const b = fs.readFileSync(path.join(dir, "raw")), raw = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), each = raw.length / 2 / SPEEDS.length, loops = [], parts = []; let at = 0;
        SPEEDS.forEach((rpm, i) => {
            const half = (n) => { const j = 2 * (i * each + 2 * n); return (raw[j] + raw[j + 1] + raw[j + 2] + raw[j + 3]) / 4; }, cycle = 120 / rpm, n = Math.round(Math.round(LONG / cycle) * cycle * RATE), fade = Math.round(FADE * RATE), x = new Float32Array(n);
            for (let k = 0; k < n; k++) { const u = k < n - fade ? 0 : (k - n + fade) / fade; x[k] = half(fade + k) * Math.cos(u * Math.PI / 2) + (u ? half(fade + k - n) * Math.sin(u * Math.PI / 2) : 0); }   // the last bit of it goes over into what came before its first
            const mean = x.reduce((a, v) => a + v, 0) / n, loud = Math.sqrt(x.reduce((a, v) => a + (v - mean) ** 2, 0) / n), top = x.reduce((a, v) => Math.max(a, Math.abs(v - mean)), 0), k = Math.min(0.13 / loud, 0.95 / top); parts.push(Buffer.from(Int16Array.from(x, (v) => Math.round((v - mean) * k * 32767)).buffer)); loops.push({ rpm, at, n }); at += n;
        });
        return { bin: Buffer.concat(parts), loops }; };
        const said = (engine, loops) => JSON.stringify({ from: `${UPSTREAM.repo} ${UPSTREAM.commit.slice(0, 7)}, ${engine}`, rate: RATE, loops }) + "\n", car = made(UPSTREAM.engine, SPEEDS), planes = { bins: [], loops: [], at: 0 };
        for (const [engine, p] of Object.entries(PLANES)) { const m = made(p.engine, p.at); planes.bins.push(m.bin); planes.loops.push(...m.loops.map((l) => ({ engine, rpm: l.rpm, at: l.at + planes.at, n: l.n }))); planes.at += m.bin.length / 2; }
        return { "car.bin": car.bin, "car.json": Buffer.from(said(UPSTREAM.engine, car.loops)), "planes.bin": Buffer.concat(planes.bins), "planes.json": Buffer.from(said(Object.values(PLANES).map((p) => p.engine).join(" and "), planes.loops)) };
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("engineBake", { values: { "--from": "path" }, flags: ["--check"] }), from = cli.values["--from"]; if (!from) { console.log("node tools/ship/engineBake.mjs --from <a clone of firing-order> [--check]"); process.exit(1); } const o = bake(from);
    if (cli.flags.has("--check")) { const same = Object.entries(o).every(([n, b]) => fs.readFileSync(path.join(OUT, n)).equals(b)); console.log(same ? "the same" : "NOT the same"); process.exit(same ? 0 : 1); }
    fs.mkdirSync(OUT, { recursive: true }); for (const [n, b] of Object.entries(o)) { fs.writeFileSync(path.join(OUT, n), b); console.log(`${n}: ${b.length} bytes${n.endsWith(".json") ? " " + b : ""}`); }
}
