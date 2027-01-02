// ai-bridge/packagerBridge.js - v1125
// Make a Gmail-safe copy of the whole engine: copy the project tree, rename every
// Gmail-blocked extension (.js/.bat/.ps1/.vbs/...) to <name>.<ext>.txt, and zip it.
// Recipients run _SETUP.bat (Windows) or "make Gmail safe zip run again.sh" (macOS) to rename back. Non-interactive
// (no pause/choice prompts), so it's safe to drive from a button. Output defaults
// to the external assets folder (stable, outside the engine), overridable.
//
// SAFER than the raw .bat: also strips in-tree runtime/secret files (gmail.json,
// tts.json, *-seen.json, board state, etc.) so nothing private rides along in a
// copy you're emailing out. The real credential vault lives in ~/.voxelbridge,
// outside the tree, so it is never copied either.

const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");
const buildName = require("./buildName.js");
const keptPrivate = require("./keptPrivate.js");
const VM = require("../tools/ship/versionMarker.js");   // v4556 -- one definition of how to read a version marker

const ENGINE_ROOT = path.resolve(__dirname, "..");      // WebGLEngine/
const PROJECT_ROOT = path.resolve(ENGINE_ROOT, "..");   // EngineProject_vNNN/
// v1568 - live progress for the Gmail-safe packaging (polled by the settings dialog).
// v4607 -- _prog can now carry done/total/pct/current DURING the zip step (see _zipTreeReal below); progress()
// forwards whatever _setProg or the zip writer put there rather than whitelisting fields, so a caller polling
// mid-zip gets the numbers and a caller polling mid-copy still gets the plain step/label it always got.
let _prog = { step: "", label: "", ts: 0 };
const STEP_LABELS = { prepare: "Preparing zip for Gmail", safe: "Making Gmail Safe", zip: "Zipping up the Gmail Archive", clean: "Cleaning House", done: "Done" };
function _setProg(step) { _prog = { step, label: STEP_LABELS[step] || step, ts: Date.now() }; }
function progress() { return Object.assign({ ok: true }, _prog); }

const BLOCKED = ["bat", "cmd", "ps1", "vbs", "vbe", "wsf", "wsh", "hta", "lnk", "exe", "dll", "scr", "com", "msi", "js", "mjs", "jse", "sct", "shb", "wsc"];
const BLOCKED_SET = new Set(BLOCKED);
const SKIP_DIRS = new Set(["node_modules", ".git", "__pycache__", "asset_library", "tts-out", "doc-out", ".kpop-wav"]);
const SKIP_FILES = new Set([".DS_Store", "Thumbs.db", "gmail.json", "github.json", "tts.json", "stt.json", "wled.json", "rgb.config.json", "discord-voice.json", "camera.json", "twitch-eventsub.json", "gen-queue.json", "processes.json", "clip-queue.json", "fallout.json", "starfield.json", "toasts.json", "uitars.json", "use_bun.flag",
    // v4831 -- the Tasker R2 state ai-bridge/server.js persists (config + macro registry, beside an AutoRemote key it reads
    // from config). Per-box state like its neighbours here, untracked, and sitting on Keith's rig the day v4828 was packed.
    "tasker-state.json",
    // 2027-01-01 -- what a computer keeps about itself beside the engine, found in v4956's zip: how long its installs took, and PowerShell's list of the modules it has, with the name of the person's own folder in it
    "install-history.json", "ModuleAnalysisCache", "package-lock.json"]);
// 2027-01-01 -- ...and the one zip that is part of the engine: ai-bridge/routes/roku.js sends it to the TV, and no release had it.
const KEEP_ZIPS = new Set(["voxelcaster.zip"]);
// v4778 -- THE FSR CACHES LEAVE THE ZIP, AND THE LIST OF THEM IS READ, NOT TYPED. Keith: "put the FSR frame
// caches in its own repo folder, and access /install from there if the user chooses." Twelve harvested data files
// (frame*-cache.json.gz, the genGate fold caches -- 300 MB of a 333 MB release zip, measured) moved into WebGLEngine/fsr-caches/,
// and fsr-caches/manifest.json names every one with its bytes and sha256. This set is THAT manifest's names, so
// there is one declaration of what a cache is and a re-harvest that adds one is excluded the moment the manifest
// is rebuilt. manifest.json itself is not in it and ships: an installed tree must know what it lacks and what the
// right bytes hash to, which is what install-fsr-caches.html reads. A name-keyed skip like its neighbours below;
// tools/ship/fsrCaches-selfcheck.mjs checks no other file in the tree shares one of these names.
// No manifest -> an empty set -> nothing extra skipped: the failure is a bigger zip, never a missing file.
function _fsrCacheBlobs() {
    try {
        const m = JSON.parse(fs.readFileSync(path.join(ENGINE_ROOT, "fsr-caches", "manifest.json"), "utf8"));
        return new Set((m.files || []).map((f) => f && f.name).filter((n) => typeof n === "string" && n && n !== "manifest.json"));
    } catch { return new Set(); }
}
const FSR_CACHE_BLOBS = _fsrCacheBlobs();
// *** v4831 -- A CLONE OF THIS PROJECT IS NEVER PART OF IT. *** The GitHub panel's exported publish commands cloned
// the repo to "../<repo>_<ver>_clone" while the steps beside them run from WebGLEngine/ -- which puts the clone INSIDE the
// project, and Keith's rig held three of them (v4826, v4827, v4828) the day v4828 was packed. _copyTree walks the whole
// project root, so a pack from that folder would have nested three full copies of the engine in the release. The panel's
// commands no longer put a clone there (ui/publishCommands.mjs); this is the rule that holds whoever made the folder:
// the exported "_clone" suffix and githubBridge's own ".<prefix>_clone.tmp" staging directory, by name, at any depth.
// No tracked directory matches either (tools/ship/publishHygiene-selfcheck.mjs checks the tree).
function _skipDir(name) {
    if (SKIP_DIRS.has(name) || name.startsWith("EngineProject_GmailSafe_")) return true;
    if (/_clone$/i.test(name)) return true;
    if (/^\..*_clone\.tmp$/i.test(name)) return true;
    return false;
}

