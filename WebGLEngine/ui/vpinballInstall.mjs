// WebGLEngine/ui/vpinballInstall.mjs -- UNNUMBERED (the version is chosen at ship time; the page is vpinball.html, the gate ui/vpinballInstall-selfcheck.mjs)
//
// THE PURE HALF OF vpinball.html: an install page for Visual Pinball X (github.com/vpinball/vpinball), a pinball simulator and table editor this engine did not write. Nothing of it is in this tree or in a release zip;
// the page asks GitHub's API from the visitor's browser for the newest releases and offers the build that fits the device.
// WHERE THE FILE NAMES COME FROM: vpinball's own CI, read before this was written (.github/workflows/vpinball.yml and prerelease.yml at ccd2a43ac, 2026-12-14) and its docs/Build Differences.md:
//   VPinballX-<tag>-<platform>-<arch>-Release.{zip,dmg,tar.gz}      the cross-platform BGFX build, "the default distribution" (Windows, macOS, Linux)
//   VPinballX-<tag>-<board>-linux-aarch64-Release.tar.gz           single-board computers (rpi, rk3588)
//   VPinballX-<tag>-android-<flavor>-Release.apk, VPinballX-<tag>-ios-Release.ipa, VPinballX-<tag>-wasm-Release.zip
//   VPinballX-Legacy_{BGFX,GL,DX9}-<tag>-windows-<arch>-Release.zip  the legacy Windows editor/application ("Windows only ... the deprecated Microsoft Visual Basic Script interpreter")
// and <tag> is MAJOR.MINOR.REV-<commit count>-<short sha>. Their CI publishes these as PRERELEASES, so GitHub's /releases/latest (which skips prereleases) is not where the newest build is: this module reads the list.
// NOT DONE, said plainly: the sandbox that wrote this could not reach GitHub's API for this repository, so no real release listing has been read; the names are the workflow's and the gate's fixtures are built from them.
// If a release's files are named differently, they are listed under "other files" and nothing is picked -- the page never guesses a download.
// Pure: no DOM, no clock, no Math.random.
"use strict";

export const REPO = "vpinball/vpinball", APP_NAME = "Visual Pinball X";
export const LICENSE = "GPL-3.0-or-later, moving from an older MAME-style licence (files without a GPL marking keep the old one)";
export const REPO_URL = `https://github.com/${REPO}`, RELEASES_URL = `${REPO_URL}/releases`, RELEASES_API = `https://api.github.com/repos/${REPO}/releases?per_page=10`;

const NAME = /^VPinballX(?:-(Legacy_(?:BGFX|GL|DX9)))?-(\d+\.\d+\.\d+-\d+-[0-9a-f]{6,40})-(.+?)\.(zip|dmg|tar\.gz|apk|ipa)$/;

/** What one release file is, from its name: {name, flavor ("BGFX" or "Legacy_BGFX" / "Legacy_GL" / "Legacy_DX9"), os, arch, board, variant, ext}; null for a name that is not one of the shapes above (third-party bundles, checksums, anything new). */
export function classify(name) {
    const m = NAME.exec(String(name || ""));
    if (!m) return null;
    const [, legacy, , rest, ext] = m, flavor = legacy || "BGFX", t = rest.split("-");
    if (t[t.length - 1] !== "Release") return null;
    const base = { name: m[0], flavor, ext, board: "", variant: "" };
    if (legacy) return t.length === 3 && t[0] === "windows" && /^(x64|x86|arm64)$/.test(t[1]) ? { ...base, os: "windows", arch: t[1] } : null;
    if (t.length === 3 && /^(windows|macos|linux)$/.test(t[0]) && /^(x64|x86|arm64|aarch64)$/.test(t[1])) return { ...base, os: t[0], arch: t[1] };
    if (t.length === 4 && /^(rpi|rk3588)$/.test(t[0]) && t[1] === "linux" && t[2] === "aarch64") return { ...base, os: "linux", arch: "aarch64", board: t[0] };
    if (t.length === 3 && t[0] === "android" && ext === "apk") return { ...base, os: "android", arch: "", variant: t[1] };
    if (t.length === 2 && t[0] === "ios" && ext === "ipa") return { ...base, os: "ios", arch: "" };
    if (t.length === 2 && t[0] === "wasm") return { ...base, os: "web", arch: "" };
    return null;
}

/** The device a browser says it is: {os: windows | macos | linux | android | ios | "", arch}. iPadOS asks for the desktop site and says "Macintosh"; a Mac with touch points is taken as an iPad. Unknown is "" and nothing is picked for it. */
export function detectDevice(userAgent = "", maxTouchPoints = 0) {
    const ua = String(userAgent || "");
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1)) return { os: "ios", arch: "" };
    if (/Android/.test(ua)) return { os: "android", arch: "" };
    if (/Windows/.test(ua)) return { os: "windows", arch: /ARM64|aarch64/i.test(ua) ? "arm64" : /Win64|x64|WOW64/.test(ua) ? "x64" : "x86" };
    if (/Macintosh|Mac OS X/.test(ua)) return { os: "macos", arch: "" };
    if (/Linux/.test(ua) && !/CrOS/.test(ua)) return { os: "linux", arch: /aarch64|arm64|armv8/i.test(ua) ? "aarch64" : /x86_64|x64|amd64/i.test(ua) ? "x64" : "" };
    return { os: "", arch: "" };
}

