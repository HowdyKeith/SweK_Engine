// WebGLEngine/tools/ship/headToHead94.mjs -- UNNUMBERED (the version is chosen at ship time) (the command is tools/ship/headToHead94Cmd.mjs; the gate is tools/ship/headToHead94-selfcheck.mjs)
//
// ROUND H94 of brain/HEAD_TO_HEAD.md (registered before this file existed): WHAT THE LOW-POWER PILOT DOES -- traces of H88's champion p64_26013 against H75's champion p32_26014, c02, the autopilot and H88's worst seed
// p64_26012, on ids 109600-109639 (40), dark and lit, 160 s. DESCRIPTIVE: five YES/NO comparisons of plain means, each reported with its paired difference and se; nothing is read at 2 se.
// The traced flight is H15's flight tick for tick (the same loop, the same sums in the same order) with counters added; a flight with no scoreable tick whose sub is lost is scored by H28's rule (every tick).
// ONE DEPARTURE FROM THE REGISTRATION'S WORDING, decided before anything was flown: check (4) says "the coasting and reverse shares not summing above 1", which holds only if the two are disjoint. They are not:
// a thrust command in (-0.05, 0) is both coasting (|thrust| below 0.05) and reverse (below 0). Both shares are kept as registered; the row checks coast + reverse - both <= 1 with the overlap counted (and both
// no more than either share), and the TRACE line prints the overlap.
// Reads and writes nothing itself (the command hands in the stored searches).
"use strict";
import * as B from "../../brain/switchboard.mjs";
import * as A from "../../render/subAquariumSim.mjs";
import * as H15 from "./headToHead15.mjs";
import * as H16 from "./headToHead16.mjs";
import * as X27 from "./headToHead27.mjs";
import * as X75 from "./headToHead75.mjs";
import * as X88 from "./headToHead88.mjs";

export const IDS = Object.freeze({ from: 109600, to: 109639 }), SECONDS = 160, COAST = 0.05, EARLIER_AUDIT = 109599, LAST = 1800;
export const CHAMP = "p64_26013", C75 = "p32_26014", WORST = "p64_26012";
export const ARM_IDS = Object.freeze(["autopilot", "c02", C75, CHAMP, WORST]), NETS = Object.freeze([C75, CHAMP, WORST]);
const TWO_PI = 2 * Math.PI, wrap = (a) => { let x = a % TWO_PI; if (x > Math.PI) x -= TWO_PI; if (x <= -Math.PI) x += TWO_PI; return x; };
const NO_TICKS = /has no ticks in the bucket it is scored on/;
const J = JSON.stringify, avg = (xs) => xs.reduce((p, q) => p + q, 0) / xs.length;
const wOk = (w) => (Array.isArray(w) || ArrayBuffer.isView(w)) && w.length === X88.WEIGHT_COUNT && Array.from(w).every(Number.isFinite);
const at = (rows, group, seed) => { const r = Array.isArray(rows) ? rows.find((x) => x && x.group === group && x.seed === seed) : null, k = r && Array.isArray(r.checkpoints) ? r.checkpoints.find((c) => c.iter === LAST) : null; if (!k) throw new Error(`headToHead94.weightsOf: no ${group} search of seed ${seed} with a checkpoint at ${LAST}`); return k.weights; };
/** The three networks' weights from the stored searches: H75's seed 26014 (group P32) and H88's seeds 26013 and 26012 (group P64), each at 1800. */
export const weightsOf = (h75, h88) => ({ [C75]: at(h75, "P32", 26014), [CHAMP]: at(h88, "P64", 26013), [WORST]: at(h88, "P64", 26012) });
/** The five arms by id, in order. */
export function armsOf(w) {
    if (!w || !NETS.every((id) => wOk(w[id]))) throw new Error(`headToHead94.armsOf: the weights are { ${NETS.join(", ")} }, each ${X88.WEIGHT_COUNT} finite weights`);
    const out = { autopilot: B.flyingArms({})[0], c02: H16.lawArm("c02", X88.LAW_C02) };
    for (const id of NETS) out[id] = X27.netArm(id, w[id]);
    return Object.fromEntries(ARM_IDS.map((id) => [id, out[id]]));
}
/** H15's flight of one arm, id by id, with the counters: the result fields of flyPen (key, score, bad, watts, speed, thrust) and ticks, reverse, coast, both (shares), yaw (mean |yaw| command),
 *  err (mean |heading error| over every tick), darkTicks / litTicks and darkW / litW (the mean power on the ticks whose compass is dark and on the others; null with no such tick). */