// pattern-based skips: per-run state that may hold names/emails
function _skipFile(name) {
    if (SKIP_FILES.has(name)) return true;
    if (FSR_CACHE_BLOBS.has(name)) return true;
    if (/\.zip$/i.test(name) && !KEEP_ZIPS.has(name)) return true;
    if (/\.local\.json$/i.test(name)) return true;   // this computer's own timings
    if (/^petfbi-.*\.json$/i.test(name)) return true;
    if (/-seen\.json$/i.test(name)) return true;
    if (/^ha-.*\.json$/i.test(name)) return true;
    return false;
}

function engineVersion() {
    try { const m = fs.readFileSync(path.join(ENGINE_ROOT, "main.js"), "utf8"); const x = m.match(VM.markerRe("ENGINE_VERSION")); if (x) return x[1]; } catch {}
    return "";
}
function externalAssetsDir() {  // mirror server.js resolution
    const env = (process.env.VOXEL_ASSETS_DIR || "").trim(); if (env) return env;
    try { const c = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".voxelbridge", "config.json"), "utf8")); return (c.assetsDir || "").trim(); } catch {}
    return "";
}

/**
 * v4824 -- WHY A CHOSEN OUTPUT FOLDER WOULD NOT BE HONOURED, or null when it would. makeInstallable never zips into
 * the tree it is zipping, so an outDir INSIDE the project is replaced -- silently -- by the project's parent; and
 * for a project at the top of a drive (C:\\SweK_src) that parent IS the drive root, which Windows refuses with an
 * EPERM thrown as an unhandled stream error. Measured on the rig at v4823: `--out ..\\release` from WebGLEngine
 * resolved inside C:\\SweK_src and the packer tried C:\\SweK_Engine_v4823.zip. The panel's behaviour is unchanged;
 * the CLI (tools/ship/packRelease.mjs) asks this first and refuses BEFORE building, naming a folder that works.
 */
function outDirRefusal(outDir, { projectRoot = PROJECT_ROOT, external = externalAssetsDir() } = {}) {
    const root = path.resolve(projectRoot), parent = path.resolve(root, "..");
    const isDriveRoot = (d) => path.parse(d).root === d;
    const suggest = path.join(parent, path.basename(root) + "_release");
    const chosen = String(outDir || "").trim();
    if (chosen) {
        const o = path.resolve(chosen);
        if (o === root || o.startsWith(root + path.sep))
            return "--out " + o + " is INSIDE the project (" + root + "), and the packer will not zip into the tree it is zipping -- " +
                   "it would quietly write to " + parent + " instead. Choose a folder outside it, e.g. --out " + suggest;
        return null;
    }
    const fallback = (external || "").trim() || parent;
    if (isDriveRoot(path.resolve(fallback)))
        return "no --out given and the default is " + fallback + ", the root of a drive, which Windows does not let a program write to. " +
               "Pass --out with a folder outside the project, e.g. --out " + suggest;
    return null;
}

