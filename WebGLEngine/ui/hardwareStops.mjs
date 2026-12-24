// WebGLEngine/ui/hardwareStops.mjs -- 2026-12-24 -- WHAT NOBODY HAS SEEN ON A REAL GRAPHICS CARD, AS ONE LIST.
//
// hardware-session.html walks it. Each stop is a page of this engine, what to look for in words, and the backlog entries (tools/ship/nextRounds.mjs) it answers. `kind`:
//   look    a person says whether it looks right; the frame rate and any errors are taken meanwhile
//   bench   the page has a Run button and leaves a report; nothing to judge
//   check   the page runs by itself and leaves its answer
//   lag     no page: three readings of the bridge
// Gate: tools/ship/hardwareSession-selfcheck.mjs (every page is here, every backlog id is real and open).
"use strict";
export const STOPS = Object.freeze([
    { id: "rig-check", page: "/gpu-rig-check.html", kind: "check", secs: 40, title: "Does the card draw the same picture as the tests?", look: "", backlog: [] },
    { id: "atlantis", page: "/atlantis-host.html?auto", kind: "look", secs: 45, title: "Atlantis", look: "A garden city by the sea appears, and the camera moves through it smoothly.", backlog: ["atlantis-seen-on-gpu"] },
    { id: "atlantis-bomber", page: "/bomber.html", choose: "atlantis", kind: "look", secs: 45, title: "Atlantis behind the bomber", look: "The city is behind the aircraft, the right way up, and the planes look a sensible size over it.", backlog: ["atlantis-seen-on-gpu"] },
    { id: "garden", page: "/garden-host.html", kind: "look", secs: 60, title: "Abyssal Garden", look: "Kelp, rock and light under the sea. It can take up to a minute to build.", backlog: ["abyssal-garden-seen-on-gpu"] },
    { id: "garden-tank", page: "/sub-aquarium.html", choose: "abyssal garden", kind: "look", secs: 60, title: "Submarines in the Abyssal Garden", look: "The garden turns with the tank's camera, and a sub that goes behind kelp is hidden by it.", backlog: ["abyssal-garden-seen-on-gpu", "stealth-merged-3d-marks-gpu-look", "aquarium-hold-look-on-rig"] },
    { id: "stacks", page: "/sprite-stack-table.html?path=stack&n=50000", kind: "look", secs: 25, title: "50,000 stacked sprites", look: "A field of small solid-looking objects, with no flicker.", backlog: ["sprite-stack-ladder-and-adapters"] },
    { id: "gauges", page: "/gauges3000.html", kind: "look", secs: 20, title: "Gauges 3000 and its 3-D ticker", look: "A glowing core between six gauges, and solid letters walking along the bottom.", backlog: [] },
    { id: "hmc", page: "/hmc-bench.html", kind: "bench", secs: 60, title: "Bench: many random walks", look: "", backlog: ["device-verdicts"] },
    { id: "ising", page: "/ising-bench.html", kind: "bench", secs: 60, title: "Bench: magnets", look: "", backlog: ["device-verdicts"] },
    { id: "lag", page: null, kind: "lag", secs: 5, title: "What makes the bridge pause", look: "", backlog: ["sys-lag-reading"] },
]);
/** Frame times to what a person reads: the middle one, the slow ones, and frames a second. The first second is loading and is left out. */
export function frameStats(times, skipMs = 1000) {
    const d = []; for (let i = 1; i < times.length; i++) if (times[i - 1] - times[0] >= skipMs) d.push(times[i] - times[i - 1]); if (d.length < 10) return null;
    const s = [...d].sort((a, b) => a - b), r = (x) => Math.round(x * 10) / 10, mid = s[s.length >> 1]; return { fps: Math.round(1000 / mid), midMs: r(mid), slowMs: r(s[Math.floor(s.length * 0.95)]), frames: d.length };
}
/** The whole session as text to paste to whoever keeps the backlog. */
export function report({ card = "", when = "", results = {} }) {
    const say = { right: "LOOKS RIGHT", wrong: "SOMETHING IS WRONG", skip: "skipped", done: "done", failed: "FAILED" }, rows = STOPS.map((s) => { const r = results[s.id]; if (!r) return `- ${s.title}: not visited`;
        return `- ${s.title}: ${say[r.verdict] || r.verdict || "seen, no answer given"}${r.frames ? `, ${r.frames.fps} frames a second (slow ones ${r.frames.slowMs} ms)` : ""}${r.note ? `. "${r.note}"` : ""}${(r.errors || []).length ? `. Errors: ${r.errors.slice(0, 3).join(" | ")}` : ""}${s.backlog.length ? `  [${s.backlog.join(", ")}]` : ""}`; });
    return [`SweK hardware session, ${when}`, `Graphics card: ${card || "not named by the browser"}`, "", ...rows].join("\n");
}
