// pdfExtractBridge.js -- the PDF Extract page's backend (pdf-extract.html).
//
// Pulls the ORIGINAL embedded images out of one PDF, several, a folder, or a folder with all
// its subfolders, using the same PyMuPDF script the comic reader uses
// (scrapers/pdf_tools.py, command "extract-batch"). For every PDF:
//
//   <source>\Comics\2019\Issue 4.pdf   (picked folder: <source>)
//     -> images  <dest>\Comics\2019\Issue 4\Issue 4_p003.jpg, Issue 4_p003_2.png, ...
//     -> the PDF <moved>\Comics\2019\Issue 4.pdf          ("PDF Extracted", one set folder)
//
// A PDF picked on its own has no subfolder part: <dest>\Issue 4\..., <moved>\Issue 4.pdf.
// Images named by the page they first appear on; _2, _3 only when a page holds several.
// An image over maxKB is re-saved as a JPEG of about maxKB (quality first, then size).
// A PDF that holds no stored images gives none (pages are NOT rendered) and is still moved;
// the run report flags it.
//
// SAFETY, in the order it is checked:
//   * a PDF is moved only after its extraction came back ok -- a failure leaves it in place;
//   * free space under the destination is checked before each PDF (minFreeMB + the PDF's size)
//     and by the script before each image write; too little, or a write that fails for space,
//     STOPS THE RUN, and the PDF it stopped on is not moved;
//   * the destination and "PDF Extracted" folders are never scanned as sources, so a run with
//     "PDF Extracted" inside the source tree does not pick its own moved PDFs back up;
//   * Stop finishes the PDF in hand, then stops (no half-written folder, no half-moved file).
//
// Config: ~/.voxelbridge/pdf-extract.json { dest, movedDir, maxKB, minFreeMB, recursive }

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const CFG = path.join(os.homedir(), ".voxelbridge", "pdf-extract.json");
const PDF_SCRIPT = path.join(__dirname, "scrapers", "pdf_tools.py");
const IS_PDF = /\.pdf$/i;
const DEFAULTS = { dest: "", movedDir: "", maxKB: 1024, minFreeMB: 500, recursive: true };

function _load() { try { if (fs.existsSync(CFG)) return JSON.parse(fs.readFileSync(CFG, "utf8")) || {}; } catch {} return {}; }
function _save(o) { try { fs.mkdirSync(path.dirname(CFG), { recursive: true }); fs.writeFileSync(CFG, JSON.stringify(o, null, 2)); return true; } catch { return false; } }

function cleanConfig(c) {
    c = Object.assign({}, DEFAULTS, c || {});
    const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : d; };
    return {
        dest: String(c.dest || "").trim(),
        movedDir: String(c.movedDir || "").trim(),
        maxKB: num(c.maxKB, 0, 1048576, DEFAULTS.maxKB),          // 0 = never shrink
        minFreeMB: num(c.minFreeMB, 0, 1048576, DEFAULTS.minFreeMB),
        recursive: c.recursive !== false,
    };
}
function getConfig() {
    const c = cleanConfig(_load());
    // A first run gets somewhere sensible rather than an empty box.
    if (!c.dest) c.dest = path.join(os.homedir(), "PDF Images");
    if (!c.movedDir) c.movedDir = path.join(os.homedir(), "PDF Extracted");
    return Object.assign({ ok: true }, c);
}
function setConfig(d) {
    const c = cleanConfig(Object.assign(_load(), d || {}));
    _save(c);
    return getConfig();
}

// ---- folder browsing (for the page's Browse dialog) -------------------------------------
function _roots() {
    if (process.platform !== "win32") return ["/"];
    const out = [];
    for (let i = 65; i <= 90; i++) { const r = String.fromCharCode(i) + ":\\"; try { if (fs.existsSync(r)) out.push(r); } catch {} }
    return out;
}
function browse(dir) {
    dir = String(dir || "").trim();
    if (!dir) dir = os.homedir();
    const abs = path.resolve(dir);
    let ents;
    try { ents = fs.readdirSync(abs, { withFileTypes: true }); }
    catch (e) { return { ok: false, error: "cannot open " + abs + ": " + e.code, roots: _roots() }; }
    const cmp = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    const dirs = [], pdfs = [];
    for (const e of ents) {
        if (e.name.startsWith(".") || e.name.startsWith("$")) continue;
        if (e.isDirectory()) dirs.push(e.name);
        else if (e.isFile() && IS_PDF.test(e.name)) pdfs.push(e.name);
    }
    dirs.sort(cmp); pdfs.sort(cmp);
    const parent = path.dirname(abs);
    return { ok: true, dir: abs, parent: parent === abs ? "" : parent, dirs, pdfs, roots: _roots(), sep: path.sep };
}

