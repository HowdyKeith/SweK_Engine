// WebGLEngine/ui/avatarActions.mjs -- 2026-12-24
//
// WHAT THE AVATAR CAN DO WHEN YOU ASK IT. The AI marks a wish in its reply, [do: open snow], and this file is the whole of what can come of it: a CLOSED LIST. A wish
// is words, never an address, a command or a file name: "open" is looked up in page-index.json, "avatar" among the panel's own choices, "test" among the tests
// the bridge itself lists. Anything else is dropped. Opening a page, showing another avatar, reading out the last test run and going quiet change nothing that
// matters; running a test takes the computer's time, so that one waits for a press or a "yes".
// Gate: tools/ship/avatarMind-selfcheck.mjs.
"use strict";

export const ACTIONS = Object.freeze(["open", "tests", "test", "avatar", "quiet"]);
export const ASKS_FIRST = Object.freeze(["test"]);
export const LAST_TESTS = "swek.lastTests";   // gates.html writes it when its run ends
export const ACTIONS_SYSTEM = "You can do a few things in the SweK Engine when the person asks for one, and only then. Add one mark at the end of the reply: [do: open WORDS] shows a page, game or demo of the engine (WORDS say " +
    "which, such as open snow or open pinball); [do: tests] tells how the last test run went; [do: test NAME] offers to run one test; [do: avatar NAME] changes how you look (visi, ultron, orb, robot, stickman, person, blob, " +
    "pencil, ascii, voxel); [do: quiet] stops you speaking aloud. You can do nothing else, so say so if asked for something else. The mark is carried out for you and its result is shown: do not claim a result yourself.\n\n";

const words = (s) => String(s || "").toLowerCase().replace(/&[a-z]+;/g, " ").split(/[^\p{L}\p{N}]+/u).filter(Boolean), PLAIN = new Set(["the", "a", "an", "page", "game", "demo", "of", "to", "and", "please", "me", "my", "swek", "show", "open", "html", "for", "in", "on"]);

/** The mark's words as { act, what }, or null when it is not on the list. */
export function wishOf(mark) {
    const m = /^\s*([a-z]+)\b[\s:,-]*(.*)$/i.exec(String(mark || "")); if (!m) return null;
    const act = m[1].toLowerCase(), what = m[2].trim().slice(0, 80); if (!ACTIONS.includes(act) || (["open", "test", "avatar"].includes(act) && !what)) return null;
    return { act, what };
}
/** Up to `most` things the words fit, best first. A name counts for more than a title, and a title for more than a description; every word asked for must be somewhere. */
export function find(what, things, most = 3) {
    const want = words(what).filter((w) => !PLAIN.has(w)); if (!want.length) return [];
    const hit = (list, w) => (list.includes(w) ? 1 : list.some((x) => x.startsWith(w) || (x.length > 3 && w.startsWith(x))) ? 0.6 : 0), out = [];
    for (const t of things) {
        const n = words(t.name).filter((w) => w !== "html"), l = words(t.title), d = words(t.about); let score = 0;
        for (const w of want) { const s = Math.max(3 * hit(n, w), 2.5 * hit(l, w), hit(d, w)); if (!s) { score = -1; break; } score += s; }
        if (score > 0) out.push({ thing: t, score: score / want.length + 0.8 * want.length / Math.max(want.length, n.length) + 0.4 * want.length / Math.max(want.length, l.length || 9) });
    }
    out.sort((a, b) => b.score - a.score || a.thing.name.localeCompare(b.thing.name)); return out.filter((o) => o.score >= out[0].score - 0.75).slice(0, most).map((o) => o.thing);
}
const AVATARS = { robot: "svg", face: "visi", pencil: "krbn", sketch: "krbn", voxel: "heerich", cubes: "heerich", cubed: "heerich", gauges: "gauges3000", head: "thead", llama: "stage3d", person: "person", expressive: "rigged", two: "duet", woman: "stickwoman", man: "stickman", letters: "ascii" };
export const avatarOf = (what, ids) => { const ws = words(what), joined = ws.join(""); return ids.find((i) => i === joined) || ws.map((w) => (ids.includes(w) ? w : AVATARS[w])).find((i) => i && ids.includes(i)) || null; };

