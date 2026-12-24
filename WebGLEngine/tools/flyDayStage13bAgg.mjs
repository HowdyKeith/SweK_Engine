// WebGLEngine/tools/flyDayStage13bAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCourtPage-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 26
// (committed at eb0ba240d, before this file existed).
//
//   node tools/flyDayStage13bAgg.mjs <node json> <page json>
//
// THE ONE READER OF STAGE 13b (26.3): 13a's node record (brain/flyDay-stage13a.node.json) and tools/ship/flyDay.mjs --stage 13b's page file, read once.
//   * FILES (integrity): the page's three circuit files' sha256s are 25.2's; its (a) has 865 cells and 10,483 edges, its (b) 1,182 cells, 17,532 edges and 317 added; the node record is 13a's by its
//     sha256 (26.2's, over the file's bytes); the page file holds courtships 0 to 9 in order, three ways each, 0 and 1 with every tick, and is not a try-out. As a build choice (26.7) FILES also asks that
//     the file is 13b's page run (its round, section and registration), and that every way's record is whole (what PAGE, SOUND and D3-COURT read), so that a broken file misses FILES rather than
//     breaking the read.
//   * PAGE: every page courtship and way against the same in 13a's record by brain/flyDayCourtPage.compareWays (26.3's C1' widened to the courtship). HOLDS on 10 of 10, all three ways.
//   * SOUND: on every way with the song, the page's samples' sha256 against the one this file computes from the page's own drives (flyDayCourtPage.samplesShaOf). HOLDS on 20 of 20.
//   * D3-COURT: the page's whole tick on (b) over courtships 0 to 9 (60,000 ticks): median <= 10 ms and p95 <= 20 ms (flyDayStage1Agg.medianOf and nearestRank, as stage 8's reader takes them).
//   * THE CLAIM, ON-PAGE: flyDayCourtPage.claimOf; THE BRIER SCORE: flyDayCourtPage.brierOf (5 terms; FILES alone if FILES missed).
//   * REPORTED (26.3, not rows): each way's tick times (median, p95, max) with the ear's share; each continuous field's largest difference from node, and where; how many paths' sha256s (and first
//     800 ticks') equal node's; the file's size; the browser; the machine's load; the page run's modules that differ from the files as they are now.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as CP from "../brain/flyDayCourtPage.mjs";
import * as K from "../brain/flyDayCourt.mjs";
import * as C from "../brain/flyDayChase.mjs";
import * as SG from "../brain/flyDaySong.mjs";
import { medianOf, nearestRank } from "./flyDayStage1Agg.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const X = CP.COURT_PAGE, T = K.COURT.ticks, J = (x) => JSON.stringify(x), int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const HOLD = (b) => (b ? "HOLDS" : "MISSES"), ms3 = (x) => (x === null || x === undefined ? "-" : x.toFixed(3)), c0 = (n) => n.toLocaleString("en-US");
const numList = (a, n, lo = -Infinity, hi = Infinity) => Array.isArray(a) && a.length === n && a.every((x) => fin(x) && x >= lo && x <= hi);
const maxOf = (a) => { let m = -Infinity; for (const x of a) if (x > m) m = x; return a.length ? m : null; };
const stats = (a) => (a.length ? { n: a.length, median: medianOf(a), p95: nearestRank(a, 0.95), max: maxOf(a) } : { n: 0, median: null, p95: null, max: null });