// ---- planning: which PDFs, and where each one's images and moved copy go ----------------
const _norm = (p) => { const r = path.resolve(p); return process.platform === "win32" ? r.toLowerCase() : r; };
function _inside(child, parent) {
    if (!parent) return false;
    const c = _norm(child), p = _norm(parent);
    if (c === p) return true;
    return c.startsWith(p.endsWith(path.sep) ? p : p + path.sep);
}

// inputs: array of paths (files or folders). Returns { items:[{src, relDir, name, size}], skipped:[...] }.
// relDir is the PDF's folder relative to the folder that was picked ("" for a PDF picked alone).
function plan(inputs, opts) {
    opts = Object.assign({}, DEFAULTS, opts || {});
    const avoid = [opts.dest, opts.movedDir].filter(Boolean);
    const items = [], skipped = [], seen = new Set();
    const add = (file, root) => {
        const key = _norm(file);
        if (seen.has(key)) return; seen.add(key);
        if (avoid.some(a => _inside(file, a))) { skipped.push({ src: file, why: "inside the destination or PDF Extracted folder" }); return; }
        let size = 0; try { size = fs.statSync(file).size; } catch {}
        const relDir = root ? path.relative(root, path.dirname(file)) : "";
        items.push({ src: file, relDir, name: path.basename(file), size });
    };
    const walk = (root, dir, depth) => {
        if (avoid.some(a => _inside(dir, a))) { if (dir !== root) skipped.push({ src: dir, why: "inside the destination or PDF Extracted folder" }); return; }
        let ents = [];
        try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { skipped.push({ src: dir, why: "cannot read: " + e.code }); return; }
        ents.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
        for (const e of ents) {
            const p = path.join(dir, e.name);
            if (e.isFile() && IS_PDF.test(e.name)) add(p, root);
            else if (e.isDirectory() && opts.recursive && !e.name.startsWith(".") && !e.name.startsWith("$")) walk(root, p, depth + 1);
        }
    };
    for (const raw of (Array.isArray(inputs) ? inputs : [inputs])) {
        const inp = String(raw || "").trim().replace(/^"(.*)"$/, "$1");
        if (!inp) continue;
        const abs = path.resolve(inp);
        let st; try { st = fs.statSync(abs); } catch { skipped.push({ src: abs, why: "not found" }); continue; }
        if (st.isDirectory()) walk(abs, abs, 0);
        else if (IS_PDF.test(abs)) add(abs, "");
        else skipped.push({ src: abs, why: "not a PDF" });
    }
    return { items, skipped };
}

// Folder the images go to: <dest>/<relDir>/<pdf name without .pdf>
function outDirFor(item, dest) { return path.join(dest, item.relDir || "", item.name.replace(IS_PDF, "")); }
// Where the PDF is moved: <movedDir>/<relDir>/<pdf name>, with " (2)", " (3)" if one is already there.
function movedPathFor(item, movedDir, exists) {
    exists = exists || fs.existsSync;
    const dir = path.join(movedDir, item.relDir || "");
    const base = item.name.replace(IS_PDF, ""), ext = path.extname(item.name);
    let p = path.join(dir, item.name);
    for (let n = 2; exists(p); n++) p = path.join(dir, base + " (" + n + ")" + ext);
    return p;
}

function freeBytes(dir) {
    // statfs needs a folder that exists: climb to the nearest one.
    let d = path.resolve(dir);
    for (;;) {
        try { const s = fs.statfsSync(d); return s.bavail * s.bsize; } catch {}
        const up = path.dirname(d); if (up === d) return -1; d = up;
    }
}

