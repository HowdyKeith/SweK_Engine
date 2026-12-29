// WebGLEngine/tools/ship/releaseWorkflow-selfcheck.mjs -- v3947
//
// Run: node tools/ship/releaseWorkflow-selfcheck.mjs
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// GATES .github/workflows/release.yml -- the CI release, which rig.html called "THE HIGHEST-VALUE ITEM ON THIS
// PAGE" and which did not exist: the repository had no .github/workflows directory at all.
//
// *** A RELEASE WORKFLOW IS THE WORST PLACE IN A REPOSITORY FOR A SECOND DECLARATION. *** The obvious way to
// build a zip in YAML is `zip -r` with an exclude list written inline. packagerBridge.js ALREADY declares that
// list -- SKIP_FILES holds github.json, gmail.json, twitch-eventsub.json and thirteen more -- and a YAML copy
// that drifted by one line would publish a credential to a public downloads page. Quietly, because a zip that
// is slightly too big looks exactly like a zip. So the property this file defends is not "the workflow works",
// it is THE WORKFLOW OWNS NO OPINION ABOUT WHAT IS IN A RELEASE.
//
// AND IT IS CHECKED ON COMMENT-STRIPPED TEXT, because this workflow's comments discuss `zip -r` at length while
// explaining why it does not use one -- a raw-source check would read the explanation as the offence. That trap
// has been hit twice in this tree by gates written in the same session that named it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require_ = createRequire(import.meta.url);

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ROOT = path.resolve(ENG, "..");
const WF = path.join(ROOT, ".github", "workflows", "release.yml");

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("releaseWorkflow-selfcheck -- the CI release, and the one opinion it must not hold\n");

