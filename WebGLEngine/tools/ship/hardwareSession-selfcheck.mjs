// WebGLEngine/tools/ship/hardwareSession-selfcheck.mjs -- 2026-12-24
// Run: node tools/ship/hardwareSession-selfcheck.mjs
//
// GATES hardware-session.html and ui/hardwareStops.mjs: one sitting for everything only a real graphics card can answer. What must hold: the stops are real pages and answer real, open
// backlog entries; an open HARDWARE entry about LOOKING at a page is on the list; and the page keeps an answer, moves on, and puts all of it in the text to paste. What it cannot
// say from here is what the pages look like: that is the point of it.
// Broken on copies, 2026-12-24, each caught: the slow frames read off the fast end; "wrong" written as right; a stop at a page that is not here.
"use strict";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { STOPS, frameStats, report } from "../../ui/hardwareStops.mjs"; import { openEntries } from "./nextRounds.mjs"; import { runInEngineOrigin } from "./webgpuHarness.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."); let fails = 0; const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + String(d).slice(0, 400) : "")); if (!c) fails++; };
const open = openEntries(), ids = new Set(open.map((e) => e.id)), asked = new Set(STOPS.flatMap((s) => s.backlog));
ok("!! every stop is a page of this engine", STOPS.every((s) => !s.page || fs.existsSync(path.join(ENG, s.page.slice(1).split("?")[0]))));
ok("!! every backlog entry named is real and still open", [...asked].every((i) => ids.has(i)), [...asked].filter((i) => !ids.has(i)).join() || asked.size + " entries");
const looks = open.filter((e) => /-(seen-on-gpu|look-on-rig|gpu-look)$/.test(e.id)).map((e) => e.id); ok("!! every open entry that only needs looking at is a stop", looks.length > 2 && looks.every((i) => asked.has(i)), looks.filter((i) => !asked.has(i)).join() || looks.join());
ok("a stop to look at says what to look for, in words", STOPS.every((s) => s.kind !== "look" || s.look.length > 30));
const t = [0]; for (let i = 0; i < 40; i++) t.push(t.at(-1) + 50); for (let i = 0; i < 100; i++) t.push(t.at(-1) + (i % 10 ? 10 : 40)); const f = frameStats(t, 2000); ok("the frame rate leaves loading out, and the slow frames are not averaged away", f.fps === 100 && f.slowMs === 40 && frameStats([0, 16]) === null, JSON.stringify(f));
const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 60000, script: `async () => { localStorage.removeItem("swek.hardwareSession"); const f = document.createElement("iframe"); f.style.cssText = "width:1100px;height:700px"; f.src = "/hardware-session.html"; document.body.append(f);
  const until = async (fn, ms = 20000) => { const t = performance.now(); for (;;) { let v; try { v = fn(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await new Promise((r) => setTimeout(r, 100)); } }; const w = await until(() => f.contentWindow._session && f.contentWindow), d = w.document, S = w._session, el = (i) => d.getElementById(i), out = {};
  const G = [...d.querySelectorAll("#list button")].findIndex((b) => /Gauges/.test(b.textContent)); S.open(G); const inner = () => d.querySelector("#stage iframe"); out.opened = !!(await until(() => /gauges3000/.test(inner().contentWindow.location.href) && inner().contentDocument.body.dataset.core)); await until(() => /frames a second/.test(el("live").textContent)); inner().contentWindow.console.error("a made-up error"); await new Promise((r) => setTimeout(r, 200));
  el("wrong").click(); out.asks = S.at === G; el("note").value = "too dark"; el("wrong").click(); out.moved = S.at !== G; out.kept = JSON.parse(w.localStorage.getItem("swek.hardwareSession")).results.gauges;
  S.open(G + 1); out.bench = await until(() => S.state.results.hmc && S.state.results.hmc.verdict, 25000); S.open(G + 3); out.lag = await until(() => S.state.results.lag && S.state.results.lag.verdict); out.text = S.text(); localStorage.removeItem("swek.hardwareSession"); return out; }` });
const o = r.ok ? r.result : {}; if (!r.ok) ok("the page opens", false, r.reason || r.error);
ok("!! a stop opens its page, and saying something is wrong asks what before it moves on", o.opened && o.asks && o.moved, JSON.stringify(o).slice(0, 200));
ok("!! the answer is kept with the frame rate and the page's errors", o.kept && o.kept.verdict === "wrong" && o.kept.note === "too dark" && o.kept.frames && o.kept.frames.fps > 0 && o.kept.errors.includes("a made-up error"), JSON.stringify(o.kept));
ok("a bench presses its own button and says how it ended; the readings say so when no bridge answers", !!o.bench && o.lag === "failed", o.bench + " " + o.lag);
ok("!! the text to paste holds the answer, the stops not visited and the backlog ids", /Gauges 3000[^\n]*SOMETHING IS WRONG[^\n]*"too dark"/.test(o.text || "") && /Atlantis: not visited|Atlantis: .*atlantis-seen-on-gpu/.test(o.text || "") && report({ results: { atlantis: { verdict: "right" } } }).includes("Atlantis: LOOKS RIGHT  [atlantis-seen-on-gpu]"), (o.text || "").slice(0, 200));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