// *** 2027-01-01 -- A RELEASE IS WHAT THE REPOSITORY HOLDS, AND NOTHING ELSE THAT LIES IN THE FOLDER. *** v4956's zip had seven files more than its commit, all written by the computer that checked it, and one of them
// named the folder of the person at it. Every list above was lengthened after something had got out; git knows the answer. So where the folder is a checkout only what git has is copied, as it lies there, and the lists
// still hold on top. `others`: also what is new and not yet added, but never what .gitignore names (the copy for Gmail, which carries work in hand). A folder that is no checkout (an installed engine) has the lists alone.
/** What git has of a checkout: a Set of paths with "/" from its root, or null when `root` is not the root of one, or git does not answer. */
function _repoFiles(root, { others = false } = {}) {
    if (!fs.existsSync(path.join(root, ".git"))) return null;
    try {
        const out = execFileSync("git", ["ls-files", "-z", "--cached", ...(others ? ["--others", "--exclude-standard"] : [])], { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
        const have = new Set(out.split("\0").filter(Boolean)); return have.size ? have : null;
    } catch { return null; }
}

/** Copies src to dest by the rules above. `opts.have` is the Set of what may go (see _repoFiles; null: the lists alone), `opts.others` as there, and `opts.left` an array that is given what git did not have. */
function _copyTree(src, dest, opts = {}) {
    const have = opts.have !== undefined ? opts.have : _repoFiles(src, opts);
    let copied = 0;
    const walk = (s, d, at) => {
        fs.mkdirSync(d, { recursive: true });
        let ents; try { ents = fs.readdirSync(s, { withFileTypes: true }); } catch { return; }
        for (const e of ents) {
            if (e.isDirectory()) {
                if (_skipDir(e.name)) continue;
                walk(path.join(s, e.name), path.join(d, e.name), at + e.name + "/");
            } else if (e.isFile()) {
                if (_skipFile(e.name)) continue;
                if (have && !have.has(at + e.name)) { if (opts.left) opts.left.push(at + e.name); continue; }
                if (keptPrivate.secret(path.join(s, e.name))) continue;   // 2026-12-25 -- and whatever the bridge keeps beside its code. The list above lacked the files of Home Assistant, Govee, Kaggle, the Xbox and the solar panels, keys and all
                try { fs.copyFileSync(path.join(s, e.name), path.join(d, e.name)); copied++; } catch {}
            }
        }
    };
    walk(src, dest, "");
    return copied;
}

function _renameBlocked(dir) {
    let n = 0;
    const walk = (d) => {
        let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
        for (const e of ents) {
            const p = path.join(d, e.name);
            if (e.isDirectory()) walk(p);
            else if (e.isFile()) { const ext = path.extname(e.name).toLowerCase().replace(/^\./, ""); if (BLOCKED_SET.has(ext)) { try { fs.renameSync(p, p + ".txt"); n++; } catch {} } }
        }
    };
    walk(dir);
    return n;
}

// *** v4071 -- EVERY ZIP THIS BRIDGE HAS EVER MADE ON WINDOWS WAS NON-CONFORMANT, AND NOTHING NOTICED FOR AS
// LONG AS CI GRADED ITS OWN COPY. *** PowerShell's Compress-Archive (the win32 branch of _zip below) writes
// BACKSLASH path separators into the archive. The ZIP spec is explicit -- APPNOTE 4.4.17.1: "All slashes MUST
// be forward slashes '/' as opposed to backwards slashes" -- so the rig's releases have been technically
// broken since the first one. MEASURED on the published SweK_Engine_v4070.zip: 4910 entries, 4910 containing a
// backslash, ZERO containing a forward slash.
//
// IT WENT UNSEEN BECAUSE THE TOLERANT READER IS THE COMMON ONE. Info-ZIP's `unzip` prints "appears to use
// backslashes as path separators" and then repairs them, so Keith's own round trips always looked fine.
// Python's zipfile does NOT repair: `SweK_Engine_v4070/WebGLEngine/main.js` simply is not in namelist(), which
// is exactly how v4070's CI change -- the first thing ever to read the PUBLISHED archive rather than a
// locally-packed one -- found it on its very first run, through verify_zip.py.
//
// THE REPAIR IS A BYTE SWAP AND THAT IS WHY IT IS SAFE. '\\' and '/' are both one byte, so rewriting names in
// place changes no length, no local-header offset, no compressed size and no CRC -- the archive is structurally
// identical afterwards. Both copies of each name are fixed (the central directory's and the local file
// header's), because a reader may consult either. VERIFIED against the real published v4070 artifact: 34,734
// bytes swapped across 4910 entries, testzip() reports OK on every one, main.js is findable by its real path,
// and `unzip` stops warning.
//
// Fixed HERE rather than by swapping Compress-Archive for tar.exe: this repairs the archive whatever produced
// it, needs nothing installed, and could be verified end to end from a Linux box, which a Windows-only
// packer change could not have been.
function normalizeZipSeparators(zipPath) {
    const b = fs.readFileSync(zipPath);
    let eocd = -1;
    for (let i = b.length - 22; i >= 0 && i > b.length - 66000; i--) if (b.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) return { ok: false, error: "no end-of-central-directory record -- not a zip" };
    const count = b.readUInt16LE(eocd + 10);
    let off = b.readUInt32LE(eocd + 16), fixed = 0, seen = 0;
    const swap = (start, len) => { let n = 0; for (let i = start; i < start + len; i++) if (b[i] === 0x5c) { b[i] = 0x2f; n++; } return n; };
    for (let k = 0; k < count; k++) {
        if (b.readUInt32LE(off) !== 0x02014b50) return { ok: false, error: "central directory entry " + k + " has a bad signature" };
        const nLen = b.readUInt16LE(off + 28), eLen = b.readUInt16LE(off + 30), cLen = b.readUInt16LE(off + 32);
        const lho = b.readUInt32LE(off + 42);
        seen++;
        fixed += swap(off + 46, nLen);
        if (lho + 30 <= b.length && b.readUInt32LE(lho) === 0x04034b50) fixed += swap(lho + 30, b.readUInt16LE(lho + 26));
        off += 46 + nLen + eLen + cLen;
    }
    if (fixed) fs.writeFileSync(zipPath, b);
    return { ok: true, entries: seen, bytesFixed: fixed };
}

// ============================================================================================================
// v4607 -- A PURE-NODE ZIP WRITER, REPLACING THE POWERSHELL/`zip` SUBPROCESS, BECAUSE THE SUBPROCESS COULD
// NOT REPORT PROGRESS AND THAT WAS THE ACTUAL PROBLEM, NOT JUST ITS SPEED. Keith watched a release zip sit at
// 0 bytes for ten minutes with no way to tell "still working" from "stuck". The file COUNT here (SKIP_DIRS
// already trims node_modules, but a real engine tree still runs to several thousand files) is exactly the
// shape PowerShell's Compress-Archive is slowest at -- .NET's ZipFile API has real per-entry overhead mostly
// independent of total bytes -- and there was never a hook to poll it for "which file are you on" regardless
// of speed. Writing the archive one file at a time, in a loop this code owns, means _prog (read by GET
// /package/progress) and the throttled console.log below both get told after every file: this many of this
// many, this many percent, this file's name. No subprocess, nothing new to have installed, and -- as a free
// side effect -- entry names are forward-slash by construction, never backslash: see normalizeZipSeparators's
// own header, a few functions up, for the exact defect that sidesteps. normalizeZipSeparators(outZip) is
// still called below, UNCONDITIONALLY, exactly as it always was: it is now provably a no-op on this writer's
// own output (0 bytes fixed, same as the Linux `zip -rq` path always was), and releaseWorkflow-selfcheck's
// section 7 checks for an unconditional call, not a call that is still needed -- removing it would be one
// packer change away from the exact backslash defect that gate exists to catch.

// CRC-32 (IEEE 802.3 / zip), table-based, the standard reversed 0xEDB88320 polynomial. Verified against the
// two textbook vectors: crc32("") === 0, crc32("The quick brown fox jumps over the lazy dog") === 0x414FA339.
const _CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        t[n] = c >>> 0;
    }
    return t;
})();
function _crc32(buf) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) c = _CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
}