// ---- FILES ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** One page way's record is whole (what PAGE, SOUND and D3-COURT read): the reasons it is not. */
export function wayWhy(x, { full, song }) {
    const why = [];
    if (!x || typeof x !== "object") return ["no record"];
    if (x.ticks !== T || x.early !== false) why.push(`not ${T} ticks, whole`);
    if (!x.scores || !Array.isArray(x.windows) || x.windows.length !== T / K.COURT.windowTicks || !x.her || !x.relay || !int(x.relay.ticks) || !hex64(x.relay.sha256)) why.push("the scores, windows, her steps or relay");
    if (!hex64(x.c1Sha800) || !hex64(x.pathSha)) why.push("the paths' sha256s");
    if (!x.ms || !numList(x.ms.whole, T, 0) || (song ? !numList(x.ms.ear, T, 0) : x.ms.ear !== null)) why.push("the tick times");
    if (song) {
        if (!x.drives || !numList(x.drives.sL, T, 0, 1) || !numList(x.drives.sR, T, 0, 1) || ![...x.drives.sL, ...x.drives.sR].every((v) => Math.fround(v) === v)) why.push("the drives (6000 float32s a side in [0, 1])");
        if (!hex64(x.samples)) why.push("the samples' sha256");
        if (!x.groups || !x.first) why.push("the groups or first spikes");
    } else if (x.drives !== undefined || x.samples !== undefined || x.groups !== null || x.first !== null) why.push("song fields on the way without the song");
    if (full) { if (!x.trace || [...K.COURT_FIELDS, ...(song ? K.EAR_FIELDS : [])].some((f) => !Array.isArray(x.trace[f]) || x.trace[f].length !== T)) why.push("every tick"); }
    else if (x.trace !== undefined) why.push("every tick, on a courtship that is not 0 or 1");
    return why;
}
/** FILES (integrity, 26.3): { held, miss }. `nodeSha`: the node file's bytes' sha256. `want`, `counts`, `nodeWant`: 25.2's and 26.2's (the gate's made-up ones). */
export function filesRow(page, nodeSha, { want = K.COURT.circuits, counts = K.COURT.counts, nodeWant = X.node.sha256, ks = X.courtships, fullKs = X.full } = {}) {
    const miss = [], P = page || {};
    if (P.round !== X.round || P.section !== X.registration.section || P.path !== "page" || !P.registration || P.registration.registeredAt !== X.registration.registeredAt) miss.push("not stage 13b's page run (its round, section or registration)");
    if (P.tryout !== false) miss.push("a TRYOUT page file: not the registered run");
    for (const key of ["a", "twoStep", "joOut"]) if (!P.files || !P.files[key] || P.files[key].sha256 !== want[key].sha256 || P.files[key].file !== want[key].file) miss.push(`the page's ${key} file is not 25.2's`);
    const ca = P.circuits && P.circuits.a, cb = P.circuits && P.circuits.b;
    if (!ca || ca.cells !== counts.a.cells || ca.edges !== counts.a.edges) miss.push(`the page's (a) is not ${counts.a.cells} cells and ${counts.a.edges} edges`);
    if (!cb || cb.cells !== counts.b.cells || cb.edges !== counts.b.edges || cb.added !== counts.added) miss.push(`the page's (b) is not ${counts.b.cells} cells, ${counts.b.edges} edges and ${counts.added} added`);
    if (nodeSha !== nodeWant) miss.push(`the node record is not 13a's (sha256 ${String(nodeSha).slice(0, 16)}..., not ${nodeWant.slice(0, 16)}...)`);
    const cs = Array.isArray(P.courtships) ? P.courtships : [];
    if (cs.length !== ks.length) miss.push(`${cs.length} courtships, not ${ks.length}`);
    else cs.forEach((c, i) => {
        const k = ks[i], full = fullKs.includes(k);
        if (!c || c.k !== k || c.seed !== C.DAY_CHASE.lives[k] || c.lifSeed !== K.courtSeedOf(C.DAY_CHASE.lives[k]) || c.full !== full) { miss.push(`courtship ${i} is not courtship ${k} (its seeds, or whether it is kept in full)`); return; }
        for (const w of K.WAYS) { const why = wayWhy(c[w], { full, song: w !== "off" }); if (why.length) miss.push(`courtship ${k} ${w}: ${why.join("; ")}`); }
    });
    if (!Array.isArray(P.pageErrors) || P.pageErrors.length) miss.push("the page reported errors");
    return { held: miss.length === 0, miss };
}

// ---- PAGE, SOUND, D3-COURT -----------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** PAGE: each courtship and way of the page against the node record's same, by compareWays. { n (courtships on which all three ways held), of, courtships: [{ k, held, ways: { off, a, b } }], worst,
 *  paths: { pathsSame, c1Same, of } }. The row is flyDayCourtPage.rowsOf's, from n and of. */