if (!fs.existsSync(WF)) {
    ok("!! .github/workflows/release.yml exists", false, "the rig entry that asked for this is still open");
    console.log("\nreleaseWorkflow-selfcheck: 1 FAILED");
    process.exit(1);
}
const raw = fs.readFileSync(WF, "utf8");
// comments stripped: the prose here argues ABOUT zip -r, and a check reading raw text would fire on the argument
const code = raw.split(/\r?\n/).filter((l) => !/^\s*#/.test(l)).join("\n");

// ---- 1. IT OWNS NO OPINION ABOUT WHAT IS IN A RELEASE ------------------------------------------------------
{
    console.log("1. *** THE EXCLUDE LIST LIVES IN ONE PLACE, AND IT IS NOT THIS FILE ***");
    // v4070 -- THIS USED TO ASSERT THAT CI CALLED packRelease, SO CI AND THE BUTTON COULD NOT DIVERGE. CI does
    // not pack at all now: it takes the PUBLISHED archive, so there is no second build to diverge FROM, which
    // is a stronger form of the same property than agreeing with the packer ever was.
    ok("!! *** CI PACKS NOTHING -- IT VERIFIES THE ARCHIVE THE PUBLIC ACTUALLY DOWNLOADS ***",
        !/packRelease\.mjs/.test(code) && /gh release download/.test(code),
        "a zip CI built is a zip with no users: since v4068 the rig publishes, so vetting CI's own copy proved " +
        "something about a file nobody would ever fetch while the released one was checked by nothing");
    ok("!! ...and does NOT roll its own archive",
        !/\bzip\s+-r/.test(code) && !/Compress-Archive/.test(code) && !/tar\s+-c/.test(code),
        "*** THE FAILURE MODE OF A DRIFTED COPY IS PUBLISHING A CREDENTIAL, NOT A BROKEN BUILD. *** A second " +
        "exclude list would go stale the first time SKIP_FILES gained a name, and an over-full zip looks " +
        "exactly like a zip to everybody downstream.");
    const pack = fs.readFileSync(path.join(ENG, "tools", "ship", "packRelease.mjs"), "utf8");
    const packCode = pack.split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join("\n");
    ok("!! ...and the CLI it calls holds no packing logic either, or the problem just moved one file along",
        /makeInstallable/.test(packCode) && !/\bzip\s+-r/.test(packCode) && !/SKIP_FILES\s*=/.test(packCode),
        "it resolves the bridge and calls it; a wrapper that re-listed the skips would be the same defect " +
        "wearing a .mjs extension");
}

// ---- 2. A TAG THAT DISAGREES WITH THE TREE IS REFUSED ------------------------------------------------------
{
    console.log("\n2. *** THE MISLABELED BUILD, REFUSED WHERE IT IS STILL CHEAP ***");
    ok("!! the tag is compared against ENGINE_VERSION",
        /engineVersion\(\)/.test(code) && /GITHUB_REF_NAME|ref_name/.test(code),
        "the tag is what everybody downloads BY, so a tag saying one thing while main.js says another ships a " +
        "build under a name that is not its own -- the exact failure the ship ritual was written for");
    ok("!! ...and the mismatch EXITS rather than warning",
        /the published build is mislabeled/.test(code) && /exit 1/.test(code),
        "a warning in a log nobody reads after the release is already published is not a gate");
    ok("!! ...and a tree with no marker at all is refused too, not defaulted",
        /no ENGINE_VERSION marker/.test(code) && /exit 2/.test(code),
        "defaulting to a date, which the packer does for its own reasons, would name a release after a day " +
        "instead of a build");
    ok("the version is READ from the packer rather than parsed again in YAML",
        !/ENGINE_VERSION\s*=\s*\\?"/.test(code.replace(/engineVersion\(\)/g, "")),
        "a second regex over main.js in a shell one-liner is how the two readings start disagreeing");
}

// ---- 3. THE REPO'S OWN SHIP GATE RUNS, AND THE SECRET CHECK IS DERIVED ------------------------------------
{
    console.log("\n3. THE HARD-FAIL GATE IS THE ONE THE TREE ALREADY OWNS");
    ok("!! verify_zip.py runs against the built artifact",
        /verify_zip\.py/.test(code),
        "mislabeled build, nested project root and an implausible size -- the three the ship-ritual skill names");
    const vz = path.join(ROOT, "agent-skills", "ship-ritual", "scripts", "verify_zip.py");
    ok("!! ...and the script it names is actually there",
        fs.existsSync(vz),
        "*** A WORKFLOW POINTING AT A MOVED SCRIPT FAILS ONLY WHEN SOMEBODY CUTS A RELEASE, *** which is the " +
        "worst moment to discover it -- the same argument rigJobs-selfcheck makes about a page a person acts on");
    ok("!! the credential sweep DERIVES its names from SKIP_FILES",
        /SKIP_FILES/.test(code) && /packagerBridge\.js/.test(code),
        "a hand-typed list of secret filenames in YAML is the second declaration this whole file is about, and " +
        "the one whose drift cannot be taken back once a release is public");
    ok("!! ...and refuses to pass VACUOUSLY if that list ever reads empty",
        /refusing to pass vacuously/.test(code),
        "*** AN EMPTY LIST MAKES A LOOP OVER IT SUCCEED. *** A regex that stops matching -- because somebody " +
        "reformatted SKIP_FILES -- would turn this from a check into a green tick, which is worse than not " +
        "having it, because it would be trusted.");
}

// ---- 4. THE ARTIFACT IS OPENED SOMEWHERE OTHER THAN WHERE IT WAS BUILT --------------------------------------
{
    console.log("\n4. BUILD ONCE, OPEN IT ELSEWHERE -- the half of the matrix idea this project can use");
    const winVerify = /windows-latest/.test(code);
    ok("!! the built zip is unpacked and exercised on ubuntu, macOS AND Windows",
        /ubuntu-latest/.test(code) && /macos-latest/.test(code) && winVerify,
        "*** rig.html's complaint was 'you hand-carry a zip to a house in another town' -- which is a build that " +
        "has never been opened anywhere else. *** Vizza's six artifacts exist because six platforms need six " +
        "BINARIES; this engine ships one platform-independent zip, so six builds would be six identical files " +
        "and a number that looks like coverage. Verifying the ONE artifact on three OSes tests what " +
        "hand-carrying never did.");
    ok("!! ...and Windows is in that list on purpose",
        winVerify,
        "the tree's recurring platform bug is path handling that only fails on Windows -- todo-selfcheck and " +
        "webgpuProbe both shipped POSIX-shell assumptions this year, and the ritual has a 'Windows path law'");
    ok("...and the smoke test makes the tree ANSWER rather than checking the file arrived",
        /shipRitual\.mjs/.test(code),
        "shipRitual reads version markers, walks the gate tree and rebuilds nothing -- an unzip that only " +
        "checked the byte count would pass on a truncated archive");
    ok("!! ...and the markers are re-read AFTER the round trip through zip",
        /brainBuild\(/.test(code) && /markers disagree after unpack/.test(code),   // 2026-12-27: by the tree's own reader; section 8 runs it
        "the two markers are a deliberate cross-check; confirming they still agree in the SHIPPED copy is a " +
        "different claim from confirming it in the tree that built it");
}

// ---- 5. PUBLISHING IS THE NARROW PATH ---------------------------------------------------------------------
{
    console.log("\n5. *** PUBLISHING IS THE RIG'S JOB, AND THIS WORKFLOW MUST NOT TAKE IT BACK ***");
    // v4068 -- THIS SECTION USED TO GRADE THE PUBLISH STEP'S CONDITIONS, AND THE PUBLISH STEP IS GONE. It is
    // re-pointed rather than deleted, because what replaced it is a REAL invariant with a measured history
    // behind it: every run of this workflow since it was written -- ten, v3958 through v4067 -- died on
    // `gh release create` with "a release with the same tag name already exists", because the rig publishes
    // first and its tag push is what STARTS this workflow (v4067: release at 17:13:34Z, run at 17:13:36Z).
    // Re-adding a publish step would resurrect a job that has never once succeeded.
    //
    // AND THE OBVIOUS REPAIR IS THE DANGEROUS ONE, WHICH IS WHY --clobber IS NAMED HERE RATHER THAN LEFT TO
    // JUDGEMENT: the zip is not byte-reproducible across machines (the same commit dbc0855 packed to
    // 26,775,683 bytes on the runner, 27,424,068 on the rig, 27,766,762 in a third checkout), so an upload
    // over the rig's asset would silently replace a verified, already-downloaded artifact with a different one.
    ok("!! the workflow does NOT create or upload a release -- the rig is the publisher",
        !/gh\s+release\s+(create|upload|edit|delete)/.test(code),
        "ten straight red runs came from racing a publisher that had already finished. Build and verify are " +
        "what this workflow is for and what has always passed");
    ok("!! *** AND IF PUBLISHING EVER COMES BACK, IT MAY NOT CLOBBER *** -- --clobber is refused outright",
        !/--clobber/.test(code),
        "the zip is not byte-reproducible across machines, so overwriting the rig's asset would replace a " +
        "verified build with a differently-assembled one, under a release somebody had already downloaded. " +
        "A publisher that overwrites a good artifact to make its own log go green is worse than a red X");
    ok("!! the token asks for READ and nothing more, now that nothing writes",
        /permissions:/.test(code) && /contents:\s*read/.test(code) && !/contents:\s*write/.test(code) &&
        !/secrets\.[A-Z_]*(PAT|TOKEN)/.test(code.replace(/github\.token/g, "")),
        "least privilege is checkable here: the token's reach should end where the job's work does, and no " +
        "personal access token is referenced either");
    ok("!! no input is declared that nothing reads -- the dry_run flag that lied is gone",
        !/dry_run/.test(code),
        "dry_run was declared 'Build and verify, but publish nothing' and referenced NOWHERE: publish already " +
        "gated on push+tag, which is false for a manual run, so the button was a dry run whether the toggle " +
        "said true or false. A control that reads as a choice and is wired to nothing is worse than no control");
    ok("...and the cross-OS verify gates on the fetch, so all three open THE PUBLISHED bytes",
        /needs:\s*fetch/.test(code) && !/needs:\s*build/.test(code),
        "the archive is downloaded ONCE and handed to the matrix: re-downloading per job would let a mid-run " +
        "re-upload split the three, and packing per job would have them opening three different zips");
}

// ---- 6. THE PUBLISHED ARCHIVE IS TAKEN CAREFULLY, NOT ASSUMED --------------------------------------------
{
    console.log("\n6. *** VERIFYING THE PUBLISHED ARCHIVE MEANS WAITING FOR IT AND DISTRUSTING IT ***");
    // v4070 -- fetching what the rig published introduces three states that packing your own never had: the
    // asset may not exist YET, may never exist, and may be half-uploaded. Each is checked, because each fails
    // differently and only one of them is a real problem with the release.
    ok("!! the asset is WAITED for rather than read once -- the race is real and measured",
        /for i in \$\(seq 1 \d+\)/.test(code) && /sleep \d+/.test(code),
        "the rig pushes the tag AS PART of publishing, so this workflow starts while the upload is still " +
        "finishing: on v4067 the run began at 17:13:36Z against an asset whose updated_at was 17:13:37Z. " +
        "Reading once and failing would be a flake generator");
    ok("!! ...and the wait is BOUNDED, so a release that never got a build fails loudly instead of hanging",
        /carries no \.zip after/.test(code) && /exit 1/.test(code),
        "'the rig did not publish' is a real finding about the release -- an unbounded wait would turn it into " +
        "a job that never reports");
    ok("!! *** A PARTIAL UPLOAD IS DISPROVED WITH unzip -t, NOT WITH A SIZE CHECK ***",
        /unzip -t/.test(code) && /not a complete zip/.test(code),
        "an asset that EXISTS and a COMPLETE archive are different facts, and a size check passes a truncated " +
        "one. Driven against a deliberately truncated zip before shipping: caught, exit 1");
    ok("!! the credential sweep and the ship gate both read the DOWNLOADED archive, not a packed one",
        /unzip -Z1 "\$ZIP"/.test(code) && /dl\/\$\{\{ steps\.get\.outputs\.zipname \}\}/.test(code),
        "*** THIS IS THE GAP v4070 CLOSED. *** The sweep's own note calls it the one claim whose failure cannot " +
        "be taken back once a release is public -- and it was reading a file CI packed itself. If the rig's " +
        "packer ever drifted from SKIP_FILES, CI would have gone green while the public archive carried the secret");
    ok("...and the token still asks only for read, since downloading a public release needs nothing more",
        /contents:\s*read/.test(code) && !/contents:\s*write/.test(code),
        "fetching an asset is a read; the reach did not have to grow to gain the coverage");
}

// ---- 7. THE ARCHIVE THE RIG ACTUALLY PRODUCES IS SPEC-CONFORMANT ------------------------------------------
{
    console.log("\n7. *** BACKSLASH SEPARATORS: THE DEFECT v4070's OWN CHANGE FOUND ON ITS FIRST RUN ***");
    // PowerShell's Compress-Archive -- the win32 branch of packagerBridge._zip -- writes BACKSLASH separators,
    // against APPNOTE 4.4.17.1 ("All slashes MUST be forward slashes '/'"). Measured on the published
    // SweK_Engine_v4070.zip: 4910 entries, 4910 with a backslash, zero with a forward slash. Info-ZIP's unzip
    // warns and repairs, which is why it never showed on the rig; Python's zipfile does not, which is how
    // verify_zip.py found it the moment v4070 pointed CI at the PUBLISHED archive instead of a local copy.
    const { normalizeZipSeparators } = require_(path.join(ENG, "ai-bridge", "packagerBridge.js"));
    ok("!! the packer exports a separator normaliser at all", typeof normalizeZipSeparators === "function");

    // A REAL zip, built here with a backslash name, so this drives the function rather than reading it.
    const nm = Buffer.from("Pack_v1\\sub\\a.txt", "latin1"), data = Buffer.from("hi");
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0, 8);
    lh.writeUInt32LE(0xDEADBEEF, 14); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nm.length, 26);
    const cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0, 10); cd.writeUInt32LE(0xDEADBEEF, 16); cd.writeUInt32LE(data.length, 20);
    cd.writeUInt32LE(data.length, 24); cd.writeUInt16LE(nm.length, 28); cd.writeUInt32LE(0, 42);
    const cdStart = lh.length + nm.length + data.length;
    const eo = Buffer.alloc(22); eo.writeUInt32LE(0x06054b50, 0); eo.writeUInt16LE(1, 8); eo.writeUInt16LE(1, 10);
    eo.writeUInt32LE(cd.length + nm.length, 12); eo.writeUInt32LE(cdStart, 16);
    const zipPath = path.join(os.tmpdir(), "swek-sep-gate-" + process.pid + ".zip");
    fs.writeFileSync(zipPath, Buffer.concat([lh, nm, data, cd, nm, eo]));

    const before = fs.readFileSync(zipPath);
    const r = normalizeZipSeparators(zipPath);
    const after = fs.readFileSync(zipPath);
    ok("!! it rewrites BOTH copies of the name -- the central directory's and the local header's",
        r.ok && r.entries === 1 && r.bytesFixed === 4,
        "two backslashes, stored twice = 4 bytes. A reader may consult either copy, so fixing one would leave " +
        "the archive disagreeing with itself: " + JSON.stringify(r));
    ok("!! ...and NOTHING BUT THOSE BYTES MOVES -- same length, same CRC, same offsets",
        after.length === before.length &&
        after.readUInt32LE(cdStart + 16) === 0xDEADBEEF &&      // the CRC field, untouched
        after.readUInt32LE(cdStart + 42) === 0,                 // the local-header offset, untouched
        "*** THIS IS WHY THE REPAIR IS SAFE: '\\' and '/' are both ONE BYTE. *** Rewriting names in place " +
        "changes no size, no offset and no checksum, so the archive is structurally identical afterwards -- " +
        "which a re-pack could never promise");
    const names = after.slice(cdStart + 46, cdStart + 46 + nm.length).toString("latin1");
    ok("!! the stored name is a real path now",
        names === "Pack_v1/sub/a.txt" && !names.includes("\\"),
        "stored as: " + names);
    ok("!! ...and a second pass is a NO-OP, so an already-clean archive is never rewritten",
        normalizeZipSeparators(zipPath).bytesFixed === 0,
        "`zip -rq` on Linux already writes forward slashes, so this must cost nothing there -- and it means a " +
        "future packer change cannot silently reintroduce the defect either");
    try { fs.unlinkSync(zipPath); } catch {}

    const pb = fs.readFileSync(path.join(ENG, "ai-bridge", "packagerBridge.js"), "utf8");
    const pbCode = pb.split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join("\n");
    // v4847: _zip writes "<outZip>.partial" and renames it to outZip only once the archive is whole (zipWriter-selfcheck
    // section 5), so the call normalises `partial` -- the same archive, before it takes its name. Either name passes; a
    // platform test in front of the call still fails, which is what this row is for.
    ok("!! and _zip calls it on EVERY archive, not only the Windows one",
        /normalizeZipSeparators\((outZip|partial)\)/.test(pbCode) && !/win32[\s\S]{0,80}normalizeZipSeparators/.test(pbCode),
        "gating it behind a platform test would leave the defect one packer-swap away from returning");
}

