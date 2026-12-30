// WebGLEngine/world/townAsk.mjs -- 2026-12-30 -- "ADA, DIM THE LIVING ROOM": what somebody says to Ada or Bo, made into wishes for the owner's lamps. No network, no picture and NO AI in here.
//
// The words are read on this page, so it works with no AI at all, the names of your lamps are not sent to one, and nothing an AI writes can work a switch. What it can come to is what the wall in
// "My home" offers for that lamp and nothing more (world/townHome.mjs `can`); what the bridge never lists (locks, garage doors, alarms) cannot be named here either.
//   plan(text, lamps)  null: this is not about a lamp, let them talk of it. Else { say }: an answer and no wish; or { wishes: [{ id, what, value, sure }], ask, say }: `ask` is a question that wants a
//                      yes first (whatever stands under a red cover on the wall), and what is under a cover is never part of "everything".
//   outcome(plan, lamps)   what became of it, from what the lamps say of themselves, or null while they have not answered.
// Gate: tools/ship/townAsk-selfcheck.mjs.
"use strict";
import { granted, sayLamp } from "./townHome.mjs";

const COLOURS = Object.freeze({ red: [255, 0, 0], orange: [255, 120, 0], yellow: [255, 210, 0], green: [0, 255, 0], turquoise: [0, 220, 190], cyan: [0, 255, 255], blue: [0, 0, 255], purple: [140, 0, 255], violet: [140, 0, 255], pink: [255, 60, 150] });
const NUMBERS = Object.freeze({ half: 50, full: 100, max: 100, maximum: 100, minimum: 1, min: 1, lowest: 1, brightest: 100, ten: 10, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 });
const LEAD = /^(?:(?:hey|hi|hello|ok|okay|ada|bo|please|and|now|so|then|could you|can you|would you|will you|i want you to|i'd like you to|go and)\b[\s,.!]*)+/i;
const KINDS = { light: /^(lights?|lamps?|bulbs?)$/, plug: /^(plugs?|sockets?|outlets?)$/, switch: /^switch(es)?$/, fan: /^fans?$/, blind: /^(blinds?|curtains?|shades?|shutters?)$/, heat: /^(heating|heat|heater|thermostat|radiator|temperature)$/, scene: /^scenes?$/ };
const NOISE = new Set(["the", "a", "an", "my", "our", "your", "in", "on", "of", "at", "to", "for", "it", "is", "are", "please", "all", "every", "everything", "both", "bit", "little", "more", "down", "up", "there", "here", "now", "me", "us", "percent", "degrees", "degree", "and", "make", "so", "again", "thanks", "thank", "you", "too", "that", "this", "right", "level", "brightness", "colour", "color", "white"]);
const words = (s) => String(s || "").toLowerCase().replace(/['\u2019]/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean), kindOf = (w) => Object.keys(KINDS).find((k) => KINDS[k].test(w)), list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1)), many9 = (l) => `${l.length} ${l.every((x) => x.kind === "light" || !x.kind) ? "lamps" : "things"}`, names = (l) => (l.length > 3 ? many9(l) : list(l.map((x) => x.name)));
const whole = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(x)));

/** What is to happen, and the words that are left over, which name what it is to happen to. */
function readVerb(t) {
    const cut = (re) => t.replace(re, " "), pct = /\b(?:to|at)?\s*(\d{1,3})\s*(?:%|percent\b)/i.exec(t), num = /\b(?:to|at)\s+(?:about\s+)?(\d{1,3}(?:\.\d)?|[a-z]+)\s*(?:degrees?|\u00b0)?\s*[a-z]*\s*$/i.exec(t), at = pct ? +pct[1] : num ? (Number.isFinite(+num[1]) ? +num[1] : NUMBERS[num[1].toLowerCase()]) : undefined, rest = (re) => cut(re).replace(pct ? pct[0] : num && at !== undefined ? num[0] : /$^/, " "); let m;
    if (/^(is|are|what|whats|which|how)\b/i.test(t.replace(/['\u2019]/g, ""))) return /\b(on|off|open|shut|closed|lit|warm|bright|doing|status)\b/i.test(t) ? { act: "tell", rest: cut(/\b(is|are|what|what['\u2019]?s|which|how|on|off|open|shut|closed|lit|warm|bright|doing|status|still|any)\b/gi) } : null;
    if (/^(dim|lower)\b/i.test(t) || /\b(turn|bring|take)\b.*\bdown\b/i.test(t) || /\bdarker\b/i.test(t)) return { act: "level", by: -1, at, rest: rest(/\b(dim|lower|turn|bring|take|down|make|darker)\b/gi) };
    if (/^(brighten|raise)\b/i.test(t) || /\b(turn|bring)\b.*\bup\b/i.test(t) || /\bbrighter\b/i.test(t)) return { act: "level", by: 1, at, rest: rest(/\b(brighten|raise|turn|bring|up|make|brighter)\b/gi) };
    if (/\b(warmer|cooler|colder)\b/i.test(t)) return { act: "tone", by: /warmer/i.test(t) ? -1 : 1, rest: cut(/\b(make|warmer|cooler|colder|turn|set)\b/gi) };
    if ((m = /^(set|make|turn|change|put)\b.*?\b([a-z]+)\s*$/i.exec(t)) && Object.hasOwn(COLOURS, m[2].toLowerCase())) return { act: "color", value: COLOURS[m[2].toLowerCase()], word: m[2].toLowerCase(), rest: cut(new RegExp(`\\b(set|make|turn|change|put|to|${m[2]})\\b`, "gi")) };
    if (/^(set|put|make|turn)\b/i.test(t) && at !== undefined) return { act: "level", at, by: 0, rest: rest(/\b(set|put|make|turn)\b/gi) };
    if (/^(open|raise)\b/i.test(t)) return { act: "open", value: true, rest: cut(/\bopen\b/gi) }; if (/^(close|shut)\b(?!.*\boff\b)/i.test(t)) return { act: "open", value: false, rest: cut(/\b(close|shut)\b/gi) };
    if (/^(start|run)\b/i.test(t)) return { act: "run", rest: cut(/\b(start|run)\b/gi) };
    if ((m = /^(?:turn|switch|put|shut)\b.*\b(on|off)\b/i.exec(t)) || (m = /\b(on|off)\s*[.!]*$/i.exec(t))) return { act: "power", value: m[1].toLowerCase() === "on", rest: cut(/^\s*(turn|switch|put|shut)\b|\b(on|off)\b/gi) };
    return null;
}

export function plan(text, lamps) {
    const t = String(text || "").trim().replace(LEAD, "").replace(/[\s,]+(ada|bo|please|thanks|thank you)[\s.!?]*$/i, "").replace(/[.!?]+$/, "").trim();
    if (!t || t.length > 120 || /\b(don['\u2019]?t|do not|never|if|when|yesterday|remember)\b/i.test(t) || /^(i|we|he|she|they|you|it|who|why|did|do|does|was|were|there|my)\b/i.test(t)) return null;   // a condition, a story or a no is not a wish
    const v = readVerb(t); if (!v) return null;
    const left = words(v.rest), kinds = [...new Set(left.map(kindOf).filter(Boolean))], want = left.filter((w) => !NOISE.has(w) && !kindOf(w)), whol = /\b(all|every|everything|both)\b/i.test(t), many = whol || /\b(lights|lamps|plugs|blinds|curtains|fans)\b/i.test(t), spoken = kinds.length > 0 || /\beverything\b/i.test(t);
    const fits = (l) => { const n = words(l.name); return want.every((w) => n.some((x) => x === w || (w.length > 3 && (x.startsWith(w) || (x.length > 3 && w.startsWith(x)))))); };
    let to = want.length ? lamps.filter(fits) : spoken ? lamps.slice() : []; const said = lamps.filter((l) => words(l.name).join(" ") === left.filter((w) => !["the", "my", "our"].includes(w)).join(" "));
    if (said.length) to = said;   // called by its whole name
    else if (kinds.length) { const k = to.filter((l) => kinds.includes(l.kind) || (l.kind !== "light" && kinds.some((q) => words(l.name).some((w) => KINDS[q].test(w))))); to = k; }
    else if (!/\beverything\b/i.test(t) && to.some((l) => l.kind === "light") && v.act !== "run" && !want.some((w) => /^(tv|radio)$/.test(w))) to = to.filter((l) => l.kind === "light");   // "the living room" is its lamps
    if (!to.length) return spoken || (v.act === "level" && want.length && v.at !== undefined) ? { say: !lamps.length ? "I can't see any lamps here." : want.length ? `I can't find "${want.join(" ")}" among the lamps here.` : "I can't find that among the lamps here." } : null;
    if (!want.length && !many && !said.length && to.length > 1 && v.act !== "tell") return { say: `Which one? There is ${list(to.slice(0, 4).map((l) => l.name))}${to.length > 4 ? " and more" : ""}.` };
    if (v.act === "tell") return { say: to.length > 4 ? `${to.filter((l) => l.on && l.here).length} of ${to.length} are on.` : to.map((l) => `${l.name}: ${sayLamp(l)}.`).join(" ") };
    if (to.length > 1 && want.length && !many && !to.every((l) => l.kind === "light")) return { say: `Which one? There is ${list(to.slice(0, 4).map((l) => l.name))}.` };
    const covered = to.length > 1 ? to.filter((l) => l.guard) : [], all = to.length > 1 ? to.filter((l) => !l.guard && l.kind !== "heat" && l.kind !== "scene") : to, here = all.filter((l) => l.here);
    if (!here.length) return { say: covered.length ? `Ask me for ${names(covered)} by name: I am careful with ${covered.length > 1 ? "those" : "that"}.` : `${names(all.length ? all : to)} cannot be reached.` };
    const dimmer = v.act === "level" && v.by < 0 && v.at === undefined; if (dimmer && here.every((l) => l.can.includes("level") && !l.on)) return { say: `${names(here)} ${here.length > 1 ? "are" : "is"} off already.` };
    const one = (l) => {
        if (dimmer && l.kind !== "heat" && !l.on) return null;   // to dim a room is not to light what is dark in it
        const is = (what, value) => (l.can.includes(what) ? { id: l.id, what, value, name: l.name, sure: !!l.guard, was: what === "level" || what === "warmth" ? l.level : null } : null);
        if (v.act === "power") return l.can.includes("power") ? is("power", v.value) : l.can.includes("open") && !/^(turn|switch)/i.test(t) ? is("open", v.value) : null;
        if (v.act === "level" && l.kind === "heat") return v.at !== undefined && v.at >= l.range[0] && v.at <= l.range[1] ? is("warmth", v.at) : v.at === undefined && v.by && l.level !== null ? is("warmth", Math.max(l.range[0], Math.min(l.range[1], l.level + v.by * Math.max(1, l.range[2])))) : null;
        if (v.act === "level") return is("level", v.at !== undefined ? whole(v.at, 0, 100) : v.by < 0 ? whole((l.level ?? 100) / 2, 5, 100) : whole((l.on ? l.level ?? 50 : 30) + 30, 5, 100));
        if (v.act === "tone") return l.can.includes("kelvin") ? is("kelvin", whole((l.kelvin || (l.warm[0] + l.warm[1]) / 2) + v.by * 900, l.warm[0], l.warm[1])) : null;
        if (v.act === "color") return is("color", [...v.value]); if (v.act === "open") return is("open", v.value); return v.act === "run" ? is("run", null) : null;
    };
    const wishes = here.map(one).filter(Boolean), WHY = { level: here.every((l) => l.kind === "heat") ? "cannot be set to that" : "can only go on and off", tone: "has no warm and cool", color: "has no colours", open: "does not open or close", run: "is nothing to start", power: "cannot be switched" };
    if (!wishes.length) return v.act === "run" && !kinds.includes("scene") ? null : { say: `${names(here)} ${WHY[v.act]}.` };
    const n = wishes.length > 3 ? many9(wishes.map((x) => lamps.find((l) => l.id === x.id))) : list(wishes.map((w) => w.name)), w = wishes[0], doing = v.act === "power" ? (w.what === "open" ? (v.value ? "Opening" : "Closing") : `Switching ${v.value ? "on" : "off"}`) : v.act === "level" ? (w.what === "warmth" ? "Setting" : v.by < 0 ? "Dimming" : v.by > 0 ? "Brightening" : "Setting") : v.act === "open" ? (v.value ? "Opening" : "Closing") : v.act === "run" ? "Starting" : "Changing", to9 = w.what === "warmth" ? ` to ${w.value} degrees` : w.what === "level" && (v.at !== undefined || wishes.length === 1) ? ` to ${w.value} percent` : v.act === "color" ? ` to ${v.word}` : "", say = `${doing} ${n}${to9}.`;
    const hot = wishes.find((x) => x.what === "warmth" && (x.value > 24 || Math.abs(x.value - (x.was ?? x.value)) > 3));   // a number may have been heard wrong
    return { wishes, say, ask: hot ? `${n} to ${hot.value} degrees: are you sure?` : wishes.some((x) => x.sure) ? `${n}: are you sure?` : null, left: covered.map((l) => l.name) };
}

/** After a while: did they? `over`: their time is up. */
export function outcome(p, lamps, over = false) {
    const by = (id) => lamps.find((l) => l.id === id), is = p.wishes.map((w) => { const l = by(w.id); return !l || l.note === "did not answer" || (l.note && l.note !== "started") ? "no" : w.what === "run" || (!l.waiting && granted(l, w.what, w.value)) ? "yes" : l.waiting && !over ? "wait" : over ? "no" : "wait"; });
    if (is.includes("wait")) return null; const bad = p.wishes.filter((_, i) => is[i] === "no"); if (!bad.length) return { ok: true, say: "Done." + (p.left && p.left.length ? ` I left ${list(p.left.slice(0, 3))} alone: ask for ${p.left.length > 1 ? "those" : "that"} by name.` : "") };
    return { ok: false, say: `${bad.length > 3 ? bad.length + " of them" : list(bad.map((w) => w.name))} did not answer.` };
}
