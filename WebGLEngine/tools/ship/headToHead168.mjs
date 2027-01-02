// WebGLEngine/tools/ship/headToHead168.mjs -- Round H168 (brain/HEAD_TO_HEAD.md): Brian2's refractory rule as the default of the Shiu port
// (brain/lifShiuWgsl.mjs), flysim's rule kept as the default of brain/lifShiuPort.mjs for every round recorded before. The checks C1-C3 are
// computed here; C4 (every fly gate green) is read from the record headToHead168Cmd.mjs writes. The command is headToHead168Cmd.mjs.
import fs from "node:fs";
import path from "node:path";
import * as B from "../../brain/lifShiuWgsl.mjs";
import * as P from "../../brain/lifShiuPort.mjs";
import * as H165 from "./headToHead165.mjs";

/** The files that keep importing lifShiuWgsl.mjs (the page, its gate, buildNet's one user) and the two libraries themselves. */
export const KEEP = Object.freeze(["fly-brain.html", "brain/flyBrainPage-selfcheck.mjs", "brain/flywireData.mjs", "brain/lifShiuWgsl.mjs", "brain/lifShiuPort.mjs",
    // this round's own files compare the two libraries, so they import both (not named in the registration; disclosed in the result)
    "tools/ship/headToHead168.mjs", "tools/ship/headToHead168-selfcheck.mjs",
    // 2026-12-30 -- stage 19c (the bitter loop) is new work, and new work is meant to run the main library: its registered run used it, so the record is with it
    "tools/flyTasteLoop.mjs",
    // 2026-12-30 -- stage 19d (the meal) likewise: the page's small circuit is held to the main library's model, spike for spike
    "brain/flyMeal.mjs", "tools/ship/flyMeal-selfcheck.mjs",
    // 2027-01-01 -- stages 18 (his song) and 20 to 20f (his clock) likewise: new work of the fly life chat on the main library, each registered run with it. Written here when the chats' work was joined for v4956
    "brain/flySing.mjs", "brain/flySingPage.mjs", "tools/flySingCut.mjs", "tools/ship/flySing-selfcheck.mjs", "tools/ship/flySingPage-selfcheck.mjs",
    "brain/flyClock.mjs", "brain/flyClockShape.mjs", "brain/flyClockOut.mjs", "brain/flyClockCarve.mjs", "brain/flyClockNight.mjs", "brain/flyClockDepth.mjs", "brain/flyClockOne.mjs", "brain/flyClockRepeat.mjs", "brain/flyClockSpread.mjs", "brain/flyClockTypes.mjs",
    "tools/ship/flyClock-selfcheck.mjs", "tools/ship/flyClockShape-selfcheck.mjs", "tools/ship/flyClockOut-selfcheck.mjs", "tools/ship/flyClockCarve-selfcheck.mjs", "tools/ship/flyClockNight-selfcheck.mjs", "tools/ship/flyClockDepth-selfcheck.mjs", "tools/ship/flyClockOne-selfcheck.mjs", "tools/ship/flyClockRepeat-selfcheck.mjs", "tools/ship/flyClockSpread-selfcheck.mjs", "tools/ship/flyClockTypes-selfcheck.mjs"]);
/** Every code file that named lifShiuWgsl.mjs at the registration commit (a6094e180), from git grep. */
export const BEFORE = Object.freeze(["brain/flyBrainPage-selfcheck.mjs", "brain/flywireData.mjs", "brain/lifShiuWgsl-selfcheck.mjs", "fly-brain.html",
    "tools/ship/headToHead141.mjs", ...[142, 143, 144, 146, 147, 149, 150, 151, 152, 154, 155, 157, 158, 159, 160, 161, 162, 163, 165, 166, 167]
        .flatMap((n) => [`tools/ship/headToHead${n}-selfcheck.mjs`, `tools/ship/headToHead${n}.mjs`]),
    "tools/ship/headToHead145-selfcheck.mjs", "tools/ship/headToHead148-selfcheck.mjs", "tools/ship/headToHead156-selfcheck.mjs", "tools/ship/takeLifScale.mjs"]);