/** The newest release that is not a draft (a prerelease counts -- that is how this project ships), and the newest that is not a prerelease either. */
export function chooseReleases(list) {
    const rs = (Array.isArray(list) ? list : []).filter((r) => r && !r.draft && r.tag_name);
    return { newest: rs[0] || null, stable: rs.find((r) => !r.prerelease) || null };
}

const sha = (a) => (typeof a.digest === "string" && /^sha256:[0-9a-f]{64}$/i.test(a.digest) ? a.digest.slice(7).toLowerCase() : "");
const ORDER = { windows: ["BGFX:x64", "Legacy_BGFX:x64", "Legacy_GL:x64", "Legacy_DX9:x64", "Legacy_BGFX:x86", "Legacy_GL:x86", "Legacy_DX9:x86"], macos: ["BGFX:arm64", "BGFX:x64"], linux: ["", "rpi", "rk3588"] };

/** The files of one release for one device: {tag, url, prerelease, best, fits, web, others}. `best` is the build to offer first, `fits` every build for that device (best first), `web` the WebAssembly package, `others` the rest that were recognised, `unknown` the names that were not. */
export function pickBuilds(release, device = { os: "", arch: "" }) {
    const out = { tag: "", url: RELEASES_URL, prerelease: false, best: null, fits: [], web: null, others: [], unknown: [] };
    if (!release || typeof release !== "object") return out;
    out.tag = String(release.tag_name || ""); out.url = release.html_url || RELEASES_URL; out.prerelease = !!release.prerelease;
    const files = [];
    for (const a of Array.isArray(release.assets) ? release.assets : []) {
        if (!a || !a.name || !a.browser_download_url) continue;
        const c = classify(a.name);
        if (!c) { out.unknown.push(a.name); continue; }
        files.push({ ...c, url: a.browser_download_url, size: Number(a.size) || 0, sha256: sha(a) });
    }
    out.web = files.find((f) => f.os === "web") || null;
    const os = device && device.os, arch = device && device.arch;
    let fits = files.filter((f) => f.os && f.os === os);
    if (os === "windows") { const rank = (f) => { const i = ORDER.windows.indexOf(`${f.flavor}:${f.arch}`); return (f.arch === arch ? 0 : 100) + (i < 0 ? 50 : i); }; fits = fits.sort((x, y) => rank(x) - rank(y)); }
    else if (os === "macos") fits = fits.sort((x, y) => ORDER.macos.indexOf(`${x.flavor}:${x.arch}`) - ORDER.macos.indexOf(`${y.flavor}:${y.arch}`));
    else if (os === "linux") fits = fits.filter((f) => !arch || f.arch === arch).sort((x, y) => ORDER.linux.indexOf(x.board) - ORDER.linux.indexOf(y.board));
    out.fits = fits; out.best = fits[0] || null;
    out.others = files.filter((f) => !fits.includes(f) && f !== out.web);
    return out;
}

/** A label for one build, in words a person reads: "Windows x64 (cross-platform build)", "Windows x64 (legacy editor, GL)", "Raspberry Pi (Linux aarch64)", "Android (quest)", "iPhone / iPad", "in a browser (WebAssembly)". */
export function label(f) {
    if (!f) return "";
    const OS = { windows: "Windows", macos: "macOS", linux: "Linux", android: "Android", ios: "iPhone / iPad", web: "in a browser (WebAssembly)" };
    if (f.os === "web" || f.os === "ios") return OS[f.os];
    if (f.os === "android") return `Android${f.variant ? " (" + f.variant + ")" : ""}`;
    if (f.board) return `${f.board === "rpi" ? "Raspberry Pi" : f.board.toUpperCase()} (Linux aarch64)`;
    const mac = f.os === "macos" ? (f.arch === "arm64" ? " (Apple silicon)" : f.arch === "x64" ? " (Intel)" : "") : "";
    return `${OS[f.os]} ${f.arch}${mac}${f.flavor === "BGFX" ? (f.os === "windows" ? " (cross-platform build)" : "") : ` (legacy editor, ${f.flavor.slice(7)})`}`;
}

/** Bytes as a person reads them: "812 KB", "47.3 MB", "1.20 GB"; "" for nothing. */
export function sizeText(n) {
    const b = Number(n) || 0;
    if (b <= 0) return "";
    if (b < 1e6) return `${Math.max(1, Math.round(b / 1e3))} KB`;
    if (b < 1e9) return `${(b / 1e6).toFixed(1)} MB`;
    return `${(b / 1e9).toFixed(2)} GB`;
}
