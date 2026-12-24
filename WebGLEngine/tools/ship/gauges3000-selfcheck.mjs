// WebGLEngine/tools/ship/gauges3000-selfcheck.mjs -- v3026
//
// Run: node tools/ship/gauges3000-selfcheck.mjs
// Section 5 broken on copies, 2026-12-24, each caught: the panel not told to stand in; readings dropped; the front page line not sent; another site believed.
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// GATES gauges3000.html -- a page called "gauges" where half the needles were sine waves.
//
// Six gauges. THREE WERE REAL -- cores, memory, fps, each flagged `live: true` -- AND THREE WERE SYNTHETIC:
// SIGNAL was 62 + 30*sin(t), FLUX a sine times a cosine, SHIELD another sine. The author KNEW: the `live` flag
// exists in the data and has since the page was written.
//
// IT WAS NEVER RENDERED. So a viewer saw six identical dials and could not tell which three meant anything.
// That is this session's recurring shape one more time -- THE DISTINCTION EXISTED IN THE DATA AND WAS INVISIBLE
// IN THE VIEW -- and it is the same defect as a peer reporting engineVersion nobody displayed, a gate carrying a
// verdict nobody read, and a robot with lights that flashed on a timer.
//
// A DECORATIVE GAUGE ON A DEMO PAGE IS FINE. ONE THAT PASSES AS TELEMETRY IS NOT, and the difference is one word
// on a label.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENG = path.join(HERE, "..", "..");
const page = fs.readFileSync(path.join(ENG, "gauges3000.html"), "utf8");
let fails = 0;
const ok = (name, cond, detail) => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (detail ? "   " + detail : "")); if (!cond) fails++; };

// ---- 1. THE DISTINCTION IS RENDERED, NOT MERELY RECORDED --------------------------------------------------
{
    ok("!! decorative gauges are LABELLED as such", /fillText\("decorative"/.test(page),
       "the `live` flag existed in the data since the page was written and was never drawn -- three real readings and three sine waves looked identical");
    ok("...and the label is drawn under the gauge, not in a comment", /y \+ rad \* 1\.5 \+ 12/.test(page));
    ok("the remaining synthetic gauges are flagged", (page.match(/decorative: true/g) || []).length === 2,
       "FLUX and SHIELD stay -- a demo page is allowed decoration, it is not allowed to imply measurement");
}

// ---- 2. A REAL SIGNAL REPLACED A SINE WAVE -------------------------------------------------------------------
{
    ok("!! SIGNAL's sine wave is gone", !/label: "SIGNAL"/.test(page) && !/62 \+ 30 \* Math\.sin/.test(page),
       "a gauge on a page called 'gauges' that shows a sine wave is a screensaver with a legend");
    ok("...replaced by BRAIN, reading real activity", /label: "BRAIN"/.test(page) && /val: \(\) => brainPct/.test(page));
    ok("...and it is marked live", /label: "BRAIN"[^}]*live: true/.test(page),
       "the flag has to be true for the right reason, not just present");
}

// ---- 3. ONE OWNER FOR WHAT A STATE MEANS ------------------------------------------------------------------------------
{
    ok("!! it imports the SHARED activity module", /tools\/roundhouse\/activity\.mjs/.test(page) && /A\.readActivity/.test(page),
       "a second reading of 'running' living in a demo page is the duplicated-table class this tree has paid for seven times -- and a demo is where a copy goes unnoticed longest");
    ok("...and maps progress the same way the brain lights do", /a\.round \/ a\.maxRounds/.test(page),
       "round N of M, so the dial shows PROGRESS rather than mere activity");
    ok("!! a lost bridge reads 0 with state unknown, not idle", /brainState = "unknown"; brainPct = 0;/.test(page),
       "an unreachable engine and an idle engine are different facts, and a dial at zero must not be the only thing said about either");
    ok("unattended is given its own value rather than folded into running", /a\.state === "unattended" \? 50/.test(page),
       "a run nothing has updated is not a run in progress");
    ok("a running box with no round yet is not zero", /a\.state === "running" \? 5/.test(page),
       "it is still running, and a dial at zero would say otherwise");
}

// ---- 4. IT REMAINS A DEMO, and says so -------------------------------------------------------------------------------
{
    ok("the page is still declared fx", /demo:category" content="fx"/.test(page),
       "wiring one real signal does not make an LCARS FX page a dashboard, and relabelling it as one would be the overclaim");
    ok("the live gauges outnumber the decorative ones", (page.match(/live: true/g) || []).length > (page.match(/decorative: true/g) || []).length,
       "4 live to 2 decorative -- and both kinds are now legible at a glance");
}

