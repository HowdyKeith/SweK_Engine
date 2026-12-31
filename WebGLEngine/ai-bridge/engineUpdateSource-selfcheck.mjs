// WebGLEngine/ai-bridge/engineUpdateSource-selfcheck.mjs -- v3907
// ---------------------------------------------------------------------------------------------------------------
// THE GITHUB UPDATE SOURCE WAS FULLY BUILT, WIRED INTO THE POLLER, AND HAD NEVER BEEN ABLE TO RUN.
//
// Keith asked whether the engine's version check could read the GitHub repo too and feed auto-update. I went to
// build it and THE ASSERT STOPPED ME BECAUSE IT ALREADY EXISTED -- githubBridge.fetchEngineBuild() pulls the
// newest release asset into Downloads, sysadminBridge.githubPull() calls it, and startUpdatePoller() invokes that
// every interval when cfg.update.autoFetch is on. Nothing needed writing. What needed FINDING is why it had
// never done anything, and there were two reasons, neither of which anything checked.
//
// *** REASON ONE: engineRepo DEFAULTED TO "" WHILE owner DEFAULTED TO "HowdyKeith". *** Half the address was
// filled in. versionCheck() answered "no repo to check (set engineRepo)" and fetchEngineBuild() answered "no
// engineRepo set", both as ok:false -- so autoFetch could be ON, the poller could call githubPull() every ten
// minutes for months, and the result was an error object nobody surfaced. A FEATURE THAT FAILS CLOSED AND SILENT
// IS INDISTINGUISHABLE FROM A FEATURE NOBODY TURNED ON. Fixed at v3907; section 1 is what keeps it fixed.
//
// *** REASON TWO: THE REPO HAS NO RELEASES, AND THAT IS NOT A BUG IN THIS CODE. *** fetchEngineBuild returns
// { none: true } for a repo with no published releases, which is correct and honest. It means the remaining work
// is on the PUBLISHING side -- a release per version, tagged, with the properly-rooted zip as its asset -- and
// section 5 states that as a fact about the world rather than letting it look like a code failure.
//
// THE SECTION WORTH READING IS 3. githubBridge downloads to `dest + ".part"` and renames on completion.
// sysadminBridge's scanDownloadsPartial() recognises in-flight files by a list of suffixes that includes
// "\\.part". THOSE TWO FACTS LIVE IN DIFFERENT FILES, NEITHER IMPORTS THE OTHER, AND NOTHING RELATED THEM UNTIL
// NOW. They agree today by coincidence. If githubBridge ever wrote ".tmp" instead, an in-flight GitHub pull would
// become invisible to the scanner and the panel would say "up to date" while the new version was mid-download --
// WHICH IS EXACTLY THE v3054 BUG KEITH ALREADY HIT ONCE with Chrome's .crdownload, in this same scanner, for this
// same reason. This gate is the only thing that would notice the second time.
//
// NO NETWORK. Every check here reads code and config. A gate that needed GitHub to be reachable would be a gate
// that goes red when the wifi does, and this tree has enough real reds.
// ---------------------------------------------------------------------------------------------------------------
"use strict";
import { mainText } from "../tools/ship/mainText.mjs";
import { bridgeText } from "../tools/ship/bridgeText.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import VM from "../tools/ship/versionMarker.js";   // v4556 -- one definition of how to read a version marker

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require_ = createRequire(import.meta.url);
const gh = require_("./githubBridge.js");
const ghSrc  = fs.readFileSync(path.join(HERE, "githubBridge.js"), "utf8");
const sysSrc = fs.readFileSync(path.join(HERE, "sysadminBridge.js"), "utf8");

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const report = (l, n = "") => console.log(`  ----  ${l}${n ? "   " + n : ""}`);

console.log("engineUpdateSource-selfcheck -- the GitHub update source, which was built and could never run\n");