export function pageRow(node, page, { fullKs = X.full } = {}) {
    const byK = new Map((node.courtships || []).map((c) => [c.k, c])), worst = {};
    let pathsSame = 0, c1Same = 0, of = 0;
    const courtships = page.courtships.map((c) => {
        const n = byK.get(c.k), ways = {};
        for (const w of K.WAYS) {
            const r = n && n.seed === c.seed && n.lifSeed === c.lifSeed ? CP.compareWays(n[w], c[w], { full: fullKs.includes(c.k), song: w !== "off", k: c.k, way: w })
                : { ok: false, why: [`courtship ${c.k}: not in the node record with the page's seeds`], worst: {} };
            ways[w] = r;
            for (const [f, v] of Object.entries(r.worst)) if (!worst[f] || v.d > worst[f].d) worst[f] = v;
            if (n && n[w]) { of++; if (n[w].pathSha === c[w].pathSha) pathsSame++; if (n[w].c1Sha800 === c[w].c1Sha800) c1Same++; }
        }
        return { k: c.k, held: K.WAYS.every((w) => ways[w].ok), ways };
    });
    const n = courtships.filter((x) => x.held).length;
    return { n, of: courtships.length, courtships, worst, paths: { pathsSame, c1Same, of } };
}
/** SOUND: { n (ways with the song whose samples held), of, ways: [{ k, w, held }] } (async: crypto.subtle). The row is rowsOf's, from n and of. */
export async function soundRow(page) {
    const ways = [];
    for (const c of page.courtships) for (const w of ["a", "b"]) {
        const x = c[w], held = !!x && !!x.drives && (await CP.samplesShaOf(x.drives.sL, x.drives.sR)) === x.samples;
        ways.push({ k: c.k, w, held });
    }
    const n = ways.filter((x) => x.held).length;
    return { n, of: ways.length, ways };
}
/** D3-COURT: the whole tick on (b) over the page's courtships: { n, median, p95, max, ear (the ear's share) }. The row is rowsOf's, from the median and the p95 (FILES has asked for 60,000 ticks). */
export function d3Row(page, way = X.timedWay) {
    const s = stats(page.courtships.flatMap((c) => c[way].ms.whole));
    return { ...s, ear: stats(page.courtships.flatMap((c) => c[way].ms.ear)) };
}