// v4824 -- THE CLI REFUSES AN OUTPUT FOLDER THE PACKER WOULD NOT HONOUR, BEFORE IT BUILDS. On the rig at v4823,
// `--out ..\release` from WebGLEngine resolved inside C:\SweK_src; makeInstallable swapped it, silently, for the
// project's parent -- the drive root -- and died on EPERM. SABOTAGES, each restored: outDirRefusal's inside-test
// dropped (RED: rows 1 and 4); the drive-root test dropped (RED: row 2); packRelease's call to it removed (RED: row 4).
console.log("\n*** v4824 -- packRelease REFUSES A FOLDER IT WOULD NOT USE ***");
{
    const { execFileSync } = await import("node:child_process");
    const pk = require_(path.join(ENG, "ai-bridge", "packagerBridge.js"));
    const proj = path.resolve(os.tmpdir(), "swek_proj_fixture");
    const inside = pk.outDirRefusal(path.join(proj, "release"), { projectRoot: proj, external: "" });
    ok("!! a chosen folder INSIDE the project is refused, and the refusal names a folder outside it",
        !!inside && /INSIDE the project/.test(inside) && inside.includes(path.join(path.resolve(proj, ".."), "swek_proj_fixture_release")), inside || "(accepted)");
    const top = path.parse(proj).root + "SweK_src";
    const driveRoot = pk.outDirRefusal("", { projectRoot: top, external: "" });
    ok("!! ...and with no --out, a project at the top of a drive is refused rather than written to the drive root",
        !!driveRoot && /root of a drive/.test(driveRoot), driveRoot || "(accepted)");
    ok("  ...while a folder outside the project, and a default that is not a drive root, are accepted",
        pk.outDirRefusal(path.resolve(proj, "..", "elsewhere"), { projectRoot: proj, external: "" }) === null &&
        pk.outDirRefusal("", { projectRoot: proj, external: "" }) === null);
    let code = 0, err = "";
    try { execFileSync(process.execPath, [path.join(ENG, "tools", "ship", "packRelease.mjs"), "--out", path.join(ENG, "release_fixture")],
                       { cwd: ENG, stdio: ["ignore", "pipe", "pipe"], timeout: 60000 }); }
    catch (e) { code = e.status; err = String(e.stderr || ""); }
    ok("!! *** and the CLI exits 1 with that refusal BEFORE building anything ***",
        code === 1 && /REFUSED: --out .* is INSIDE the project/.test(err) && !fs.existsSync(path.join(ENG, "release_fixture")),
        "exit " + code + ": " + err.trim().slice(0, 160));
}

