// WebGLEngine/brain/townFlyBrain.mjs -- 2026-12-25 -- THE ESCAPE CIRCUIT AVATAR TOWN'S FLY DECIDES WITH.
//
// THE CELLS are 42 of a real fruit fly's: its two Giant Fibers, the neurons that make a fly jump, and for each the ten LC4 and the ten LPLC2 cells with the most connections to it, wired as they were traced
// in the animal (brain/gfVisualTopology.mjs, Janelia's male CNS). The LC4 cells are told how fast something grows in the eye, the LPLC2 cells how big it looks, as in the animal, and nobody is told anything else.
// HOW STRONG EACH CONNECTION IS was not copied from the animal: the circuit found it by trial and error, in the escape rounds' yard (brain/rl/escapeEnv.mjs), where it feeds while some things fly at it and
// others fly past, and loses feeding time with every jump. It is a fly of round 38 (brain/FLY_ESCAPE_OPEN_EYE_WIP.md), trained from nothing with an eye that does not stop: draw 36, the middle one of the
// round's 64 by when it jumps, picked over there and before any of them had been seen in the town. Not a weight is changed. In that yard it jumps 1.48 cells from what flies at it, never at what
// flies past, and lost no life in 8,000. Its two halves came to do different work: the left Giant Fiber fires for growth and urges the jump, the right one fires for size and holds it back. No fly is known to. The published model of the real Giant Fiber still does a little better there; in the town it does not (world/townFly.mjs).
//
//   createFlyBrain(file)          file: brain/townFlyWeights.json. Gives { ask(size, grown) -> how near it is to a jump: 0 with nothing in sight, above 1 it jumps; cells: what each of the 42 did at the last
//                                 ask; links: [to, from, how strongly], cells and links by brain/gfVisualTopology.mjs's numbers }
//   size, grown                   how wide it looks, in radians, and by how much that has grown over one tick of the yard
// Pure: no I/O, no clock, no Math.random. Gate: tools/ship/townBrain-selfcheck.mjs.
"use strict";
import { MaskedCircuitPolicy } from "./rl/maskedCircuitPolicy.mjs";
import * as GFT from "./gfVisualTopology.mjs";

/** The yard's own gains (brain/rl/escapeEnv.mjs): an angle is read twice over, and its growth in a tick twenty times. */
export const SIZE_READS = 2, GROWTH_READS = 20;
const LOOKS = 0, GROWS = 1;
export function createFlyBrain(file) {
    const net = new MaskedCircuitPolicy({ obsDim: 2, units: GFT.NEURON_ORDER.length, inputs: [...GFT.LC4.map((u) => [u, GROWS]), ...GFT.LPLC2.map((u) => [u, LOOKS])], edges: GFT.EDGES.map((e) => [e[0], e[1]]), outputs: [...GFT.GF] });
    const bin = atob(file.weights), view = new DataView(Uint8Array.from(bin, (c) => c.charCodeAt(0)).buffer), w = new Float32Array(bin.length / 4); for (let i = 0; i < w.length; i++) w[i] = view.getFloat32(4 * i, true); net.setParams(w);
    const told = new Float32Array(2), cells = new Float32Array(GFT.NEURON_ORDER.length);
    // what the read-out adds up to, before the squashing that a page could not tell apart from 1; above 0 the yard's fly jumps
    const sum = (size, grown) => { told[LOOKS] = SIZE_READS * size; told[GROWS] = GROWTH_READS * grown; cells.set(net.activity(told)); let s = net.b2[0]; for (let k = 0; k < net.out.length; k++) s += net.Wout[k] * cells[net.out[k]]; return s; };
    const rest = sum(0, 0); if (!(rest < 0)) throw new Error("townFlyBrain.createFlyBrain: this circuit jumps with nothing in sight");
    return { cells, weights: w, links: GFT.EDGES.map(([to, from], e) => [to, from, net.Wrec[e]]), ask: (size, grown) => 1 - sum(size, grown) / rest };
}