// ---- the read ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The whole read: { lines, rows, claim, brier }. `nodeSha`: the node file's bytes' sha256; `pageBytes`: the page file's size. */
export async function readStage13b({ node, page, nodeSha, pageBytes = null, modulesNow = null, files = {} }) {
    const lines = [`STAGE 13b (brain/FLY_DAY_DEMO_WIP.md section 26, registered at ${X.registration.registeredAt}): the courtship on the page`];
    const fr = filesRow(page, nodeSha, files), F = X.forecasts;
    lines.push(`FILES ${HOLD(fr.held)} (integrity): her three files' sha256s are 25.2's; (a) ${c0(K.COURT.counts.a.cells)} cells and ${c0(K.COURT.counts.a.edges)} edges; (b) ${c0(K.COURT.counts.b.cells)} cells, `
        + `${c0(K.COURT.counts.b.edges)} edges and ${K.COURT.counts.added} added; the node record's sha256 is 13a's (${X.node.sha256.slice(0, 16)}...); courtships 0 to 9 in order, three ways each, 0 and 1 with every tick; not a try-out`
        + (fr.miss.length ? `; missed: ${fr.miss.slice(0, 12).join("; ")}${fr.miss.length > 12 ? `; and ${fr.miss.length - 12} more` : ""}` : ""));
    if (!fr.held) {
        const rows = { FILES: false }, claim = CP.claimOf(rows), brier = CP.brierOf(rows, claim);
        lines.push("FILES MISSED: nothing else is weighed (26.3).", `THE CLAIM: ON-PAGE ${claim["ON-PAGE"]}`, `BRIER over ${brier.terms} (FILES alone): ${brier.score.toFixed(4)} (FILES ${F.FILES} -> 0)`);
        lines.push(`(reported) the page file: ${pageBytes === null ? "-" : c0(pageBytes)} bytes`);
        return { lines, rows, claim, brier };
    }
    const pg = pageRow(node, page), snd = await soundRow(page), d3 = d3Row(page);
    const rows = CP.rowsOf({ files: fr.held, page: pg.n, pageOf: pg.of, sound: snd.n, soundOf: snd.of, median: d3.median, p95: d3.p95 }), claim = CP.claimOf(rows), brier = CP.brierOf(rows, claim);
    const byWay = Object.fromEntries(K.WAYS.map((w) => [w, pg.courtships.filter((c) => c.ways[w].ok).length]));
    lines.push(`PAGE ${HOLD(rows.PAGE)}: courtships on which all three ways held 26.3's rule: ${pg.n} of ${pg.of} (by way: ${K.WAYS.map((w) => `${w} ${byWay[w]}`).join(", ")})`);
    for (const c of pg.courtships) for (const w of K.WAYS) if (!c.ways[w].ok) lines.push(`  missed: courtship ${c.k} ${w}: ${c.ways[w].why.slice(0, 4).join("; ")}`);
    lines.push(`SOUND ${HOLD(rows.SOUND)}: ways with the song whose samples' sha256 is the one node computes from the page's own drives: ${snd.n} of ${snd.of}`
        + (snd.n < snd.of ? ` (missed: ${snd.ways.filter((x) => !x.held).map((x) => `${x.k} ${x.w}`).join(", ")})` : ""));
    lines.push(`D3-COURT ${HOLD(rows["D3-COURT"])}: the whole tick on (b) over ${c0(d3.n)} ticks: median ${ms3(d3.median)} ms, p95 ${ms3(d3.p95)} ms (bounds ${X.bounds.median} and ${X.bounds.p95}); max ${ms3(d3.max)} ms`
        + `; the ear's share: median ${ms3(d3.ear.median)}, p95 ${ms3(d3.ear.p95)}, max ${ms3(d3.ear.max)} ms`);
    lines.push(`THE CLAIM: ON-PAGE ${claim["ON-PAGE"]} (PAGE, SOUND and D3-COURT ${rows.PAGE && rows.SOUND && rows["D3-COURT"] ? "all hold" : "do not all hold"})`);
    lines.push(`BRIER over ${brier.terms} (the four rows and ON-PAGE): ${brier.score.toFixed(4)} (` + Object.keys(brier.each).map((k) => `${k} ${F[k]} -> ${k === "ON-PAGE" ? (claim["ON-PAGE"] === "SUPPORTED" ? 1 : 0) : rows[k] ? 1 : 0}`).join(", ") + ")");
    // reported (26.3)
    lines.push("(reported) each way's whole tick (median / p95 / max, ms), with the ear's share on the song's ways:");
    for (const w of K.WAYS) {
        const s = stats(page.courtships.flatMap((c) => c[w].ms.whole)), e = w === "off" ? null : stats(page.courtships.flatMap((c) => c[w].ms.ear));
        lines.push(`  ${w}: ${ms3(s.median)} / ${ms3(s.p95)} / ${ms3(s.max)} over ${c0(s.n)} ticks` + (e ? `; the ear ${ms3(e.median)} / ${ms3(e.p95)} / ${ms3(e.max)}` : ""));
    }
    lines.push("(reported) each continuous field's largest difference from node, and where:");
    for (const [f, v] of Object.entries(pg.worst).sort((a, b) => a[0].localeCompare(b[0]))) lines.push(`  ${f}: ${v.d.toExponential(2)} (${v.where})`);
    lines.push(`(reported) paths whose sha256 equals node's: ${pg.paths.pathsSame} of ${pg.paths.of}; first 800 ticks: ${pg.paths.c1Same} of ${pg.paths.of} (not compared: they hash the doubles' last bits, 11.7)`);
    lines.push(`(reported) the page file: ${pageBytes === null ? "-" : c0(pageBytes)} bytes; the browser: ${page.browser ? `${page.browser.userAgent} (${page.browser.cores} cores, navigator.gpu ${page.browser.gpu})` : "-"}`);
    if (page.machine) lines.push(`(reported) the machine: ${page.machine.cores} cores; load before ${(page.machine.load.before || []).map((x) => x.toFixed(2)).join(" ")}, after ${(page.machine.load.after || []).map((x) => x.toFixed(2)).join(" ")}; ${fin(page.seconds) ? page.seconds.toFixed(0) : "-"} s`);
    if (modulesNow) lines.push(`(reported) the page run's modules that differ from the files as they are now: ${modulesNow.length ? modulesNow.join(", ") : "none"}`);
    return { lines, rows, claim, brier, page: pg, sound: snd, d3 };
}
export const modulesChanged = (page, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => CP.MODULES.filter((m) => sha256(read(m)) !== (page.modules || {})[m]);

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [nf, pf, ...rest] = process.argv.slice(2);
    if (!nf || !pf || rest.length) { console.error("usage: node tools/flyDayStage13bAgg.mjs <node json> <page json>"); process.exit(2); }
    const nb = fs.readFileSync(nf), pb = fs.readFileSync(pf), node = JSON.parse(nb.toString("utf8")), page = JSON.parse(pb.toString("utf8"));
    const r = await readStage13b({ node, page, nodeSha: sha256(nb), pageBytes: pb.length, modulesNow: modulesChanged(page) });
    for (const l of r.lines) console.log(l);
}
