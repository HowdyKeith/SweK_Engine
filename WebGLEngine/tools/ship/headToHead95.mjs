// WebGLEngine/tools/ship/headToHead95.mjs -- UNNUMBERED (the version is chosen at ship time) (the command is tools/ship/headToHead95Cmd.mjs; the gate is tools/ship/headToHead95-selfcheck.mjs)
//
// ROUND H95 of brain/HEAD_TO_HEAD.md (registered before this file existed): A HARDER SEA -- H88's networks in a steady cross-current of 0.75 m/s (setCurrent([0, 0.75]), half the tank's strongest) against the
// same arms in still water. Nine arms (autopilot, law0, c02, q04, H75's champion p32_26014, H88's four p64_26011 to p64_26014), ids 109640-109839 (200), dark and lit in each sea, 160 s, H88's flight (flyPen)
// with the tank handed in. Readings: H27's penalised priced score at 0.64, paired by id within a sea. Eight verdict parts, twelve checks.
// Every tank the audit makes is logged by what it carries (`tank.current`, read back after it is set), so check (8) reads the real tanks of the flights, not a promise.
// Reads and writes nothing itself (the command hands in the weights and the stored searches).
"use strict";
import * as B from "../../brain/switchboard.mjs";
import * as A from "../../render/subAquariumSim.mjs";
import * as H15 from "./headToHead15.mjs";
import * as X27 from "./headToHead27.mjs";
import * as X75 from "./headToHead75.mjs";
import * as X88 from "./headToHead88.mjs";

