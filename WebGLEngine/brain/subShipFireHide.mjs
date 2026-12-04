// WebGLEngine/brain/subShipFireHide.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FIRE-ONCE-THEN-HIDE SUB (Keith, 2026-12-04: "a sub that is both dangerous and hard to sink"; brain/subShipCoTrain-NOTES.md, THE TWO-MODE HARD SUB). Two
// brains, both asked every look (their memories run on), one obeyed:
//   CAREFUL  the wary sub (brain/subChargeEvasion.mjs makeWary over the hand tactician) -- until it has HEARD TWO SHIPS at once (a ship and its mate). Alone
//            against one ship it is the wary sub, look for look.
//   ATTACK   the attacker (brain/subShipAttacker.json's numbers) -- from the first look it hears two ships, until its FIRST TORPEDO is away.
//   HIDE     the wary sub again, for the rest of the game.
// Why this shape: retraining the attacker to survive made it bolder, retraining the hider to attack left it hidden, and switching to careful whenever a ship was
// close took all its damage away (the notes). Firing once and then hiding was the one shape that hurt the pair and lived about as often as the wary sub.
// Pure: no DOM, no Math.random, no clock. One per duel (it has memory).
"use strict";
import { makeSub } from "./subShipTrainedSub.mjs";
import { makeWary } from "./subChargeEvasion.mjs";
import * as TA from "./subTactics.mjs";

/** The sub, given the attacker's numbers (brain/subShipAttacker.json's theta): careful until two ships are heard, then the attacker until its first torpedo, then
 *  careful for good. `modeOf()` on it says which it is in ("careful", "attack", "hide"). */
export function makeFireHide(attackerTheta) {
    if (!attackerTheta) throw new Error("subShipFireHide.makeFireHide: the attacker's numbers are needed (brain/subShipAttacker.json theta)");
    const attack = makeSub(attackerTheta), careful = makeWary(TA.makeTactician());
    let mode = "careful";
    const decide = (obs) => {
        const heard = (obs.contacts || []).filter((c) => c.kind === "boat").length;
        if (mode === "careful" && heard >= 2) mode = "attack";
        const a = attack(obs) || {}, c = careful(obs) || {};
        if (mode !== "attack") return c;
        if (a.fire === true) mode = "hide";   // this look's torpedo goes; from the next look it hides
        return a;
    };
    decide.modeOf = () => mode;
    return decide;
}
