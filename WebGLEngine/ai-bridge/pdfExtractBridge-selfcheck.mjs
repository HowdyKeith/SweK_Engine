// WebGLEngine/ai-bridge/pdfExtractBridge-selfcheck.mjs
//
// Run: node ai-bridge/pdfExtractBridge-selfcheck.mjs
//
// The PDF Extract page (pdf-extract.html -> /pdf-extract/* -> pdfExtractBridge.js -> pdf_tools.py extract-batch)
// MOVES THE USER'S FILES. The rules that make that safe are driven here on a scratch folder tree, with the
// Python script and the free-space reading swapped for fakes so every branch is reached on any box:
//   1. which PDFs a pick finds (folder, subfolders, single files) and where each one's images and moved copy go;
//   2. a PDF is moved ONLY after its extraction came back ok;
//   3. low disk -- before a PDF, or from the script mid-PDF -- STOPS the run and the PDF it stopped on stays put;
//   4. Stop finishes the PDF in hand and starts no other;
//   5. the routes are local/trusted only, since they list folders and move files;
//   6. if PyMuPDF is on this box, the real script on a real PDF: names, the 1 MB shrink, the low-disk stop.
//
// SABOTAGED when written (each restored after):
//   * runJob's "if (!r || !r.ok)" made to fall through to the move  -> section 2 "a failed PDF is NOT moved" red, and
//     section 3 "the PDF the script stopped on is NOT moved" red;
//   * the "avoid" filter in plan() emptied                         -> section 1 "PDF Extracted inside the source is not scanned" red;
//   * the trusted check removed from the server routes              -> section 5 red by name.
"use strict";
import { bridgeText } from "../tools/ship/bridgeText.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
// A scratch home: setConfig/start save ~/.voxelbridge/pdf-extract.json, and this gate must not write the user's.
const T = fs.mkdtempSync(path.join(os.tmpdir(), "pdfExtract-"));
process.env.HOME = T; process.env.USERPROFILE = T;
const B = require(path.join(HERE, "pdfExtractBridge.js"));

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const say = (m) => console.log("  ----  " + m);
const touch = (p, bytes = 10) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.alloc(bytes, 1)); };
const rel = (p) => path.relative(T, p).split(path.sep).join("/");

// The scratch tree:  src/Issue 4.pdf, src/2019/May.pdf, src/2019/deep/Jun.pdf, src/notes.txt,
//                    src/PDF Extracted/old.pdf (a previous run's moved PDF -- must not be picked up again)
const SRC = path.join(T, "src"), DEST = path.join(T, "out"), MOVED = path.join(SRC, "PDF Extracted");
for (const f of ["Issue 4.pdf", "2019/May.pdf", "2019/deep/Jun.pdf", "PDF Extracted/old.pdf"]) touch(path.join(SRC, f), 100);
touch(path.join(SRC, "notes.txt"));
touch(path.join(T, "loose", "Single.PDF"), 100);
const cfg = B.cleanConfig({ dest: DEST, movedDir: MOVED, minFreeMB: 1, maxKB: 1024 });

// ---- 1. WHAT A PICK FINDS, AND WHERE IT GOES ------------------------------------------------------------------
{
    const p = B.plan([SRC], cfg);
    const found = p.items.map(i => rel(i.src)).sort();
    ok("a folder with subfolders finds every PDF under it", found.join("|") === ["src/2019/May.pdf", "src/2019/deep/Jun.pdf", "src/Issue 4.pdf"].join("|"), found.join(", "));
    ok("!! PDF Extracted inside the source is not scanned (a run never re-picks its own moved PDFs)", !found.some(f => f.includes("old.pdf")) && p.skipped.some(s => /PDF Extracted$/.test(s.src)),
       "skipped: " + p.skipped.map(s => rel(s.src)).join(", "));
    const flat = B.plan([SRC], Object.assign({}, cfg, { recursive: false })).items.map(i => rel(i.src));
    ok("subfolders off: only the folder's own PDFs", flat.join("|") === "src/Issue 4.pdf", flat.join(", "));
    const jun = p.items.find(i => i.name === "Jun.pdf");
    ok("images go to <dest>/<same subfolders>/<pdf name>", rel(B.outDirFor(jun, DEST)) === "out/2019/deep/Jun", rel(B.outDirFor(jun, DEST)));
    ok("the PDF moves to <PDF Extracted>/<same subfolders>/<pdf name>", rel(B.movedPathFor(jun, MOVED)) === "src/PDF Extracted/2019/deep/Jun.pdf", rel(B.movedPathFor(jun, MOVED)));
    const taken = new Set([path.join(MOVED, "2019", "deep", "Jun.pdf"), path.join(MOVED, "2019", "deep", "Jun (2).pdf")]);
    ok("a name already in PDF Extracted gets (3), never overwritten", path.basename(B.movedPathFor(jun, MOVED, (x) => taken.has(x))) === "Jun (3).pdf");
    const single = B.plan([path.join(T, "loose", "Single.PDF"), path.join(T, "loose", "Single.PDF"), path.join(SRC, "notes.txt"), path.join(T, "nope.pdf")], cfg);
    ok("a PDF picked on its own has no subfolder part; duplicates count once", single.items.length === 1 && single.items[0].relDir === "" && rel(B.outDirFor(single.items[0], DEST)) === "out/Single");
    ok("a non-PDF and a missing path are reported, not run", single.skipped.map(s => s.why).sort().join("|") === "not a PDF|not found");
}

