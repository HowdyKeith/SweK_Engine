// FILE: render/spriteStackAdapters.mjs
// VERSION: v1 -- Round P, arm A (docs/sprite-stacking.md sections 19.2 and 19.3, registered at db069770b before this file existed)
//
// THE LADDER ON ANY ADAPTER, AND THE BLOCK A PERSON PASTES BACK. Round K ran the stack path's scale ladder on one card. This file holds the pure half of running it on another: the rungs, the stop
// rule for a machine that may be twenty times slower, the fields of the result block the page prints, the writer and the STRICT reader of that block (it is read from text a person pasted, so every
// field is checked and a hash over the body says whether it was edited), the readings and the rows PA4 to PA12. The page is sprite-stack-adapters.html; the single saved file for a machine with
// no repository is built from it by tools/ship/standalonePage.mjs; the command that reads a pasted block is tools/ship/spriteStackBlock.mjs.
//
// THE BLOCK carries no name, no path, no user agent and no address: the renderer string the browser gives WebGL, whether it is software, the depth bits and the largest texture, the URL SCHEME of the page
// (file: or http:), the page's visibility state, the rungs, a hash and covered count of one frame, and the flicker walk's counts. Nothing else.
//
// THE STOP RULE (fixed in 19.2 before any read): a rung is not started when the previous rung's median exceeded 100 ms; when the previous rung's median exceeded 40 ms the next rung's clock is 5
// blocks of 10 frames (`short: true`); a rung that runs longer than 120 s is cut off (`aborted: true`). The first rung always starts.
//
// Imports nothing but render/spriteStackBlink.mjs for the policy names. No three, no GL, no DOM.
"use strict";
import { POLICIES } from "./spriteStackBlink.mjs";

export const VERSION = 1;
export const PAGE = "sprite-stack-adapters";
export const MARK = "SWEKP1";
export const RUNGS = Object.freeze([1000, 3000, 10000, 30000, 50000, 100000, 200000]);
export const STOP_MS = 100;
export const SHORT_FROM_MS = 40;
export const RUNG_LIMIT_MS = 120000;
export const FULL_CLOCK = Object.freeze({ warm: 2, reps: 9, K: 20 });
export const SHORT_CLOCK = Object.freeze({ warm: 2, reps: 5, K: 10 });
export const FRAME_RUNG = 3000;
export const ROUND_K = Object.freeze({ 50000: 8.930, 100000: 16.130, 200000: 29.915 });
export const SLICES_DEFAULT = 18;
export const FRAME_FRAMES = 120;
export const FLICKER_PAIRS = 119;
/** The renderer strings this tree reads as software (the same words tools/ship/hardwareLadder.mjs SOFT uses; copied here because a page cannot import a tool). */
export const SOFT_RE = /swiftshader|llvmpipe|software|basic render|mesa offscreen|softpipe/i;

const finite = (v) => typeof v === "number" && Number.isFinite(v);
const NR = null;

/** May a rung start after one whose median was prevMedian ms (null for the first rung)? */
export const mayStart = (prevMedian) => !(finite(prevMedian) && prevMedian > STOP_MS);
/** The clock of a rung after one whose median was prevMedian ms. */
export const clockFor = (prevMedian) => (finite(prevMedian) && prevMedian > SHORT_FROM_MS ? SHORT_CLOCK : FULL_CLOCK);
export const medianOf = (v) => { const s = v.slice().sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };

/** The least-squares slope of ln(ms) on ln(N) over [{ N, ms }] (at least two points with positive numbers), else null. */
export function loglogSlope(points) {
    const p = points.filter((q) => finite(q.N) && finite(q.ms) && q.N > 0 && q.ms > 0).map((q) => [Math.log(q.N), Math.log(q.ms)]);
    if (p.length < 2) return null;
    const mx = p.reduce((s, q) => s + q[0], 0) / p.length, my = p.reduce((s, q) => s + q[1], 0) / p.length;
    let sxx = 0, sxy = 0;
    for (const [x, y] of p) { sxx += (x - mx) * (x - mx); sxy += (x - mx) * (y - my); }
    return sxx > 0 ? sxy / sxx : null;
}

// ---- the block: one line, MARK, the JSON body (ASCII), a space, #, 16 hex digits of a hash over the body ----------------------------------------------------------------------------------------------
const asciiJson = (o) => JSON.stringify(o).replace(/[\u0080-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
/** Two 32-bit FNV-1a lanes over the code units of s, as 16 hex digits. A checksum against an accidental edit; it is not a signature. */
export function bodyHash(s) {
    let a = 0x811c9dc5, b = 0x9747b28c;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ ((c + i) & 0xff), 0x01000193) >>> 0; }
    return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}
export function blockText(body) { const j = asciiJson(body); return `${MARK} ${j} #${bodyHash(j)}`; }

const need = (errs, cond, msg) => { if (!cond) errs.push(msg); };
const isInt = (v) => Number.isInteger(v);

