// WebGLEngine/vpx/townGame.mjs -- 2026-12-25 -- GAMES ON THE TOWN'S PINBALL TABLE WITHOUT VISUAL PINBALL: three balls each, one game after another, by whoever plays.
//
//   new PinballGame({ rand, player, balls })     .step() a thousandth of a second; gives a word for what there was to hear, or ""
//   .table (vpx/townTableSim.mjs) .sign, the two rows of words the table shows .down, the two buttons .ball .balls .phase, "ready", "play", "lost" or "over" .best .played
// The pauses, the points and the words are those of the table's own script (vpx/townScript.mjs, vpx/townBrainScript.mjs). Pure: rand() is all the chance there is.
// Gate: tools/ship/townPlaysPinball-selfcheck.mjs.
"use strict";
import { TableSim } from "./townTableSim.mjs";
import { Hands, PinballBrain } from "../brain/townPinball.mjs";

const SAYS = Object.freeze({ ada: "Ada: my windows!", bo: "Bo: who is that?", fountain: "Splash!", both: "Both homes lit!", fly: "You got the fly!" });
/** step() gives ada, bo, fountain, both, fly, lost, over, flip, plunger or buzz. */
export class PinballGame {
    constructor({ rand, player = new PinballBrain(), balls = 3 }) { Object.assign(this, { rand, player, balls, best: 0, played: 0 }); this.start(); }
    get down() { return this.hands.down; }
    start() { this.table = new TableSim({ rand: this.rand }); this.both = 0; this.hands = new Hands(this.player); this.ball = 0; this.next(); }
    next() { this.ball++; this.phase = "ready"; this.wait = 900; this.sign = [`Ball ${this.ball} of ${this.balls}`, String(this.table.score)]; }
    step() {
        const t = this.table, was = t.score, [L, R] = this.hands.down, does = t.fly.does; let said = t.step(...this.hands.at(t)) || ""; if ((this.hands.down[0] && !L) || (this.hands.down[1] && !R)) said = said || "flip"; if (does === "sits" && t.fly.does === "pushes") said = said || "buzz";
        if (this.phase === "ready") { if (--this.wait <= 0) { t.launch(38 + 9.5 * this.rand()); this.phase = "play"; return "plunger"; } return said; }
        if (this.phase === "lost") { if (--this.wait <= 0) this.next(); return said; } if (this.phase === "over") { if (--this.wait <= 0) this.start(); return said; }
        if (said === "lost") { if (this.ball < this.balls) { this.phase = "lost"; this.wait = 700; this.sign = ["Ball lost", String(t.score)]; return said; } this.phase = "over"; this.wait = 4000; this.played++; this.best = Math.max(this.best, t.score); this.sign = ["Game over", String(t.score)]; return "over"; }
        if (t.score !== was) { if (said === "fountain" && t.hits.both !== this.both) { this.both = t.hits.both; said = "both"; } this.sign = [SAYS[said] || this.sign[0], String(t.score)]; } return said;
    }
}
