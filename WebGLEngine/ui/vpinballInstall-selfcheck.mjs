// WebGLEngine/ui/vpinballInstall-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node ui/vpinballInstall-selfcheck.mjs      (well under 1 s: fixtures, a stub of GitHub's release list, a fake DOM)
//
// THE GATE OF ui/vpinballInstall.mjs AND OF vpinball.html (the install page for Visual Pinball X, github.com/vpinball/vpinball):
//   1 CONSTANTS   the repository, the URLs, the licence sentence, the API asks for the LIST (the project ships prereleases, which /releases/latest skips)
//   2 THE NAMES   classify against every file name vpinball's CI makes (vpinball.yml / prerelease.yml at ccd2a43ac), and the names it must refuse
//   3 THE DEVICE  detectDevice on real user-agent shapes, iPadOS's desktop UA with touch points
//   4 THE PICK    chooseReleases (drafts, prereleases), pickBuilds per device, label, sizeText, digests
//   5 THE PAGE    the markup (links, ids, what it says it does not do) and its script RUN against a fake DOM and a stub of GitHub
//   6 THE SOURCE  no clock, no random number; ASCII in the module
// NOT CHECKED, said plainly: a real release listing (GitHub's API for that repository was not reachable from where this was written). The fixtures are the workflow's file names under GitHub's documented release object.
//
// SABOTAGES (hand-written, each run once and restored; every one went red by name, 0 survived):
//   S1 classify: the Legacy group removed from the name pattern -> 10 red (2 THE NAMES: "every file name the CI makes is recognised", the fields, "every legacy Windows build"; 4 THE PICK: the Windows orders, the labels; 5 THE PAGE: two mounts).
//   S2 chooseReleases: the stable pick no longer skips prereleases -> 2 red ("the newest full release is the newest that is not a prerelease"; the Windows page row, whose stable note disappeared).
//   S3 pickBuilds: the macOS order reversed -> 1 red ("a Mac is offered Apple silicon first and Intel second").
//   S4 detectDevice: the iPadOS touch-points test removed -> 2 red (3 THE DEVICE and 5 THE PAGE "an iPad asking for the desktop site").
//   S5 the page: the "(a prerelease)" words dropped from the note -> 3 red (the three 5 THE PAGE rows that read the note).
"use strict";
import fs from "node:fs";
import * as V from "./vpinballInstall.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const J = JSON.stringify;
const resp = (status, json) => ({ ok: status >= 200 && status < 300, status, json: async () => json });

const TAG = "10.9.0-7328-01908a0fb";
// every file the CI's prerelease job uploads, by the workflow's own patterns (PACKAGE_PREFIX-tag-platform-arch-config, board builds, android flavors, ios, wasm)
const NAMES = [
    `VPinballX-${TAG}-windows-x64-Release.zip`, `VPinballX-Legacy_BGFX-${TAG}-windows-x64-Release.zip`, `VPinballX-Legacy_BGFX-${TAG}-windows-x86-Release.zip`,
    `VPinballX-Legacy_GL-${TAG}-windows-x64-Release.zip`, `VPinballX-Legacy_GL-${TAG}-windows-x86-Release.zip`,
    `VPinballX-${TAG}-macos-arm64-Release.dmg`, `VPinballX-${TAG}-macos-x64-Release.dmg`, `VPinballX-${TAG}-linux-x64-Release.tar.gz`,
    `VPinballX-${TAG}-rpi-linux-aarch64-Release.tar.gz`, `VPinballX-${TAG}-rk3588-linux-aarch64-Release.tar.gz`,
    `VPinballX-${TAG}-android-standard-Release.apk`, `VPinballX-${TAG}-android-quest-Release.apk`, `VPinballX-${TAG}-ios-Release.ipa`, `VPinballX-${TAG}-wasm-Release.zip`];
const HEX = "a".repeat(64);
const dl = (n) => `https://github.com/vpinball/vpinball/releases/download/v${TAG}/${n}`;
const REL = { tag_name: `v${TAG}`, html_url: `https://github.com/vpinball/vpinball/releases/tag/v${TAG}`, prerelease: true, draft: false,
    assets: [...NAMES.map((n, i) => ({ name: n, browser_download_url: dl(n), size: 10e6 + i, digest: i === 0 ? "sha256:" + HEX.toUpperCase() : null })), { name: "checksums.txt", browser_download_url: dl("checksums.txt"), size: 9 }] };