/**
 * Read a pasted block: { ok, errors, block }. Everything the rows read is checked here: the mark, the hash, the version and page, the types, the rung list (ascending, from the ladder's own rungs, one call,
 * triangles equal to 2 x stacks x slices, block times as many as the clock says, the median the median of them, no rung after one over the stop line, `short` as the rule says), the frame and the flicker.
 */
export function readBlock(text) {
    const errors = [];
    const t = String(text ?? "").trim(), m = /^SWEKP1 (\{.*\}) #([0-9a-f]{16})$/.exec(t);
    if (!m) return { ok: false, errors: ["not a SWEKP1 block (one line: the mark, the JSON body, a space, # and 16 hex digits)"], block: null };
    if (bodyHash(m[1]) !== m[2]) errors.push("the hash does not match the body (the block was edited, cut or wrapped)");
    let b = null;
    try { b = JSON.parse(m[1]); } catch (e) { return { ok: false, errors: [...errors, "the body is not JSON"], block: null }; }
    if (!b || typeof b !== "object") return { ok: false, errors: [...errors, "the body is not an object"], block: null };
    need(errors, b.v === VERSION, "version is not 1"); need(errors, b.page === PAGE, "page is not the adapters page");
    need(errors, typeof b.renderer === "string" && b.renderer.length > 0, "renderer is missing"); need(errors, typeof b.software === "boolean", "software is not a boolean");
    need(errors, isInt(b.depthBits) && b.depthBits >= 0, "depthBits is not a whole number"); need(errors, isInt(b.maxTexture) && b.maxTexture > 0, "maxTexture is not a positive whole number");
    need(errors, b.scheme === "file:" || b.scheme === "http:" || b.scheme === "https:", "scheme is not file:, http: or https:"); need(errors, typeof b.visibility === "string", "visibility is missing");
    need(errors, isInt(b.slices) && b.slices > 0, "slices is not a positive whole number");
    if (!Array.isArray(b.rungs) || b.rungs.length === 0) errors.push("rungs is missing or empty");
    else {
        let prev = null, prevN = 0;
        b.rungs.forEach((r, i) => {
            const tag = `rung ${i + 1}`;
            need(errors, r && RUNGS.includes(r.N), `${tag}: N is not one of the ladder's rungs`); if (!r) return;
            need(errors, r.N > prevN, `${tag}: N is not above the rung before`); prevN = r.N;
            need(errors, r.stacks === r.N, `${tag}: stacks differ from N`); need(errors, r.calls === 1, `${tag}: not one draw call`);
            need(errors, isInt(b.slices) && r.triangles === 2 * r.stacks * b.slices, `${tag}: triangles are not 2 x stacks x slices`);
            need(errors, i === 0 || mayStart(prev), `${tag}: a rung follows one over ${STOP_MS} ms (the stop rule)`);
            const wantShort = i > 0 && clockFor(prev) === SHORT_CLOCK; need(errors, r.short === wantShort, `${tag}: short is ${r.short}, the rule says ${wantShort}`);
            const clock = wantShort ? SHORT_CLOCK : FULL_CLOCK;
            if (r.aborted === true) { need(errors, Array.isArray(r.thr), `${tag}: thr missing`); prev = Array.isArray(r.thr) && r.thr.length ? medianOf(r.thr) : (r.median ?? null); return; }
            need(errors, Array.isArray(r.thr) && r.thr.length === clock.reps && r.thr.every((v) => finite(v) && v > 0), `${tag}: the block times are not ${clock.reps} positive numbers`);
            if (Array.isArray(r.thr) && r.thr.length) {
                const med = medianOf(r.thr);
                need(errors, finite(r.median) && Math.abs(r.median - med) <= 1e-9 * Math.max(1, med), `${tag}: median is not the median of the block times`);
                need(errors, r.min === Math.min(...r.thr) && r.max === Math.max(...r.thr), `${tag}: min or max is not the block times'`);
                prev = med;
            }
        });
    }
    if (b.frame !== null && b.frame !== undefined) need(errors, b.frame && isInt(b.frame.covered) && b.frame.covered >= 0 && typeof b.frame.hash === "string" && /^[0-9a-f]{8}$/.test(b.frame.hash) && b.frame.N === FRAME_RUNG, "frame is not { N: 3000, covered, hash }");
    if (b.flicker !== null && b.flicker !== undefined) {
        const f = b.flicker; need(errors, f && f.policies && typeof f.policies === "object", "flicker.policies is missing");
        if (f && f.policies) for (const p of POLICIES) need(errors, f.policies[p] && isInt(f.policies[p].pairs) && isInt(f.policies[p].unexplainedTotal), `flicker policy ${p} is missing or not whole`);
    }
    return { ok: errors.length === 0, errors, block: errors.length === 0 ? b : null };
}

/** The rung of a block at N, or null. */
export const rungAt = (block, N) => (block && Array.isArray(block.rungs) ? block.rungs.find((r) => r.N === N && !r.aborted) || null : null);

