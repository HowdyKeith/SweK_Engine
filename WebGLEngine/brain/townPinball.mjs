// WebGLEngine/brain/townPinball.mjs -- 2026-12-25 -- A BRAIN FOR THE TOWN'S PINBALL TABLE: 42 cells wired like a fruit fly's escape circuit, one half for each flipper.
//
// WHAT IS REAL IN IT is the wiring: ten LC4, ten LPLC2 and one Giant Fiber on each side, and which of them are joined to which, as they were traced in the animal (brain/gfVisualTopology.mjs, Janelia's male
// CNS). In the fly the two kinds tell how fast something grows in the eye and how big it is, and the Giant Fiber makes it jump. Here an LPLC2 cell is told how near the ball will be to a spot on the table
// a moment from now, an LC4 cell how fast it comes there along one direction, and a flipper is up while the Giant Fiber of its side fires more than half. WHAT IS NOT: which spot, which moment and which
// direction each cell has, how strongly any cell works on another and whether it urges or calms it, were learned for this table: from a teacher that may look
// ahead, and then by trial and error on nothing but points (tools/ship/trainTownPinball.mjs). No fly plays pinball, and no fly's cells are known to care for a spot on a table.
//
//   new PinballBrain(numbers)     .decide(seen) -> [left button, right button]; .fires: what each of the 42 did; .cells and .links: for whoever draws it
//   look(table)                   what it is told, a hundred times a second: where the ball is and how fast, which lamps are lit, how far each flipper is up. The real table's script can read all of it
//   new Hands(player)             the two buttons between a player and the table: nobody holds one for longer than two seconds. vpx/townGame.mjs plays games with them
// The same 42 cells sit in the table itself, for Visual Pinball (vpx/townBrainScript.mjs, the B key). Pure: no picture, no clock, no Math.random. Gate: tools/ship/townPlaysPinball-selfcheck.mjs.
"use strict";
import { EDGES, NEURON_SIDES, NEURON_TYPES } from "./gfVisualTopology.mjs";
import { NUMBERS } from "./townPinballWeights.mjs";

export const TICK = 10, TIRES = 2000, RESTS = 300, FAR = 6;   // ms between two decisions; how long a button is held at the most, and how long it is let go then; past this many "widths" a cell sees nothing
const right = NEURON_SIDES.map((s) => s === "R"), fast = NEURON_TYPES.map((t) => t === "LC4"), big = NEURON_TYPES.map((t) => t === "DNp01"), IN = NEURON_TYPES.length - 2, [GF_R, GF_L] = [IN, IN + 1];
/** The wires, in the order their numbers have: among the cells that see, from those to the Giant Fibers (one number a cell), and between the two Giant Fibers. [from, to] */
export const AMONG = Object.freeze(EDGES.filter(([to]) => !big[to]).map(([to, from]) => [from, to])), ACROSS = Object.freeze(EDGES.filter(([to, from]) => big[to] && big[from]).map(([to, from]) => [from, to]));
/** What the numbers are, in thousandths: for each of the 40 cells that see x, y, the logarithm of its width, how strongly it sees, what it does by itself, what its own side's house lamp adds, the other's, its flipper being up, its direction, and how many hundredths of a second ahead it looks. */
export const EACH = 10, SIZES = Object.freeze({ cells: IN * EACH, among: AMONG.length, out: IN, across: ACROSS.length, base: 2 }), COUNT = Object.values(SIZES).reduce((a, b) => a + b);