const STABLE = { tag_name: "v10.8.0-2051-28dd18f", html_url: "https://github.com/vpinball/vpinball/releases/tag/v10.8.0-2051-28dd18f", prerelease: false, draft: false, assets: [] };
const DRAFT = { tag_name: "v10.9.1-1-abcdef0", prerelease: true, draft: true, assets: [] };
const UA = {
    win: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    win32: "Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0",
    winArm: "Mozilla/5.0 (Windows NT 10.0; ARM64) AppleWebKit/537.36 Chrome/131.0",
    mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
    linux: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0",
    pi: "Mozilla/5.0 (X11; Linux aarch64) AppleWebKit/537.36 Chrome/131.0",
    android: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/131.0 Mobile",
    iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
    cros: "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 Chrome/131.0",
};

console.log("1. CONSTANTS");
{
    ok("!! the project and its URLs to the character; the API asks for the release LIST, not /releases/latest (which skips prereleases, and this project ships prereleases)", V.REPO === "vpinball/vpinball" && V.APP_NAME === "Visual Pinball X" && V.REPO_URL === "https://github.com/vpinball/vpinball" && V.RELEASES_URL === "https://github.com/vpinball/vpinball/releases" && V.RELEASES_API === "https://api.github.com/repos/vpinball/vpinball/releases?per_page=10" && !/latest/.test(V.RELEASES_API));
    ok("the licence sentence names GPL-3.0-or-later AND the older licence it is moving from", /GPL-3\.0-or-later/.test(V.LICENSE) && /MAME/.test(V.LICENSE));
}

console.log("\n2. THE NAMES");
{
    const c = NAMES.map(V.classify);
    ok("!! every file name the CI makes is recognised", c.every(Boolean), c.map((x, i) => (x ? "" : NAMES[i])).filter(Boolean).join(" "));
    const k = (x) => x && `${x.flavor}|${x.os}|${x.arch}|${x.board}|${x.variant}|${x.ext}`;
    ok("!! each is read to its fields (flavor, os, arch, board, variant, ext)", J(c.map(k)) === J(["BGFX|windows|x64|||zip", "Legacy_BGFX|windows|x64|||zip", "Legacy_BGFX|windows|x86|||zip", "Legacy_GL|windows|x64|||zip", "Legacy_GL|windows|x86|||zip",
        "BGFX|macos|arm64|||dmg", "BGFX|macos|x64|||dmg", "BGFX|linux|x64|||tar.gz", "BGFX|linux|aarch64|rpi||tar.gz", "BGFX|linux|aarch64|rk3588||tar.gz", "BGFX|android|||standard|apk", "BGFX|android|||quest|apk", "BGFX|ios||||ipa", "BGFX|web||||zip"]), J(c.map(k)));
    ok("every legacy Windows build is read as legacy, Windows, with its arch (DX9 too, which the prerelease job refuses but an older release may carry)", J([V.classify(NAMES[1]), V.classify(NAMES[4]), V.classify(`VPinballX-Legacy_DX9-${TAG}-windows-x86-Release.zip`)].map((x) => x && [x.flavor, x.os, x.arch])) === J([["Legacy_BGFX", "windows", "x64"], ["Legacy_GL", "windows", "x86"], ["Legacy_DX9", "windows", "x86"]]));
    const refuse = [`VPinballX-${TAG}-dev-third-party-windows-x64-Release.zip`, `VPinballX-${TAG}-windows-x64-Debug.zip`, `VPinballX-Legacy_BGFX-${TAG}-linux-x64-Release.zip`, `VPinballX-${TAG}-ios-Release.zip`, `VPinballX-${TAG}-android-standard-Release.zip`,
        `VPinballX-${TAG}-plan9-x64-Release.zip`, "checksums.txt", `VPinballX-10.9-windows-x64-Release.zip`, `xVPinballX-${TAG}-windows-x64-Release.zip`, `VPinballX-${TAG}-windows-x64-Release.zip.sig`, "", null];
    ok("!! names it must refuse: the third-party dev bundle, a Debug build, a legacy build that is not Windows, an iOS or Android build in the wrong container, an unknown platform, a checksum file, a tag of the wrong shape, a prefix or suffix on the name, nothing", refuse.every((n) => V.classify(n) === null), refuse.filter((n) => V.classify(n)).join(" "));
}

