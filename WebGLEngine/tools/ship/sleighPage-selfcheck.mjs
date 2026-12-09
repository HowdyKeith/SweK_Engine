// WebGLEngine/tools/ship/sleighPage-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// sleigh.html really flies brain/sleighRun.mjs's run: boots the page in a browser, and for the options the page offers -- the village seed, the pilot, the present tanker -- steps the page's own run to
// its end and holds its summary to the module's flown in the same browser TO THE NUMBER, and to node's on what happened (see the note at the rows: the two engines differ in a last bit). The page computes nothing (its header says so); this is what holds it to that.
// Run: node tools/ship/sleighPage-selfcheck.mjs      (~15-25 s: a browser, four runs in the page, four in node, and a page with a stand-in Christmas pack)
//
// SABOTAGED 2026-12-08, each restored after:
//   P1 the page ignores the tanker box (always passes tanker: false)       -> 2 red (the tanker row to the number; refuelled at least once)
//   P2 the page ignores the pilot box (always the PD autopilot)            -> 1 red (the pilot row to the number)
//   P3 the page never hides its drawn sleigh when the pack has one          -> 1 red
//   P4 the page drops its drawn boxes, not the pack's gift boxes            -> 1 red
"use strict";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../../brain/sleighRun.mjs";
import * as PB from "../../brain/peerBrain.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";

// A STAND-IN PACK, made here: the real pack's group and part names over one 1 m cube each (the pack is a download and is never in the tree, so the page is held to the loader with this).
// Written into the git-ignored GPU_Assets/xmas/ under a name the page never looks for by itself, and removed when the gate ends.
function fixtureGlb() {
    const P = [-0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, -0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, 0.5];
    const I = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 2, 3, 7, 2, 7, 6, 1, 2, 6, 1, 6, 5, 0, 4, 7, 0, 7, 3];
    const bin = Buffer.alloc(96 + 72); new Float32Array(bin.buffer, bin.byteOffset, 24).set(P); new Uint16Array(bin.buffer, bin.byteOffset + 96, 36).set(I);
    const nodes = [], add = (name, children = [], mesh = false, scale = null) => { nodes.push({ name, ...(children.length ? { children } : {}), ...(mesh ? { mesh: 0 } : {}), ...(scale ? { scale } : {}) }); return nodes.length - 1; };
    const part = (name, scale) => add(name, [add(`${name}_WBA_MAT_Christmas_Atlas_0`, [], true, scale)]);
    const groups = [
        add("WBA_Characters_GRP", [part("WBA_Character_Santa", [0.6, 1.8, 0.5]), part("WBA_Character_Reindeer", [2, 1.6, 0.6]), part("WBA_Character_Snowman", [1, 2, 1])]),
        add("WBA_Tree_GRP", [add("WBA_Environment_ChristmasTree", [part("WBA_Environment_ChristmasTree_Tree", [2, 6, 2])])]),
        add("WBA_Sleigh_GRP", [part("WBA_Vehicle_SantaSleigh", [1.8, 1.4, 4])]),   // long along Z: the page must turn it
        add("WBA_Train_GRP", [add("WBA_Vehicle_Train", [part("WBA_Vehicle_Train_GiftCart", [1, 1, 2])])]),
        add("WBA_Gifts_GRP", [part("WBA_Prop_GiftBox_01", [1, 1, 1]), part("WBA_Prop_GiftBox_02", [1, 0.8, 1]), part("WBA_Prop_GiftBag_01", [1, 1, 1]), part("WBA_Prop_GiftSack", [1, 1.2, 1])]),
    ];
    const root = add("WBA_ChristmasPack_GRP", groups);
    const json = { asset: { version: "2.0", generator: "sleighPage-selfcheck fixture" }, scene: 0, scenes: [{ nodes: [root] }], nodes,
        meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }], materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.8, 0.2, 0.2, 1] } }],
        accessors: [{ bufferView: 0, componentType: 5126, count: 8, type: "VEC3", min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5] }, { bufferView: 1, componentType: 5123, count: 36, type: "SCALAR" }],
        bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 96 }, { buffer: 0, byteOffset: 96, byteLength: 72 }], buffers: [{ byteLength: bin.length }] };
    let js = Buffer.from(JSON.stringify(json)); if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - (js.length % 4), 0x20)]);
    const head = Buffer.alloc(12); head.write("glTF", 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
    const ch = (len, type) => { const c = Buffer.alloc(8); c.writeUInt32LE(len, 0); c.writeUInt32LE(type, 4); return c; };
    return Buffer.concat([head, ch(js.length, 0x4e4f534a), js, ch(bin.length, 0x004e4942), bin]);
}

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
function report(name, detail) { console.log(`  ----  ${name}   ${detail}`); }
console.log("sleighPage-selfcheck -- sleigh.html flies the gated run\n");

