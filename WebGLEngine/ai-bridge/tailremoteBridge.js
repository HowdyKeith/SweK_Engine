"use strict";
// ai-bridge/tailremoteBridge.js -- is TailRemote running on THIS box, and at what address does a viewer open it?
//
// TailRemote (github.com/LewisOrton/tailremote, AGPL-3.0) is a small native remote-desktop host for Windows and
// Apple-Silicon Macs. A viewer opens https://<machine>.<tailnet>.ts.net:7443 in any browser (Tailscale mode) or
// https://<lan-ip>:7443 (LAN / VPN mode). Nothing of it is vendored or installed by SweK: the reader installs it
// themselves, and this bridge only notices it. Each peer answers for itself through /node/caps (`tailremote`),
// so the peer list on server.html shows a "TailRemote" button on exactly the rows whose machine is serving it --
// one TCP connect on the box that has it, rather than every viewer probing every peer's port across the tailnet.
//
// The port is TailRemote's documented web UI and signalling port (tcp:7443). "Running" means something accepts a
// TCP connection there, on loopback or on this box's Tailscale address (TailRemote in Tailscale mode may bind the
// tailnet interface only). The URL prefers the MagicDNS name, because TailRemote's certificate is issued for it;
// with no Tailscale name it falls back to the address that answered.
//
// Every outside effect is injectable (connect, the tailscale runner, the clock) so the gate can drive each branch
// without TailRemote or Tailscale on the box.

const net = require("net");
const { execFile } = require("child_process");

const PORT = 7443;
const TTL_MS = 60000;
const WIN = process.platform === "win32";

function _connect(host, port, timeoutMs) {
    return new Promise((resolve) => {
        let done = false; const s = net.connect({ host, port });
        const end = (ok) => { if (done) return; done = true; try { s.destroy(); } catch {} resolve(ok); };
        s.setTimeout(timeoutMs || 800, () => end(false));
        s.once("connect", () => end(true)); s.once("error", () => end(false));
    });
}

function _tailscaleJson() {
    return new Promise((resolve) => {
        const cb = (e, out) => { if (e) return resolve(null); try { resolve(JSON.parse(String(out || "{}"))); } catch { resolve(null); } };
        try { if (WIN) execFile("tailscale", ["status", "--json"], { timeout: 6000, windowsHide: true, shell: true }, cb); else execFile("tailscale", ["status", "--json"], { timeout: 6000 }, cb); }
        catch { resolve(null); }
    });
}

// pure: from `tailscale status --json` to { dnsName, ip }
function tailscaleSelf(j) {
    const self = j && j.Self;
    if (!self) return { dnsName: null, ip: null };
    const dnsName = self.DNSName ? String(self.DNSName).replace(/\.$/, "") : null;
    const ip = (Array.isArray(self.TailscaleIPs) ? self.TailscaleIPs : []).find((a) => /^\d+\.\d+\.\d+\.\d+$/.test(a)) || null;
    return { dnsName: dnsName && /^[a-z0-9.-]+$/i.test(dnsName) ? dnsName : null, ip };
}

// pure: the viewer URL, or null when nothing answered
function viewerUrl({ loopback, tailnet, dnsName, ip, port = PORT }) {
    if (!loopback && !tailnet) return null;
    const host = dnsName || ip;
    if (!host) return null;   // answered on loopback only, with no address a remote viewer could use
    return "https://" + host + ":" + port;
}

function makeTailremote({ connect = _connect, tailscale = _tailscaleJson, now = Date.now, port = PORT } = {}) {
    let cache = null, at = -Infinity, pending = null;
    async function probe() {
        const ts = tailscaleSelf(await tailscale());
        const loopback = await connect("127.0.0.1", port, 800);
        const tailnet = !loopback && ts.ip ? await connect(ts.ip, port, 800) : false;
        const url = viewerUrl({ loopback, tailnet, dnsName: ts.dnsName, ip: ts.ip, port });
        return { running: !!(loopback || tailnet), url, via: loopback ? "loopback" : tailnet ? "tailnet" : null };
    }
    async function status(force) {
        if (!force && cache && now() - at < TTL_MS) return cache;
        if (pending) return pending;
        pending = probe().then((r) => { cache = r; at = now(); pending = null; return r; }, () => { pending = null; return { running: false, url: null, via: null }; });
        return pending;
    }
    return { status };
}