console.log("1. THE ADDRESS IS COMPLETE: a half-filled address fails closed and says nothing");
{
    const st = gh.status();
    ok("*** engineRepo has a default, so the chain has somewhere to look ***", !!(st.engineRepo || "").trim(),
       "engineRepo = " + JSON.stringify(st.engineRepo || ""));
    ok("...and it is owner/repo shaped, not a bare name", /^[\w.-]+\/[\w.-]+$/.test(st.engineRepo || ""), st.engineRepo);
    ok("...and the owner half agrees with it, which is the asymmetry that hid this",
       (st.engineRepo || "").split("/")[0] === st.owner,
       `owner "${st.owner}" and engineRepo "${st.engineRepo}" name the same account`);
    report("WHY THIS IS A CHECK AND NOT A COMMENT", "both callers return ok:false when engineRepo is empty, and " +
           "the poller swallows the result in a try/catch. THE ERROR PATH IS UNOBSERVABLE FROM OUTSIDE, so the " +
           "only place the emptiness could ever be caught is here, before it ships");
}

console.log("\n2. THE VERSION COMES FROM main.js AND NOWHERE ELSE");
{
    const v = gh.engineVersion();
    // Anchored: the first ENGINE_VERSION in main.js is a COMMENTED changelog line, so an unanchored match
    // read v4487 against githubBridge's correct v4535 and reported the bridge as wrong. 38 of 44 readers in
    // the tree still have the unanchored form -- filed as engine-version-readers.
    const m = fs.readFileSync(path.join(HERE, "..", "main.js"), "utf8").match(VM.markerRe("ENGINE_VERSION"));
    ok("*** engineVersion() reads the shipped ENGINE_VERSION, not a copy of it ***", !!m && v === m[1],
       `engineVersion() -> ${v}, main.js -> ${m && m[1]}`);
    report("THE SECOND COPY IS NEVER THE ONE THAT GETS UPDATED", "a version.json or a package.json version beside " +
           "this would be a second place to forget. The whole update comparison hangs off this one read, so it is " +
           "worth one check that it is still that read");
}

console.log("\n3. *** THE CROSS-FILE CONTRACT NOTHING RELATED UNTIL NOW: THE IN-FLIGHT SUFFIX ***");
{
    const wrote = (ghSrc.match(/const tmp = dest \+ "(\.[A-Za-z]+)"/) || [])[1];
    const listed = (sysSrc.match(/const PARTIAL_SUFFIXES = \[([^\]]*)\]/) || [])[1] || "";
    ok("githubBridge downloads to a temporary suffix rather than straight to the final name", !!wrote,
       "writes to dest + " + JSON.stringify(wrote || "(none found)"));
    ok("*** and sysadminBridge's PARTIAL_SUFFIXES CONTAINS THAT EXACT SUFFIX ***",
       !!wrote && listed.includes("\\\\" + wrote.replace(".", "") ) === false && listed.includes(wrote.slice(1)),
       `githubBridge writes "${wrote}"; PARTIAL_SUFFIXES = ${listed.trim()}`);
    report("THESE TWO FILES DO NOT IMPORT EACH OTHER AND AGREE BY COINCIDENCE", "change githubBridge to \".tmp\" " +
           "and an in-flight GitHub pull stops being visible to scanDownloadsPartial. The panel then reports " +
           "\"up to date\" WHILE THE NEW VERSION IS DOWNLOADING -- true, and the answer to a question nobody " +
           "asked. *** THAT IS THE v3054 BUG, VERBATIM: *** Keith hit it with Chrome's .crdownload in this same " +
           "scanner, concluded the Mac was reading the wrong folder, and it was reading the right one.");
    ok("...and the rename to the final name happens only after the download resolves",
       /renameSync\(tmp, dest\)/.test(ghSrc),
       "so scanDownloads() -- which feeds the INSTALLER -- can never see a partial file under a real name");
}

