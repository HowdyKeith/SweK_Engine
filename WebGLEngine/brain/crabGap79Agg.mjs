// WebGLEngine/brain/crabGap79Agg.mjs -- aggregates stealth Round 79 (does the crab network's response have a moving-below-static gap at contrasts 0.6 to 1, as the animals do? brain/STEALTH_ROUNDS_WIP.md), written BEFORE it was run. It reads COMMITTED runs only, through the same cell loader as Round 64 (the source text of brain/crabOffsets64Agg.mjs between its first line and its "design rows" comment is evaluated, so the cells are the identical R[stim][contrast] of the four cases).
//   node brain/crabGap79Agg.mjs -> per case: R_static, R_moving at the five contrasts (R = (74 - alarm size)/74, 0 if no alarm; higher R = earlier alarm = more response); gap = R_static - R_moving; high = mean of gap over 0.6, 0.8, 1; low = mean over 0.2, 0.4.
import fs from "node:fs";
const src = fs.readFileSync("brain/crabOffsets64Agg.mjs", "utf8"), body = src.slice(src.indexOf("const CS"), src.indexOf("// design rows per model")).replace(/const trials[\s\S]*?const CASES/, "const CASES");
const { CS, CASES } = new Function("fs", body + "\nreturn { CS, CASES };")(fs);
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length; let n1 = 0, n2 = 0;
for (const k of CASES) {
    const gap = CS.map((c) => k.R["Static stripes"][c] - k.R["Moving stripes"][c]), hi = mean(gap.slice(2)), lo = mean(gap.slice(0, 2));
    console.log(`${k.geo}\n  R static ${CS.map((c) => k.R["Static stripes"][c].toFixed(3)).join(" ")} | moving ${CS.map((c) => k.R["Moving stripes"][c].toFixed(3)).join(" ")}\n  gap (static - moving) ${gap.map((g) => g.toFixed(3)).join(" ")}; high (0.6 to 1) ${hi.toFixed(3)}, low (0.2, 0.4) ${lo.toFixed(3)}`);
    if (gap.slice(2).every((g) => g > 0)) n1++; if (hi > 0 && hi > lo) n2++;
}
const P1 = n1 >= 3, P2 = n2 >= 3;
console.log(`\nP1 (gap above 0 at all of 0.6, 0.8, 1 in at least 3 of 4 cases) ${P1} (${n1}) | P2 (high gap above 0 and above the low gap in at least 3 of 4) ${P2} (${n2})`);
console.log(`VERDICT: ${P2 ? "SUPPORTED" : "NOT SUPPORTED"} (needs P2)`);