function movePdf(src, to) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    try { fs.renameSync(src, to); return "renamed"; }
    catch (e) {
        if (e.code !== "EXDEV") throw e;
        // another drive: copy, check the copy, then remove the original
        fs.copyFileSync(src, to);
        if (fs.statSync(to).size !== fs.statSync(src).size) { try { fs.unlinkSync(to); } catch {} throw new Error("copy to " + to + " came out a different size"); }
        fs.unlinkSync(src);
        return "copied";
    }
}

// ---- the script ---------------------------------------------------------------------------
function _pyCmd() { const v = process.env.VOXEL_VENV_PY; return (v && fs.existsSync(v)) ? v : (process.platform === "win32" ? "python" : "python3"); }
function runPdf(args, timeoutMs) {
    return new Promise((resolve) => {
        let child, outBuf = "", errBuf = "", done = false;
        // v4942: the timeout's kill is RE-CHECKED rather than assumed (tools/ship/boundaryLint's KILL_NOT_VERIFIED): the answer
        // waits for the child's own close event, up to 5 s, and says so when it never came.
        const t = setTimeout(() => {
            if (done) return; done = true;
            let answered = false;
            const answer = (gone) => { if (answered) return; answered = true; resolve({ ok: false, error: "pdf_tools timeout" + (gone ? "" : " -- and still running 5 s after the kill") }); };
            if (!child) return answer(true);
            child.once("close", () => answer(true));
            const w = setTimeout(() => answer(false), 5000); if (w.unref) w.unref();
            try { child.kill(); } catch {}
        }, timeoutMs || 1800000);
        try { child = spawn(_pyCmd(), [PDF_SCRIPT, ...args], { windowsHide: true }); }
        catch (e) { clearTimeout(t); return resolve({ ok: false, error: "spawn failed: " + (e && e.message) }); }
        child.stdout.on("data", d => outBuf += d); child.stderr.on("data", d => errBuf += d);
        child.on("error", e => { if (done) return; done = true; clearTimeout(t); resolve({ ok: false, error: "python not found (" + (e && e.message) + ")" }); });
        child.on("close", () => { if (done) return; done = true; clearTimeout(t);
            const line = outBuf.trim().split("\n").filter(Boolean).pop() || "";
            try { resolve(JSON.parse(line)); } catch { resolve({ ok: false, error: "bad pdf_tools output", raw: outBuf.slice(0, 200), stderr: errBuf.slice(-300) }); } });
    });
}

// ---- the job (one at a time; the page polls status) --------------------------------------
let _job = null;

function _blankJob(items, skipped, cfg) {
    return { running: true, startedAt: Date.now(), finishedAt: 0, cfg, total: items.length, done: 0, current: "",
             images: 0, shrunk: 0, bytes: 0, moved: 0, noImages: 0, failed: 0, results: [], skipped, stopRequested: false, stopped: null };
}