/** The fly gates C4 runs. */
export function flyGates(eng) {
    const g = ["brain/lifShiuWgsl-selfcheck.mjs", "brain/flyBrainPage-selfcheck.mjs"];
    for (let n = 141; n <= 167; n++) { const f = `tools/ship/headToHead${n}-selfcheck.mjs`; if (fs.existsSync(path.join(eng, f))) g.push(f); }
    return g;
}

const IMPORT = /(?:from\s*|import\(\s*)["'][^"']*\/?lifShiu(Wgsl|Port)\.mjs["']/g;
/** Which Shiu library each code file under eng imports: { file: ["Wgsl"|"Port", ...] }. */
export function scanImports(eng, { skip = /node_modules|\.git|rig-results|fixtures/ } = {}) {
    const out = {};
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name), rel = path.relative(eng, p).split(path.sep).join("/");
        if (skip.test(rel)) continue; if (e.isDirectory()) walk(p);
        else if (/\.(m?js|html)$/.test(e.name)) { const t = fs.readFileSync(p, "utf8"), m = [...t.matchAll(IMPORT)].map((x) => x[1]); if (m.length) out[rel] = [...new Set(m)]; } } };
    walk(eng); return out;
}

const eqSpikes = (a, b) => a.length === b.length && a.every((q, j) => q[0] === b[j][0] && q[1] === b[j][1]);
/** C1 and C2 on H165's test net (the CPU entry points stepped; the GPU entry point by its kernel text and makeLifCpu by its model). */
export async function defaults({ T = H165.TESTNET } = {}) {
    const { net, inp } = H165.testNet(T), o = { seed: T.poissonSeed }, steps = 1500;
    const run = (fn, x) => { const st = B.makeState(net.n, 64); fn(net, inp, st, steps, x); return st.spikes; };
    const model = async (mk, x) => { const m = mk(net, { seed: T.poissonSeed, ...x }); m.setInputs(inp); const r = await m.run(steps); return { rules: m.rules, spikes: r.spikes }; };
    const side = async (L) => ({
        stepCpu: { none: run(L.stepCpu, o), b2: run(L.stepCpu, { ...o, rules: "brian2" }), port: run(L.stepCpu, { ...o, rules: "port" }) },
        stepCpuActive: { none: run(L.stepCpuActive, o), b2: run(L.stepCpuActive, { ...o, rules: "brian2" }), port: run(L.stepCpuActive, { ...o, rules: "port" }) },
        makeLifCpu: { none: await model(L.makeLifCpu, {}), b2: await model(L.makeLifCpu, { rules: "brian2" }), port: await model(L.makeLifCpu, { rules: "port" }) },
        lifWgsl: { none: L.lifWgsl(), b2: L.lifWgsl({ rules: "brian2" }), port: L.lifWgsl({ rules: "port" }), constant: L.LIF_WGSL },
    });
    const b = await side(B), p = await side(P);
    const sum = (s, want, other) => ({
        stepCpu: eqSpikes(s.stepCpu.none, s.stepCpu[want]) && !eqSpikes(s.stepCpu.none, s.stepCpu[other]),
        stepCpuActive: eqSpikes(s.stepCpuActive.none, s.stepCpuActive[want]) && !eqSpikes(s.stepCpuActive.none, s.stepCpuActive[other]),
        makeLifCpu: s.makeLifCpu.none.rules === (want === "b2" ? "brian2" : "port") && eqSpikes(s.makeLifCpu.none.spikes, s.makeLifCpu[want].spikes) && !eqSpikes(s.makeLifCpu.none.spikes, s.makeLifCpu[other].spikes),
        lifWgsl: s.lifWgsl.none === s.lifWgsl[want] && s.lifWgsl.constant === s.lifWgsl[want] && s.lifWgsl.none !== s.lifWgsl[other],
        spikes: { none: s.stepCpu.none.length, b2: s.stepCpu.b2.length, port: s.stepCpu.port.length } });
    return { main: sum(b, "b2", "port"), port: { ...sum(p, "port", "b2"), explicitB2: eqSpikes(p.stepCpu.b2, b.stepCpu.b2) && eqSpikes(p.stepCpuActive.b2, b.stepCpuActive.b2) } };
}