// ---------------------------------------------------------------------------------------------------------------
// v4944 -- INSTALL IT ON ASK. The peer row offers "Install TailRemote" on a peer that can run it and is not serving it;
// the console asks first (a confirm naming the peer), then the PEER runs this. It follows TailRemote's own install
// rules (its SKILL.md): the release asset from github.com/LewisOrton/tailremote/releases/latest/download/, its SHA-256
// checked against the release's SHA256SUMS.txt (or <asset>.sha256), the OS code signature verified before anything
// runs, and abort on either mismatch. Windows: the signed setup.exe with /VERYSILENT, elevated (a UAC prompt on that
// peer). macOS (Apple Silicon): the .dmg mounted, the app's signature checked, copied to /Applications and opened --
// Screen Recording and Accessibility still have to be granted on that Mac by hand. Nothing else: no Linux host exists.
const RELEASE = "https://github.com/LewisOrton/tailremote/releases/latest/download/";
const MAX_BYTES = 40 * 1024 * 1024;

// pure: which asset this platform takes, or why none
function installPlan(platform, arch) {
    if (platform === "win32") return arch === "x64" ? { ok: true, asset: "TailRemote-windows-x64-setup.exe", kind: "win" } : { ok: false, reason: "TailRemote ships Windows x64 only (this is " + arch + ")" };
    if (platform === "darwin") return arch === "arm64" ? { ok: true, asset: "TailRemote-arm64.dmg", kind: "mac" } : { ok: false, reason: "TailRemote's Mac build is Apple Silicon only (this is " + arch + ")" };
    return { ok: false, reason: "TailRemote has no " + platform + " host yet (Windows x64 and Apple-Silicon macOS only)" };
}

// pure: the hex digest a checksum file gives for `asset` ("<hex>  <name>" or "<hex> *<name>", or a lone hex for a .sha256)
function sumFor(text, asset) {
    const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const l of lines) { const m = l.match(/^([0-9a-f]{64})\s+\*?(\S+)$/i); if (m && m[2].split("/").pop() === asset) return m[1].toLowerCase(); }
    if (lines.length === 1 && /^[0-9a-f]{64}$/i.test(lines[0])) return lines[0].toLowerCase();
    return null;
}

function _get(url, depth) {
    return new Promise((resolve, reject) => {
        if ((depth || 0) > 6) return reject(new Error("too many redirects"));
        require("https").get(url, { headers: { "User-Agent": "swek-engine" } }, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) { res.resume(); return resolve(_get(new URL(res.headers.location, url).href, (depth || 0) + 1)); }
            if (res.statusCode !== 200) { res.resume(); return reject(new Error("HTTP " + res.statusCode + " for " + url)); }
            const parts = []; let n = 0;
            res.on("data", (d) => { n += d.length; if (n > MAX_BYTES) { res.destroy(); reject(new Error("larger than " + MAX_BYTES + " bytes")); } else parts.push(d); });
            res.on("end", () => resolve(Buffer.concat(parts))); res.on("error", reject);
        }).on("error", reject);
    });
}

function _run(cmd, args) {
    return new Promise((resolve) => {
        let out = "";
        try {
            const p = require("child_process").spawn(cmd, args, { windowsHide: true });
            p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d));
            p.on("error", (e) => resolve({ code: -1, out: out + String(e && e.message) }));
            p.on("close", (code) => resolve({ code, out }));
        } catch (e) { resolve({ code: -1, out: String(e && e.message) }); }
    });
}