const FIXTURE = "GPU_Assets/xmas/_sleigh-gate-fixture.glb";
const skip = webgpuSkipReason(createRequire(import.meta.url));
// v4943 -- a run KILLED at the sweep's cap never reaches the unlink below, and the fixture stayed in GPU_Assets/xmas/ on the rig,
// where glbConformance's census counted it and the release packer would have zipped it. Clear one left by an earlier run first.
try { fs.unlinkSync(path.join(ENG, FIXTURE)); } catch (e) { /* none left */ }
if (!skip) { fs.mkdirSync(path.join(ENG, "GPU_Assets/xmas"), { recursive: true }); fs.writeFileSync(path.join(ENG, FIXTURE), fixtureGlb()); }
if (skip) { console.log(`  SKIP  ${skip}`); report("*** NOT A PASS. ***", ""); fails++; }
else {
    const run = await runInEngineOrigin({
        engineRoot: ENG, timeoutMs: 240000,
        script: `async () => {
            const f = document.createElement("iframe"); f.style.width = "1000px"; f.style.height = "700px"; f.src = "/sleigh.html"; document.body.appendChild(f);
            await new Promise((res) => { f.onload = res; });
            const win = f.contentWindow, doc = win.document, wait = (ms) => new Promise((res) => setTimeout(res, ms));
            const t0 = performance.now();
            while (performance.now() - t0 < 30000 && !(win.__sleigh && win.__sleigh())) await wait(100);
            if (!(win.__sleigh && win.__sleigh())) return { booted: false };
            doc.getElementById("pauseBtn").click();   // the page's clock stops; the gate steps the run itself
            const sel = (id) => doc.getElementById(id);
            const toEnd = () => { const r = win.__sleigh(); while (!r.done) r.step(); return { summary: r.summary(), log: r.log.length, stat: sel("stat").textContent }; };
            const choose = async (o) => {
                const before = win.__sleigh();
                for (const [k, v] of Object.entries(o)) { const e = sel(k); if (e.type === "checkbox") e.checked = v; else e.value = String(v); }
                sel("newBtn").click();
                const t1 = performance.now(); while (performance.now() - t1 < 20000 && win.__sleigh() === before) await wait(50);
                return toEnd();
            };
            const out = { booted: true, defaults: ["seed", "houses", "pilot", "tanker", "wind"].map((id) => sel(id).type === "checkbox" ? sel(id).checked : sel(id).value) };
            out.plain = toEnd();
            out.tanker = await choose({ seed: 1, tanker: true });
            out.flight = await choose({ seed: 2, tanker: false, pilot: "flight" });
            out.wind = await choose({ seed: 3, tanker: false, pilot: "pd", wind: 4 });
            await wait(300); out.statAfter = sel("stat").textContent;
            // the module itself, flown in THIS browser (another module instance, the same engine): what the page must equal to the number
            const S = await import("/brain/sleighRun.mjs"), PF = await import("/brain/pilotFlightPolicy.mjs"), PB = await import("/brain/peerBrain.mjs");
            const w = PB.importBrain(PB.describePolicy("pilotFlightPolicy", PF), await (await fetch("/brain/pilotFlightWeightsDefault.json")).json());
            const strip = (x) => { const { log, ...rest } = x; return rest; };
            out.mod = { plain: strip(S.fly(1, { seconds: 3600 })), tanker: strip(S.fly(1, { tanker: true, seconds: 3600 })), flight: strip(S.fly(2, { pilot: PF.pilotFor(w.weights), seconds: 3600 })), wind: strip(S.fly(3, { wind: [4, 0, 0], seconds: 3600 })) };
            // the Christmas models: a second page, pointed at the stand-in pack
            const g = document.createElement("iframe"); g.style.width = "800px"; g.style.height = "500px"; g.src = "/sleigh.html?pack=/${FIXTURE}"; document.body.appendChild(g);
            await new Promise((res) => { g.onload = res; });
            const gw = g.contentWindow, t2 = performance.now();
            while (performance.now() - t2 < 30000 && !(gw.__sleighPack && (gw.__sleighPack().loaded || gw.__sleighPack().error))) await wait(100);
            out.pack = gw.__sleighPack ? gw.__sleighPack() : null;
            if (out.pack && out.pack.loaded) { const r = gw.__sleigh(); gw.document.getElementById("pauseBtn").click(); while (!r.presents.length) r.step(); await wait(300); out.packPresents = r.presents.length; out.packKinds = gw.__sleighPack().presentKinds; out.packOk = true; }
            out.noPack = win.__sleighPack ? win.__sleighPack() : null;
            return out;
        }`,
    });
    ok("the harness booted sleigh.html and found its run", run.ok && run.result && run.result.booted, run.ok ? "" : String(run.reason || "").slice(0, 200));
    try { fs.unlinkSync(path.join(ENG, FIXTURE)); } catch (e) { /* already gone */ }
    // the page asks for each place the pack might be, and a place it is not answers 404, which the browser logs as an error: those, and only those, are expected
    const errs = run.pageErrors || [], e404 = errs.filter((e) => /\b404\b/.test(e)), other = errs.filter((e) => !/\b404\b/.test(e));
    ok("the page threw nothing (its look for the pack in GPU_Assets/xmas/ may meet a 404 per place it is not)", other.length === 0 && e404.length <= 2 * 3, `${e404.length} 404s; ${other.slice(0, 3).join(" | ").slice(0, 300)}`);
    if (run.ok && run.result && run.result.booted) {
        const r = run.result, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        ok("its boxes start at village 1, 10 houses, the PD autopilot, no tanker, still air", same(r.defaults, ["1", "10", "pd", false, "0"]), JSON.stringify(r.defaults));
        const w = PB.importBrain(PB.describePolicy("pilotFlightPolicy", PF), JSON.parse(fs.readFileSync(path.join(ENG, "brain/pilotFlightWeightsDefault.json"), "utf8")));
        const strip = (x) => { const { log, ...rest } = x; return rest; };
        const node = { plain: strip(S.fly(1, { seconds: 3600 })), tanker: strip(S.fly(1, { tanker: true, seconds: 3600 })), flight: strip(S.fly(2, { pilot: PF.pilotFor(w.weights), seconds: 3600 })), wind: strip(S.fly(3, { wind: [4, 0, 0], seconds: 3600 })) };
        const rows = [["plain", "its default run is the module's village 1"], ["tanker", "the tanker box is the tanker: village 1, a sack of 3, docked and refilled"],
            ["flight", "the pilot box is the pilot: village 2 flown by the fruit fly trained to fly, loaded from its weights file"], ["wind", "the wind box is the wind: village 3, 4 m/s from the west"]];
        for (const [k, what] of rows) ok(`${what} -- the page's run is the module's in the same browser, to the number`, same(r[k].summary, r.mod[k]), JSON.stringify(r[k].summary));
        // node and Chromium differ in the last bit of a transcendental (measured 2026-12-08: the PD autopilot's first pitch command, 0.2592438288855902 against ...903; Math.cbrt(2.5) likewise),
        // and 15 minutes of flight amplify it, so the browser is held to node on what HAPPENED, not on the decimals: the same chimneys delivered, presents released, refuels and end.
        const what = (x) => [x.chimneys, x.delivered, x.released, x.refuels, x.end, x.status];
        for (const [k] of rows) ok(`${k}: the browser's run does what node's does (chimneys, delivered, released, refuels, end)`, same(what(r.mod[k]), what(node[k])), JSON.stringify([what(r.mod[k]), what(node[k])]));
        ok("the tanker run refuelled at least once", r.tanker.summary.refuels >= 1);
        const pk = r.pack || {};
        ok("with a pack, every part the stand-in names is found and nothing else: the train's GiftCart and the GiftBag are not presents, the group is not a part", pk.loaded && JSON.stringify(pk.names) === JSON.stringify({ sleigh: ["WBA_Vehicle_SantaSleigh"], reindeer: ["WBA_Character_Reindeer"], santa: ["WBA_Character_Santa"], snowman: ["WBA_Character_Snowman"], tree: ["WBA_Environment_ChristmasTree"], sack: ["WBA_Prop_GiftSack"], gift: ["WBA_Prop_GiftBox_01", "WBA_Prop_GiftBox_02"] }), JSON.stringify(pk.names || pk.error));
        ok("its sleigh and reindeer replace the drawn ones, trees and snowmen stand round the village, and the presents dropped are its gift boxes", pk.drawnSleigh === false && pk.drawnDeer === false && pk.decor > 10 && pk.gifts === 2 && r.packPresents >= 1 && r.packKinds.length >= 1 && r.packKinds.every((k) => k === "gift"), JSON.stringify({ d: pk.drawnSleigh, dd: pk.drawnDeer, decor: pk.decor, gifts: pk.gifts, presents: r.packKinds }));
        ok("the credit line names the pack, its author and CC BY 4.0 while it is used", /Stylized Christmas Pack by WillowBoxArt, CC BY 4\.0/.test(pk.credit || ""), (pk.credit || "").slice(0, 160));
        const np = r.noPack || {};
        ok(np.loaded ? "the default page found a downloaded pack on this box (GPU_Assets/xmas/), and credits it" : "with no pack, the page keeps its drawn models and says where to get the pack", np.loaded ? /WillowBoxArt/.test(np.credit) : (np.drawnSleigh === true && /GPU_Assets\/xmas/.test(np.credit || "")), (np.credit || "").slice(0, 160));
        ok("the status line says what the run did (delivered n/n, DONE)", /delivered \d+\/\d+/.test(r.statAfter) && r.statAfter.includes("DONE"), r.statAfter.slice(0, 160));
    }
}
console.log(fails ? `\n${fails} FAIL` : "\nsleighPage-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