export const look = (t) => ({ x: t.ball.x, y: t.ball.y, vx: t.ball.vx, vy: t.ball.vy, on: t.ball.in, ada: t.lit.ada ? 1 : 0, bo: t.lit.bo ? 1 : 0, up: [t.flips[0].a, t.flips[1].a] });
const held = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), ONE = AMONG.length, FROM = Int16Array.from(AMONG, (e) => e[0]), TO = Int16Array.from(AMONG, (e) => e[1]);
export class PinballBrain {
    constructor(numbers = NUMBERS) {
        if (numbers.length !== COUNT) throw new Error(`this brain has ${COUNT} numbers, not ${numbers.length}`); const n = Float64Array.from(numbers, (v) => v / 1000), among = SIZES.cells, out = among + ONE, across = out + IN, base = across + SIZES.across, field = (k, f = (v) => v) => Float64Array.from({ length: IN }, (_, i) => f(n[i * EACH + k]));
        this.x = field(0); this.y = field(1); this.k = field(2, (v) => 0.5 / Math.exp(v) ** 2); this.sees = field(3); this.rest = field(4); this.own = field(5); this.other = field(6); this.up = field(7); this.tx = field(8, (v) => Math.cos(v) / 20); this.ty = field(8, (v) => Math.sin(v) / 20); this.ahead = field(9);
        this.by = n.slice(among, out); this.out = n.slice(out, across); this.across = n.slice(across, base); this.base = n.slice(base); this.sum = new Float64Array(IN + 2); this.fires = new Float64Array(IN + 2); this.was = new Float64Array(IN + 2);
        // the same once more, for whoever draws it
        this.cells = NEURON_TYPES.map((t, i) => ({ i, side: right[i] ? 1 : 0, kind: big[i] ? "fires" : fast[i] ? "fast" : "near", ...(big[i] ? {} : { x: this.x[i], y: this.y[i], r: Math.exp(n[i * EACH + 2]), ahead: this.ahead[i] }) })); this.links = [...AMONG.map(([f, t], k) => [f, t, this.by[k]]), ...Array.from({ length: IN }, (_, i) => [i, right[i] ? GF_R : GF_L, this.out[i]]), ...ACROSS.map(([f, t], k) => [f, t, this.across[k]])];
    }
    decide(o) {
        const X = this.sum, was = this.fires, now = this.was, { x, y, k, sees, rest, own, other, up, tx, ty, ahead, by, out } = this; this.fires = now; this.was = was;
        for (let i = 0; i < IN; i++) { const r = right[i]; let v = rest[i] + own[i] * (r ? o.bo : o.ada) + other[i] * (r ? o.ada : o.bo) + up[i] * (r ? o.up[1] : o.up[0]); if (o.on) { const dx = o.x + ahead[i] * o.vx - x[i], dy = o.y + ahead[i] * o.vy - y[i], q = (dx * dx + dy * dy) * k[i]; if (q < FAR) v += sees[i] * Math.exp(-q) * (i < IN / 2 ? o.vx * tx[i] + o.vy * ty[i] : 1); } X[i] = v; }
        for (let e = 0; e < ONE; e++) X[TO[e]] += by[e] * was[FROM[e]]; X[GF_R] = this.base[0]; X[GF_L] = this.base[1]; for (let i = 0; i < IN; i++) { const v = held(X[i]); now[i] = v; X[right[i] ? GF_R : GF_L] += out[i] * v; }
        for (let e = 0; e < ACROSS.length; e++) X[ACROSS[e][1]] += this.across[e] * was[ACROSS[e][0]]; now[GF_R] = held(X[GF_R]); now[GF_L] = held(X[GF_L]); return [now[GF_L] > 0.5, now[GF_R] > 0.5];
    }
}

/** The two buttons between a player and the table. A button held for two seconds is let go for a while, so that nobody keeps a ball for ever. */
export class Hands {
    constructor(player) { this.player = player; this.down = [false, false]; this.since = [0, 0]; this.rests = [0, 0]; }
    at(table) {
        if (table.ms % TICK) return this.down; const want = this.player.decide(look(table));
        for (let k = 0; k < 2; k++) { let w = want[k]; if (w && this.down[k] && table.ms - this.since[k] >= TIRES) { w = false; this.rests[k] = table.ms + RESTS; } if (table.ms < this.rests[k]) w = false; if (w !== this.down[k]) { this.down[k] = w; this.since[k] = table.ms; } } return this.down;
    }
}