/** PA4 to PA12 over a read: { sw, rig, laptop } where each is a block as readBlock returned it (or null). PA1 to PA3 are the gate's (the build, the file, the reader's fixtures). */
export function adapterRows(read) {
    const rows = [], row = (id, held, hard, text, detail) => rows.push({ id, held, hard, text, detail });
    const sw = read && read.sw, rig = read && read.rig, lap = read && read.laptop;
    const tri = (b) => (b && b.rungs.length ? b.rungs.every((r) => r.aborted || (r.calls === 1 && r.triangles === 2 * r.N * b.slices)) : NR);
    row("PA4", sw && rig ? tri(sw) === true && tri(rig) === true : NR, true, "SwiftShader and the rig: at every rung read, one draw call and exactly 2 x N x 18 triangles", sw && rig ? `sw ${tri(sw)}, rig ${tri(rig)}` : "a block is missing");
    const f = (b, N) => { const r = rungAt(b, N); return r ? r.median : null; };
    const k = [50000, 100000, 200000].map((N) => ({ N, rig: f(rig, N), k: ROUND_K[N] }));
    row("PA5", rig && k.every((x) => x.rig !== null) ? k.every((x) => Math.abs(x.rig - x.k) <= 0.25 * x.k) : NR, false, "rig: the served page's Arm F at 50,000, 100,000 and 200,000 reads within 25 percent of Round K's 8.930, 16.130 and 29.915 ms",
        rig ? k.map((x) => `${x.N}: ${x.rig === null ? "n/a" : x.rig.toFixed(3)} against ${x.k}`).join("; ") : "no rig block");
    const r100 = rungAt(rig, 100000);
    row("PA6", r100 ? r100.max <= 1.5 * r100.min : NR, false, "rig: at N = 100,000 the slowest of the nine blocks is at most 1.5 times the fastest", r100 ? `slowest ${r100.max.toFixed(3)}, fastest ${r100.min.toFixed(3)}, ${(r100.max / r100.min).toFixed(2)} times` : "no rung");
    row("PA7", lap ? !lap.software && !/GTX\s*1080/i.test(lap.renderer) : NR, false, "laptop: a block arrives, the reader accepts it, and its renderer is not software and does not name a GTX 1080", lap ? lap.renderer : "no laptop block");
    const above = lap ? lap.rungs.filter((r) => !r.aborted && r.N >= 10000).map((r) => ({ N: r.N, ms: r.median })) : [], slope = loglogSlope(above);
    row("PA8", lap ? (slope !== null ? slope >= 0.7 && slope <= 1.3 : NR) : NR, false, "laptop: the log-log slope of the rung medians against N over the rungs from 10,000 up (at least two read) is between 0.7 and 1.3", lap ? (slope === null ? `${above.length} rung(s) from 10,000 up: not enough` : `slope ${slope.toFixed(3)} over ${above.map((x) => x.N).join(", ")}`) : "no laptop block");
    const l30 = f(lap, 30000), r30 = f(rig, 30000), ratio = l30 !== null && r30 !== null ? l30 / r30 : null;
    row("PA9", ratio !== null ? ratio >= 3 && ratio <= 40 : NR, false, "laptop: the median at N = 30,000 over the rig's median at the same N is between 3 and 40", ratio !== null ? `${l30.toFixed(2)} ms over ${r30.toFixed(2)} ms = ${ratio.toFixed(1)} times` : "30,000 not read on both");
    const l10 = f(lap, 10000);
    row("PA10", l10 !== null ? l10 <= 33.3 : NR, false, "laptop: the median at N = 10,000 is at most 33.3 ms", l10 !== null ? `${l10.toFixed(2)} ms` : "10,000 not read");
    row("PA11", lap ? lap.rungs.some((r) => r.N === 30000 && !r.aborted) : NR, false, "laptop: the stop rule does not trip before N = 30,000 has been run", lap ? `rungs run: ${lap.rungs.map((r) => r.N + (r.aborted ? " (aborted)" : "")).join(", ")}` : "no laptop block");
    const lc = lap && lap.frame ? lap.frame.covered : null, rc = rig && rig.frame ? rig.frame.covered : null;
    row("PA12", lc !== null && rc !== null ? Math.abs(lc - rc) <= 0.001 * rc : NR, false, "laptop: the covered pixel count of the N = 3,000 frame is within 0.1 percent of the rig's", lc !== null && rc !== null ? `${lc} against ${rc}` : "the frame was not read on both");
    return rows;
}

/** The sentence the gate prints (capitals) for the ladder. */
export function adapterWords(read) {
    const lap = read && read.laptop, rig = read && read.rig;
    if (!lap) return "NO LAPTOP BLOCK WAS READ";
    const top = lap.rungs.filter((r) => !r.aborted).slice(-1)[0], l30 = rungAt(lap, 30000), r30 = rungAt(rig, 30000);
    const ratio = l30 && r30 ? ` ${(l30.median / r30.median).toFixed(1)} TIMES THE GTX 1080 AT 30000` : " NO 30000 RATIO";
    return `THE STACK PATH LADDER ON ${String(lap.renderer).toUpperCase()}: ${top ? top.N : 0} STACKS IN ${top ? top.median.toFixed(2) : "N/A"} MS;${ratio}`;
}