// 2026-12-27 -- THE STEP THAT OPENS THE BUILD IS RUN HERE, WORD FOR WORD. Every row above reads the workflow's text, and all of them were green while every release after v4487 ended red, 103 in a row: on Windows bash has no unzip, and
// everywhere else a pattern of the workflow's own took the first ENGINE_VERSION in main.js, an old note in a comment. So the script is taken out of the file and given a small build whose main.js begins with such a note.
console.log("\n8. *** THE UNPACK STEP, RUN ON A SMALL BUILD ***");
{
    const { spawnSync } = await import("node:child_process"), pk = require_(path.join(ENG, "ai-bridge", "packagerBridge.js"));
    const lines = raw.split(/\r?\n/), at = lines.findIndex((l) => /- name: Unpack and make the tree answer for itself/.test(l)), from = lines.findIndex((l, i) => i > at && /^\s*run: \|\s*$/.test(l)) + 1, deep = (lines[from] || "").match(/^\s*/)[0].length;
    let to = from; while (to < lines.length && (lines[to].trim() === "" || lines[to].match(/^\s*/)[0].length >= deep)) to++;
    const script = lines.slice(from, to).map((l) => l.slice(deep)).join("\n"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "swek-unpack-")), bin = path.join(dir, "bin"), said = {};
    const bash = spawnSync("bash", ["-c", "command -v env dirname"], { encoding: "utf8" }), can = !bash.error && bash.status === 0;
    ok("the step is found in the workflow, and it is a script of some length", at > 0 && script.split("\n").length > 8 && /unpacked build agrees/.test(script), script.split("\n").length + " lines");
    /** One small build: `live` is what its two files say, under old notes that say v4487. */
    const build = (name, live, brain = live) => { const top = path.join(dir, name, "SweK_Engine_v9001"), eng = path.join(top, "WebGLEngine"); fs.mkdirSync(path.join(eng, "tools", "ship"), { recursive: true }); fs.mkdirSync(path.join(eng, "brain"));
        const note = (k) => "// const " + k + " = \"v4487\";   // an old note\n"; fs.writeFileSync(path.join(eng, "main.js"), note("ENGINE_VERSION") + "const ENGINE_VERSION = \"" + live + "\";   // the live one\n");
        fs.writeFileSync(path.join(eng, "brain", "brain.js"), note("BRAIN_BUILD") + "const BRAIN_BUILD = \"" + brain + "\";\n" + note("BRAIN_BUILD")); fs.copyFileSync(path.join(ENG, "tools", "ship", "versionMarker.js"), path.join(eng, "tools", "ship", "versionMarker.js"));
        fs.writeFileSync(path.join(eng, "tools", "ship", "shipRitual.mjs"), "console.log('[ritual] looked');"); return top; };
    const run = async (name, top, env = {}) => { const cwd = path.join(dir, name), dl = path.join(cwd, "dl"); fs.mkdirSync(dl, { recursive: true }); const say = console.log; console.log = () => {}; try { await pk._zip(top, path.join(dl, "b.zip")); } finally { console.log = say; }
        const text = script.replaceAll("${{ needs.fetch.outputs.zipname }}", "b.zip").replaceAll("${{ needs.fetch.outputs.version }}", "v9001"), r = spawnSync("bash", ["--noprofile", "--norc", "-e", "-o", "pipefail", "-c", text], { cwd, encoding: "utf8", env: { ...process.env, ...env } });
        said[name] = (r.stdout + r.stderr).trim().split("\n").slice(-1)[0]; return r.status; };
    if (!can) console.log("  SKIP  there is no bash on this machine to run it with");
    else {
        ok("!! a good build passes: the live version is read, not the old note above it", await run("good", build("good", "v9001")) === 0 && /unpacked build agrees: v9001/.test(said.good), said.good);
        ok("!! ...and a build of another version is refused, by the version it really has", await run("other", build("other", "v9000")) === 1 && /unpacked tree says v9000/.test(said.other), said.other);
        ok("!! ...and one whose two files disagree", await run("two", build("two", "v9001", "v9000")) === 1 && /v9001 vs v9000/.test(said.two), said.two);
        // a machine without unzip: a PATH of our own that holds what the step needs and a 7z that does what 7z does with `x -y`
        const where = (c) => spawnSync("bash", ["-c", "command -v " + c], { encoding: "utf8" }).stdout.trim(), unzip = where("unzip");
        if (process.platform === "win32" || !unzip) console.log("  SKIP  the machine without unzip is made up out of links, which this one cannot do");
        else { fs.mkdirSync(bin); for (const c of ["bash", "env"]) fs.symlinkSync(where(c), path.join(bin, c)); fs.symlinkSync(process.execPath, path.join(bin, "node"));
            fs.writeFileSync(path.join(bin, "7z"), "#!" + where("bash") + "\n[ \"$1 $2\" = 'x -y' ] && [ -f \"$3\" ] && exec " + unzip + " -q \"$3\"\n", { mode: 0o755 });
            ok("!! *** where bash has no unzip, as on GitHub's Windows machine, it is unpacked all the same ***", await run("bare", build("bare", "v9001"), { PATH: bin }) === 0 && /unpacked build agrees: v9001/.test(said.bare), said.bare); }
    }
    ok("!! started by hand, where there is no tag, it takes the release of the version the tree says", /TAG:\s*\$\{\{\s*github\.ref_type == 'tag' && github\.ref_name \|\| steps\.ver\.outputs\.tree\s*\}\}/.test(code));
    fs.rmSync(dir, { recursive: true, force: true });
}

console.log(fails ? `\nreleaseWorkflow-selfcheck: ${fails} FAILED` : "\nreleaseWorkflow-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
// SABOTAGE LOG of section 8 (2026-12-27, one fault each in an overlay copy; the untouched control 0 red, 41 pass). 7 of 7 RED: the version read by a pattern of the workflow's own again, as it was (4 rows) | unzip alone, as it was (1) | 7z asked to list and not to unpack (1) |
//   a build of another version passes (1) | two files that disagree pass (1) | started by hand it looks for a release named after the branch (1) | the brain's version is not read (2).
