// WebGLEngine/ui/townPinballShow.mjs -- 2026-12-25 -- A BRAIN PLAYS THE TOWN'S PINBALL TABLE, AS A PICTURE: the table on the left, on the right the 42 cells that play it, lit as they fire.
//
// It is one canvas, for the big screen in Avatar Town (ui/townScreen.mjs) and for /town-pinball.html. The table is world/townPinballScene.mjs's drawing of the very design one downloads for Visual Pinball,
// the game is vpx/townTableSim.mjs's, and who plays is brain/townPinball.mjs. Gate: tools/ship/townPlaysPinball-selfcheck.mjs.
//   const design = await designTable();                         the table, made in the browser: about a second
//   createPinballShow({ design, rand, onSound })                gives { canvas, step(seconds), draw(), game, leave() }; onSound(word) is told what there is to hear, and createBells() makes it heard
"use strict";
import { townTable, LONG } from "../vpx/townTable.mjs";
import { decodePng } from "../vpx/pictures.mjs";
import { createPinballScene } from "../world/townPinballScene.mjs";
import { PinballBrain } from "../brain/townPinball.mjs";
import { PinballGame } from "../vpx/townGame.mjs";
import { sounds } from "../vpx/sounds.mjs";

export const WIDE = 1280, HIGH = 720, TABLE = 640, DOTS = 1536, KIT = "/vendor/kenney-city/models/";
const INK = "#e6eefb", DIM = "#9db2c9", GOLD = "#ffcf6b", BLUE = "#6fb7ff", FONT = "system-ui,sans-serif", many = (n) => Math.round(n).toLocaleString("en-US");
const fetched = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url.split("/").pop() + " is missing (" + r.status + ")"); return new Uint8Array(await r.arrayBuffer()); };
/** Everything the table is made of, read from the town's own kit. dots: how long the picture of the ground is. */
export async function designTable({ dots = DOTS, read = fetched } = {}) { const model = (name) => read(KIT + name + ".glb"); model.colours = await decodePng(await read(KIT + "Textures/colormap.png")); model.licence = new TextDecoder().decode(await read("/vendor/kenney-city/LICENSE.md")); return townTable({ model }, { scale: dots / LONG }); }