// MS-DOS date/time -- the format every ZIP local/central header stores mtime in (APPNOTE 4.4.6). A source
// mtime before DOS's own 1980 epoch clamps to 1980-01-01 rather than underflow into a bogus year.
function _dosDateTime(d) {
    const y = Math.max(1980, d.getFullYear());
    const date = (((y - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
    const time = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF;
    return { date, time };
}

// Walk a real directory tree, returning [{abs, rel, size}] in readdir order. `rel` is ALWAYS forward-slash
// joined by hand, never through path.relative -- on Windows that hands back backslashes, which is the exact
// defect normalizeZipSeparators exists to repair AFTER the fact elsewhere in this file; building it right the
// first time here means that repair has nothing to do on this writer's own archives.
function _listFilesForZip(dir) {
    const out = [];
    const walk = (abs, relParts) => {
        let ents; try { ents = fs.readdirSync(abs, { withFileTypes: true }); } catch { return; }
        for (const e of ents) {
            const a = path.join(abs, e.name);
            const r = relParts.concat(e.name);
            if (e.isDirectory()) walk(a, r);
            else if (e.isFile()) { let size = 0; try { size = fs.statSync(a).size; } catch {} out.push({ abs: a, rel: r.join("/"), size }); }
        }
    };
    walk(dir, []);
    return out;
}

// One file: read it whole, deflate it, store instead if deflate didn't actually help (matches what every real
// zip tool does for already-compressed assets -- a KTX2/GLB/PNG re-deflated often comes back LARGER), write
// the local header + name + data, and hand back exactly what the central directory needs to describe this
// entry later. `offset` is where THIS entry starts in the output file -- tracked by the caller as a running
// sum of bytes it has asked to be written, not queried from the stream, because writes here are strictly
// sequential and nothing else touches this file concurrently.
function _zipEntry(ws, absPath, zipName, offset, readFile = fs.readFileSync) {
    return new Promise((resolve, reject) => {
        let raw; try { raw = readFile(absPath); } catch (e) { return reject(e); }
        const crc = _crc32(raw);
        let method = 8, data;
        try { data = zlib.deflateRawSync(raw, { level: 9 }); } catch { data = null; }
        if (!data || data.length >= raw.length) { method = 0; data = raw; }
        const nameBuf = Buffer.from(zipName, "utf8");
        const utf8Name = nameBuf.length !== zipName.length;   // non-ASCII in the path -- set the UTF-8 flag rather than guess a codepage
        let mtime; try { mtime = fs.statSync(absPath).mtime; } catch { mtime = new Date(); }
        const { date, time } = _dosDateTime(mtime);

        const lh = Buffer.alloc(30);
        lh.writeUInt32LE(0x04034b50, 0);
        lh.writeUInt16LE(20, 4);                          // version needed to extract
        lh.writeUInt16LE(utf8Name ? 0x0800 : 0, 6);        // general purpose flag: bit 11 = UTF-8 name
        lh.writeUInt16LE(method, 8);
        lh.writeUInt16LE(time, 10);
        lh.writeUInt16LE(date, 12);
        lh.writeUInt32LE(crc, 14);
        lh.writeUInt32LE(data.length, 18);
        lh.writeUInt32LE(raw.length, 22);
        lh.writeUInt16LE(nameBuf.length, 26);
        lh.writeUInt16LE(0, 28);                          // extra field length

        const chunk = Buffer.concat([lh, nameBuf, data]);
        ws.write(chunk, (err) => err ? reject(err) : resolve({
            name: nameBuf, crc, compSize: data.length, uncompSize: raw.length,
            method, time, date, offset, utf8: utf8Name, bytesWritten: chunk.length,
        }));
    });
}

function _zipCentralDirectory(entries) {
    const parts = [];
    for (const e of entries) {
        const cd = Buffer.alloc(46);
        cd.writeUInt32LE(0x02014b50, 0);
        cd.writeUInt16LE(20, 4);                          // version made by
        cd.writeUInt16LE(20, 6);                          // version needed to extract
        cd.writeUInt16LE(e.utf8 ? 0x0800 : 0, 8);
        cd.writeUInt16LE(e.method, 10);
        cd.writeUInt16LE(e.time, 12);
        cd.writeUInt16LE(e.date, 14);
        cd.writeUInt32LE(e.crc, 16);
        cd.writeUInt32LE(e.compSize, 20);
        cd.writeUInt32LE(e.uncompSize, 24);
        cd.writeUInt16LE(e.name.length, 28);
        cd.writeUInt32LE(e.offset, 42);
        parts.push(cd, e.name);
    }
    return Buffer.concat(parts);
}

// The writer itself. Progress goes out through TWO channels on purpose, because _zip()'s two real callers can
// only be reached one way each: makeInstallable() runs IN this process, so _prog (GET /package/progress) is
// enough; the "Publish the verified clone" chain runs it in a SPAWNED CLONE (tools/ship/packRelease.mjs), and
// the only channel back to the panel from there is that process's own stdout, already tailed into
// sourceChainBridge's log and already polled by the panel while that step runs. console.log here, throttled
// to roughly every 5% (never every file -- a ~6,000-file tree would drown that log in lines nobody reads),
// reaches that second caller for free: it costs one more line in a log the panel already shows, not a second
// progress mechanism to build and keep in sync with this one.
async function _zipTreeReal(srcFolder, outZip, { readFile = fs.readFileSync } = {}) {
    const files = _listFilesForZip(srcFolder);
    const rootName = path.basename(srcFolder);
    const totalBytes = files.reduce((s, f) => s + f.size, 0) || 1;
    _prog = { step: "zip", label: STEP_LABELS.zip, ts: Date.now(), done: 0, total: files.length, pct: 0 };

    const ws = fs.createWriteStream(outZip);
    // v4847: a failure CLOSES the file before it is handed back, so _zip can remove it -- on Windows an open handle
    // makes the unlink fail, and the half-written archive would stay exactly where v4844's did
    try { return await _zipStream(ws, files, rootName, totalBytes, readFile); }
    catch (e) { if (!ws.closed) await new Promise((res) => { ws.once("close", res); ws.destroy(); }); throw e; }
}
async function _zipStream(ws, files, rootName, totalBytes, readFile) {
    let doneBytes = 0, lastPctLogged = -1;
    const entries = [];
    let offset = 0;
    for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const zipName = rootName + "/" + f.rel;
        const rec = await _zipEntry(ws, f.abs, zipName, offset, readFile);
        offset += rec.bytesWritten;
        entries.push(rec);
        doneBytes += f.size;
        // pct caps at 99 while entries are still being written -- 100 is reserved for AFTER the central
        // directory and EOCD are actually flushed to disk, so "100%" always means a complete, openable archive.
        const pct = Math.min(99, Math.round(100 * doneBytes / totalBytes));
        _prog = { step: "zip", label: STEP_LABELS.zip, ts: Date.now(), done: i + 1, total: files.length, pct, current: f.rel };
        if (pct >= lastPctLogged + 5 || i === files.length - 1) {
            lastPctLogged = pct;
            console.log("[zip] " + (i + 1) + "/" + files.length + " files (" + pct + "%) -- " + f.rel);
        }
    }

    const cdStart = offset;
    const cd = _zipCentralDirectory(entries);
    await new Promise((res, rej) => ws.write(cd, (e) => e ? rej(e) : res()));
    offset += cd.length;

    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(entries.length, 8);
    eocd.writeUInt16LE(entries.length, 10);
    eocd.writeUInt32LE(cd.length, 12);
    eocd.writeUInt32LE(cdStart, 16);
    await new Promise((res, rej) => ws.write(eocd, (e) => e ? rej(e) : res()));
    await new Promise((res, rej) => ws.end((e) => e ? rej(e) : res()));

    _prog = { step: "zip", label: STEP_LABELS.zip, ts: Date.now(), done: files.length, total: files.length, pct: 100 };
    console.log("[zip] " + files.length + "/" + files.length + " files (100%) -- done");
    return { ok: true, entries: entries.length };
}

// v4847 -- *** THE ARCHIVE IS WRITTEN BESIDE ITS NAME AND TAKES THE NAME ONLY WHEN IT IS WHOLE. *** _zip used to write
// straight to outZip, so a file that could not be read halfway through left a half-written archive at the very path the
// caller would publish -- and v4844 was published that way: packRelease printed FAILED and exited 1, the next command
// pasted after it uploaded C:\SweK_Engine_release\SweK_Engine_v4844.zip, 3,416,100 bytes, 534 local entries ending at
// an entry boundary, no central directory and no end record. Now the bytes go to "<outZip>.partial", the central
// directory, end record and normalisation all happen there, and only then is it renamed to outZip. On ANY failure the
// partial file is removed, so nothing is ever left at outZip by a run that did not finish. `opts.readFile` is the
// per-file reader, for tools/ship/zipWriter-selfcheck.mjs's failure fixture; every caller passes none.
function _zip(srcFolder, outZip, opts = {}) {
    const partial = outZip + ".partial";
    const drop = () => { try { fs.rmSync(partial, { force: true }); } catch {} };
    drop();
    return _zipTreeReal(srcFolder, partial, opts).then((z) => {
        if (!z.ok) { drop(); return z; }
        // EVERY archive is still normalised, unconditionally -- see the v4607 header above for why this call
        // has to stay even though this writer's own names are already forward-slash.
        const norm = normalizeZipSeparators(partial);
        if (!norm.ok) { drop(); return { ok: false, error: "packed, but the archive could not be normalised: " + norm.error }; }
        fs.renameSync(partial, outZip);
        return { ok: true, entries: norm.entries, separatorsFixed: norm.bytesFixed };
    }).catch((e) => { drop(); return { ok: false, error: String((e && e.message) || e) }; });
}

function _unzip(srcZip, destDir) {
    return new Promise((resolve) => {
        let cmd, args, opts = {};
        if (process.platform === "win32") {
            cmd = "powershell";
            args = ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `Expand-Archive -LiteralPath '${srcZip.replace(/'/g, "''")}' -DestinationPath '${destDir.replace(/'/g, "''")}' -Force`];
            opts = { windowsHide: true };
        } else {
            cmd = "unzip"; args = ["-q", "-o", srcZip, "-d", destDir];
        }
        let se = ""; let ch;
        try { ch = spawn(cmd, args, opts); } catch (e) { return resolve({ ok: false, error: String(e && e.message) }); }
        ch.stderr.on("data", d => se += d);
        ch.on("error", e => resolve({ ok: false, error: String(e && e.message) }));
        ch.on("close", code => resolve(code === 0 ? { ok: true } : { ok: false, error: (se.slice(0, 200) || ("unzip exit " + code)) }));
    });
}

async function makeGmailSafe(opts = {}) {
    const ver = engineVersion() || new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const folderName = "EngineProject_GmailSafe_" + ver;
    const dest = path.join(os.tmpdir(), folderName);
    _setProg("prepare");
    try { fs.rmSync(dest, { recursive: true, force: true }); } catch {}
    _setProg("safe");
    const copied = _copyTree(PROJECT_ROOT, dest, { others: true });
    const renamed = _renameBlocked(dest);

    let outDir = (opts.outDir || "").trim() || externalAssetsDir() || path.resolve(PROJECT_ROOT, "..");
    if (path.resolve(outDir).startsWith(path.resolve(PROJECT_ROOT) + path.sep)) outDir = path.resolve(PROJECT_ROOT, "..");
    try { fs.mkdirSync(outDir, { recursive: true }); } catch {}
    const outZip = path.join(outDir, folderName + ".zip");
    try { fs.rmSync(outZip, { force: true }); } catch {}

    _setProg("zip");
    const z = await _zip(dest, outZip);
    let bytes = 0; try { bytes = fs.statSync(outZip).size; } catch {}
    _setProg("clean");
    try { fs.rmSync(dest, { recursive: true, force: true }); } catch {}
    _setProg("done");
    if (!z.ok) return { ok: false, error: "zip failed: " + z.error, copied, renamed };
    return { ok: true, path: outZip, bytes, mb: +(bytes / 1048576).toFixed(1), copied, renamed, version: ver, outSource: opts.outDir ? "chosen" : (externalAssetsDir() ? "external-assets" : "parent") };
}

// v1567 — take an EXISTING engine .zip archive, extract it to temp, run the same Gmail-safe
// conversion (strip secrets + rename blocked extensions), zip into "My Documents" (overridable),
// then delete the extracted temp tree and the working copy. Lets you Gmail-safe an archived build
// without it being the live engine.
// v3907 -- THE INSTALLABLE BUILD, WHICH IS NOT THE GMAIL-SAFE ONE, AND publishEngineBuild WAS SHIPPING THE WRONG
// ONE. makeGmailSafe exists to get an engine THROUGH EMAIL: it renames every extension in BLOCKED, and BLOCKED
// contains "js" and "mjs" -- SO IT RENAMES EVERY JAVASCRIPT FILE IN THE TREE. That is correct for its own job and
// catastrophic as a release asset: main.js arrives as main.js.txt and nothing runs. It also names the zip
// EngineProject_GmailSafe_vNNNN.zip, which sysadminBridge's scanDownloads() CANNOT SEE -- its pattern needs the
// version to follow the prefix directly -- so the installer would ignore the file even if it were runnable.
//
// Nobody noticed because the publish path had never once been run: the repo had zero releases. THE BUG WAS
// REACHABLE ONLY BY DOING THE THING FOR THE FIRST TIME.
//
// This is the same copy, the same secret-skipping (SKIP_FILES holds github.json, gmail.json and the rest -- which
// matters far more for a PUBLIC release asset than for an email), and NO RENAMING. The folder and the zip are
// named <prefix>_vNNNN so the zip root, the asset picker and the Downloads scanner all agree.
async function makeInstallable(opts = {}) {
    const ver = engineVersion() || new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const prefix = (opts.prefix || "SweK_Engine").trim() || "SweK_Engine";
    const folderName = prefix + "_" + ver;
    const dest = path.join(os.tmpdir(), folderName);
    _setProg("prepare");
    try { fs.rmSync(dest, { recursive: true, force: true }); } catch {}
    const have = _repoFiles(PROJECT_ROOT), left = [], copied = have ? _copyTree(PROJECT_ROOT, dest, { have, left }) : _copyTree(PROJECT_ROOT, dest);   // what git has; an installed engine is no checkout and goes by the lists
    let outDir = (opts.outDir || "").trim() || externalAssetsDir() || path.resolve(PROJECT_ROOT, "..");
    if (path.resolve(outDir).startsWith(path.resolve(PROJECT_ROOT) + path.sep)) outDir = path.resolve(PROJECT_ROOT, "..");
    try { fs.mkdirSync(outDir, { recursive: true }); } catch {}
    const outZip = path.join(outDir, folderName + ".zip");
    try { fs.rmSync(outZip, { force: true }); } catch {}
    _setProg("zip");
    const z = await _zip(dest, outZip);
    let bytes = 0; try { bytes = fs.statSync(outZip).size; } catch {}
    _setProg("clean");
    try { fs.rmSync(dest, { recursive: true, force: true }); } catch {}
    _setProg("done");
    if (!z.ok) return { ok: false, error: "zip failed: " + z.error, copied };
    return { ok: true, path: outZip, bytes, mb: +(bytes / 1048576).toFixed(1), copied, renamed: 0, version: ver, root: folderName, fromGit: !!have, left };
}

async function makeGmailSafeFromZip(opts = {}) {
    const srcZip = String(opts.srcZip || "").trim();
    if (!srcZip) return { ok: false, error: "no source .zip selected" };
    if (!fs.existsSync(srcZip)) return { ok: false, error: "source zip not found: " + srcZip };
    if (!/\.zip$/i.test(srcZip)) return { ok: false, error: "pick a .zip archive" };

    const stamp = Date.now().toString(36);
    const exDir = path.join(os.tmpdir(), "_engine_gmailsafe_extract_" + stamp);
    try { fs.rmSync(exDir, { recursive: true, force: true }); } catch {}
    try { fs.mkdirSync(exDir, { recursive: true }); } catch {}
    _setProg("prepare");

    const ex = await _unzip(srcZip, exDir);
    if (!ex.ok) { try { fs.rmSync(exDir, { recursive: true, force: true }); } catch {} return { ok: false, error: "extract failed: " + ex.error }; }

    // find the project root inside the extraction (the EngineProject_* folder, or a sole top dir, else exDir)
    let projRoot = exDir;
    try {
        const top = fs.readdirSync(exDir, { withFileTypes: true }).filter(e => e.isDirectory());
        const eng = top.find(e => /^EngineProject_/i.test(e.name)) || (top.length === 1 ? top[0] : null);
        if (eng) projRoot = path.join(exDir, eng.name);
    } catch {}

    const baseName = path.basename(projRoot);
    const verMatch = baseName.match(/v\d+/i);
    const ver = verMatch ? verMatch[0] : (engineVersion() || new Date().toISOString().slice(0, 10).replace(/-/g, ""));
    const folderName = "EngineProject_GmailSafe_" + ver;

    const dest = path.join(os.tmpdir(), folderName);
    try { fs.rmSync(dest, { recursive: true, force: true }); } catch {}
    _setProg("safe");
    const copied = _copyTree(projRoot, dest);
    const renamed = _renameBlocked(dest);

    // default output: the user's "My Documents" (fallback: home), overridable via opts.outDir
    let outDir = String(opts.outDir || "").trim();
    if (!outDir) { const docs = path.join(os.homedir(), "Documents"); outDir = fs.existsSync(docs) ? docs : os.homedir(); }
    try { fs.mkdirSync(outDir, { recursive: true }); } catch {}
    const outZip = path.join(outDir, folderName + ".zip");
    try { fs.rmSync(outZip, { force: true }); } catch {}

    _setProg("zip");
    const z = await _zip(dest, outZip);
    let bytes = 0; try { bytes = fs.statSync(outZip).size; } catch {}

    // cleanup the extracted temp set + the working copy
    _setProg("clean");
    try { fs.rmSync(dest, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(exDir, { recursive: true, force: true }); } catch {}
    _setProg("done");

    if (!z.ok) return { ok: false, error: "zip failed: " + z.error, copied, renamed };
    return { ok: true, path: outZip, bytes, mb: +(bytes / 1048576).toFixed(1), copied, renamed, version: ver, srcZip, outDir };
}

// v3948 -- SKIP_DIRS and SKIP_FILES are EXPORTED so that a caller asking "would this path end up in a release?"
// can read the answer instead of retyping the rule. sharpBridge needs exactly that question: it writes Gaussian
// splats produced from research-licensed model weights, and a release zip is a redistribution. The first version
// of that check used "is it under PROJECT_ROOT" as a proxy and was WRONG IN THE SAFE DIRECTION-LOOKING WAY --
// it refused ai-bridge/asset_library, which is inside the project and skipped right here, so the bridge would
// have refused its own default destination. A proxy for the real rule is not the real rule.
// v4012 -- *** "SELF" NAMED A BUTTON, NOT WHAT IT SERVED. *** server.js's /self/zip route picked the
// HIGHEST-numbered SweK_Engine_vNNNN.zip (or legacy EngineProject_vNNN.zip, buildName's v2871 fix) sitting in
// the user's Downloads folder -- on the unstated assumption that whatever is currently running arrived there as
// a zip and that zip is still sitting where it landed. Both can be false at once: an install can happen by
// extraction, patch or in-place git pull with no zip left behind, or an older zip can simply be the only one
// still there after the newer one was moved or deleted post-install. Keith caught it directly: on a box whose
// own header read "running v3995", the download route served v3940 -- correctly named v3940 in the
// Content-Disposition, so the mismatch was never HIDDEN, only unnoticed next to a big "download" button beside
// a version number that reads as "get what this box is running". v2871 widened the FILENAME pattern and never
// touched the actual defect: nothing compared the candidate's version against the LIVE one, so "the biggest
// number found" and "what is running" were silently allowed to be two different claims.
//
// So the live version is read first, Downloads is searched for a zip matching THAT version EXACTLY -- not "the
// highest version present": a stale build that happens to be newer than some OTHER stale build is still stale
// -- and only when nothing there matches does this build one fresh via makeInstallable(), the same function
// githubBridge's release path already uses. The fast path (an already-current zip sitting in Downloads, the
// common case right after an update) costs nothing new; the guarantee is that what downloads now always
// matches what "running" says, never a best-effort search of a folder nothing here was watching.
//
// dlDir/liveVersion are overridable so a gate can drive this against a scratch directory and a fixed version
// rather than the real ~/Downloads and the real running engine -- the same reason makeInstallable takes opts.
//
// *** engineVersion() RETURNS "vNNNN" (WITH THE LETTER) AND parseBuildZip() RETURNS A BARE NUMBER -- CAUGHT
// BEFORE SHIPPING, NOT AFTER. *** A first draft compared them with `===` directly, which is never true: a
// string and a number are never triple-equal regardless of digits, so every Downloads zip would have silently
// missed the fast path and this would have rebuilt on EVERY download. Both are normalised to numbers here.
async function selfZipCandidate({ dlDir, liveVersion } = {}) {
    const liveRaw = liveVersion != null ? liveVersion : engineVersion();
    const liveNum = typeof liveRaw === "number" ? liveRaw : parseInt(String(liveRaw).replace(/^v/i, ""), 10);
    const home = os.homedir();
    const dir = dlDir || (home ? path.join(home, "Downloads") : null);
    let best = null;
    const seen = [];   // v4073 -- what WAS in the folder, so a miss can say more than "not found"
    if (dir) {
        let files = []; try { files = fs.readdirSync(dir); } catch {}
        for (const f of files) {
            const p2 = buildName.parseBuildZip(f);
            if (!p2) continue;
            seen.push(f);
            if (p2.version === liveNum) best = { path: path.join(dir, f), name: f, version: p2.version };
        }
    }
    if (best) return { ok: true, path: best.path, name: best.name, version: best.version, built: false };
    const built = await makeInstallable({});
    // v4073 -- *** THE ERROR SAID WHAT IT WANTED AND NEVER WHAT IT LOOKED AT. *** buildName-selfcheck asserted
    // that this 404 "names BOTH patterns", with the reason "'no zip found' without saying what it looked for is
    // how this went unnoticed for 143 versions" -- and it asserted it against server.js, where the message used
    // to live. v4012 moved the whole decision here and the check kept reading the old address, so it went red
    // on a refactor rather than on a regression. Re-pointed at this file in the same commit.
    //
    // AND THE LETTER OF IT WAS THE WRONG FIX ANYWAY. Since v4012 the FILENAME PATTERN IS NO LONGER THE
    // DISCRIMINATOR -- parseBuildZip accepts both spellings and the filter is on VERSION -- so naming the two
    // patterns would imply the patterns were why nothing matched when the reason is the number. What the
    // check's stated reason actually asks for is WHERE it looked and WHAT IT SAW, so that is what this says:
    // the directory, the accepted spellings (SweK_Engine_vNNNN.zip and legacy EngineProject_vNNN.zip), and the
    // build zips that were really sitting there. "I wanted v4073 and Downloads holds v4070" is a diagnosis; "no
    // zip found" is a shrug.
    const looked = "looked in " + (dir || "(no home directory)") + " for SweK_Engine_vNNNN.zip or legacy " +
        "EngineProject_vNNN.zip at v" + liveNum + "; " +
        (seen.length ? "found " + seen.length + " build zip(s) there, none at that version: " + seen.slice(0, 8).join(", ") +
            (seen.length > 8 ? ", ..." : "")
         : "no build zip of either name was there at all");
    if (!built.ok) return { ok: false, error: "no Downloads zip matches the running build (v" + liveNum + ") and building one fresh failed: " + built.error + " -- " + looked };
    return { ok: true, path: built.path, name: path.basename(built.path), version: built.version, built: true };
}

// v4019 -- _skipFile JOINS THE EXPORTS, AND THE REASON IS THE BUG IT ALREADY CAUSED ONCE, IMMEDIATELY.
// v3948 exported SKIP_DIRS and SKIP_FILES "so that a caller asking 'would this path end up in a release?'"
// could ask. tools/ship/artifactCensus.mjs is that caller -- and asking with the two SETS ALONE gave the wrong
// answer on its first run: 4797 files against the real copy's 4792. The sets are only half the rule. The other
// half is the five PATTERN skips in _skipFile (*.zip, petfbi-*.json, *-seen.json, ha-*.json), which a caller
// cannot see and would have to re-type -- and a re-typed rule is the second copy that never gets updated.
// Exporting the PREDICATE means there is one answer to "does this file ship", not two that agree today.
// v4607 -- _zip and _crc32 join the exports for the same reason _skipFile and normalizeZipSeparators already
// did: a gate that can only reach this file's behaviour through a full makeInstallable() run over the whole
// real tree is a slow gate that also cannot target one edge case (an empty file, a non-ASCII name, a file
// deflate doesn't shrink) without hoping the real tree happens to contain one today.
module.exports = { makeGmailSafe, makeGmailSafeFromZip, makeInstallable, outDirRefusal, selfZipCandidate, progress, engineVersion, externalAssetsDir, PROJECT_ROOT, SKIP_DIRS, SKIP_FILES, FSR_CACHE_BLOBS, _skipFile, _skipDir, _copyTree, _repoFiles, normalizeZipSeparators, _zip, _crc32 };