export function traceFly(arm, range, seconds, event, makeTank = A.createTank) {
    const out = [];
    for (let n = range.from; n <= range.to; n++) {
        const id = "sb-" + n, q = makeTank();
        if (arm.register) arm.register(q);
        q.sync([{ id, name: "H15 " + arm.id, hue: 100, from: "board", local: true, theta: null, ...arm.entry(id) }]);
        if (event) q.setEvent(id, event);
        let target = null, age = 0, sum = 0, cnt = 0, sumAll = 0, cntAll = 0, w = 0, sp = 0, th = 0, ticks = 0;
        let every = 0, rev = 0, coast = 0, both = 0, yaw = 0, dT = 0, dW = 0, lT = 0, lW = 0;
        for (let i = 0, m = Math.round(seconds / H15.TICK); i < m; i++) {
            q.step(H15.TICK); const s = q.snapshot()[0];
            if (s.target !== target) { target = s.target; age = 0; } else age += H15.TICK;
            const dark = !!(s.compass && s.compass.valid === false), e = Math.abs(wrap(s.target.heading - s.heading));
            if (event ? dark : true) { sumAll += e; cntAll++; if (age >= H15.SETTLE) { sum += e; cnt++; } }
            const t = s.cmd.thrust, pw = H15.wattsOf(t, s.speed);
            w += pw; sp += s.speed; th += t; ticks++;
            every += e; yaw += Math.abs(s.cmd.yaw);
            if (t < 0) rev++; if (Math.abs(t) < COAST) coast++; if (t < 0 && Math.abs(t) < COAST) both++;
            if (dark) { dT++; dW += pw; } else { lT++; lW += pw; }
        }
        const last = q.snapshot()[0], err = cnt ? sum / cnt : cntAll ? sumAll / cntAll : NaN;
        const counters = { ticks, reverse: rev / ticks, coast: coast / ticks, both: both / ticks, yaw: yaw / ticks, err: every / ticks, darkTicks: dT, litTicks: lT, darkW: dT ? dW / dT : null, litW: lT ? lW / lT : null };
        if (!Number.isFinite(err)) {
            const e0 = new Error(`headToHead15.fly: arm ${arm.id} id ${id} has no ticks in the bucket it is scored on`);
            if (!last.lost) throw e0;
            out.push({ key: id, score: 1 - (every / ticks) / Math.PI, bad: true, watts: w / ticks, speed: sp / ticks, thrust: th / ticks, ...counters });
        } else out.push({ key: id, score: 1 - err / Math.PI, bad: !!last.lost, watts: w / ticks, speed: sp / ticks, thrust: th / ticks, ...counters });
    }
    return out;
}
/** The five arms (or a subset; the autopilot always) traced and flown by flyPen, dark and lit: { trace: { dark, lit }, pen: { dark, lit }, range, seconds, weights, h75, h88, c02 }. */
export function audit(w, { range = IDS, seconds = SECONDS, arms = ARM_IDS, traceFn = traceFly, penFn = X88.flyPen, h75 = null, h88 = null } = {}) {
    const all = armsOf(w), want = ARM_IDS.filter((a) => a === "autopilot" || arms.includes(a));
    for (const a of arms) if (!all[a]) throw new Error(`headToHead94.audit: no arm ${a}`);
    const trace = { dark: {}, lit: {} }, pen = { dark: {}, lit: {} };
    for (const a of want) for (const [c, ev] of [["dark", "dropout"], ["lit", null]]) { trace[c][a] = traceFn(all[a], range, seconds, ev); pen[c][a] = penFn(all[a], range, seconds, ev); }
    return { trace, pen, range, seconds, weights: w, h75, h88, c02: all.c02.entry().weights };
}
// ---- readings
const flights = (au, a) => [...au.trace.dark[a], ...au.trace.lit[a]];
/** The arm's mean of a field over its 80 flights (dark and lit), or over one condition. */
export const meanOf = (au, a, field, cond = null) => avg((cond ? au.trace[cond][a] : flights(au, a)).map((r) => r[field]));
const ms = (d) => { const n = d.length, m = avg(d), sd = n > 1 ? Math.sqrt(d.reduce((p, x) => p + (x - m) ** 2, 0) / (n - 1)) : 0; return { n, mean: m, se: sd / Math.sqrt(n) }; };
/** a minus b on a field, flight by flight (the same id and condition): { n, mean, se }. */
export const pairedOf = (au, a, b, field) => { const fa = flights(au, a), fb = flights(au, b); return ms(fa.map((r, i) => r[field] - fb[i][field])); };
/** The arm's dark flight minus its lit flight on the same id, in mean power: { n, mean, se } (W). */
export const darkLitOf = (au, a) => ms(au.trace.dark[a].map((r, i) => r.watts - au.trace.lit[a][i].watts));
const yn = (b) => (b ? "YES" : "NO");
export function verdictOf(au) {
    const m = (a, f) => meanOf(au, a, f), others = ARM_IDS.filter((a) => a !== CHAMP);
    return [`THE CHAMPION'S MEAN SPEED IS BELOW H75'S CHAMPION'S: ${yn(m(CHAMP, "speed") < m(C75, "speed"))}`, `THE CHAMPION REVERSES ON MORE TICKS THAN ANY OTHER ARM: ${yn(others.every((a) => m(CHAMP, "reverse") > m(a, "reverse")))}`,
        `THE CHAMPION'S POWER IN THE DARK IS BELOW ITS POWER IN THE LIGHT: ${yn(meanOf(au, CHAMP, "watts", "dark") < meanOf(au, CHAMP, "watts", "lit"))}`, `THE CHAMPION'S MEAN HEADING ERROR IS ABOVE H75'S CHAMPION'S: ${yn(m(CHAMP, "err") > m(C75, "err"))}`,
        `P64_26012'S MEAN SPEED IS ABOVE THE CHAMPION'S: ${yn(m(WORST, "speed") > m(CHAMP, "speed"))}`].join("; ");
}
const disjoint = (a, b) => a.to < b.from || b.to < a.from;
const FIELDS = ["score", "bad", "watts", "speed", "thrust"];
export function checksOf(au) {
    const rows = [], n = au.range.to - au.range.from + 1, cells = ["dark", "lit"].flatMap((c) => ARM_IDS.map((a) => [c, a]));
    const sizes = cells.every(([c, a]) => au.trace[c][a] && au.trace[c][a].length === n && au.pen[c][a] && au.pen[c][a].length === n);
    rows.push({ name: "SIZES", ok: sizes, text: `every arm was traced and flown on ${n} ids in both conditions: ${sizes}` });
    const aligned = sizes && cells.every(([c, a]) => au.trace[c][a].every((r, i) => r.key === "sb-" + (au.range.from + i) && au.pen[c][a][i].key === r.key));
    rows.push({ name: "IDS ALIGNED", ok: aligned, text: `the ids are the same, in order, in every arm, condition and flight: ${aligned}` });
    const same = sizes && cells.every(([c, a]) => au.trace[c][a].every((r, i) => FIELDS.every((f) => r[f] === au.pen[c][a][i][f])));
    rows.push({ name: "THE TRACED FLIGHT IS H15'S FLIGHT", ok: same, text: `on every flight the trace's score, lost flag, mean power, mean speed and mean thrust equal flyPen's on the same arm, id, seconds and event, to the last digit: ${same}` });
    const sh = (x) => Number.isFinite(x) && x >= 0 && x <= 1;
    const cons = sizes && cells.every(([c, a]) => au.trace[c][a].every((r) => sh(r.reverse) && sh(r.coast) && sh(r.both) && r.both <= r.reverse && r.both <= r.coast && r.coast + r.reverse - r.both <= 1 + 1e-12 && r.darkTicks + r.litTicks === r.ticks && r.ticks > 0
        && Math.abs(((r.darkTicks ? r.darkTicks * r.darkW : 0) + (r.litTicks ? r.litTicks * r.litW : 0)) / r.ticks - r.watts) <= 1e-9 * Math.max(1, r.watts) && (c === "lit" ? r.darkTicks === 0 : true)));
    rows.push({ name: "THE COUNTERS ARE CONSISTENT", ok: cons, text: `every share is in [0, 1], the overlap of coasting and reverse is no more than either and coast + reverse - overlap is at most 1, the dark and lit ticks are all the ticks (no dark tick in a lit flight) and their powers average, weighted by their counts, to the flight's mean power (within 1e-9): ${cons}` });
    const st = (() => { try { const w = weightsOf(au.h75, au.h88); return NETS.every((id) => J(Array.from(au.weights[id])) === J(Array.from(w[id]))) && X75.champion(au.h75, LAST).seed === 26014 && X88.champion(au.h88, LAST).seed === 26013 && J(Array.from(au.c02)) === J(X88.LAW_C02); } catch (e) { return false; } })();
    rows.push({ name: "THE ARMS ARE THE STORED ONES", ok: st, text: `p32_26014 is H75's stored seed 26014 at 1800 (H75's champion by H75's rule), p64_26013 and p64_26012 H88's stored seeds at 1800 (p64_26013 H88's champion by H88's rule), c02 the registered law: ${st}` });
    const ids = au.range.from === IDS.from && au.range.to === IDS.to && [...X88.TRAIN, X88.HELD].every((q) => disjoint(q, au.range)) && au.range.from > EARLIER_AUDIT;
    rows.push({ name: "THE IDS ARE THIS ROUND'S", ok: ids, text: `the ids are ${IDS.from}-${IDS.to}, disjoint from the train ids (26000-26023 and 30000-30047) and the held-out ids 26100-26139, and after every earlier audit (to ${EARLIER_AUDIT}, H93's): ${ids}` });
    return rows;
}
const f2 = (x) => x.toFixed(2), f3 = (x) => x.toFixed(3), f4 = (x) => x.toFixed(4), sg = (x, d) => (x > 0 ? "+" : x < 0 ? "-" : "+") + Math.abs(x).toFixed(d), pc = (x) => (100 * x).toFixed(1) + "%";
const lost = (au, a, c) => au.trace[c][a].filter((r) => r.bad).length;
const tickPower = (au, a, kind) => { const rs = au.trace.dark[a], t = rs.reduce((p, r) => p + r[kind + "Ticks"], 0); return t ? rs.reduce((p, r) => p + (r[kind + "Ticks"] ? r[kind + "Ticks"] * r[kind + "W"] : 0), 0) / t : null; };
/** The champion's ids ordered by its mean power over the dark and lit flights (lowest first; ties in id order). */
export const champIds = (au) => au.trace.dark[CHAMP].map((r, i) => { const l = au.trace.lit[CHAMP][i], m = (f) => (r[f] + l[f]) / 2; return { key: r.key, watts: m("watts"), speed: m("speed"), reverse: m("reverse"), coast: m("coast") }; }).map((x, i) => ({ ...x, i })).sort((p, q) => p.watts - q.watts || p.i - q.i);
export function bottomLines(au) {
    const L = [], n = au.range.to - au.range.from + 1;
    L.push(`TRACE (mean over the flights: speed m/s, thrust command, reverse share, coasting share (|thrust| below 0.05), both (the overlap), mean |yaw| command, power kW, heading error rad over every tick, lost of ${n}): ` + ARM_IDS.map((a) => ["dark", "lit"].map((c) => `${a} ${c} ${f3(meanOf(au, a, "speed", c))} m/s, thrust ${sg(meanOf(au, a, "thrust", c), 3)}, reverse ${pc(meanOf(au, a, "reverse", c))}, coast ${pc(meanOf(au, a, "coast", c))}, both ${pc(meanOf(au, a, "both", c))}, |yaw| ${f3(meanOf(au, a, "yaw", c))}, ${f2(meanOf(au, a, "watts", c) / 1000)} kW, err ${f3(meanOf(au, a, "err", c))}, lost ${lost(au, a, c)}`).join("; ")).join("; "));
    L.push("DARK AND LIGHT TICKS (the dark flights' power on the ticks the compass is dark and on the others, kW, and the dark share of ticks): " + ARM_IDS.map((a) => { const d = tickPower(au, a, "dark"), l = tickPower(au, a, "lit"), ts = au.trace.dark[a], dt = ts.reduce((p, r) => p + r.darkTicks, 0) / ts.reduce((p, r) => p + r.ticks, 0); return `${a} ${d === null ? "none" : f2(d / 1000)} dark / ${l === null ? "none" : f2(l / 1000)} lit (dark ${pc(dt)} of ticks)`; }).join("; "));
    const pr = (b, f, d, k = 1) => { const p = pairedOf(au, CHAMP, b, f); return `${sg(p.mean * k, d)} (se ${(p.se * k).toFixed(d)})`; };
    L.push(`PAIRED (${CHAMP} minus each arm over the ${2 * n} flights: speed m/s, reverse share, power kW, heading error rad): ` + ARM_IDS.filter((a) => a !== CHAMP).map((b) => `minus ${b}: speed ${pr(b, "speed", 3)}, reverse ${pr(b, "reverse", 3)}, power ${pr(b, "watts", 3, 1 / 1000)}, err ${pr(b, "err", 4)}`).join("; ") + `; ${CHAMP} dark minus lit power (${n} ids) ${(() => { const p = darkLitOf(au, CHAMP); return `${sg(p.mean / 1000, 3)} kW (se ${(p.se / 1000).toFixed(3)})`; })()}; ${WORST} minus ${CHAMP} speed ${(() => { const p = pairedOf(au, WORST, CHAMP, "speed"); return `${sg(p.mean, 3)} (se ${p.se.toFixed(3)})`; })()}`);
    L.push(`VERDICT: ${verdictOf(au)}`);
    const ci = champIds(au), row = (x) => `${x.key} ${f2(x.watts / 1000)} kW, ${f3(x.speed)} m/s, reverse ${pc(x.reverse)}, coast ${pc(x.coast)}`, slow = [...ci].sort((p, q) => p.speed - q.speed || p.i - q.i)[0];
    const coastRank = [...ARM_IDS].map((a, i) => ({ a, c: meanOf(au, a, "coast"), i })).sort((p, q) => q.c - p.c || p.i - q.i).map((x) => `${x.a} ${pc(x.c)}`).join(", ");
    L.push(`REPORTED, NOT IN THE VERDICT: the champion's five ids of least power (the mean of its dark and lit flights): ${ci.slice(0, 5).map(row).join("; ")}; and of most: ${ci.slice(-5).reverse().map(row).join("; ")}; its slowest id ${row(slow)}; the coasting share over the ${2 * n} flights, largest first: ${coastRank}`);
    return L;
}
export function report(au) {
    const R = [`ROUND H94: traces of H88's champion (${CHAMP}) against H75's champion (${C75}), c02, the autopilot and H88's worst seed (${WORST}); ids ${au.range.from}-${au.range.to} (${au.range.to - au.range.from + 1}), ${au.seconds} s, dark and lit; read once; descriptive, nothing read at 2 se`];
    const checks = checksOf(au), bad = checks.filter((c) => !c.ok);
    for (const c of checks) R.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (bad.length) { R.push("A CHECK FAILED: the verdict below is NOT WEIGHED.", "BOTTOM LINE: NOT WEIGHED (a check failed)"); return R; }
    for (const l of bottomLines(au)) R.push(`BOTTOM LINE: ${l}`);
    return R;
}
