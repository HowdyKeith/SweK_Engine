// WebGLEngine/brain/idleTraining.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/idleTraining-selfcheck.mjs.
//
// BACKGROUND TRAINING, THE RULES OF IT (Keith, 2026-12-29: "while server.html is idls, could a separate ai propose fly trainings in SweK and try trainings?" and "would we have a panel for
// background trainings for different swek fly/gpu brain trainings, in different modes?"). Pure: no clock, no files, no processes; ai-bridge/idleTrainingBridge.js has those.
//
//   - A training is a MENU of named numbers with fixed choices. Whoever proposes, the AI or the menu itself, can only name choices that are on it: no code, no other number (readAnswer).
//   - A try is judged against what is kept now, on gardens or docking runs that no try has used before (seedsFor), twice: the first check, and for one that passes a second on fresh ones (judge). The two are paired: the
//     same gardens for both. Passing takes a gain over the training's `least` and over two standard errors, both times.
//   - A winner only WAITS. Nothing is replaced until Keep is pressed, and what is kept is kept on this machine, in the bridge's own file: no file of the engine changes, and no page uses it by itself.
//   - Each run is a child process at low priority that rests part of the time, and it stops for the moment when somebody is at the page or the machine is busy (mayRun).
"use strict";
import * as N from "./flySurge.mjs";
import { layOut } from "./flySurgeRuns.mjs";
import { evaluate } from "./rl/dockPolicy.js";
import { createTrainer } from "./rl/idleTrainer.js";

const knob = (label, unit, now, choices) => Object.freeze({ label, unit, now, choices: Object.freeze(choices) });
/** The trainings. now: the engine's own setting. better: "lower" or "higher" scores; unit: the score's. checks: gardens or docking runs in each of the two checks. least: the smallest gain that counts. */
export const TRAININGS = Object.freeze({
    // left off the menu on purpose: the quarter turn's 100 ms and the 190 ms from the smell to the surge, which are measured in real flies
    "fly-search": Object.freeze({ name: "Fly: finding the smell", kind: "fly", better: "lower", unit: "s", score: "seconds to the source (25 if it never gets there)", checks: 1500, least: 0.3,
        what: "The rain garden's fly, eyes shut, looks for a smell in the wind. A try changes how it searches.",
        menu: Object.freeze({
            wait: knob("wait without the smell before it searches", "hundredths of a second", 45, [15, 30, 45, 60, 90]), leg: knob("sweeps across the wind, the first and what each next one adds", "cm", 10, [5, 10, 15, 20, 30]),
            cast: knob("speed while it searches", "cm/s", 25, [15, 20, 25, 30, 35]), surge: knob("speed while it smells it", "cm/s", 40, [25, 32, 40, 48, 55]) }) }),
    "gpu-dock": Object.freeze({ name: "GPU Brain: docking a ship", kind: "gpu", better: "higher", unit: "points", score: "docking reward", checks: 400, least: 0.2, tries: 2400,
        what: "The GPU Brain's small network learns to dock. A try trains a new one with other settings. It trains on the processor, not on the graphics card.",
        menu: Object.freeze({
            lr: knob("size of a learning step", "", 0.08, [0.03, 0.05, 0.08, 0.12]), sigma: knob("how far it experiments", "", 0.12, [0.05, 0.08, 0.12, 0.2]),
            pop: knob("experiments in each step", "", 20, [12, 20, 32]), hidden: knob("cells in each of its two layers", "", 16, [8, 16, 24]), seed: knob("start", "", 3, [1, 2, 3, 4, 5, 6]) }) }),
});
/** The modes, in the panel's order. runs: tries are flown; ai: the AI proposes; night: only at night. */
export const MODES = Object.freeze({
    off: Object.freeze({ label: "Off", says: "Nothing runs and nobody is asked." }),
    suggest: Object.freeze({ label: "Suggest only", says: "The AI proposes. Nothing runs until you press Try it.", ai: true }),
    idle: Object.freeze({ label: "Idle", says: "When nobody is using this page, it tries what is on the menu.", runs: true }),
    "idle-ai": Object.freeze({ label: "Idle + AI", says: "The same, and the AI chooses what to try next.", runs: true, ai: true }),
    night: Object.freeze({ label: "Overnight", says: "Idle + AI, from 23:00 to 07:00 only.", runs: true, ai: true, night: true }),
});
export const RULES = Object.freeze({ idleS: 300, beatS: 150, busy: 0.5, from: 23, to: 7, waiting: 5, suggestions: 3, history: 60, shares: Object.freeze([0.25, 0.5, 1]), sure: 2 });

