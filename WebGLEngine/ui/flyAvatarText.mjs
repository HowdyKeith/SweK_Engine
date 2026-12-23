// WebGLEngine/ui/flyAvatarText.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatar-selfcheck.mjs
//
// THE WORDS OF fly-avatar.html, MADE FROM THE TABLES THE PAGE RUNS ON (registered in docs/fly-avatar.md, Round Q, row QC5): the mapping from the host's two messages to the fly's states, the replay's rule, and what
// none of it is. The page prints these lines and writes none of its own about the mapping, so the text cannot say one thing while the code does another. Pure: no I/O, no DOM, no clock.
//
//   mappingLines()   the table of host events to states, with each move's hold in milliseconds, then the takeoff table and the idle ornament
//   replayLines()    the replay's rule (flyActivity's RULE_LINES) and how the replay is started
//   NOT_LINES        what this fly is not, said plainly
"use strict";
import { MOVE_STATE, HOLD_MS, IDLE_GROOM, IDLE_REPLAY_MS, REPLAY_TICK_MS, NEURAL_MN9, NEURAL_HOLD_MS } from "./flyAvatarDrive.mjs";
import { TAKEOFF, STATES } from "../render/flyBody.mjs";
import { RULE_LINES, EPISODES, TRAINED, TRAINED_EXTRAS } from "../render/flyActivity.mjs";
import { RULE_LINES as GLOW_RULE_LINES } from "../render/flyGlow.mjs";

export function mappingLines() {
    const out = ["host event -> state (every row a choice of mine, not a claim about what a fly feels or means):"];
    for (const [move, state] of Object.entries(MOVE_STATE)) out.push(`  swek:move ${move.padEnd(5)} -> ${state}${HOLD_MS[move] ? `, held ${HOLD_MS[move]} ms` : ", at once"}`);
    out.push("  swek:talking on -> sing, for as long as it is on; off -> rest at once");
    out.push(`  an error beats talking; talking beats the other moves; a move beats a replay`);
    out.push(`  idle: rest, and an ornament: a ${IDLE_GROOM.lengthMs / 1000} s groom ${IDLE_GROOM.startMs / 1000} s into every ${IDLE_GROOM.periodMs / 1000} s of idleness (said to be one)`);
    out.push(`  takeoff is ordered by a rule written here, not measured: wings raised by ${TAKEOFF.wingsRaised} s, legs extended by ${TAKEOFF.legsExtended} s, first downstroke by ${TAKEOFF.firstDownstroke} s, airborne by ${TAKEOFF.airborne} s`);
    out.push("  the wing beat in flight and song is DRAWN as ghosts of the stroke: a picture a few times a second cannot show a beat of a couple of hundred");
    out.push(`  with ?neural=1 only: swek:neural with mn9 at or above ${NEURAL_MN9} -> feed, held ${NEURAL_HOLD_MS} ms after the last one (a move beats it; NOTHING SENDS IT YET: the live fly-brain page does not)`);
    out.push(`  the nine states: ${STATES.join(", ")}`);
    return out;
}

export function replayLines() {
    return [
        `replay: after ${IDLE_REPLAY_MS / 1000} s of idleness (or on the button) the fly acts out an episode that brain/flyEscapeShow.mjs recorded, one picture per recorded tick (${REPLAY_TICK_MS} ms each);`,
        `${EPISODES.length} episodes: four hand-written flies (reflex, fleeAll, freeze, hide) on seeds 1 to 3. A frame is read for four fields only; the first line that fits wins:`,
        ...RULE_LINES.map((l) => "  " + l),
    ];
}

/** Round R: the trained episodes and the glow, in words made from the tables. */
export function glowLines() {
    return [
        `trained flies (in the replay list, read from render/flyTrainedEpisodes.json, not from the weights): ${TRAINED.map((t) => `${t.kind}: ${t.what}`).join("; ")}.`,
        `on seeds 1 to 3 most of these play EXACTLY what the hand-written reflex played (a trained fly here starts at the reflex); ${TRAINED_EXTRAS.map((x) => `${x.kind} seed ${x.seed}`).join(" and ")} were picked after looking, because they differ.`,
        ...GLOW_RULE_LINES,
    ];
}

export const NOT_LINES = Object.freeze([
    "This is not the fly's brain: the body is not driven by the Giant Fiber circuit, by a trained fly or by the live fly-brain page. A trained replay plays back a RECORDED episode; the glow draws recorded numbers.",
    "It is not a measurement: the proportions are from memory of a fruit fly's gross anatomy, and every pose is made by a rule written in render/flyBody.mjs.",
    "The activities are REPLAYS of what four hand-written rules (freeze, hide, fleeAll, reflex) did in this tree's grid-world escape environment, not of a fly.",
    "The painter is software only (no GPU, no mesh, no image, no font): the same bytes in node and in a page.",
]);