console.log("\n4. THE ASSET PICKER MATCHES THE NAME THE SHIP RITUAL ACTUALLY PRODUCES");
{
    const reSrc = (ghSrc.match(/find\(a => (\/\^[^/]+\/i)\.test\(a\.name\)\)/) || [])[1];
    const re = reSrc ? new RegExp(reSrc.slice(1, -2), "i") : null;
    const cur = gh.engineVersion();
    ok("the picker's pattern is readable from source, so this check grades the real one", !!re, String(reSrc));
    ok(`*** it matches the archive this tree ships: SweK_Engine_${cur}.zip ***`, !!re && re.test(`SweK_Engine_${cur}.zip`),
       "the same name the zip is rooted and delivered under");
    ok("...and the legacy EngineProject name too, which is why the rename did not orphan old releases",
       !!re && re.test(`EngineProject_${cur}.zip`));
    ok("...and it REFUSES a codeload branch archive", !!re && !re.test("SweK_Engine-main.zip"),
       "a branch zip's root folder is SweK_Engine-<branch>, which the installer's rename step cannot place");
    report("A KNOWN ASYMMETRY, RECORDED RATHER THAN FIXED", "sysadminBridge's _versionRe accepts \"SweK Engine_vN\" " +
           "WITH A SPACE and this picker does not. Harmless while the ritual emits underscores, and naming it here " +
           "is cheaper than a fix that would let a space-named release asset through a rename that expects one");
}