/** The table's own sounds. outs: where they go, audio nodes of that context. ring(word) takes the game's word for what there was to hear. */
const HEARD = Object.freeze({ ada: "knock", bo: "knock", fountain: "splash", both: "splash", fly: "catch", lost: "drain", over: "drain", flip: "flip", plunger: "plunger", buzz: "buzz" });
export function createBells(context, outs) {
    const all = {}, g = context.createGain(); g.gain.value = 0.5; for (const o of outs) g.connect(o); for (const { name, rate, samples } of sounds()) { const b = context.createBuffer(1, samples.length, rate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = samples[i] / 32768; all[name] = b; }
    return { ring(word) { const b = all[HEARD[word]]; if (!b) return; const s = context.createBufferSource(); s.buffer = b; s.connect(g); s.start(); }, leave() { g.disconnect(); } };
}

/** Where each cell stands in the picture: the two halves side by side, on top the cells that are told how near the ball is, under them those told how fast it comes, and at the bottom the two Giant Fibers. */
export function places(cells) { const at = []; for (const side of [0, 1]) for (const kind of ["near", "fast", "fires"]) { const row = cells.filter((c) => c.side === side && c.kind === kind); row.forEach((c, n) => { const u = kind === "fires" ? 0.5 : (n + 0.5) / row.length; at[c.i] = { x: (side ? 0.53 : 0) + 0.47 * u, row: ["near", "fast", "fires"].indexOf(kind) }; }); } return at; }

export function createPinballShow({ design, rand = Math.random, onSound = () => {}, brain = new PinballBrain(), game = new PinballGame({ rand, player: brain }) }) {
    const canvas = document.createElement("canvas"), g = canvas.getContext("2d"), spots = brain.cells.filter((c) => c.kind !== "fires"), scene = createPinballScene(design, { wide: TABLE, high: HIGH, spots: spots.map((c) => ({ x: c.x, y: c.y, r: c.r, fast: c.kind === "fast" })) }), at = places(brain.cells), seen = new Float64Array(brain.cells.length); canvas.width = WIDE; canvas.height = HIGH; let owed = 0;
    const X = (u) => TABLE + 34 + u * (WIDE - TABLE - 68), Y = [262, 398, 520], text = (words, x, y, size, colour, weight = 500, align = "left") => { g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = colour; g.textAlign = align; g.fillText(words, x, y); };
    const back = document.createElement("canvas"); back.width = WIDE - TABLE; back.height = HIGH; { const q = back.getContext("2d"), sky = q.createLinearGradient(0, 0, 0, HIGH); sky.addColorStop(0, "#14233a"); sky.addColorStop(1, "#0b1220"); q.fillStyle = sky; q.fillRect(0, 0, back.width, HIGH); }
    return {
        canvas, game, brain, scene,
        /** The game goes on by so many seconds: a whole number of thousandths, and what is left over is owed to the next time. */
        step(dt) { owed += Math.min(0.25, dt) * 1000; const n = Math.floor(owed); owed -= n; for (let i = 0; i < n; i++) { const said = game.step(); if (said) onSound(said); } for (let i = 0; i < seen.length; i++) seen[i] = Math.max(brain.fires[i], seen[i] - n / 260); },   // a cell that has fired fades in a quarter of a second, or nobody would see it
        draw() {
            scene.draw(game.table, { sign: game.sign, fires: spots.map((c) => seen[c.i]) }); g.drawImage(scene.canvas, 0, 0); g.drawImage(back, TABLE, 0); g.textBaseline = "alphabetic";
            text("A brain plays pinball", X(0), 62, 44, GOLD, 700); text("42 cells, wired like a fruit fly's escape circuit.", X(0), 100, 23, DIM); text("They learned by practice. No fly plays pinball.", X(0), 130, 23, DIM);
            for (const [from, to, w] of brain.links) { const v = seen[from] * w, a = at[from], b = at[to]; g.globalAlpha = Math.min(0.95, 0.06 + 0.8 * Math.abs(v)); g.strokeStyle = w > 0 ? GOLD : BLUE; g.lineWidth = Math.abs(v) > 0.25 ? 2 : 1; g.beginPath(); g.moveTo(X(a.x), Y[a.row]); if (a.row === b.row) g.quadraticCurveTo((X(a.x) + X(b.x)) / 2, Y[a.row] - 34 - 0.12 * Math.abs(X(a.x) - X(b.x)), X(b.x), Y[b.row]); else g.lineTo(X(b.x), Y[b.row]); g.stroke(); } g.globalAlpha = 1;
            brain.cells.forEach((c) => { const p = at[c.i], big = c.kind === "fires" ? 22 : 8, v = seen[c.i]; g.fillStyle = "#33475f"; g.beginPath(); g.arc(X(p.x), Y[p.row], big, 0, 7); g.fill(); if (v > 0.02) { g.globalAlpha = 0.25 + 0.75 * v; g.fillStyle = c.kind === "fast" ? BLUE : GOLD; g.beginPath(); g.arc(X(p.x), Y[p.row], big + 5 * v, 0, 7); g.fill(); g.globalAlpha = 1; } });
            text("how near the ball is", X(0.5), 182, 21, DIM, 500, "center"); text("how fast it comes", X(0.5), 326 + 24, 21, DIM, 500, "center"); text("left flipper", X(0.235), 574, 23, game.down[0] ? GOLD : DIM, 600, "center"); text("right flipper", X(0.765), 574, 23, game.down[1] ? GOLD : DIM, 600, "center");
            text(many(game.table.score), X(0), 664, 62, INK, 700); text(game.phase === "over" ? "game over" : `ball ${game.ball} of ${game.balls}`, X(0), 700, 24, DIM); if (game.best) text("best " + many(game.best), X(1), 664, 30, GOLD, 600, "right"); text(game.played ? `${game.played} ${game.played === 1 ? "game" : "games"} played` : "first game", X(1), 700, 24, DIM, 500, "right");
        },
        leave() { scene.leave(); },
    };
}