console.log("\n3. THE DEVICE");
{
    const d = (ua, t) => J(V.detectDevice(ua, t));
    ok("!! Windows x64, Windows without Win64 (x86), Windows on ARM", d(UA.win) === J({ os: "windows", arch: "x64" }) && d(UA.win32) === J({ os: "windows", arch: "x86" }) && d(UA.winArm) === J({ os: "windows", arch: "arm64" }));
    ok("!! a Mac (arch unknown: Safari says Intel on every Mac), Linux x86_64, Linux aarch64", d(UA.mac) === J({ os: "macos", arch: "" }) && d(UA.linux) === J({ os: "linux", arch: "x64" }) && d(UA.pi) === J({ os: "linux", arch: "aarch64" }));
    ok("!! Android (whose UA also says Linux) is Android; an iPhone is iOS", d(UA.android) === J({ os: "android", arch: "" }) && d(UA.iphone) === J({ os: "ios", arch: "" }));
    ok("an iPad asking for the desktop site (a Mac UA with touch points) is iOS; the same UA with none is a Mac", d(UA.mac, 5) === J({ os: "ios", arch: "" }) && d(UA.mac, 0) === J({ os: "macos", arch: "" }));
    ok("ChromeOS, an empty UA and nonsense are unknown: nothing will be picked for them", [UA.cros, "", undefined, "curl/8.0"].every((u) => d(u) === J({ os: "", arch: "" })));
}

console.log("\n4. THE PICK");
{
    const ch = V.chooseReleases([DRAFT, REL, STABLE]);
    ok("!! the newest release skips drafts and keeps a prerelease; the newest full release is the newest that is not a prerelease", ch.newest === REL && ch.stable === STABLE);
    ok("no list, an empty list, an object, nulls inside: nothing chosen, nothing thrown", [undefined, [], {}, [null, { draft: false }]].every((x) => { const r = V.chooseReleases(x); return r.newest === null && r.stable === null; }));
    const p = (ua, t) => V.pickBuilds(REL, V.detectDevice(ua, t)), nm = (f) => f && f.name.replace(`-${TAG}`, "");
    const W = p(UA.win);
    ok("!! on Windows x64 the cross-platform x64 build is offered first, then the legacy x64 builds, then x86; the digest GitHub lists is lower-cased; the size is kept", nm(W.best) === "VPinballX-windows-x64-Release.zip" && J(W.fits.map(nm)) === J(["VPinballX-windows-x64-Release.zip", "VPinballX-Legacy_BGFX-windows-x64-Release.zip", "VPinballX-Legacy_GL-windows-x64-Release.zip", "VPinballX-Legacy_BGFX-windows-x86-Release.zip", "VPinballX-Legacy_GL-windows-x86-Release.zip"]) && W.best.sha256 === HEX && W.best.size === 10e6, J(W.fits.map(nm)));
    ok("on Windows x86 (no cross-platform x86 build) the legacy BGFX x86 build is offered first", nm(p(UA.win32).best) === "VPinballX-Legacy_BGFX-windows-x86-Release.zip");
    ok("a Mac is offered Apple silicon first and Intel second", J(p(UA.mac).fits.map(nm)) === J(["VPinballX-macos-arm64-Release.dmg", "VPinballX-macos-x64-Release.dmg"]));
    ok("!! Linux x86_64 gets the x64 tarball only; Linux aarch64 gets the Raspberry Pi build then RK3588", J(p(UA.linux).fits.map(nm)) === J(["VPinballX-linux-x64-Release.tar.gz"]) && J(p(UA.pi).fits.map(nm)) === J(["VPinballX-rpi-linux-aarch64-Release.tar.gz", "VPinballX-rk3588-linux-aarch64-Release.tar.gz"]));
    ok("Android gets the APKs, iOS the IPA", J(p(UA.android).fits.map(nm)) === J(["VPinballX-android-standard-Release.apk", "VPinballX-android-quest-Release.apk"]) && J(p(UA.iphone).fits.map(nm)) === J(["VPinballX-ios-Release.ipa"]));
    const U = p(UA.cros);
    ok("!! an unknown device gets no pick; the web build is still found; every recognised build is under `others`; the checksum file is under `unknown`", U.best === null && U.fits.length === 0 && nm(U.web) === "VPinballX-wasm-Release.zip" && U.others.length === NAMES.length - 1 && J(U.unknown) === J(["checksums.txt"]));
    ok("the tag, the release page and the prerelease flag are carried; `others` never holds the device's own builds or the web build", W.tag === `v${TAG}` && W.url === REL.html_url && W.prerelease === true && !W.others.some((f) => W.fits.includes(f) || f === W.web) && W.others.length === NAMES.length - 1 - W.fits.length);
    ok("no release, or one with no assets: an empty pick that still points to the releases page", ((e) => e.best === null && e.url === V.RELEASES_URL && e.fits.length === 0)(V.pickBuilds(null)) && V.pickBuilds(STABLE, { os: "windows", arch: "x64" }).best === null);
    const L = (n) => V.label(V.classify(n));
    ok("!! labels in words: the cross-platform Windows build, a legacy one with its renderer, both Macs, the boards, Android with its flavor, iOS, the browser", J(NAMES.map(L)) === J(["Windows x64 (cross-platform build)", "Windows x64 (legacy editor, BGFX)", "Windows x86 (legacy editor, BGFX)", "Windows x64 (legacy editor, GL)", "Windows x86 (legacy editor, GL)", "macOS arm64 (Apple silicon)", "macOS x64 (Intel)", "Linux x64", "Raspberry Pi (Linux aarch64)", "RK3588 (Linux aarch64)", "Android (standard)", "Android (quest)", "iPhone / iPad", "in a browser (WebAssembly)"]), J(NAMES.map(L)));
    ok("sizes: empty for nothing, KB with a floor of 1, MB to one place, GB to two", J([0, -1, "x", 1, 812000, 47_300_000, 1_200_000_000].map(V.sizeText)) === J(["", "", "", "1 KB", "812 KB", "47.3 MB", "1.20 GB"]));
}