export const IDS = Object.freeze({ from: 109640, to: 109839 }), SECONDS = 160, PRICE = 0.64, CURRENT = Object.freeze([0, 0.75]), EARLIER_AUDIT = 109639, LAST = 1800;
export const C75 = "p32_26014", N_IDS = X88.N_IDS, NET_IDS = Object.freeze([C75, ...N_IDS]);
export const ARM_IDS = Object.freeze(["autopilot", "law0", "c02", "q04", C75, ...N_IDS]), SEAS = Object.freeze(["still", "cur"]);
const J = JSON.stringify, avg = (xs) => xs.reduce((p, q) => p + q, 0) / xs.length, disjoint = (a, b) => a.to < b.from || b.to < a.from;
/** The tank of a sea: the default tank, with the current set when there is one. `log` (optional) is { made, carrying } and counts every tank made and every one whose current reads back as `current`. */
export const tankOf = (current, log = null, createFn = A.createTank) => () => { const t = createFn(); if (current) t.setCurrent(current); if (log) { log.made++; if (J(t.current) === J(current)) log.carrying++; } return t; };
/** The nine arms by id, in order (H88's armsOf, the ones this round flies). */
export const armsOf = (wip, h27, old, fresh) => { const all = X88.armsOf(wip, h27, old, fresh); return Object.fromEntries(ARM_IDS.map((id) => [id, all[id]])); };
/** The audit: every arm (or a subset; the autopilot always), dark and lit, in still water and in the current; and one still-sea flight of the first network flown, by flyPen with the default tank. */
export function audit(wip, h27, old, fresh, { range = IDS, seconds = SECONDS, arms = ARM_IDS, flyFn = X88.flyPen, current = CURRENT, createFn = A.createTank, h75 = null, h88 = null, original = null, fixture = null } = {}) {
    const all = armsOf(wip, h27, old, fresh), want = ARM_IDS.filter((a) => a === "autopilot" || arms.includes(a));
    for (const a of arms) if (!all[a]) throw new Error(`headToHead95.audit: no arm ${a}`);
    const out = { still: { dark: {}, lit: {} }, cur: { dark: {}, lit: {} } }, tanks = { still: { made: 0, carrying: 0 }, cur: { made: 0, carrying: 0 } };
    for (const sea of SEAS) { const mk = tankOf(sea === "cur" ? current : null, tanks[sea], createFn); for (const a of want) { out[sea].dark[a] = flyFn(all[a], range, seconds, "dropout", mk); out[sea].lit[a] = flyFn(all[a], range, seconds, null, mk); } }
    const pa = want.find((a) => NET_IDS.includes(a)) || "autopilot", proof = { arm: pa, run: flyFn(all[pa], { from: range.from, to: range.from }, seconds, "dropout")[0] };
    return { ...out, tanks, proof, range, seconds, current, wip, h27, old, fresh, h75, h88, original, fixture, c02: all.c02.entry().weights };
}
// ---- readings
const sea = (au, s) => ({ dark: au[s].dark, lit: au[s].lit });
const word = (r) => (r === "BETTER" ? "BEATS" : r === "WORSE" ? "IS BEHIND" : "TIES");
/** H88's champion by H88's rule on its stored search (p64_<seed>). */
export const champArm = (au) => "p64_" + X88.champion(au.h88, LAST).seed;
export const pen = (au, s, a, b, p = PRICE) => X27.penPair(sea(au, s), a, b, p);
export const penMean = (au, s, a, p = PRICE) => X88.penMean(sea(au, s), a, p);
export const penGainAt = (au, s, a, p = PRICE) => X27.penGainAt(sea(au, s), a, p);
/** The mean of the arm's dark and lit mean powers in the sea, kW. */
export const meanPower = (au, s, a) => X88.meanPower(sea(au, s), a);
export const lostIn = (au, s, a) => X27.lostBoth(sea(au, s), a);
/** Per id and condition, (champion minus c02) in the current minus the same in still water, at the price, from the penalised score of each run: { n, mean, se, within } (within: |mean| <= 2 se). */
export function leadShift(au, p = PRICE) {
    const c = champArm(au), runs = (s, a, cond) => au[s][cond][a].map((r) => X27.penScore(r) - p * r.watts / 1000), d = [];
    for (const cond of ["dark", "lit"]) { const cc = runs("cur", c, cond), c2 = runs("cur", "c02", cond), sc = runs("still", c, cond), s2 = runs("still", "c02", cond); cc.forEach((x, i) => d.push((x - c2[i]) - (sc[i] - s2[i]))); }
    const n = d.length, m = avg(d), sd = n > 1 ? Math.sqrt(d.reduce((q, x) => q + (x - m) ** 2, 0) / (n - 1)) : 0, se = sd / Math.sqrt(n);
    return { n, mean: m, se, within: Math.abs(m) <= 2 * se };
}
const f2 = (x) => x.toFixed(2), f3 = (x) => (x >= 0 ? "+" : "") + x.toFixed(3), f4 = (x) => (x >= 0 ? "+" : "") + x.toFixed(4);
export function verdictOf(au) {
    const c = champArm(au), rd = (b) => word(pen(au, "cur", c, b).reading), lost = NET_IDS.filter((a) => lostIn(au, "cur", a) > 0).map((a) => `${a} ${lostIn(au, "cur", a)}`);
    const notBehind = N_IDS.filter((a) => pen(au, "cur", a, "c02").reading !== "WORSE").length, best = N_IDS.every((a) => penMean(au, "cur", c) >= penMean(au, "cur", a)), h = leadShift(au);
    return [`IN THE CURRENT THE CHAMPION ${rd("c02")} C02`, `IN THE CURRENT THE CHAMPION ${rd(C75)} H75'S CHAMPION`, `THE CHAMPION'S MEAN POWER: ${f2(meanPower(au, "cur", c))} KW IN THE CURRENT AGAINST ${f2(meanPower(au, "still", c))} KW STILL`,
        `IN THE CURRENT THE CHAMPION DRAWS LESS THAN THE AUTOPILOT: ${meanPower(au, "cur", c) < meanPower(au, "cur", "autopilot") ? "YES" : "NO"}`, `LOST SUBS IN THE CURRENT: ${lost.length ? lost.join(", ") : "NONE"}`,
        `NETWORKS NOT BEHIND C02 IN THE CURRENT: ${notBehind} OF 4`, `THE CHAMPION IS THE BEST OF H88'S FOUR IN THE CURRENT: ${best ? "YES" : "NO"}`, `THE CHAMPION'S LEAD OVER C02, CURRENT MINUS STILL: ${f4(h.mean)} (se ${h.se.toFixed(4)}); WITHIN 2 SE OF ZERO: ${h.within ? "YES" : "NO"}`].join("; ");
}
const FIELDS = ["key", "score", "bad", "watts", "speed", "thrust"];
export function checksOf(au) {
    const rows = [], n = au.range.to - au.range.from + 1, cells = SEAS.flatMap((s) => ["dark", "lit"].flatMap((q) => ARM_IDS.map((a) => [s, q, a]))), runs = (s, q, a) => au[s] && au[s][q] && au[s][q][a];
    const sizes = cells.every(([s, q, a]) => runs(s, q, a) && runs(s, q, a).length === n);
    rows.push({ name: "SIZES", ok: sizes, text: `every arm flew ${n} ids in both conditions in both seas: ${sizes}` });
    const aligned = sizes && cells.every(([s, q, a]) => runs(s, q, a).every((r, i) => r.key === "sb-" + (au.range.from + i)));
    rows.push({ name: "IDS ALIGNED", ok: aligned, text: `the ids are the same, in order, in every arm, condition and sea: ${aligned}` });
    const inside = sizes && cells.every(([s, q, a]) => runs(s, q, a).every((r) => r.score > 0 && r.score < 1));
    rows.push({ name: "SCORES INSIDE (0, 1)", ok: inside, text: `no score outside (0, 1): ${inside}` });
    const watts = sizes && cells.every(([s, q, a]) => runs(s, q, a).every((r) => Number.isFinite(r.watts) && r.watts >= H15.MIN_WATTS && Number.isFinite(r.thrust)));
    rows.push({ name: "POWERS FINITE AND AT LEAST 200 W", ok: watts, text: `every mean power is a finite number of at least ${H15.MIN_WATTS} W and every mean thrust finite: ${watts}` });
    const event = sizes && SEAS.every((s) => au[s].dark.autopilot.some((r, i) => r.score !== au[s].lit.autopilot[i].score));
    rows.push({ name: "EVENT REACHES THE FLIGHT IN EACH SEA", ok: event, text: `the autopilot's dark and lit scores differ on at least one id in each sea: ${event}` });
    const ident = sizes && SEAS.every((s) => ["dark", "lit"].every((q) => au[s][q].law0.every((r, i) => ["score", "watts", "thrust"].every((k) => Math.abs(r[k] - au[s][q].autopilot[i][k]) < 1e-6))));
    rows.push({ name: "ZERO LAW IS THE AUTOPILOT IN EACH SEA", ok: ident, text: `law0 equals the autopilot in score, power and thrust on every id in both conditions in each sea (within 1e-6): ${ident}` });
    const fx = au.fixture, fixOk = !!fx && !!fx.real && !!fx.scripted64 && Number.isFinite(fx.real.pen) && fx.real.pen === fx.real.h21 && Number.isFinite(fx.scripted64.pen) && Math.abs(fx.scripted64.pen - fx.scripted64.expected) < 1e-12 && fx.scripted64.expected === -2.45;
    rows.push({ name: "PENALISED OBJECTIVE IS H27'S", ok: fixOk, text: `on real flights with no lost run the penalised objective equals H21's to the last digit, and a scripted lost run at 0.64 scores -2.45 (H88's fixture): ${fixOk}` });
    const tk = au.tanks, flights = 2 * n * ARM_IDS.length;
    const reach = sizes && meanPower(au, "still", "autopilot") !== meanPower(au, "cur", "autopilot") && !!tk && !!tk.still && !!tk.cur && tk.cur.made >= flights && tk.cur.carrying === tk.cur.made && tk.still.made >= flights && tk.still.carrying === tk.still.made && J(au.current) !== "null";
    rows.push({ name: "THE CURRENT REACHES THE FLIGHT", ok: reach, text: `the autopilot's mean power differs between the seas, and every tank of the current sea (at least one per flight, ${flights}) read back the current while every tank of the still sea read back none: ${reach}` });
    const pf = au.proof, still = sizes && !!pf && !!pf.run && NET_IDS.concat(["autopilot"]).includes(pf.arm) && FIELDS.every((f) => pf.run[f] === au.still.dark[pf.arm][0][f]);
    rows.push({ name: "THE STILL SEA IS H88'S FLIGHT", ok: still, text: `the still-sea dark flight of ${pf && pf.arm} on the first id equals flyPen with the default tank in score, lost flag, power, speed and thrust, to the last digit: ${still}` });
    const stored = (() => { try {
        const h = au.h88, nets = au.fresh.nets, o = au.old, k = au.h27, w = au.wip, fp = X88.fingerprint(w);
        const p64 = X88.SEEDS.P64.every((q, i) => { const r = h.find((x) => x.group === "P64" && x.seed === q), c = r && r.price === 0.64 && r.checkpoints.find((z) => z.iter === LAST); return !!c && J(Array.from(nets[i])) === J(c.weights); }) && nets.length === 4;
        const p32 = (() => { const r = au.h75.find((x) => x.group === "P32" && x.seed === 26014), c = r && r.checkpoints.find((z) => z.iter === LAST); return !!c && J(Array.from(o.p32[3])) === J(c.weights) && X75.champion(au.h75, LAST).seed === 26014; })();
        X88.champion(h, LAST);
        return p64 && p32 && J(Array.from(au.c02)) === J(X88.LAW_C02) && Math.abs(fp.sum - X88.WIP_FINGERPRINT.sum) < 1e-9 && Math.abs(fp.sumsq - X88.WIP_FINGERPRINT.sumsq) < 1e-9 && J(X27.lawChampion(au.original.search, "Q04").law) === J(k.laws[0]);
    } catch (e) { return false; } })();
    rows.push({ name: "THE ARMS ARE THE STORED ONES", ok: stored, text: `H88's four networks are the 1800-iteration weights of its stored search (price 0.64), its champion by its rule; p32_26014 is H75's stored seed 26014 at 1800 and H75's champion by its rule; c02 the registered law, wip the shipped fingerprint, q04 the champion law of H27's stored Q04 search: ${stored}` });
    const cur = J(au.current) === J(CURRENT) && Math.hypot(au.current[0], au.current[1]) <= A.CURRENT_MAX;
    rows.push({ name: "THE CURRENT IS [0, 0.75]", ok: cur, text: `the current is [0, 0.75] m/s (across the tank) and no more than the tank's strongest (${A.CURRENT_MAX} m/s): ${cur}` });
    const ids = au.range.from === IDS.from && au.range.to === IDS.to && [...X88.TRAIN, X88.HELD].every((q) => disjoint(q, au.range)) && au.range.from > EARLIER_AUDIT;
    rows.push({ name: "THE IDS ARE THIS ROUND'S", ok: ids, text: `the audit ids are ${IDS.from}-${IDS.to}, disjoint from the train ids (26000-26023 and 30000-30047) and the held-out ids 26100-26139, and after every earlier audit (to ${EARLIER_AUDIT}, H94's): ${ids}` });
    return rows;
}
const NAME = { still: "STILL", cur: "IN THE CURRENT" };
/** The lowest mean of dark and lit power of any id of the arm in the sea (kW), with its id (the first of a tie). */
export const lowestRun = (au, s, a) => au[s].dark[a].map((r, i) => ({ key: r.key, kw: (r.watts + au[s].lit[a][i].watts) / 2000 })).reduce((b, x) => (x.kw < b.kw ? x : b));
export function bottomLines(au) {
    const L = [], c = champArm(au), others = ARM_IDS.slice(1);
    L.push("AUDIT (dark / lit mean score, mean power kW (dark and lit), mean dark thrust): " + SEAS.map((s) => `${NAME[s]}: ` + ARM_IDS.map((a) => `${a} ${H15.meanOf(sea(au, s), a, "dark").toFixed(4)} / ${H15.meanOf(sea(au, s), a, "lit").toFixed(4)}, ${f2(meanPower(au, s, a))} kW, thrust ${f3(H15.meanOf(sea(au, s), a, "dark", "thrust"))}`).join("; ")).join(" | "));
    L.push("LOST (runs lost of " + 2 * (au.range.to - au.range.from + 1) + "): " + SEAS.map((s) => { const ls = []; for (const q of ["dark", "lit"]) for (const a of others) au[s][q][a].forEach((r) => { if (r.bad) ls.push(`${a} ${q} ${r.key}`); }); return `${NAME[s]}: ${others.map((a) => `${a} ${lostIn(au, s, a)}`).join(", ")}; the lost runs: ${ls.length ? ls.join(", ") : "none"}`; }).join(" | "));
    L.push("POWER (mean of dark and lit mean powers, kW: still, in the current, the rise): " + ARM_IDS.map((a) => { const s = meanPower(au, "still", a), q = meanPower(au, "cur", a); return `${a} ${f2(s)} / ${f2(q)} (${f3(q - s)})`; }).join("; "));
    L.push("PENALISED PRICED GAIN over the autopilot (at 0.32 / 0.64): " + SEAS.map((s) => `${NAME[s]}: ` + others.map((a) => `${a} ${f4(penGainAt(au, s, a, 0.32))} / ${f4(penGainAt(au, s, a, 0.64))}`).join("; ")).join(" | "));
    for (const s of ["cur", "still"]) L.push(`PAIRED AT 0.64 ${NAME[s]} (penalised priced score): ` + ARM_IDS.filter((a) => a !== c).map((b) => { const q = pen(au, s, c, b); return `${c} minus ${b} ${f4(q.mean)} (se ${q.se.toFixed(4)}; better ${q.better}, worse ${q.worse}, same ${q.same}) ${q.reading}`; }).join("; "));
    L.push(`VERDICT: ${verdictOf(au)}`);
    const rank = (s) => [...ARM_IDS].map((a, i) => ({ a, v: penMean(au, s, a), i })).sort((p, q) => q.v - p.v || p.i - q.i).map((x) => `${x.a} ${f4(x.v)}`).join(", ");
    L.push(`REPORTED, NOT IN THE VERDICT: the audit means at 0.64 in rank order, ${NAME.still}: ${rank("still")}; ${NAME.cur}: ${rank("cur")}; the champion's (${c}) lowest mean power of any id: ${SEAS.map((s) => { const r = lowestRun(au, s, c); return `${NAME[s]} ${r.kw.toFixed(3)} kW (${r.key})`; }).join(", ")}`);
    return L;
}
export function report(au) {
    const R = [`ROUND H95: a harder sea -- H88's networks in a steady current of [${au.current}] m/s against still water (no search; H88's stored networks, H88's flight with the tank handed in, readings at 0.64). Audit ids ${au.range.from}-${au.range.to} (${au.range.to - au.range.from + 1}), ${au.seconds} s, dark and lit in each sea; read once`];
    const checks = checksOf(au), bad = checks.filter((c) => !c.ok);
    for (const c of checks) R.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (bad.length) { R.push("A CHECK FAILED: the verdict below is NOT WEIGHED.", "BOTTOM LINE: NOT WEIGHED (a check failed)"); return R; }
    for (const l of bottomLines(au)) R.push(`BOTTOM LINE: ${l}`);
    return R;
}
