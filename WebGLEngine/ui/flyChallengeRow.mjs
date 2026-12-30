// WebGLEngine/ui/flyChallengeRow.mjs -- 2026-12-30 -- THE FLIES' CHALLENGE IN THEIR PANEL: choose one, how long the family holds out, and the best so far. The owner: "Families with a challenge".
//   createChallengeRow({ css, begin(kind), giveUp() }) -> { root, show({ family, trial, last, best }) }
// The challenge itself is world/flyChallenge.mjs. Gate: tools/ship/flyChallenge-selfcheck.mjs.
"use strict";
import { KINDS } from "../world/flyChallenge.mjs";
const el = (tag, more = {}, ...kids) => { const { css, on, ...rest } = more, e = Object.assign(document.createElement(tag), rest); if (css) e.style.cssText = css; for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids); return e; }, n9 = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`, WHAT = { size: "size", pace: "speed", appetite: "hunger", wary: "wariness", span: "length of life" };
export const ABOUT = Object.freeze({ hunger: "Fruit falls late, and long hunger kills. You may put food down once in three of their days.", spider: "A spider creeps up on them and leaps. They see it with their own eyes, or do not.", both: "Little food, and a spider." });
export const drift = (c) => { const l = Object.entries(c || {}).filter(([, v]) => Math.abs(v) >= 3).map(([k, v]) => `${v > 0 ? "+" : "\u2212"}${Math.abs(v)}% ${WHAT[k]}`); return l.length ? l.join(", ") : "no different"; };
/** How far they came, in words. */ export const heldOut = ({ days, rows }) => `${n9(Math.floor(days), "day")}, ${n9(rows, "generation")}`;
/** What it says while it goes on, and after it. best: { hunger: { days, rows } ... } */
export function wordsFor({ family, trial, last, best = {}, kind }) {
    const record = best[trial ? trial.kind : kind], top = record ? ` Best so far: ${heldOut(record)}.` : "";
    if (trial) return `Day ${Math.floor(trial.days) + 1}, level ${trial.level}: ${n9(trial.rows, "generation")} born, ${n9(family.alive.length, "fly", "flies")} alive.${trial.spider ? ` The spider caught ${trial.spider.catches}; ${trial.spider.leaps - trial.spider.catches + trial.spider.escapes} got away.` : ""}${trial.helpIn > 0 ? ` You may feed them again in ${n9(Math.ceil(trial.helpIn), "day")}.` : trial.kind !== "spider" ? " You may feed them now." : ""}${top}`;
    return last && last.kind === kind ? `It is over: ${last.why}. They held out ${heldOut(last)}. Against those it began with, the last ones: ${drift(last.change)}.${last.record ? " That is your best!" : top}` : ABOUT[kind] + (top || " Nobody from elsewhere comes to help.");
}
export function createChallengeRow({ css, begin, giveUp }) {
    const pick = el("select", { css: "background:#16263a;color:#e8f0fa;border:1px solid #4a6484;border-radius:6px;padding:6px;font:14px system-ui,sans-serif;flex:1;min-width:0", on: { change: () => paint() } }, ...Object.entries(KINDS).map(([value, textContent]) => el("option", { value, textContent }))), go = el("button", { type: "button", css, on: { click: () => (now.trial ? giveUp() : begin(pick.value)) } }), words = el("p", { css: "margin:4px 0;min-height:2.7em" }), root = el("div", { css: "margin:0 0 8px", hidden: true }, el("div", { css: "display:flex;gap:6px;align-items:center;margin:4px 0" }, pick, go), words); pick.setAttribute("aria-label", "A challenge for the family"); words.setAttribute("aria-live", "polite"); let now = {}, said = "";
    function paint() { root.hidden = !now.family; if (!now.family) return; if (now.trial) pick.value = now.trial.kind; pick.disabled = !!now.trial; const b = now.trial ? "Give up" : "Start the challenge"; if (go.textContent !== b) go.textContent = b; const t = wordsFor({ ...now, kind: pick.value }); if (t !== said) words.textContent = said = t; }
    return { root, pick, go, words, show(what) { if (now.trial && !what.trial && what.last) pick.value = what.last.kind; now = what; paint(); } };
}