/** A round registered after this one (headToHead169 on): new code is meant to use the main library, so C3 does not call it a stray.
 *  Added at H169, after H168's result; it changes no recorded verdict (H168's own record held no such file). */
export function laterRound(f) { const m = /^tools\/ship\/headToHead(\d+)(Cmd|-selfcheck)?\.mjs$/.exec(f); return LATER_BY_NAME.includes(f) || (!!m && Number(m[1]) > 168); }
/** 2026-12-24 (the v4952 merge): later work with no round number in its name that uses the main library, as meant: the fly day's song (its stage 12b) and its gate.
 *  2026-12-26 (the merge of every open branch): and the fly day's taste (its stage 19) and its gate, registered 2026-12-25 on the main library's rule; its run hashed that import, so it stays. */
export const LATER_BY_NAME = Object.freeze(["brain/flyDaySong.mjs", "tools/ship/flyDaySong-selfcheck.mjs", "brain/flyTaste.mjs", "tools/ship/flyTaste-selfcheck.mjs"]);

export function checks(r) {
    const four = (s) => s.stepCpu && s.stepCpuActive && s.makeLifCpu && s.lifWgsl;
    const wgslUsers = Object.entries(r.imports).filter(([, v]) => v.includes("Wgsl")).map(([k]) => k);
    const strays = wgslUsers.filter((f) => !KEEP.includes(f) && !laterRound(f)), unmoved = BEFORE.filter((f) => !KEEP.includes(f) && !(r.imports[f] || []).includes("Port"));
    const red = (r.gates || []).filter((g) => g.exit !== 0).map((g) => g.gate);
    return [
        { name: "C1 the library's default is Brian2's rule: stepCpu, stepCpuActive, makeLifCpu and the kernel text without rules equal rules: 'brian2' and differ from 'port'", ok: four(r.defaults.main), detail: JSON.stringify(r.defaults.main.spikes) },
        { name: "C2 lifShiuPort.mjs defaults to the port's rule at every entry point and passes an explicit 'brian2' through", ok: four(r.defaults.port) && r.defaults.port.explicitB2, detail: JSON.stringify(r.defaults.port.spikes) },
        { name: "C3 only the page, its gate and flywireData import lifShiuWgsl.mjs; every file that imported it before now imports lifShiuPort.mjs", ok: strays.length === 0 && unmoved.length === 0, detail: [...strays.map((f) => "stray " + f), ...unmoved.map((f) => "unmoved " + f)].join("; ") },
        { name: "C4 every fly gate passes after the change (lifShiuWgsl, flyBrainPage, headToHead141-167)", ok: Array.isArray(r.gates) && r.gates.length >= 20 && red.length === 0, detail: `${(r.gates || []).length} gates; red: ${red.join(", ") || "none"}` },
    ];
}
export function verdictOf(cks) {
    const bad = cks.filter((c) => !c.ok).map((c) => c.name.slice(0, 2));
    return { verdict: bad.length ? `NOT SWITCHED (${bad.join(", ")})` : "DEFAULT SWITCHED" };
}
export function report(r) {
    return [...(r.gates || []).map((g) => `[h168] ${g.exit === 0 ? "green" : "RED  "} ${g.gate} (${g.seconds.toFixed(0)} s)`),
            ...r.checks.map((c) => `[h168] ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`), `[h168] VERDICT: ${r.verdict.verdict}`];
}
