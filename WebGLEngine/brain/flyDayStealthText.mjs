// WebGLEngine/brain/flyDayStealthText.mjs -- UNNUMBERED. The words beside fly-day.html's stealth toggle (brain/FLY_DAY_DEMO_WIP.md section 13.5): what the toggle shows, and the stealth series'
// verdicts QUOTED from their files (the gate, tools/ship/flyDayStealth-selfcheck.mjs, holds each quote to its section of its file). Kept apart from brain/flyDayStealth.mjs, whose sha256 the key file
// records, so that the line quoting stage 5's own verdict can be added after the reading without touching a module the runs were made of. Pure: no node import.
"use strict";

/** The quotes: { file, heading (the section's heading line starts with it), quote (in that section, verbatim) }. */
export const QUOTES = Object.freeze([
    Object.freeze({ who: "The stealth series, Round 3 (Zhao et al.'s model on a striped looming ellipse, in pixels)", file: "brain/STEALTH_ROUNDS_WIP.md", heading: "## Round 3 RESULTS",
        quote: "VERDICT (by the rule written before the run): NOT SUPPORTED." }),
    Object.freeze({ who: "", file: "brain/STEALTH_ROUNDS_WIP.md", heading: "## Round 3 RESULTS",
        quote: "In this model the cuttlefish's moving stripes do NOT mask a looming ellipse from the LPLC2 array at the slower approach; at the fast approach (50 ms) they cut the peak by about a quarter and the spike count nearly in half, which is a partial effect, not the \"at most 0.6\" predicted." }),
    Object.freeze({ who: "The series' summary, section 4, item 1", file: "brain/STEALTH_SERIES_SUMMARY.md", heading: "## 4. What holds",
        quote: "The fly's looming array is not fooled by the stripes the way the crabs are" }),
    Object.freeze({ who: "This demo's design, section 2", file: "brain/FLY_DAY_DEMO_WIP.md", heading: "## 2. What exists",
        quote: "So the striped-predator toggle in act 3 shows a model prediction, labelled as one." }),
]);
/** Stage 5's own verdict, quoted from section 13.8 (the reading). */
export const STAGE5_VERDICT = "SUPPORTED: through the fly's own model eye, neither still nor moving stripes changed the escape. On every seed the striped predator gave the plain one's spikes, peak, first-spike angle and takeoff frame, and no striped RECEDE or PASS spiked.";

/** A section of a markdown file: from the line that starts with `heading` to the next heading of the same or a higher level. null if there is none. */
export function headingText(text, heading) {
    const lines = String(text).split("\n"), level = (heading.match(/^#+/) || [""])[0].length, i = lines.findIndex((l) => l.startsWith(heading));
    if (i < 0 || !level) return null;
    let j = i + 1; while (j < lines.length && !(/^#+ /.test(lines[j]) && lines[j].match(/^#+/)[0].length <= level)) j++;
    return lines.slice(i, j).join("\n");
}
/** Each quote against its file's section: read(file) gives the file's text. */
export const quoteChecks = (read) => QUOTES.map((q) => { const t = headingText(read(q.file), q.heading); return { file: q.file, heading: q.heading, quote: q.quote, found: !!t && t.includes(q.quote) }; });

/** The lines the page shows beside the toggle. */
export function stealthLines() {
    const out = [
        "The stealth toggle (stage 5, brain/FLY_DAY_DEMO_WIP.md section 13): stage 1's predator with black bands across it, six a turn, still or sweeping down across the face the fly sees at 4 cycles a second, as the cuttlefish's do. The flights have the sky lead and the jump on.",
        "What the fly's chain makes of it is the model's prediction through a model eye, not a claim about a real fly or cuttlefish.",
        "What the stealth series found, quoted:",
    ];
    for (const q of QUOTES) out.push(`${q.who ? q.who + ": " : ""}"${q.quote}"`);
    out.push(STAGE5_VERDICT ? `Stage 5's own verdict (section 13): "${STAGE5_VERDICT}"` : "Stage 5's own verdict (section 13): not read yet.");
    return out;
}