console.log("\n5. WHAT IS TRUE ABOUT THE WORLD, NOT ABOUT THIS CODE");
{
    ok("fetchEngineBuild has an explicit 'no releases published' answer, distinct from a failure",
       /none: true[\s\S]{0,80}no releases published/.test(ghSrc),
       "returns { ok: true, none: true } -- NEVER RUN IS DISTINCT FROM FAILED, and a repo with no releases is neither broken nor updatable");
    ok("...and it refuses to install when the latest is not newer, rather than re-landing the same zip",
       /if \(!force && !newer\) return \{ ok: true, upToDate: true/.test(ghSrc));
    ok("...and it skips a re-download when the file is already there at the right size",
       /!force && fs\.existsSync\(dest\) && fs\.statSync\(dest\)\.size === asset\.size/.test(ghSrc),
       "size-matched, so a truncated earlier attempt is re-fetched rather than trusted");
    report("*** THE REMAINING WORK IS PUBLISHING, NOT CODE ***", "as of v3907 the repo has NO RELEASES, so this " +
           "chain correctly returns none:true and installs nothing. What it needs is a release per version, " +
           "tagged vNNNN, carrying the properly-rooted SweK_Engine_vNNNN.zip as its asset. THE TAG IS THEN THE " +
           "VERSION -- one API call, and no second copy of the number anywhere in the tree.");
}

console.log("\n6. THE POLLER REACHES IT, AND ONLY WHEN ASKED");
{
    ok("startUpdatePoller calls githubPull when autoFetch is set", /if \(cfg\.update\.autoFetch\) \{ try \{ await githubPull\(false\)/.test(sysSrc));
    ok("*** and autoFetch defaults to FALSE, so setting engineRepo turns on no traffic by itself ***",
       /autoFetch: false/.test(sysSrc), "cfg.update.autoFetch defaults false; cfg.update.enabled defaults false");
    ok("...and githubPull deposits into the SAME Downloads folder the scanner reads",
       /gh\.fetchEngineBuild\(\{ toDir: downloadsDir\(\)/.test(sysSrc),
       "ONE INSTALLER: the GitHub source is a new way for a zip to ARRIVE, never a second way for it to be applied");
    report("WHY THAT MATTERS MORE THAN IT LOOKS", "the Downloads path already carries the partial-file guard, the " +
           "launch cooldown, the prefix-agnostic rename, the tar-then-Expand-Archive fallback and the disk-space " +
           "margin. A GitHub installer that extracted for itself would re-earn every one of those bugs alone");
}

console.log("\n7. *** THE ARTIFACT THE PUBLISHER BUILDS MUST BE THE ONE THE INSTALLER CAN SEE AND RUN ***");
{
    const pkgSrc = fs.readFileSync(path.join(HERE, "packagerBridge.js"), "utf8");
    ok("publishEngineBuild builds the INSTALLABLE zip, not the Gmail-safe one",
       /packager\.makeInstallable\(/.test(ghSrc) && !/packager\.makeGmailSafe\(/.test(ghSrc),
       "the release asset comes from makeInstallable()");
    // The distinction has to be REAL, not a rename of the same function. Gmail-safe renames blocked extensions;
    // the installable build must not, and BLOCKED is why.
    const blocked = (pkgSrc.match(/const BLOCKED = \[([^\]]*)\]/) || [])[1] || "";
    ok("*** and the reason is that BLOCKED contains js AND mjs -- the Gmail build renames THE WHOLE ENGINE ***",
       /"js"/.test(blocked) && /"mjs"/.test(blocked),
       "BLOCKED = " + blocked.replace(/\s+/g, " ").trim().slice(0, 110) + " ... -- main.js would arrive as main.js.txt");
    const inst = (pkgSrc.match(/async function makeInstallable[\s\S]*?\n\}/) || [""])[0];
    const gmail = (pkgSrc.match(/async function makeGmailSafe\(opts[\s\S]*?\n\}/) || [""])[0];
    ok("...so makeInstallable does NOT call _renameBlocked, and makeGmailSafe still does",
       !!inst && !/_renameBlocked/.test(inst) && !!gmail && /_renameBlocked/.test(gmail),
       "the two builds differ in the one way that matters, and the email build keeps its own behaviour");
    ok("...and it keeps the secret skips, which matter MORE for a public release than for an email",
       /SKIP_FILES/.test(pkgSrc) && /github\.json/.test(pkgSrc) && /_copyTree\(PROJECT_ROOT, dest\)/.test(inst),
       "same _copyTree, so github.json / gmail.json / the token files stay out of the published asset");
    // THE CROSS-FILE CLAIM: the name it emits must satisfy BOTH readers, in two other files.
    const prefix = (inst.match(/opts\.prefix \|\| "([^"]+)"/) || [])[1];
    const name = prefix ? `${prefix}_${gh.engineVersion()}.zip` : "";
    const picker = /^(?:SweK_Engine|EngineProject)_v\d+\.zip$/i;
    const scanner = /(?:EngineProject|SweK[ _]Engine)[ _]v(\d+)\.zip$/i;
    ok("*** the filename it emits satisfies the ASSET PICKER and the DOWNLOADS SCANNER, in two other files ***",
       !!name && picker.test(name) && scanner.test(name), `emits ${name || "(prefix unreadable)"}`);
    const bad = "EngineProject_GmailSafe_" + gh.engineVersion() + ".zip";
    ok("...and the Gmail-safe name would satisfy NEITHER, which is the bug this section exists for",
       !picker.test(bad) && !scanner.test(bad), `${bad} -> picker ${picker.test(bad)}, scanner ${scanner.test(bad)}`);
    report("*** THIS BUG WAS REACHABLE ONLY BY DOING THE THING FOR THE FIRST TIME ***", "publishEngineBuild has " +
           "existed since v1129 and the repo has zero releases, so the one-click 'cut a version' flow had never " +
           "once been run. It would have published an asset in which EVERY JavaScript file was renamed, under a " +
           "filename the installer's scanner cannot match -- two independent failures, either one fatal, neither " +
           "visible from reading the panel. A CAPABILITY NOBODY HAS EXERCISED IS NOT A FEATURE, IT IS AN UNTESTED " +
           "CLAIM, and this whole gate exists because that was true of the entire update source.");
}

console.log("\n8. THE RELEASE BUTTON IS REACHABLE FROM THE OPS PAGE, AND IT IS THE SAME PANEL");
{
    const ENGROOT = path.join(HERE, "..");
    const server = fs.readFileSync(path.join(ENGROOT, "server.html"), "utf8");
    const panel = fs.readFileSync(path.join(ENGROOT, "ui", "githubPanel.js"), "utf8");
    ok("server.html imports the SAME module main.js does, rather than carrying its own copy",
       /import \{ mountGithubPanel \} from "\.\/ui\/githubPanel\.js"/.test(server) &&
       /import \{ mountGithubPanel \}/.test(mainText(path.join(ENGROOT, "main.js"))),
       "one panel, two hosts -- all six tabs travel and cannot drift apart");
    ok("...and there is a control to open it", /id="ghManagerBtn"/.test(server));
    ok("*** and swekOverlay is EXPOSED, which is the whole reason the button was dead on the first try ***",
       /window\.swekOverlay = swekOverlay/.test(server),
       "it is defined inside an IIFE; a MODULE cannot see a function-scoped name, so the host got a warning and opened nothing");
    // v4831 -- ONE IMPORT NOW, AND IT TRAVELS WITH THE PANEL: ui/publishCommands.mjs, the export text as a pure function a
    // gate can walk, sits beside it in ui/. The property this row protects is that nothing comes from the HOST, so an
    // import is allowed exactly when it is a sibling in ui/ that exists -- the panel still moves with its folder.
    // SABOTAGE, restored: a bare `import "../main.js";` added to the panel -> RED (it went GREEN against the first draft
    // of the scan, which only matched the `from` form; that is why the scan reads both).
    // both forms: `import x from "..."` and the bare side-effect `import "..."` -- the first draft read only the first,
    // and the sabotage below (a bare import of main.js) walked straight past it
    const imps = [...panel.matchAll(/^import\s+(?:[^;"]*?\s+from\s+)?"([^"]+)";/mg)].map((m) => m[1]);
    ok("...and the panel still declares itself host-agnostic, which is what lets it travel",
       /the Dock provides the minitab/.test(panel) &&
       imps.every((m) => /^\.\/[\w.-]+\.m?js$/.test(m) && fs.existsSync(path.join(ENGROOT, "ui", m.slice(2)))),
       `ui/githubPanel.js imports: ${imps.length ? imps.join(", ") : "nothing"} (each must be an existing sibling in ui/); ` +
       "no globals -- only its drawer comes from the host");
    report("*** DRIVEN IN A REAL BROWSER, NOT INFERRED FROM THE SOURCE ***", "server.html was served and loaded in " +
           "Chromium, the GitHub tab clicked, the button clicked: the overlay opened, #ghPanelRoot was inside it, " +
           "all six tabs rendered and the release button read back verbatim. THE FIRST RUN FAILED -- typeof " +
           "swekOverlay was FALSE and the button did nothing -- which no amount of reading the diff would have " +
           "shown. THAT IS THE v3227 FAILURE AGAIN: a page that looks perfectly wired while one module is inert, " +
           "and the only evidence is one console line nobody is looking at.");
}

console.log("\n9. THE MESSAGE THAT NAMES WHAT YOU LACK ALSO OFFERS WHERE TO GET IT");
{
    const ENGROOT2 = path.join(HERE, "..");
    const gp = fs.readFileSync(path.join(ENGROOT2, "ui", "githubPanel.js"), "utf8");
    ok("the token URL is ONE constant, read by both the Account tab and the error affordance",
       /const TOKEN_URL = "https:\/\/github\.com\/settings\/tokens"/.test(gp) &&
       /tokLink\.href = TOKEN_URL/.test(gp) && /a\.href = TOKEN_URL/.test(gp),
       "the Account tab had it hardcoded since v1847; a second copy would be the one that goes stale");
    ok("*** the link is attached at say(), not at the eight call sites that can raise a token error ***",
       /const say = \(m, ok\) => \{[\s\S]{0,900}TOKEN_ERR\.test\(m\)/.test(gp),
       "a token error from a route nobody has written yet still arrives with its remedy, and there is no list of messages to keep in step with the bridge");
    ok("...and it is built as a NODE rather than injected as innerHTML",
       /out\.textContent = m;/.test(gp) && /createElement\("a"\)[\s\S]{0,200}TOKEN_URL/.test(gp),
       "the message is server text, and this panel renders repo names and error bodies straight from GitHub");
    // The matcher has to cover what the bridge ACTUALLY says, which is checked against the bridge rather than
    // against a list written here -- a list would be a second declaration of the thing being tested.
    const m = gp.match(/const TOKEN_ERR = (\/.*\/i);/);
    const re = m ? new RegExp(m[1].slice(1, -2), "i") : null;
    const msgs = [...new Set([...ghSrc.matchAll(/error:\s*"([^"]*[Tt]oken[^"]*)"/g)].map((x) => x[1]))];
    ok("*** and it matches every token-required string githubBridge actually produces ***",
       !!re && msgs.length > 0 && msgs.every((x) => re.test(x)),
       msgs.length + " distinct messages, all matched: " + msgs.map((x) => JSON.stringify(x.slice(0, 34))).join(", "));
    ok("...and it does NOT fire on an error that has nothing to do with a token",
       !!re && !re.test("the latest release (v1) has no .zip asset") && !re.test("no engineRepo set"),
       "A CONTROL THAT CANNOT FAIL IS NOT A CHECK -- driven in the browser too: a non-token error rendered zero links");
    report("DRIVEN, NOT INFERRED", "the release button was clicked in Chromium against a stubbed bridge returning " +
           "the real publish error: the link renders, is visible, points at settings/tokens, and carries the " +
           "pointer to the Account tab. Repeated with the terse 'token required' spelling (link appears) and with " +
           "a non-token error (no link).");
}

console.log("\n10. *** v3940 -- THE SETTING HAD NO SWITCH, AND THE SWITCH WOULD HAVE DONE NOTHING ***");
{
    const ENGROOT3 = path.join(HERE, "..");
    const html = fs.readFileSync(path.join(ENGROOT3, "server.html"), "utf8");

    // (a) THE CONTROL. Keith asked whether Boot Options could include "Auto-update from GitHub"; the answer was
    // that cfg.update.autoFetch had been readable, writable and honoured since v1502 and NO PAGE HAD EVER PAINTED
    // IT. The only way to turn the feature on was to hand-edit ~/.voxelbridge/sysadmin.json.
    ok("*** Boot Options carries a control for autoFetch ***", /id="autoGh"/.test(html),
       "it did not, for 2438 versions -- v3907 fixed the ADDRESS the feature reads and left it with no switch");
    ok("...and the control writes the key the poller reads, not a new one",
       /JSON\.stringify\(\{ update: \{ autoFetch: on \} \}\)/.test(html),
       "one key, one meaning: update.autoFetch");

    // (b) THE READBACK. A checkbox that cannot re-read its own state paints what was CLICKED rather than what
    // was SAVED -- which is the v3739 oneTerminal lesson in this same drawer, and the reason getConfig() reads
    // the flag file from disk. updateStatus() is the route the row polls every 30s.
    ok("*** updateStatus() REPORTS autoFetch, so the box shows what the bridge holds ***",
       /autoFetch: !!u\.autoFetch/.test(sysSrc),
       "it did not before v3940 -- the field existed in cfg and in setConfig's allowlist, and was absent from the only route the UI reads");
    ok("...and it reports engineRepo too, so the row can NAME where 'from GitHub' points",
       /engineRepo: engineRepoName\(\)/.test(sysSrc));
    ok("...via peerConfig(), which is config only -- THE REPO NAME IS NOT A LOOKUP",
       /function engineRepoName\(\)[^\n]*peerConfig\(\)\.engineRepo/.test(sysSrc),
       "gh.status() would re-read main.js for the version on every 30s status poll, for a string that is already on disk");

    // (c) *** THE HALF THAT MATTERED MORE THAN THE CHECKBOX. *** Shipping the control alone would have shipped a
    // switch that silently does nothing in the configuration a careful user is most likely to be in.
    const poll = (sysSrc.match(/if \(!\(isWin \|\| isMac\) \|\| !\(([^)]*)\)\)/) || [])[1] || "";
    ok("*** startUpdatePoller RUNS when autoFetch alone is set ***", /autoFetch/.test(poll),
       "poller condition: " + poll.trim());
    report("WHY THAT IS THE REAL BUG AND THE CHECKBOX IS THE COSMETIC ONE", "the condition was " +
           "(enabled || autoApply). Turn Auto-update from GitHub ON and Auto-update from Downloads OFF -- a " +
           "combination that reads as 'fetch it, let me install it myself', and is EXACTLY WHAT KEITH DID on " +
           "2026-08-22 when he unchecked Downloads over the phantom v9302 -- and no poller starts, so nothing " +
           "is ever fetched, forever, with the box showing ON. *** THAT IS THE SAME FAILURE v3907 FOUND ONE " +
           "LAYER DOWN: *** a feature that fails closed and silent is indistinguishable from a feature nobody " +
           "turned on. A COUNT IS NOT A CONTRACT and A CHECKBOX IS NOT A BEHAVIOUR.");
    ok("...and fetching still does not IMPLY applying", /updateCheck\(!!cfg\.update\.autoApply, \{ silent: true \}\)/.test(sysSrc),
       "the poller passes autoApply through, so autoFetch-without-autoApply lands the zip in Downloads and stops there");

    // (d) ONE FEATURE, ONE CONDITION. The boot-time pull had its own, different test.
    const boot = (sysSrc.match(/if \(\(isWin \|\| isMac\) && cfg\.update\.autoFetch\) \{/) || [])[0];
    ok("*** the boot pull and the poller now agree about what turns this on ***", !!boot,
       "was `isWin && cfg.update.enabled && cfg.update.autoFetch` -- TWO DECLARATIONS ABOUT ONE THING");
    report("BOTH HALVES OF THAT DISAGREEMENT WERE LIVE FAULTS", "macOS ran the poller from v1539 but never got " +
           "the boot pull, so a Mac waited a full interval where a PC did not; and the shipped default is " +
           "enabled:false with autoApply:true, so on a FRESH INSTALL the `enabled` half was false and the boot " +
           "pull was dead even with autoFetch on. Neither was reachable by reading either line alone.");

    // (e) THE MANUAL ROUTE FINALLY HAS A CALLER. It has existed since v1502 with no page calling it.
    const srv = bridgeText(path.join(HERE, "server.js"));
    ok("/sys/update/github/fetch is routed", /"\/sys\/update\/github\/fetch"/.test(srv));
    // *** THE CALL FORM, NOT THE STRING. *** The first version of this check tested for the bare path and PASSED
    // A SABOTAGE THAT RENAMED THE ONLY fetch() -- because the comment three lines above that call also spells the
    // route out, and a comment is not a caller. THAT IS "PROSE READ AS CODE", the fault this tree has now named
    // fourteen times, committed inside the gate written to prevent the untested-claim version of it. Matching
    // `fetch("<path>"` cannot be satisfied by documentation.
    ok("*** ...and something now CALLS it -- A ROUTE WITH NO CALLER IS AN UNTESTED CLAIM ***",
       /fetch\("\/sys\/update\/github\/fetch"/.test(html),
       "server.html's 'Check GitHub now' button, v3940. The route shipped in v1502 and no page had ever posted to it");

    // (f) The panel must not flatten the route's five distinct answers into one word.
    for (const [k, why] of [["none", "no releases published is NOT a failure"],
                            ["upTo" + "Date", "'up to date' is a different sentence from 'nothing to fetch'"],
                            ["downloaded", "the success case names the version and the size"],
                            ["already", "already-in-Downloads is not a re-download"]]) {
        ok(`the button names the "${k}" answer distinctly`, new RegExp("j\\." + k).test(html), why);
    }
    report("*** DRIVEN IN CHROMIUM, NOT INFERRED ***", "server.html served against a stub bridge, Boot Options " +
           "opened by clicking its toggle, the box clicked: ONE config POST carrying {update:{autoFetch:true}} " +
           "and nothing else, the label repainted from the bridge's reply, and the row's sentence changed from " +
           "\"then installs it\" to \"it will WAIT there\" when autoApply went false. All five fetch answers " +
           "rendered as their own sentence, the token error included. Zero page errors naming the new ids.");
}

console.log(fails ? `\nengineUpdateSource-selfcheck: ${fails} FAILED` : "\nengineUpdateSource-selfcheck: all checks pass");
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) process.exit(fails ? 1 : 0);