// the commands, pure, so the gate can read exactly what would run
function installCommand(kind, file) {
    const q = (x) => "'" + String(x).replace(/'/g, "''") + "'";
    if (kind === "win") return ["powershell", ["-NoProfile", "-NonInteractive", "-Command",
        "$s=Get-AuthenticodeSignature -FilePath " + q(file) + "; if($s.Status -ne 'Valid'){ Write-Output ('signature: '+$s.Status); exit 3 }; " +
        "$p=Start-Process -FilePath " + q(file) + " -ArgumentList '/VERYSILENT' -Verb RunAs -Wait -PassThru; exit $p.ExitCode"]];
    const sh = (x) => "'" + String(x).replace(/'/g, "'\\''") + "'", mnt = file + ".mnt";
    return ["/bin/sh", ["-c", [
        "set -e", "mkdir -p " + sh(mnt), "hdiutil attach -nobrowse -quiet -mountpoint " + sh(mnt) + " " + sh(file),
        "trap 'hdiutil detach -quiet " + mnt.replace(/'/g, "") + " || true' EXIT",
        "codesign --verify --deep --strict " + sh(mnt + "/TailRemote.app"),
        "rm -rf /Applications/TailRemote.app", "ditto " + sh(mnt + "/TailRemote.app") + " /Applications/TailRemote.app",
        "open -a /Applications/TailRemote.app", "echo 'TailRemote installed: grant Screen Recording and Accessibility on this Mac'"].join("; ")]];
}

function makeInstaller({ platform = process.platform, arch = process.arch, get = _get, run = _run, tmpdir = require("os").tmpdir(),
                         writeFile = (f, b) => require("fs").writeFileSync(f, b), isRunning = async () => false, onDone = () => {} } = {}) {
    let st = { running: false, code: null, log: "" };
    const log = (x) => { st.log = (st.log + x + "\n").slice(-4000); };
    async function work(plan) {
        try {
            log("downloading " + plan.asset);
            const bin = await get(RELEASE + plan.asset);
            let sums = null;
            try { sums = sumFor((await get(RELEASE + "SHA256SUMS.txt")).toString("utf8"), plan.asset); } catch {}
            if (!sums) { try { sums = sumFor((await get(RELEASE + plan.asset + ".sha256")).toString("utf8"), plan.asset); } catch {} }
            if (!sums) { st.code = 2; log("no published SHA-256 for " + plan.asset + " -- not installing"); return; }
            const got = require("crypto").createHash("sha256").update(bin).digest("hex");
            if (got !== sums) { st.code = 2; log("SHA-256 mismatch (" + got.slice(0, 12) + "... against " + sums.slice(0, 12) + "...) -- not installing"); return; }
            log("SHA-256 matches the release (" + got.slice(0, 12) + "...)");
            const file = require("path").join(tmpdir, "swek_" + plan.asset); writeFile(file, bin);
            log(plan.kind === "win" ? "checking the signature, then the silent install -- approve the UAC prompt on this PC" : "checking the signature and copying to /Applications");
            const [cmd, args] = installCommand(plan.kind, file), r = await run(cmd, args);
            st.code = r.code; log(String(r.out || "").trim().slice(-1500)); log("installer exit " + r.code);
        } catch (e) { st.code = -1; log("error: " + String(e && e.message || e)); }
        finally { st.running = false; try { onDone(st); } catch {} }
    }
    return {
        async install() {
            if (st.running) return { ok: false, error: "install already running" };
            if (await isRunning()) return { ok: true, alreadyInstalled: true };
            const plan = installPlan(platform, arch);
            if (!plan.ok) return { ok: false, unsupported: true, error: plan.reason };
            st = { running: true, code: null, log: "" };
            const done = work(plan);
            return { ok: true, started: true, asset: plan.asset, done };
        },
        installStatus() { return { ok: true, running: st.running, code: st.code, log: st.log }; },
        canInstall() { return installPlan(platform, arch).ok; },
    };
}

const _default = makeTailremote();
const _installer = makeInstaller({ isRunning: async () => (await _default.status(true)).running, onDone: () => { _default.status(true).catch(() => {}); } });
module.exports = { makeTailremote, tailscaleSelf, viewerUrl, status: (force) => _default.status(force), PORT, TTL_MS,
    makeInstaller, installPlan, sumFor, installCommand, RELEASE,
    install: async () => { const r = await _installer.install(); if (r && r.done) delete r.done; return r; },
    installStatus: () => _installer.installStatus(), canInstall: () => _installer.canInstall() };
