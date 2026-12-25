// WebGLEngine/tools/ship/cardState.mjs -- what else was the graphics card doing? (brain/CARD_STATE_2026-12-22.md)
//
// Run: node tools/ship/cardState.mjs [--json]      the card as it is now
//
// A GPU timing run reads the card BEFORE and AFTER its timing loop and keeps both readings with its times. H119 was run twice on one card and the second run
// was up to 23 times slower; neither run had recorded what else the card was doing, so the cause is not known.
//
//   const card = await startCard();   ... the timing loop ...   r.card = await card.end();   ... the report ...   console.log(r.card.line);
//
// NEVER DURING: polling beside a timing loop would be a disturbance of our own. NO PROCESS NAMES, NO USER, NO PATH: these readings are pushed to the repository.
// UNKNOWN (no nvidia-smi, or an answer it does not give) is printed as UNKNOWN and is never taken for QUIET. The limits were registered before any reading of the real card.
"use strict";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

export const RULE = Object.freeze({ samples: 6, everyMs: 500, busyPct: 10, freeShare: 0.5, timeoutMs: 10000 });
const FIELDS = Object.freeze(["index", "name", "utilization.gpu", "memory.used", "memory.total", "clocks.sm", "clocks.max.sm", "pstate", "temperature.gpu"]);
const ARGS = Object.freeze(["--query-gpu=" + FIELDS.join(","), "--format=csv,noheader,nounits"]);

const num = (s) => { const t = String(s ?? "").trim(); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null; };
const median = (v) => { const a = [...v].sort((x, y) => x - y), n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };

/** nvidia-smi's CSV, one card a line. A field it does not answer ("[N/A]", "[Not Supported]") is null, not 0: a card that will not say how busy it is has not said it is idle. */
export function parseCard(text) {
    return String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => l.split(",").map((x) => x.trim())).filter((c) => c.length === FIELDS.length && num(c[0]) !== null)
        .map((c) => ({ index: num(c[0]), name: c[1], usePct: num(c[2]), usedMiB: num(c[3]), totalMiB: num(c[4]), clockMHz: num(c[5]), clockMaxMHz: num(c[6]), pstate: c[7], tempC: num(c[8]) }));
}

const ask = (timeoutMs) => new Promise((resolve) => {
    let out = "", over = false; const done = (r) => { if (!over) { over = true; clearTimeout(k); resolve(r); } };
    // Node stops it at the limit and `close` below says it has gone; k answers for one whose output stays open, so a run never waits on it.
    const late = "nvidia-smi did not answer in " + timeoutMs / 1000 + " s";
    const c = spawn("nvidia-smi", [...ARGS], { stdio: ["ignore", "pipe", "ignore"], windowsHide: true, timeout: timeoutMs, killSignal: "SIGKILL" }), k = setTimeout(() => { c.unref(); c.stdout.destroy(); done({ ok: false, why: late + ", and its output was still open 2 s after it was stopped" }); }, timeoutMs + 2000);
    c.stdout.on("data", (d) => { out += d; });
    c.on("error", (e) => done({ ok: false, why: e.code === "ENOENT" ? "no nvidia-smi on this box" : "nvidia-smi could not be started (" + e.code + ")" }));
    c.on("close", (code, signal) => done(code === 0 ? { ok: true, out } : { ok: false, why: c.killed ? late : "nvidia-smi exited " + (code === null ? signal : code) }));
});

/** One reading: `rule.samples` answers, `rule.everyMs` apart. { ok, at, seconds, samples, gpus: [{ index, name, usePct (the median), usePcts, usedMiB (the largest), totalMiB, clockMHz, clockMaxMHz, pstate, tempC }] } or { ok: false, at, why }. */
export async function readCard({ query = ask, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), now = Date.now, rule = RULE } = {}) {
    const t0 = now(), at = new Date(t0).toISOString(), seen = [];
    for (let i = 0; i < rule.samples; i++) {
        if (i) await sleep(rule.everyMs);
        const a = await query(rule.timeoutMs);
        if (!a.ok) return { ok: false, at, why: a.why };
        const g = parseCard(a.out);
        if (!g.length) return { ok: false, at, why: "nvidia-smi listed no card this can read" };
        seen.push(g);
    }
    const last = seen[seen.length - 1];
    const gpus = last.map((g) => { const mine = seen.map((s) => s.find((x) => x.index === g.index)), all = (k) => mine.map((x) => (x ? x[k] : null)), known = (v) => v.every((x) => x !== null), u = all("usePct"), m = all("usedMiB");
        return { ...g, usePct: known(u) ? median(u) : null, usePcts: u, usedMiB: known(m) ? Math.max(...m) : null }; });
    return { ok: true, at, seconds: (now() - t0) / 1000, samples: seen.length, gpus };
}

/** QUIET, BUSY or UNKNOWN from the two readings. A busy sign in either reading is BUSY whatever the other lacks; without one, anything missing is UNKNOWN. */
export function judgeCard(before, after, rule = RULE) {
    const busy = [], missing = [];
    for (const [when, r] of [["before", before], ["after", after]]) {
        if (!r || !r.ok) { missing.push(`${when}: ${(r && r.why) || "not read"}`); continue; }
        for (const g of r.gpus) {
            const which = r.gpus.length > 1 ? ` (card ${g.index})` : "", free = g.usedMiB === null || !g.totalMiB ? null : 1 - g.usedMiB / g.totalMiB;
            if (g.usePct === null) missing.push(`${when}${which}: the card does not report its use`); else if (g.usePct > rule.busyPct) busy.push(`${when}${which}: ${g.usePct}% in use`);
            if (free === null) missing.push(`${when}${which}: the card does not report its memory`); else if (free < rule.freeShare) busy.push(`${when}${which}: ${g.usedMiB} of ${g.totalMiB} MiB taken`);
        }
    }
    return { verdict: busy.length ? "BUSY" : missing.length ? "UNKNOWN" : "QUIET", why: busy.length ? busy : missing };
}

const one = (r) => (r && r.ok ? r.gpus.map((g) => `${g.usePct ?? "?"}% in use, ${g.usedMiB ?? "?"} of ${g.totalMiB ?? "?"} MiB, ${g.clockMHz ?? "?"} MHz ${g.pstate}`).join(" + ") : "not read");
/** The line a timing run prints under its report. */
function cardLine({ verdict, why, before, after }) {
    const end = { QUIET: "", UNKNOWN: ` (${why.join("; ")}): nothing here says the card was free`, BUSY: ` (${why.join("; ")}): DO NOT CITE THESE TIMES ALONE, run it again on a quiet card` }[verdict];
    return `CARD ${verdict}${end}${verdict === "UNKNOWN" && !(before && before.ok) && !(after && after.ok) ? "" : `; before ${one(before)}; after ${one(after)}`}`;
}

/** Reads the card now; `.end()` reads it again, judges both and returns { line, verdict, why, before, after } for the run's record. */
export async function startCard(o = {}) {
    const before = await readCard(o);
    return { before, async end() { const after = await readCard(o), card = { ...judgeCard(before, after, o.rule || RULE), before, after }; return { line: cardLine(card), ...card }; } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const r = await readCard(), j = judgeCard(r, r);
    if (process.argv.includes("--json")) console.log(JSON.stringify({ ...j, reading: r }, null, 1));
    else console.log(`CARD NOW ${j.verdict}: ${r.ok ? `${one(r)} (use, ${r.samples} samples: ${r.gpus.map((g) => g.usePcts.join(" ")).join(" + ")}; ${r.seconds.toFixed(1)} s)` : r.why}`);
}
