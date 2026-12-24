// WebGLEngine/tools/ship/headToHead134Cmd.mjs -- runs Round H134 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead134Cmd.mjs read [--allow-software] [--sides 21,41]   (the rig runner's phase; writes brain/rig-results/head-to-head134.json)
// On a software adapter it writes the adapter's name and measures nothing (H103's rule); --allow-software runs the whole
// reading for a smoke and writes head-to-head134-smoke.json instead. --sides narrows the sheets (a smoke only; the round is H119's four).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead134.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { makeNedoGpuFused } from "../../physics/learned/nedoWgslFused.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const si = args.indexOf("--sides"), sides = si >= 0 && SMOKE ? args[si + 1].split(",").map(Number) : H.SIDES;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head134-smoke.json" : "head-to-head134.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h134] written " + path.relative(ENG, OUT).split(path.sep).join("/")); };

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H134", adapter: null, notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h134Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!H.adapterIsHardware(name) && !SMOKE) { write({ round: "H134", adapter: name, smoke: false }); exitCleanly(0); return; }
    const dev = await adapter.requestDevice();
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin")));
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const W = makeNedoGpuWide(dev, o), F = makeNedoGpuFused(dev, o), wide = (i, p, g) => W.forward(i, p, g), fused = (i, p, g) => F.forward(i, p, g);
    const fixtures = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8"));
    const t0 = Date.now(), r = { identity: await H.identity(fixtures, wide, fused, sides), timing: [] };
    const card = await startCard();
    for (const s of sides) r.timing.push(await H.timingAt(wide, fused, s));
    r.card = await card.end();
    write({ round: "H134", adapter: name, smoke: SMOKE, ...r, checks: H.checks(r, name), verdict: H.verdictOf(r), seconds: (Date.now() - t0) / 1000 });
    console.log(r.card.line);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead134Cmd.mjs read [--allow-software] [--sides 21,41]"); process.exitCode = 2; }