export function sayTests(last, now = Date.now()) {
    if (!last || !Number.isFinite(last.passed) || !Number.isFinite(last.failed)) return "No test run has finished on this computer's test page yet. You can start one there.";
    const min = Math.max(0, Math.round((now - last.at) / 60000)), when = min < 1 ? "just now" : min < 60 ? `${min} minute${min === 1 ? "" : "s"} ago` : min < 2880 ? `${Math.round(min / 60)} hours ago` : `${Math.round(min / 1440)} days ago`, bad = (last.names || []).slice(0, 3).map((n) => String(n).replace(/^.*\//, "").replace(/-selfcheck.*$/, ""));
    return `The last test run finished ${when}: ${last.passed} passed and ${last.failed ? last.failed + " failed" : "none failed"}` + (last.failed && bad.length ? `, ${last.failed > bad.length ? "among them " : ""}${bad.join(", ")}` : "") + ".";
}
export const isYes = (t) => /^\s*(yes|yeah|yep|yup|sure|ok|okay|go ahead|do it|please do|yes please)\b[\s.!,]*(please|do it|go ahead|run it)?[\s.!]*$/i.test(String(t || "")), isNo = (t) => /^\s*(no|nope|nah|don't|do not|never mind|cancel|stop)\b[\s\S]{0,20}$/i.test(String(t || ""));

/**
 * One wish carried out, or offered. hands: pages() and tests() -> [{ name, title, about }], avatars() -> ids, setAvatar(id), quiet(), last() -> what gates.html kept,
 * go(page) -> true when the browser opened it, run(test) -> { pass, timedOut, ms }.
 * Resolves { text, buttons: [{ label, href }] or [{ label, run }], waits }: `waits` is the one a "yes" presses. Never throws.
 */
export async function carryOut(wish, hands) {
    const none = { text: "", buttons: [], waits: null }; if (!wish) return none;
    try {
        if (wish.act === "tests") return { ...none, text: sayTests(await hands.last()), buttons: [{ label: "Open the test page", href: "/gates.html" }] };
        if (wish.act === "quiet") { await hands.quiet(); return { ...none, text: "I'll be quiet. The speaker button turns my voice back on." }; }
        if (wish.act === "avatar") { const id = avatarOf(wish.what, await hands.avatars()); if (!id) return { ...none, text: `There is no avatar here called "${wish.what}".` }; const got = await hands.setAvatar(id); return got === id ? none : { ...none, text: "That one cannot be shown on this computer." }; }
        if (wish.act === "open") {
            const f = find(wish.what, await hands.pages()); if (!f.length) return { ...none, text: `I found no page here for "${wish.what}".` }; const buttons = f.map((p) => ({ label: p.title || p.name, href: "/" + p.name }));
            if (f.length > 1) return { ...none, text: "More than one page fits. Pick one:", buttons }; return (await hands.go(f[0])) ? { ...none, text: `Opened ${buttons[0].label} in a new tab.`, buttons } : { ...none, text: "Here it is:", buttons };
        }
        const f = find(wish.what, await hands.tests()); if (!f.length) return { ...none, text: `I found no test called "${wish.what}".` };
        const buttons = f.map((t) => ({ label: `Run ${t.title}`, run: async () => { const r = await hands.run(t); return !r ? `${t.title} could not be started.` : r.pass ? `${t.title} passed in ${Math.max(1, Math.round(r.ms / 1000))} s.` : r.timedOut ? `${t.title} ran out of time.` : `${t.title} failed.`; } }));
        return { text: f.length > 1 ? "Which one shall I run?" : `Shall I run ${f[0].title}?`, buttons, waits: f.length > 1 ? null : buttons[0] };
    } catch (e) { return { ...none, text: "That did not work: " + ((e && e.message) || e) }; }
}