console.log("\n5. THE PAGE");
{
    const html = fs.readFileSync(new URL("../vpinball.html", import.meta.url), "utf8"), body = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import \* as V from "[^"]+";\n/m, "");
    const IDS = ["relNote", "bestBtn", "bestSum", "fitsList", "otherList", "webBtn", "stableNote"];
    ok("!! the markup: the repository and releases are links; it imports /ui/vpinballInstall.mjs; every id the script reaches exists once; it names the licence, says nothing is vendored, that the engine does not talk to it, that it is unsigned and unpinned; it carries NO page-notes loader (pageNotes-selfcheck: a loader on a page the notes registry does not list is red, and there are no notes for this page)",
        /href="https:\/\/github\.com\/vpinball\/vpinball"/.test(html) && /href="https:\/\/github\.com\/vpinball\/vpinball\/releases"/.test(html) && /import \* as V from "\/ui\/vpinballInstall\.mjs";/.test(html) &&
        IDS.every((id) => html.split(`id="${id}"`).length === 2) && /GPL-3\.0-or-later/.test(html) && /Nothing of it is in this engine, and the engine does not talk to it/.test(html) && /not scanned or pinned here/.test(html) && !/swek-notes|pageNotesMount/.test(html));
    const mount = async ({ gh, ua = UA.win, touch = 0 } = {}) => {
        class El { constructor(id) { this.id = id; this.kids = []; this.href = ""; this.rel = ""; } set textContent(v) { this.kids = v === "" ? [] : [String(v)]; } get textContent() { return this.kids.map((k) => (typeof k === "string" ? k : k.textContent)).join(""); } append(x) { this.kids.push(x); } }
        const els = Object.fromEntries(IDS.map((id) => [id, new El(id)])); els.bestBtn.href = V.RELEASES_URL; els.webBtn.href = V.RELEASES_URL;
        const document = { getElementById: (id) => { if (!els[id]) throw new Error("no #" + id); return els[id]; }, createElement: () => new El("new") }, calls = [];
        const fetchF = async (u, o = {}) => { calls.push([u, o]); return gh(u, o); };
        new Function("V", "document", "fetch", "navigator", body)(V, document, fetchF, { userAgent: ua, maxTouchPoints: touch });
        await new Promise((r) => setTimeout(r, 20));
        return { els, calls };
    };
    const A = await mount({ gh: async () => resp(200, [DRAFT, REL, STABLE]) });
    ok("!! on Windows the page offers the cross-platform x64 build: the note names the tag as a prerelease and the build, the button is that file with its size, its sha256 is shown, the other Windows builds and the other systems are links, the web button is the wasm zip, the newest full release is named",
        A.calls.length === 1 && A.calls[0][0] === V.RELEASES_API && A.calls[0][1].headers.Accept === "application/vnd.github+json" &&
        A.els.relNote.textContent === `newest release v${TAG} (a prerelease); the Windows x64 (cross-platform build) build fits this device` &&
        A.els.bestBtn.href === dl(NAMES[0]) && A.els.bestBtn.textContent === "Download Windows x64 (cross-platform build) 10.0 MB" && A.els.bestSum.textContent.includes(`sha256 ${HEX} for ${NAMES[0]}`) &&
        A.els.fitsList.textContent.startsWith("Other builds for this system: Windows x64 (legacy editor, BGFX) 10.0 MB, ") && A.els.fitsList.kids.filter((k) => typeof k !== "string").length === 4 &&
        A.els.otherList.kids.filter((k) => typeof k !== "string").length === NAMES.length - 1 - 5 && A.els.webBtn.href === dl(NAMES[13]) &&
        A.els.stableNote.textContent === `The newest full release (not a prerelease) is ${STABLE.tag_name}: ${STABLE.html_url}`, A.els.relNote.textContent + " | " + A.els.bestBtn.textContent);
    const C = await mount({ gh: async () => resp(200, [REL]), ua: UA.cros });
    ok("!! on a device the browser does not name, nothing is picked: the note says so, the button goes to the release page, no digest, every build is listed under other systems, no stable note when there is no full release",
        C.els.relNote.textContent === `newest release v${TAG} (a prerelease); this browser did not say which system it runs on` && C.els.bestBtn.href === REL.html_url && C.els.bestSum.textContent === "" && C.els.fitsList.textContent === "" &&
        C.els.otherList.kids.filter((k) => typeof k !== "string").length === NAMES.length - 1 && C.els.stableNote.textContent === "");
    const N = await mount({ gh: async () => resp(200, [{ ...REL, assets: REL.assets.filter((a) => !/windows/.test(a.name)) }]) });
    const E = await mount({ gh: async () => resp(200, []) }), G = await mount({ gh: async () => resp(403, {}) }), T = await mount({ gh: async () => { throw new Error("offline"); } });
    ok("!! a release with no build for this system says so and leaves the button on the release page; an empty list, a 403 and a network error are said with the reason, and the buttons stay on the releases page",
        N.els.relNote.textContent === `newest release v${TAG} (a prerelease); no build in it is named for this device` && N.els.bestBtn.href === REL.html_url &&
        E.els.relNote.textContent === "GitHub lists no release; the button opens the releases page" && E.els.bestBtn.href === V.RELEASES_URL &&
        G.els.relNote.textContent === "could not ask GitHub which build fits (GitHub answered 403); the button opens the releases page" && G.els.bestBtn.href === V.RELEASES_URL &&
        T.els.relNote.textContent === "could not ask GitHub which build fits (offline); the button opens the releases page" && T.els.webBtn.href === V.RELEASES_URL);
    const I = await mount({ gh: async () => resp(200, [REL]), ua: UA.mac, touch: 5 });
    ok("an iPad asking for the desktop site is offered the IPA", I.els.bestBtn.href === dl(NAMES[12]) && I.els.relNote.textContent.endsWith("the iPhone / iPad build fits this device"));
}

console.log("\n6. THE SOURCE");
{
    const src = fs.readFileSync(new URL("./vpinballInstall.mjs", import.meta.url), "utf8"), code = src.replace(/\/\/.*$/gm, "");
    ok("the module reads no clock and no random number, and touches no DOM", !/Date\.now|new Date|Math\.random|performance\.now|document\.|window\./.test(code));
    ok("the module and this gate are ASCII", [src, fs.readFileSync(new URL(import.meta.url), "utf8")].every((s) => !/[^\x00-\x7F]/.test(s)));
}

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
