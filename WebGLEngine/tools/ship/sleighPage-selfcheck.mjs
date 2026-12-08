// WebGLEngine/tools/ship/sleighPage-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// sleigh.html really flies brain/sleighRun.mjs's run: boots the page in a browser, and for the options the page offers -- the village seed, the pilot, the present tanker -- steps the page's own run to
// its end and holds its summary to the module's flown in the same browser TO THE NUMBER, and to node's on what happened (see the note at the rows: the two engines differ in a last bit). The page computes nothing (its header says so); this is what holds it to that.
// Run: node tools/ship/sleighPage-selfcheck.mjs      (~15-25 s: a browser, four runs in the page, four in node)
//
// SABOTAGED 2026-12-08, each restored after:
//   P1 the page ignores the tanker box (always passes tanker: false)       -> 2 red (the tanker row to the number; refuelled at least once)
//   P2 the page ignores the pilot box (always the PD autopilot)            -> 1 red (the pilot row to the number)
"use strict";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../../brain/sleighRun.mjs";
import * as PB from "../../brain/peerBrain.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
function report(name, detail) { console.log(`  ----  ${name}   ${detail}`); }
console.log("sleighPage-selfcheck -- sleigh.html flies the gated run\n");

const skip = webgpuSkipReason(createRequire(import.meta.url));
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
            return out;
        }`,
    });
    ok("the harness booted sleigh.html and found its run", run.ok && run.result && run.result.booted, run.ok ? "" : String(run.reason || "").slice(0, 200));
    const errs = run.pageErrors || [];
    ok("the page threw nothing", errs.length === 0, errs.slice(0, 3).join(" | ").slice(0, 300));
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
        ok("the status line says what the run did (delivered n/n, DONE)", /delivered \d+\/\d+/.test(r.statAfter) && r.statAfter.includes("DONE"), r.statAfter.slice(0, 160));
    }
}
console.log(fails ? `\n${fails} FAIL` : "\nsleighPage-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