// Runs the whole list. deps lets the self-check swap the script and the disk for fakes.
async function runJob(items, cfg, job, deps) {
    deps = deps || {};
    const run = deps.runPdf || runPdf;
    const free = deps.freeBytes || freeBytes;
    const move = deps.movePdf || movePdf;
    const usedOut = new Set();
    for (const it of items) {
        if (job.stopRequested) { job.stopped = { reason: "stopped", at: it.src }; break; }
        job.current = it.src;
        const res = { src: it.src, relDir: it.relDir, ok: false, count: 0, shrunk: [], moved: "", error: "" };
        const need = cfg.minFreeMB * 1048576 + (it.size || 0);
        const f = free(cfg.dest);
        if (f >= 0 && f < need) {
            res.error = "not enough disk space: " + Math.floor(f / 1048576) + " MB free, need " + Math.ceil(need / 1048576) + " MB";
            job.results.push(res); job.failed++;
            job.stopped = { reason: "disk", at: it.src, detail: res.error };
            break;
        }
        let out = outDirFor(it, cfg.dest);
        for (let n = 2; usedOut.has(_norm(out)); n++) out = outDirFor(it, cfg.dest) + " (" + n + ")";
        usedOut.add(_norm(out));
        res.dir = out;
        const r = await run(["extract-batch", it.src, out, String(cfg.maxKB * 1024), String(cfg.minFreeMB * 1048576)]);
        res.count = (r && r.count) || 0;
        res.shrunk = (r && r.shrunk) || [];
        job.images += res.count; job.shrunk += res.shrunk.length; job.bytes += (r && r.bytes) || 0;
        if (!r || !r.ok) {
            res.error = (r && r.error) || "extraction failed";
            if (r && r.need) res.error += " -- install with: pip install " + r.need;
            job.results.push(res); job.failed++; job.done++;
            if (r && r.diskLow) { job.stopped = { reason: "disk", at: it.src, detail: res.error }; break; }
            if (r && r.need) { job.stopped = { reason: "missing", at: it.src, detail: res.error }; break; }
            continue;
        }
        res.ok = true;
        if (res.count === 0) { res.noImages = true; job.noImages++; }
        if (cfg.movedDir) {
            try {
                const to = movedPathFor(it, cfg.movedDir);
                if (!_sameDrive(it.src, to)) {
                    const mf = free(path.dirname(to));
                    if (mf >= 0 && mf < (it.size || 0) + cfg.minFreeMB * 1048576) throw new Error("not enough disk space to move it to " + path.dirname(to));
                }
                move(it.src, to);
                res.moved = to; job.moved++;
            } catch (e) { res.error = "images extracted, but the PDF was not moved: " + (e && e.message || e); }
        }
        job.results.push(res); job.done++;
    }
    job.current = ""; job.running = false; job.finishedAt = Date.now();
    return job;
}
function _sameDrive(a, b) {
    if (process.platform === "win32") return path.parse(path.resolve(a)).root.toLowerCase() === path.parse(path.resolve(b)).root.toLowerCase();
    try { return fs.statSync(a).dev === fs.statSync(_existingAncestor(b)).dev; } catch { return false; }
}
function _existingAncestor(p) { let d = path.resolve(p); while (!fs.existsSync(d)) { const u = path.dirname(d); if (u === d) break; d = u; } return d; }

function preview(inputs, opts) {
    const cfg = cleanConfig(Object.assign(_load(), opts || {}));
    const p = plan(inputs, cfg);
    return { ok: true, count: p.items.length, bytes: p.items.reduce((a, i) => a + (i.size || 0), 0),
             items: p.items.slice(0, 500).map(i => ({ src: i.src, out: outDirFor(i, cfg.dest), size: i.size })), more: Math.max(0, p.items.length - 500), skipped: p.skipped };
}

function start(inputs, opts) {
    if (_job && _job.running) return { ok: false, error: "a run is already going" };
    const cfg = cleanConfig(Object.assign(_load(), opts || {}));
    if (!cfg.dest) return { ok: false, error: "pick a destination folder" };
    if (cfg.movedDir && _norm(cfg.movedDir) === _norm(cfg.dest)) return { ok: false, error: "the PDF Extracted folder must differ from the destination" };
    try { fs.mkdirSync(cfg.dest, { recursive: true }); } catch (e) { return { ok: false, error: "cannot create " + cfg.dest + ": " + e.code }; }
    const p = plan(inputs, cfg);
    if (!p.items.length) return { ok: false, error: "no PDFs found", skipped: p.skipped };
    _save(cfg);
    _job = _blankJob(p.items, p.skipped, cfg);
    runJob(p.items, cfg, _job).catch(e => { _job.running = false; _job.stopped = { reason: "error", detail: String(e && e.message || e) }; });
    return { ok: true, total: p.items.length, skipped: p.skipped };
}
function status() {
    if (!_job) return { ok: true, running: false, idle: true };
    const j = _job;
    return { ok: true, running: j.running, total: j.total, done: j.done, current: j.current, images: j.images, shrunk: j.shrunk,
             bytes: j.bytes, moved: j.moved, noImages: j.noImages, failed: j.failed, stopped: j.stopped, stopRequested: j.stopRequested,
             startedAt: j.startedAt, finishedAt: j.finishedAt, results: j.results.slice(-300), skipped: j.skipped, dest: j.cfg.dest, movedDir: j.cfg.movedDir };
}
function stop() { if (_job && _job.running) { _job.stopRequested = true; return { ok: true, stopping: true }; } return { ok: true, stopping: false }; }

module.exports = { getConfig, setConfig, cleanConfig, browse, plan, outDirFor, movedPathFor, freeBytes, movePdf, runJob, preview, start, status, stop, _blankJob };