// ---- 2-4. THE RUN, WITH THE SCRIPT AND THE DISK FAKED -----------------------------------------------------------
async function job(items, script, opts) {
    opts = opts || {};
    const j = B._blankJob(items, [], cfg), moves = [];
    let call = 0;
    await B.runJob(items, cfg, j, {
        runPdf: async (args) => { const r = script(call++, args, j); return r; },
        freeBytes: () => (opts.free === undefined ? 1e12 : opts.free),
        movePdf: (src, to) => moves.push([path.basename(src), to]),
    });
    return { j, moves };
}
const items = () => B.plan([SRC], cfg).items;
{
    const { j, moves } = await job(items(), (n, args) => ({ ok: true, count: n === 1 ? 0 : 2, shrunk: n === 0 ? [["a_p001.jpg", 3e6, 1e6]] : [], bytes: 5 }));
    ok("every PDF extracted is moved", moves.length === 3 && j.moved === 3 && j.done === 3, moves.map(m => m[0]).join(", "));
    ok("a PDF with no stored images is still moved, and flagged", j.noImages === 1 && j.results[1].noImages === true && !!j.results[1].moved);
}
{
    let seen = null;
    const { j, moves } = await job(items(), (n, args) => { if (n === 0) seen = args; return /Jun\.pdf$/.test(args[1]) ? { ok: false, error: "broken xref" } : { ok: true, count: 1 }; });
    ok("the script is asked for maxKB*1024 bytes and minFreeMB in bytes: extract-batch <pdf> <outdir> 1048576 1048576", seen && seen[0] === "extract-batch" && seen[3] === "1048576" && seen[4] === "1048576", seen && seen.slice(3).join(" "));
    ok("!! a failed PDF is NOT moved, and the run carries on with the next", !moves.some(m => m[0] === "Jun.pdf") && moves.length === 2 && j.failed === 1 && !j.stopped,
       "moved: " + moves.map(m => m[0]).join(", "));
}
{
    const { j, moves } = await job(items(), (n) => n === 0 ? { ok: true, count: 1 } : { ok: false, diskLow: true, error: "disk full writing x", count: 3 });
    ok("!! the PDF the script stopped on for disk is NOT moved, and the run STOPS", moves.length === 1 && j.stopped && j.stopped.reason === "disk" && j.results.length === 2,
       `moved ${moves.length}, stopped: ${j.stopped && j.stopped.reason}`);
}
{
    let calls = 0;
    const { j, moves } = await job(items(), () => { calls++; return { ok: true, count: 1 }; }, { free: 1024 });
    ok("!! too little free space before a PDF: nothing is extracted, nothing moved, the run stops", calls === 0 && moves.length === 0 && j.stopped && j.stopped.reason === "disk",
       j.results[0] && j.results[0].error);
}
{
    const { j, moves } = await job(items(), (n, args, jj) => { if (n === 0) jj.stopRequested = true; return { ok: true, count: 1 }; });
    ok("Stop finishes the PDF in hand (moved) and starts no other", moves.length === 1 && j.done === 1 && j.stopped && j.stopped.reason === "stopped");
}
{
    const { j } = await job(items(), () => ({ ok: false, error: "PyMuPDF not installed", need: "PyMuPDF" }));
    ok("PyMuPDF missing stops at the first PDF and says how to install it", j.results.length === 1 && j.stopped.reason === "missing" && /pip install PyMuPDF/.test(j.results[0].error));
}
{
    const r = B.start([SRC], { dest: DEST, movedDir: DEST });
    ok("the destination and PDF Extracted cannot be the same folder", r.ok === false && /must differ/.test(r.error));
}