// ---- 5. ONE PANEL FOR THE GAUGES AND THE AVATAR, THE REAL READINGS IN IT, AND THE 3-D TICKER (2026-12-24) ---------------
// Keith: it has "both gauges and avatar orb in one full panel, which should swap for the separate left gauges / right avatar set. Then when switched from the full panel set, back to
// separate left right." And: "does [it] have our 3d ticker enabled in it?" It had a flat line reading ALL SYSTEMS GREEN whatever was happening.
{
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 90000, script: `async () => {
        const f = document.createElement("iframe"); f.style.width = "1300px"; f.style.height = "900px"; localStorage.removeItem("swek.serverAvatarMode"); f.src = "/server.html"; document.body.appendChild(f);
        const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (fn, ms = 20000) => { const t = performance.now(); for (;;) { let v = null; try { v = fn(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(100); } };
        const w = await until(() => f.contentWindow._avatarSwitch && f.contentWindow._serverDials && f.contentWindow), d = w.document, el = (i) => d.getElementById(i), box = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.right, b.top, b.bottom, b.width].map(Math.round); };
        await until(() => d.querySelector("#dialsRobot svg") && el("dials").children.length); await wait(400); const sets = () => ({ row: box(el("dialsRow")), dials: box(el("dials")), host: box(el("dialsRobot")) }), out = { before: sets() };
        await w._avatarSwitch.set("gauges3000"); w._serverDials.setStats({ cpu: 41, ram: 63, gpu: 7, swekpeers: 2, swekremotepeers: 1 }); el("tickText").textContent = "Peer Kitchen joined"; await wait(300);
        const g = () => d.querySelector("#dialsRobot iframe"), page = () => g().contentDocument.body.dataset; out.full = { ...sets(), frame: box(g()) }; out.gauges = await until(() => /CPU=41/.test(page().gauges) && page().gauges); { const w = g().contentWindow; w.dispatchEvent(new w.MessageEvent("message", { origin: "https://elsewhere.example", data: { type: "swek:panel", gauges: { cpu: 99 }, line: "not ours" } })); out.foreign = [page().gauges, page().ticker || ""].join(); }
        const T = await until(() => g().contentWindow._ticker3d); out.backend = T && T.backend; out.ticker = page().ticker; if (T) { T.say("Peer Kitchen joined"); const a = await until(() => T.letters && T.state()[0][0] < 1.2 && T.state(), 25000); await wait(800); const b = T.state();
            const on = b.filter((q) => q[1] < 1); out.letters = { n: on.length, moved: a && b[0][0] - a[0][0], order: on.every((q, i) => !i || q[0] > on[i - 1][0]), lean: Math.max(...b.slice(0, 5).map((q) => q[2])), low: Math.min(...on.map((q) => q[1])) }; out.next = await until(() => /Kitchen/.test(T.text) && T.text, 25000); }
        await w._avatarSwitch.set("svg"); await wait(500); out.after = sets(); out.svg = !!d.querySelector("#dialsRobot svg") && !d.querySelector("#dialsRobot iframe"); return out; }` });
    const o = r.ok ? r.result : null, gone = (b) => b && b[4] === 0, near = (a, b, t = 3) => Math.abs(a - b) <= t; if (!o) ok("the front page opens in a browser", false, String(r.reason || r.error).slice(0, 200)); else {
        ok("!! choosing it puts ONE panel where the gauges and the avatar were, across the whole row", !gone(o.before.dials) && gone(o.full.dials) && near(o.full.frame[0], o.full.row[0]) && near(o.full.frame[1], o.full.row[1]), JSON.stringify(o.full));
        ok("!! ...and choosing another brings the gauges back on the left and the avatar on the right, as they were", o.svg && JSON.stringify(o.after) === JSON.stringify(o.before) && o.after.dials[1] <= o.after.host[0], JSON.stringify(o.after));
        ok("!! what another site sends it is not shown", /CPU=41/.test(o.foreign || "") && !/99|not ours/.test(o.foreign || "99"), String(o.foreign));
        ok("!! its six gauges are the six it stands in for, with their readings and nothing decorative", /^CPU=41,RAM=63,GPU=7,PEERS=2,REMOTES=1,BATTERY=/.test(o.gauges || ""), String(o.gauges));
        ok("!! the ticker is the 3-D one: letters upright on the floor, in reading order, running right to left", o.ticker === "3d" && o.letters && o.letters.n > 8 && o.letters.moved < -0.2 && o.letters.order && o.letters.lean < 0.35 && o.letters.low > -0.1, o.backend + " " + JSON.stringify(o.letters));
        ok("...and it takes the front page's own line next", /Peer Kitchen joined/.test(o.next || ""), String(o.next)); }
    ok("no line claims all is well without looking", !/SYSTEMS GREEN[^.\n]*"|NOMINAL|LOCKSTEP LOCKED/.test(page));
}

console.log(fails ? "\ngauges3000-selfcheck: " + fails + " FAILED" : "\ngauges3000-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
