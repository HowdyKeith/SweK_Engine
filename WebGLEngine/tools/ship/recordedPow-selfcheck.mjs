#!/usr/bin/env node
// WebGLEngine/tools/ship/recordedPow-selfcheck.mjs -- the pow the recorded flights were flown with, and that every gate holding one asks for it first
//
// The outside witness is node 22's own Math.pow: the digests in section 1 are of ITS answers, taken 2026-12-24 on v22.23.5, and on a node 22 they are taken again here. On any other node the function must still give them.
// Run: node tools/ship/recordedPow-selfcheck.mjs
// SABOTAGES (2026-12-24, in a scratch checkout, each restored and md5-checked; the reds by the row's name). In recordedPow.mjs: Sun's own grouping of the last quotient -> 7, every digest but the overflow edge's;
// Math.pow not replaced -> "importing it puts it"; one constant of the last series ten times off -> 7, the same; the sign of odd powers dropped -> 3; tiny bases not scaled -> "any positive number at all"; the root, the square
// or the reciprocal left to the series -> "the powers 1, -1, 2 and 0.5"; subnormal answers not treated, or rounded twice -> "answers among the subnormal numbers"; HUGE * HUGE as HUGE -> 3; the overflow margin a
// thousand times wider -> "answers within a few places of 2^1024". In a gate: the import second -> the "imports it before anything else" row; the import gone from a named one -> the same row; ** 4 back in
// subRoughFloor -> "never **". TWO WENT 0 RED: the subnormal answer made by two multiplications of which the first is exact (the same number: no fault), and the overflow margin dropped
// (it settles beforehand what the last rounding settles anyway: 0 of 60,000 differ). The last two sets of section 1 were added because of them.
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { recordedPow, hostPow } from "./recordedPow.mjs";
import { enumerateGates } from "./gateSweep.mjs";
import { noComments } from "./sourceScan.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };

console.log("\n1. node 22's answers, to the last place, on whatever node this is");
let seed = 22; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0); };
const F = new Float64Array(1), W = new Uint32Array(F.buffer), any = () => { for (;;) { W[0] = rnd(); W[1] = rnd(); if (Number.isFinite(F[0])) return F[0]; } }, unit = () => rnd() / 2 ** 32, N = 60000;
const KINDS = {
    "the air's density (atmosphereISA, 0.5 to 1 to the power 5.2558...)": () => [0.5 + unit() / 2, 5.255879734954164],
    "the engines' thrust (flightModel6dof, 0 to 1.2 to the power 0.8)": () => [unit() * 1.2, 0.8],
    "the sea floor's flat ridge (subRoughFloor, a fourth power, either sign)": () => [(unit() - 0.5) * 8, 4],
    "ordinary numbers to ordinary powers": () => [unit() * 40, (unit() - 0.5) * 24],
    "any positive number at all, subnormal ones too, to a power up to 4": () => [Math.abs(any()), (unit() - 0.5) * 8],
    "whole powers of numbers of either sign": () => [(unit() - 0.5) * 20, (rnd() % 21) - 10],
    "answers among the subnormal numbers": () => { const x = 1.1 + unit() * 40; return [x, -(1022 + unit() * 53) / Math.log2(x)]; },
    "answers within a few places of 2^1024, on either side of too large": () => { const y = 3 + (rnd() % 900) / 4; F[0] = 2 ** Math.floor(1024 / y) * Math.exp(Math.LN2 * (1024 / y - Math.floor(1024 / y))); W[0] += (rnd() % 7) - 3; return [F[0], y]; },
};
const PINS = {   // node v22.23.5's own Math.pow, 2026-12-24 (this gate with --pins prints them again)
    "the air's density (atmosphereISA, 0.5 to 1 to the power 5.2558...)": "0714731ed6630ca8",
    "the engines' thrust (flightModel6dof, 0 to 1.2 to the power 0.8)": "b4ced8d85b929b80",
    "the sea floor's flat ridge (subRoughFloor, a fourth power, either sign)": "206fae81c288bfa0",
    "ordinary numbers to ordinary powers": "8bcb4c83398dbdcb",
    "any positive number at all, subnormal ones too, to a power up to 4": "a43a2c98f62a4727",
    "whole powers of numbers of either sign": "fae50ffbfc0d4c7b",
    "answers among the subnormal numbers": "02a8a33011bf31e7",
    "answers within a few places of 2^1024, on either side of too large": "91186182d5f4dd9a",
};
const kinds = Object.entries(KINDS).map(([name, draw]) => { const xy = Array.from({ length: N }, draw); return { name, xy }; });
const digest = (f, xy) => crypto.createHash("sha256").update(Buffer.from(Float64Array.from(xy, ([x, y]) => f(x, y)).buffer)).digest("hex").slice(0, 16);
const is22 = /^12\.4\./.test(process.versions.v8);
for (const { name, xy } of kinds) {
    const got = digest(recordedPow, xy), off = xy.filter(([x, y]) => !Object.is(recordedPow(x, y), hostPow(x, y))).length;
    ok(name, got === PINS[name], `${got}; this node's own differs in ${off} of ${N}`);
    if (process.argv.includes("--pins")) console.log(`PIN ${JSON.stringify(name)}: ${JSON.stringify(digest(hostPow, xy))},`);
}
if (is22) ok("this is a node 22 (V8 12.4): its own Math.pow gives the same digests, so they are its", kinds.every(({ name, xy }) => digest(hostPow, xy) === PINS[name]));
else console.log(`  ----  this is node ${process.version} (V8 ${process.versions.v8}): the digests cannot be taken from its own Math.pow; they were taken on node 22`);