// ---- 5. THE ROUTES ARE LOCAL ONLY ----------------------------------------------------------------------------------
{
    const s = bridgeText(path.join(HERE, "server.js"));
    const at = s.indexOf('startsWith("/pdf-extract/")');
    const block = at < 0 ? "" : s.slice(at, at + 2500);
    const guard = block.indexOf("if (!_isTrustedReq(req))"), first = block.indexOf("pdfExtractBridge.");
    ok("!! every /pdf-extract/ route sits behind the trusted-request check (they list folders and move files)", at >= 0 && guard > 0 && first > guard);
    ok("the page is in the launcher list", /path: "\/pdf-extract\.html"/.test(s) && fs.existsSync(path.join(HERE, "..", "pdf-extract.html")));
}

// ---- 6. THE REAL SCRIPT, WHERE PyMuPDF IS INSTALLED ---------------------------------------------------------------
{
    const py = process.env.VOXEL_VENV_PY || (process.platform === "win32" ? "python" : "python3");
    const have = spawnSync(py, ["-c", "import fitz, PIL"], { windowsHide: true }).status === 0;
    if (!have) say("PyMuPDF or Pillow not installed here -- the real-script rows are not run on this box (pip install PyMuPDF Pillow)");
    else {
        const pdf = path.join(T, "real", "Issue 4.pdf");
        fs.mkdirSync(path.dirname(pdf), { recursive: true });
        const mk = spawnSync(py, ["-c", [
            "import fitz, io, os, sys", "from PIL import Image",
            "def png(w,h):", "  b=io.BytesIO(); Image.frombytes('RGB',(w,h),os.urandom(w*h*3)).save(b,'PNG'); return b.getvalue()",
            "d=fitz.open()", "p=d.new_page(); p.insert_image(fitz.Rect(0,0,100,100),stream=png(64,64))",
            "p=d.new_page(); p.insert_image(fitz.Rect(0,0,300,300),stream=png(1300,1300)); p.insert_image(fitz.Rect(0,300,100,400),stream=png(32,32))",
            "d.save(sys.argv[1])"].join("\n"), pdf], { windowsHide: true });
        const script = path.join(HERE, "scrapers", "pdf_tools.py");
        const run = (outd, minFree) => { const r = spawnSync(py, [script, "extract-batch", pdf, outd, "1048576", String(minFree)], { windowsHide: true, encoding: "utf8" });
            try { return JSON.parse(r.stdout.trim().split("\n").pop()); } catch { return { ok: false, error: r.stderr.slice(-200) }; } };
        const outd = path.join(T, "real", "out", "Issue 4");
        const r = mk.status === 0 ? run(outd, 0) : { ok: false, error: String(mk.stderr) };
        const files = r.ok ? fs.readdirSync(outd).sort() : [];
        ok("real script: images named <pdf name>_pNNN, _1/_2 only where a page holds two", files.join("|") === "Issue 4_p001.png|Issue 4_p002_1.jpg|Issue 4_p002_2.png", files.join(", ") || r.error);
        const big = files.includes("Issue 4_p002_1.jpg") ? fs.statSync(path.join(outd, "Issue 4_p002_1.jpg")).size : -1;
        ok("real script: a 5 MB image comes out as a JPEG of about 1 MB (0.5-1 MB)", big > 524288 && big <= 1048576 && r.shrunk.length === 1 && r.shrunk[0][1] > 4e6, `${big} bytes, from ${r.shrunk && r.shrunk[0] && r.shrunk[0][1]}`);
        const low = run(path.join(T, "real", "out2"), 1e18);
        ok("real script: free space under the floor -> diskLow, nothing written", low.ok === false && low.diskLow === true && low.count === 0, low.error);
    }
}

fs.rmSync(T, { recursive: true, force: true });
console.log(fails ? `\n[pdfExtractBridge] ${fails} FAILED` : "\n[pdfExtractBridge] all checks pass");
process.exit(fails ? 1 : 0);