export const standard = (id) => Object.fromEntries(Object.entries(TRAININGS[id].menu).map(([k, m]) => [k, m.now]));
/** Null if every name and number is on the training's menu, or what is wrong. */
export function offMenu(id, picks) {
    if (!Object.hasOwn(TRAININGS, id)) return "no such training"; if (!picks || typeof picks !== "object" || Array.isArray(picks)) return "no settings";
    const menu = TRAININGS[id].menu; for (const k of Object.keys(picks)) { if (!Object.hasOwn(menu, k)) return `${k.slice(0, 20)} is not on the menu`; if (!menu[k].choices.includes(picks[k])) return `${String(picks[k]).slice(0, 20)} is not a choice for ${k}`; }
    for (const k of Object.keys(menu)) if (!Object.hasOwn(picks, k)) return `${k} is missing`; return null;
}
/** What names a try: the training, its settings, and the settings it is held against. */
export const keyOf = (id, picks, against) => JSON.stringify([id, ...[picks, against].map((p) => Object.keys(TRAININGS[id].menu).map((k) => p[k]))]);

/** The menu's own proposal: one setting changed, then two, in a fixed order; null when all of those were tried. now: the settings kept; tried: a Set of keyOf. */
export function fromMenu(id, now, tried) {
    const menu = TRAININGS[id].menu, ones = Object.entries(menu).flatMap(([k, m]) => { const at = m.choices.indexOf(now[k]); return m.choices.filter((c) => c !== now[k]).sort((a, b) => Math.abs(m.choices.indexOf(a) - at) - Math.abs(m.choices.indexOf(b) - at)).map((c) => ({ [k]: c })); });
    const twos = ones.flatMap((a, i) => ones.slice(i + 1).filter((b) => Object.keys(a)[0] !== Object.keys(b)[0]).map((b) => ({ ...a, ...b })));
    for (const change of [...ones, ...twos]) { const picks = { ...now, ...change }; if (!tried.has(keyOf(id, picks, now))) return picks; }
    return null;
}
/** What the AI is asked. past: this training's judged tries, newest first. */
export function question(id, now, past) {
    const T = TRAININGS[id], lines = Object.entries(T.menu).map(([k, m]) => `- "${k}": ${m.label}${m.unit ? ` (${m.unit})` : ""}; now ${now[k]}; choices ${JSON.stringify(m.choices)}`);
    const seen = past.slice(0, 12).map((t) => `- ${JSON.stringify(t.picks)}: ${t.gain >= 0 ? "better" : "worse"} by ${Math.abs(t.gain).toFixed(2)}`);
    return `You choose the next experiment for a small simulation.\n${T.what}\nThe score is ${T.score}; ${T.better} is better.\nSettings:\n${lines.join("\n")}\n${seen.length ? `Tried already (against the settings kept then):\n${seen.join("\n")}\n` : ""}` +
        `Change one or two settings to something not tried yet. Answer with one line of JSON and nothing else, like {"picks":{"${Object.keys(T.menu)[0]}":${T.menu[Object.keys(T.menu)[0]].choices[0]}},"why":"a short reason"}.`;
}
/** Every whole {...} in a text that is inside no other, in order; braces inside quotes do not count. */
function objectsIn(s) { const out = []; let depth = 0, from = 0, quoted = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (depth && quoted) { if (c === "\\") i++; else if (c === '"') quoted = false; continue; } if (depth && c === '"') quoted = true; else if (c === "{") { if (!depth++) from = i; } else if (c === "}" && depth && !--depth) out.push(s.slice(from, i + 1)); } return out; }
/** The AI's answer -> { picks, why } with every number from the menu, or { refused }. Settings it leaves out stay as they are now. The reason is only ever shown as text. */
export function readAnswer(id, text, now, tried) {
    // a model may think aloud first, put its answer in a fence or its numbers in quotes (2026-12-29, from asking real ones): the last whole {...} that names picks, or only settings of the menu, is the answer. What may be named is no wider for it: offMenu decides
    const menu = TRAININGS[id].menu, s = String(text ?? "").slice(-20000).replace(/<think>[\s\S]*?<\/think>/g, " "), plain = (o) => o && typeof o === "object" && !Array.isArray(o); let j = null;
    for (const c of objectsIn(s).reverse()) { let o = null; try { o = JSON.parse(c); } catch { continue; } if (plain(o.picks)) { j = o; break; } const { why, ...rest } = o, ks = Object.keys(rest); if (ks.length && ks.every((k) => Object.hasOwn(menu, k))) { j = { picks: rest, why }; break; } }
    if (!j) return { refused: "the answer was not in the form asked for" };
    const picks = { ...now }; for (const k of Object.keys(j.picks)) { if (!Object.hasOwn(menu, k)) return { refused: offMenu(id, { [k]: 0 }) }; const v = j.picks[k]; picks[k] = typeof v === "string" && /^\d+(\.\d+)?$/.test(v) ? Number(v) : v; }
    const bad = offMenu(id, picks); if (bad) return { refused: bad }; if (Object.keys(now).every((k) => picks[k] === now[k])) return { refused: "it changed nothing" }; if (tried.has(keyOf(id, picks, now))) return { refused: "that was tried already" };
    return { picks, why: typeof j.why === "string" ? j.why.replace(/[^\x20-\x7E]+/g, " ").trim().slice(0, 160) : "" };
}

