// WebGLEngine/ui/flyRealText.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyReal-selfcheck.mjs
//
// THE WORDS OF fly-real.html: whose model it is, what is a rule and what is not measured, and the names on the buttons. The table of what the host's messages do comes from ui/flyAvatarText.mjs, which
// both flies share. Pure: no I/O, no DOM, no clock.
"use strict";
import { STATES } from "../render/flyBody.mjs";

/** The nine states as a reader would say them, in the order of the buttons: [the button, what the fly is doing then]. */
export const STATE_WORDS = Object.freeze({ rest: ["stand", "standing"], groom: ["clean", "cleaning itself"], walk: ["walk", "walking"], feed: ["feed", "feeding"], freeze: ["freeze", "frozen"], sing: ["sing", "singing with one wing"], takeoff: ["take off", "taking off"], flight: ["fly", "flying"], caught: ["on its back", "on its back"] });
if (STATES.some((s) => !STATE_WORDS[s])) throw new Error("flyRealText: a state has no words");
export const VIEW_WORDS = Object.freeze({ whole: "whole fly", head: "head", side: "side", front: "front", above: "above" });

export const CREDIT = Object.freeze({
    line: "Body: flybody, by Google DeepMind and HHMI Janelia Research Campus (Apache-2.0).",
    paper: "Vaxenburg et al., Whole-body physics simulation of fruit fly locomotion, Nature 2025.",
    links: Object.freeze([Object.freeze(["the model", "https://github.com/TuragaLab/flybody"]), Object.freeze(["the paper", "https://www.nature.com/articles/s41586-025-09029-4"])]),
});
export const ABOUT = Object.freeze([
    "The body, its joints and how far each joint turns are the published model of a female fruit fly, measured with a microscope. Every triangle of it is drawn here.",
    "The colours, the bands on the abdomen and the small bristles are chosen by eye. The published model has one flat colour a part and only the large bristles.",
    "Every movement is a rule written for this page. None of it is measured from a fly, and no brain drives it: it does what the page or the host asks for, and at rest it makes a small movement now and then.",
    "The replays act out recorded episodes of this engine's escape game, played by hand-written rules and by trained players. They are not recordings of a fly.",
    "A beating wing is drawn as a blur, as a camera would see two hundred beats a second.",
]);
export const SLOW = "This browser draws without a graphics card, so each picture would take a good part of a second.";