console.log("\n2. what the standard fixes exactly");
const S = [0, -0, 1, -1, Infinity, -Infinity, NaN, 2, 0.5, -8, 5e-324], P = [0, -0, 1, -1, 2, 3, 0.5, -0.5, Infinity, -Infinity, NaN, -3];
const exact = (x, y) => [0, 1, -1].includes(x) || !Number.isFinite(x) || [0, 1].includes(y) || !Number.isFinite(y) || (x < 0 && !Number.isInteger(y));
ok("0, 1, infinities, NaN and a negative base with a broken power are the host's, and the host's are the standard's", S.every((x) => P.every((y) => !exact(x, y) || Object.is(recordedPow(x, y), hostPow(x, y)))) &&
    recordedPow(-8, 1 / 3) !== recordedPow(-8, 1 / 3) && recordedPow(1, NaN) !== recordedPow(1, NaN) && Object.is(recordedPow(-0, -3), -Infinity) && recordedPow(0, 0) === 1);
ok("too large is Infinity, too small is 0, and a power in between lands on a subnormal", recordedPow(10, 400) === Infinity && recordedPow(10, -400) === 0 && recordedPow(2, -1074) === 5e-324 && recordedPow(-3, 701) === -Infinity && recordedPow(2, 1023) === 2 ** 1023);

const some = Array.from({ length: 5000 }, () => Math.abs(any()));
ok("the powers 1, -1, 2 and 0.5 are x, 1 / x, x x and the root, as node 22 has them", some.every((x) => recordedPow(x, 1) === x && recordedPow(x, -1) === 1 / x && recordedPow(x, 2) === x * x && recordedPow(x, 0.5) === Math.sqrt(x)));

console.log("\n3. it is in place, and first, wherever a recorded flight is held");
ok("importing it puts it in Math.pow's place, and the host's is kept", Math.pow === recordedPow && hostPow !== recordedPow);
const read = (g) => fs.readFileSync(path.join(ENG, g), "utf8"), gates = enumerateGates(ENG).map((g) => g.replace(/\\/g, "/"));
/** The gates whose flight moves with a last place of pow and whose words do not say so: found 2026-12-24 by running every flight gate with pow one last place off. */
const NAMED = ["tools/ship/bomberScale4PitchGain2-selfcheck.mjs", "tools/ship/bomberWatchConfirm-selfcheck.mjs", "tools/ship/bomberLineup150Scales-selfcheck.mjs", "tools/ship/subLookAheadStudy-selfcheck.mjs", "brain/jetFight-selfcheck.mjs"];
const says = gates.filter((g) => g !== "tools/ship/recordedPow-selfcheck.mjs" && /seed \d+ (is )?as flown when this (gate|tool) was written/.test(read(g))), holders = [...new Set([...says, ...NAMED])];
const first = (g) => { const m = noComments(read(g)).match(/^import\b.*$/m); return !!m && /^import "(\.\.?\/)+(tools\/ship\/)?recordedPow\.mjs";/.test(m[0]); }, late = holders.filter((g) => !first(g));
ok("every gate that says a seed is 'as flown when this gate was written', and every one found to move with a last place, imports it before anything else", holders.length >= 30 && NAMED.every((g) => gates.includes(g)) && late.length === 0, late.length ? "NOT FIRST: " + late.join(", ") : `${says.length} say so, ${NAMED.length} named`);
ok("the flight's own files call Math.pow, never **, for a power that is not 2: ** cannot be put in place", ["brain/subRoughFloor.mjs", "brain/subTankRidge.mjs", "physics/mechanics/atmosphereISA.mjs", "physics/mechanics/flightModel6dof.mjs"].every((f) => !/\*\*\s*(?!2\b(?!\.))[\w(.]/.test(noComments(read(f)))));

console.log(fails ? `\n[recordedPow-selfcheck] ${fails} of ${n} FAILED` : `\n[recordedPow-selfcheck] all ${n} passed`);
process.exitCode = fails ? 1 : 0;