/** The gardens or docking runs of a try's two checks: the numbers of try n are its own, so nothing is ever judged on what an earlier choice was made with. The registered flights' gardens are all under 20000. */
export function seedsFor(id, n) { if (!Number.isInteger(n) || n < 1 || n > 100000) throw new Error(`seedsFor: try ${n}`); const c = TRAININGS[id].checks, at = 1000000 + n * 10000; return { first: Array.from({ length: c }, (_, i) => at + i), second: Array.from({ length: c }, (_, i) => at + 5000 + i) }; }
/** Two lists of scores on the same runs -> { gain (above 0: the new one is better), error (its standard error), pass }. */
export function judge(id, fresh, kept) {
    const T = TRAININGS[id], n = fresh.length; if (n !== kept.length || n < 2 || ![...fresh, ...kept].every(Number.isFinite)) throw new Error("judge: two lists of the same runs");
    const d = fresh.map((v, i) => (T.better === "lower" ? kept[i] - v : v - kept[i])), gain = d.reduce((a, b) => a + b, 0) / n, error = Math.sqrt(d.reduce((a, b) => a + (b - gain) ** 2, 0) / (n - 1) / n);
    return { gain, error, pass: gain >= T.least && gain > RULES.sure * error };
}

/** A winner has passed both checks. second: null when the first was not passed. */
export const isBetter = (first, second) => !!(first && first.pass && second && second.pass);

/**
 * May a try run now? -> { run, why }. mode; asked: somebody pressed Try it; idleS: seconds since anybody touched an open server.html (the least of all pages); beatS: seconds since a page was heard of;
 * busy: the share of the processor that others use, 0 to 1; hour: 0 to 23.
 */
export function mayRun({ mode, asked = false, idleS = 0, beatS = Infinity, busy = 0, hour = 12 }) {
    const m = MODES[mode], q = RULES; if (!m || mode === "off") return { run: false, why: "off" };
    if (asked) return { run: true, why: "you asked for it" }; if (!m.runs) return { run: false, why: "waiting for you to press Try it" };
    if (m.night && !(hour >= q.from || hour < q.to)) return { run: false, why: `waiting for ${q.from}:00` }; if (!(beatS <= q.beatS)) return { run: false, why: "no server.html is open" };
    if (!(idleS >= q.idleS)) return { run: false, why: `somebody is here: starts after ${q.idleS / 60} quiet minutes` }; if (!(busy <= q.busy)) return { run: false, why: "the computer is busy with something else" }; return { run: true, why: "nobody is using this page" };
}

/** One flight of fly-search: the garden's fly with its eyes shut and these settings, in seconds; at the longest 25. */
export function flySearch(picks, seed) { const q = { ...N.SURGE, ...picks }, f = N.createSurger({ ...layOut(seed), nose: "LAG", q }); let k = 0; for (; k < 2500 && f.S.found === null; k++) f.step({ t: (k + 1) * 0.01 }); return (f.S.found === null ? 2500 : f.S.found) / 100; }
/** One docking run of a trained network. */
export const dockOnce = (params, hidden, seed) => evaluate(Float32Array.from(params), { hidden: [hidden, hidden], episodes: 1, seedBase: seed }).avgReturn;
/**
 * A whole try, in small steps so that it can rest and be stopped between them: yields a share from 0 to 1, returns { first, second (null: the first check was not passed), better, params (gpu: the new network), keptParams }.
 * against: { picks, params } kept now; a gpu training with no params yet trains the kept settings too.
 */
export function* attempt(id, picks, against, n) {
    const bad = offMenu(id, picks) || offMenu(id, against.picks); if (bad) throw new Error(`attempt: ${bad}`);
    const T = TRAININGS[id], seeds = seedsFor(id, n), gpu = T.kind === "gpu", learn = function* (p, from, to) { const t = createTrainer({ lr: p.lr, sigma: p.sigma, pop: p.pop, hidden: [p.hidden, p.hidden], seed: p.seed }), steps = Math.round(T.tries / p.pop); for (let i = 0; i < steps; i++) { t.step(1); yield from + ((to - from) * (i + 1)) / steps; } return [...t.best()]; };
    let params = null, keptParams = against.params || null; if (gpu) { if (!keptParams) keptParams = yield* learn(against.picks, 0, 0.35); params = yield* learn(picks, 0.35, 0.7); }
    const run = gpu ? (p, w) => (seed) => dockOnce(w, p.hidden, seed) : (p) => (seed) => flySearch(p, seed), mine = run(picks, params), kept = run(against.picks, keptParams), check = function* (list, from, to) { const a = [], b = []; for (let i = 0; i < list.length; i++) { a.push(mine(list[i])); b.push(kept(list[i])); if (i % 5 === 4) yield from + ((to - from) * (i + 1)) / list.length; } return judge(id, a, b); };
    const from = gpu ? 0.7 : 0, first = yield* check(seeds.first, from, (from + 1) / 2), second = first.pass ? yield* check(seeds.second, (from + 1) / 2, 1) : null;
    return { first, second, better: isBetter(first, second), params, keptParams };
}
