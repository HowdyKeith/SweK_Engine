// WebGLEngine/tools/flyDayStage5Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayStealth-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 13.
//
//   node tools/flyDayStage5Agg.mjs <key json> <card json>
//
// THE ONE READER OF STAGE 5 (section 13.3), committed before the registered runs. The key file is tools/flyDayStealthRun.mjs's; the card file is tools/ship/flyDay.mjs --stage 5's.
// The files' checks come first (each file is the registered run: 13.2's 90 flights in the card's order, whole); a failed check means nothing is weighed. Whether the key's modules are the files as
// they are now is reported, not checked (a later edit does not unmake the run).
//   * GF (integrity): node's re-run of the Giant Fiber on each card flight's own N_act (tools/ship/flyDay.rerunGf, computed HERE, not read from the card's own list): equal spikes on all 90.
//   * PLAIN (integrity): the PLAIN arm on the card by stage 1's D1 rule (brain/flyDay.d1Of, recomputed from the flight's record): 30 of 30.
//   * PICTURE: the card's cell values at the stored frames of the MOVING arm's 10 LOOMs against the striped key's for the card's own views (the flight's scene at that frame, rebuilt from the eye the card
//     stored: brain/flyDayStealth.viewScene, keyEyeStriped at 512 x 256, ss 2), by section 47's C4 (flyDayStealth.pictureOf: 100 x |card - key| over every stored value, median <= 0.02, p95 <= 1.5,
//     max <= 4.0). The key values are computed here.
//   * STRIPE: the MOVING arm on the card by D1's rule, 30 of 30. SHIFT: each LOOM's takeoff frame on the card, MOVING minus PLAIN, |difference| <= 2 on all 10 (a LOOM with no takeoff misses).
//   * Predicted: STATIC (the STATIC arm by D1's rule, 30 of 30), STILL (STATIC minus PLAIN, |difference| <= 2 on all 10), KEY (the key path's D1 outcome equal to the card's, all 90 flights).
//   * Reported: spikes, the N_act peak, the first-spike angle and the takeoff frame per flight, card and key; STATIC's PICTURE numbers; the key path's SHIFT and STILL. T: NOT READ here.
// THE VERDICT (13.3): GF or PLAIN missed: NOT WEIGHED. PICTURE missed: NOT WEIGHED (STRIPE and SHIFT are not weighed; the key path's rows are reported). Otherwise SUPPORTED iff STRIPE and SHIFT
// hold, else NOT SUPPORTED.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as V from "../brain/flyEngineView.mjs";
import * as F from "../brain/flyEyeView.mjs";
import * as D from "../brain/flyDay.mjs";
import * as St from "../brain/flyDayStealth.mjs";
import { MODULES } from "./flyDayStealthRun.mjs";
import { rerunGf } from "./ship/flyDay.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/** 13.2's fixed numbers the files are held to: the 57 right-side units, the cube at 256, the eye's 757 cells. */
export const STAGE5 = Object.freeze({ units: 57, size: 256, cells: 757 });
const J = (x) => JSON.stringify(x), fin = Number.isFinite, int = Number.isInteger;
const median = (a) => { const s = [...a].sort((p, q) => p - q), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const idOf = (x) => `${x.arm} ${x.kind} ${x.seed}`;

/** D1 recomputed from a flight's record (stage 1's rule, brain/flyDay.d1Of). */
export const d1OfFlight = (x) => D.d1Of({ spec: { kind: x.kind }, takeoffFrame: x.takeoffFrame, frames: x.frames, spikes: x.spikes });
/** The frames a stored flight must keep (13.2): every 10th from the end of the lead, and the takeoff frame. */
export function storedFramesOf(x) { const out = []; for (let k = 0; k < x.frames; k++) if (St.storedAt(k, x.leadFrames, x.takeoffFrame)) out.push(k); return out; }

/** One flight's record against 13.2's path: the kind, seed and arm in the card's order, the frame count and lead of the registered path, whole series. Returns the problems. */
function flightProblems(x, want, where, { card = false } = {}) {
    const bad = [], id = `${where} ${idOf(want)}`;
    if (!x || x.arm !== want.arm || x.kind !== want.kind || x.seed !== want.seed) return [`${where}: ${x ? idOf(x) : "nothing"} where ${idOf(want)} belongs (13.2's order)`];
    const p = D.threatPath(D.threatSpec(want.kind, want.seed), V.makePose(), St.STEALTH.lead);
    if (x.frames !== p.rows.length || x.leadFrames !== p.leadFrames) bad.push(`${id}: ${x.frames} frames and a lead of ${x.leadFrames}, not the path's ${p.rows.length} and ${p.leadFrames}`);
    if (!Array.isArray(x.nAct) || x.nAct.length !== x.frames || !x.nAct.every(fin)) bad.push(`${id}: not a whole N_act series`);
    if (!Array.isArray(x.spikes) || !x.spikes.every(fin)) bad.push(`${id}: no spike list`);
    if (!Array.isArray(x.theta) || x.theta.length !== x.frames || !Array.isArray(x.eyes) || x.eyes.length !== x.frames || !x.eyes.every((e) => Array.isArray(e) && e.length === 3 && e.every(fin))) bad.push(`${id}: not a whole series of angles and eyes`);
    if (!(x.takeoffFrame === null || (int(x.takeoffFrame) && x.takeoffFrame >= 0 && x.takeoffFrame < x.frames)) || !(x.firstSpikeFrame === null || int(x.firstSpikeFrame))) bad.push(`${id}: a takeoff or first-spike frame that is not a frame`);
    if (typeof x.d1 !== "boolean" || (!bad.length && x.d1 !== d1OfFlight(x))) bad.push(`${id}: its own D1 is not the rule's on its own record`);
    if (card && !bad.length) {
        const stores = St.storesFrames(want);
        if (stores) {
            const ks = Array.isArray(x.stored) ? x.stored.map((s) => s && s.k) : null;
            if (!ks || J(ks) !== J(storedFramesOf(x))) bad.push(`${id}: the stored frames are not 13.2's (every 10th from the end of the lead, and the takeoff frame)`);
            else for (const s of x.stored) {
                if (!Array.isArray(s.eye) || J(s.eye) !== J(x.eyes[s.k])) { bad.push(`${id}: the eye stored at frame ${s.k} is not the flight's`); break; }
                let n = -1; try { n = St.b64ToF32(s.values).length; } catch (e) { n = -1; }
                if (n !== STAGE5.cells) { bad.push(`${id}: frame ${s.k} stores ${n} values, not ${STAGE5.cells}`); break; }
            }
        } else if (x.stored !== undefined) bad.push(`${id}: stores frames that 13.2 does not keep`);
    }
    return bad;
}

/** The key file's checks: [] when it is the registered run of the committed code. */
export function keyIntegrity(key) {
    if (!key || key.round !== "fly-day-stage5" || key.section !== St.STEALTH.section || key.path !== "key") return ["not stage 5's key file (round fly-day-stage5, section 13, the key path)"];
    const bad = [];
    if (key.tryout !== false) bad.push("a TRYOUT key file: not the registered experiment");
    if (J(key.stealth) !== J(St.STEALTH)) bad.push("the key file's constants are not 13.2's (brain/flyDayStealth.STEALTH)");
    if (key.units !== STAGE5.units) bad.push(`the key path ran ${key.units} units, not ${STAGE5.units}`);
    const want = St.flightsOf(false), got = Array.isArray(key.flights) ? key.flights : [];
    if (got.length !== want.length) bad.push(`${got.length} key flights, not ${want.length}`);
    else want.forEach((w, i) => bad.push(...flightProblems(got[i], w, "key")));
    if (!key.modules || J(Object.keys(key.modules)) !== J(MODULES) || !Object.values(key.modules).every((h) => /^[0-9a-f]{64}$/.test(String(h)))) bad.push("the modules' sha256s are not all there");
    return bad;
}
/** REPORTED, not a check: the modules whose sha256 now differs from the one the key file recorded (a later edit of one does not unmake the run, so a re-read still weighs it). */
export const modulesChanged = (key, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => MODULES.filter((m) => createHash("sha256").update(read(m)).digest("hex") !== (key.modules || {})[m]);
/** The card file's checks: [] when it is the registered card run. */
export function cardIntegrity(card) {
    if (!card || card.round !== "fly-day-stage5-card" || card.section !== St.STEALTH.section) return ["not stage 5's card file (round fly-day-stage5-card, section 13)"];
    const bad = [];
    if (card.tryout !== false) bad.push("a TRYOUT card file: not the registered run");
    if (card.size !== STAGE5.size || card.nUnits !== STAGE5.units || card.n !== STAGE5.cells) bad.push(`not the registered card run (the cube at ${STAGE5.size}, ${STAGE5.units} units, ${STAGE5.cells} cells)`);
    const want = St.flightsOf(false), got = Array.isArray(card.flights) ? card.flights : [];
    if (got.length !== want.length) bad.push(`${got.length} card flights, not ${want.length}`);
    else want.forEach((w, i) => bad.push(...flightProblems(got[i], w, "card", { card: true })));
    if (Array.isArray(card.pageErrors) && card.pageErrors.length) bad.push(`the page reported errors: ${card.pageErrors.join(" | ").slice(0, 200)}`);
    return bad;
}

const byArm = (flights, arm, kind = null) => flights.filter((x) => x.arm === arm && (kind === null || x.kind === kind));
/** D1 over an arm: { n, of, held, misses }. */
export function d1Row(flights, arm) { const xs = byArm(flights, arm), ok = xs.filter(d1OfFlight); return { n: ok.length, of: xs.length, held: xs.length === 30 && ok.length === xs.length, misses: xs.filter((x) => !d1OfFlight(x)).map(idOf) }; }
/** Each LOOM's takeoff frame, arm minus PLAIN, by seed: { held, diffs: [{ seed, a, plain, diff }] } (a LOOM with no takeoff has no difference and misses). */
export function shiftRow(flights, arm, bound = St.STEALTH.shift) {
    const plain = new Map(byArm(flights, "plain", "loom").map((x) => [x.seed, x.takeoffFrame])), diffs = byArm(flights, arm, "loom").map((x) => {
        const p = plain.has(x.seed) ? plain.get(x.seed) : null, a = x.takeoffFrame;
        return { seed: x.seed, a, plain: p, diff: int(a) && int(p) ? a - p : null };
    });
    return { held: diffs.length === St.STEALTH.seeds.length && diffs.every((d) => d.diff !== null && Math.abs(d.diff) <= bound), diffs };
}
/** The card's stored frames of an arm's LOOMs against the striped key for the card's own views. keyAt(arm, seed, k, eye) -> the key's values (the gate may script it). */
export function pictureRow(card, arm, { keyAt = defaultKeyAt() } = {}) {
    const pairs = [];
    for (const x of byArm(card.flights, arm, "loom")) for (const s of x.stored || []) pairs.push({ card: St.b64ToF32(s.values), key: keyAt(arm, x.seed, s.k, s.eye) });
    return { ...St.pictureOf(pairs), frames: pairs.length };
}
/** The striped key's values for a stored view: the flight's scene at frame k rebuilt from the stored eye, the pose that eye's, keyEyeStriped at 13.2's panorama. */
export function defaultKeyAt(pano = St.STEALTH.keyPano) {
    const eye = F.makeEye();
    return (arm, seed, k, e) => St.keyEyeStriped(St.viewScene(arm, D.threatSpec("loom", seed), k, e), V.makePose({ eye: e }), eye, pano).values;
}
/** KEY: the key path's D1 outcome against the card's, flight by flight: { held, equal, of, differ }. */
export function keyRow(key, card) {
    const differ = [];
    card.flights.forEach((x, i) => { if (d1OfFlight(x) !== d1OfFlight(key.flights[i])) differ.push(idOf(x)); });
    return { held: differ.length === 0 && card.flights.length === 90, equal: card.flights.length - differ.length, of: card.flights.length, differ };
}
/** A flight's reported numbers: spikes, the N_act peak, the first-spike angle (degrees, the frame's), the takeoff frame. */
export const reportOf = (x) => ({ spikes: x.spikes.length, peak: Math.max(...x.nAct), firstDeg: x.firstSpikeFrame === null ? null : x.theta[x.firstSpikeFrame], takeoff: x.takeoffFrame });

export function verdictOf({ gf, plain, picture, stripe, shift }) {
    if (!gf || !plain) return "NOT WEIGHED (GF or PLAIN missed)";
    if (!picture) return "NOT WEIGHED (PICTURE missed: the card does not show the stripes as the key does, so STRIPE and SHIFT are not weighed)";
    return stripe && shift ? "SUPPORTED" : "NOT SUPPORTED";
}

const f2 = (x) => (fin(x) ? x.toFixed(2) : String(x)), f3 = (x) => (fin(x) ? x.toFixed(3) : String(x));
const came = (x) => (x ? "CAME" : "DID NOT COME"), holds = (x) => (x ? "HOLDS" : "MISSES"), sgn = (d) => (d === null ? "none" : (d > 0 ? "+" : "") + d);
/** All the rows as lines, and the parts. keyAt: PICTURE's key values (defaultKeyAt). */
export function rows(key, card, { keyAt = null, read } = {}) {
    const lines = [], kbad = keyIntegrity(key), cbad = cardIntegrity(card);
    if (kbad.length || cbad.length) {
        lines.push("THE FILES' CHECKS FAILED, AND NOTHING IS WEIGHED:");
        for (const x of kbad) lines.push("  key: " + x);
        for (const x of cbad) lines.push("  card: " + x);
        lines.push("VERDICT: NOT WEIGHED (the checks failed)");
        return { lines, verdict: "NOT WEIGHED (the checks failed)", checks: [...kbad, ...cbad] };
    }
    const KA = keyAt || defaultKeyAt();
    const gfRe = card.flights.map((x) => ({ id: idOf(x), equal: rerunGf(x, card.nUnits).equal })), gf = gfRe.every((r) => r.equal) && gfRe.length === 90;
    lines.push(`GF (integrity): ${holds(gf)} -- node's re-run of the Giant Fiber on each card flight's own N_act gives its spikes on ${gfRe.filter((r) => r.equal).length} of ${gfRe.length}${gf ? "" : `; not: ${gfRe.filter((r) => !r.equal).slice(0, 6).map((r) => r.id).join(", ")}`}`);
    const plain = d1Row(card.flights, "plain");
    lines.push(`PLAIN (integrity): ${holds(plain.held)} -- the PLAIN arm on the card by D1's rule: ${plain.n} of ${plain.of}${plain.misses.length ? `; misses: ${plain.misses.join(", ")}` : ""}`);
    const out = { gf, plain };
    if (!gf || !plain.held) {
        const v = verdictOf({ gf, plain: plain.held });
        lines.push(`VERDICT: ${v}`);
        return { lines, verdict: v, checks: [], ...out };
    }
    const pic = pictureRow(card, "moving", { keyAt: KA }), picS = pictureRow(card, "static", { keyAt: KA });
    lines.push(`PICTURE: ${holds(pic.held)} -- the MOVING arm's 10 LOOMs, ${pic.frames} stored frames, ${pic.n} values, card against the striped key (section 47's C4, 100 x |card - key|): median ${f3(pic.median)} (bound ${St.STEALTH.picture.median}), p95 ${f3(pic.p95)} (bound ${St.STEALTH.picture.p95}), max ${f3(pic.max)} (bound ${St.STEALTH.picture.max})`);
    const stripe = d1Row(card.flights, "moving"), shift = shiftRow(card.flights, "moving"), still = shiftRow(card.flights, "static"), stat = d1Row(card.flights, "static"), K = keyRow(key, card);
    const shiftLine = (r) => r.diffs.map((d) => `${d.seed} ${sgn(d.diff)}`).join(", ");
    if (pic.held) {
        lines.push(`STRIPE: ${holds(stripe.held)} -- the MOVING arm on the card by D1's rule: ${stripe.n} of ${stripe.of}${stripe.misses.length ? `; misses: ${stripe.misses.join(", ")}` : ""}`);
        lines.push(`SHIFT: ${holds(shift.held)} -- each LOOM's takeoff frame, MOVING minus PLAIN (|difference| <= ${St.STEALTH.shift}): ${shiftLine(shift)}`);
    } else {
        lines.push("STRIPE: NOT WEIGHED (PICTURE missed)", "SHIFT: NOT WEIGHED (PICTURE missed)");
        lines.push(`  (reported) the card's MOVING arm by D1's rule ${stripe.n} of ${stripe.of}; MOVING minus PLAIN: ${shiftLine(shift)}`);
    }
    lines.push(`STATIC (predicted 30 of 30): ${came(stat.held)} -- the STATIC arm on the card by D1's rule: ${stat.n} of ${stat.of}${stat.misses.length ? `; misses: ${stat.misses.join(", ")}` : ""}`);
    lines.push(`STILL (predicted |difference| <= ${St.STEALTH.shift} on all 10): ${came(still.held)} -- each LOOM's takeoff frame, STATIC minus PLAIN: ${shiftLine(still)}`);
    lines.push(`KEY (predicted equal on all 90): ${came(K.held)} -- the key path's D1 outcome equals the card's on ${K.equal} of ${K.of}${K.differ.length ? `; differ: ${K.differ.join(", ")}` : ""}`);
    lines.push("T (rig only): NOT READ here (13.3)");
    const changed = modulesChanged(key, ...(read ? [read] : []));
    lines.push(`Reported: the key file's modules ${changed.length ? "DIFFER now from the files: " + changed.join(", ") : "are the files as they are now (sha256)"}`);
    lines.push(`Reported: STATIC's PICTURE -- ${picS.frames} stored frames, ${picS.n} values: median ${f3(picS.median)}, p95 ${f3(picS.p95)}, max ${f3(picS.max)}`);
    const kStripe = d1Row(key.flights, "moving"), kShift = shiftRow(key.flights, "moving"), kStill = shiftRow(key.flights, "static"), kPlain = d1Row(key.flights, "plain"), kStat = d1Row(key.flights, "static");
    lines.push(`Reported: the key path by D1's rule: PLAIN ${kPlain.n} of ${kPlain.of}, STATIC ${kStat.n} of ${kStat.of}, MOVING ${kStripe.n} of ${kStripe.of}; MOVING minus PLAIN: ${shiftLine(kShift)}; STATIC minus PLAIN: ${shiftLine(kStill)}`);
    lines.push("Reported: each flight, card | key: spikes, the N_act peak, the first-spike angle, the takeoff frame:");
    card.flights.forEach((x, i) => {
        const a = reportOf(x), b = reportOf(key.flights[i]), one = (r) => `spikes ${String(r.spikes).padStart(2)}, peak ${String(r.peak).padStart(2)}, first ${r.firstDeg === null ? "none" : f2(r.firstDeg) + " deg"}, takeoff ${r.takeoff === null ? "none" : r.takeoff}`;
        lines.push(`  ${idOf(x).padEnd(17)} ${one(a)} | ${one(b)}`);
    });
    const v = verdictOf({ gf, plain: plain.held, picture: pic.held, stripe: stripe.held, shift: shift.held });
    lines.push(`VERDICT: ${v}`);
    return { lines, verdict: v, checks: [], ...out, picture: pic, pictureStatic: picS, stripe, shift, static: stat, still, key: K, keyPath: { plain: kPlain, static: kStat, stripe: kStripe, shift: kShift, still: kStill } };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [kf, cf] = process.argv.slice(2);
    if (!kf || !cf) { console.error("usage: node tools/flyDayStage5Agg.mjs <key json> <card json>"); process.exit(2); }
    const key = JSON.parse(fs.readFileSync(kf, "utf8")), card = JSON.parse(fs.readFileSync(cf, "utf8"));
    for (const l of rows(key, card).lines) console.log(l);
}
