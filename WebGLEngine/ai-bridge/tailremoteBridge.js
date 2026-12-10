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

const _default = makeTailremote();
module.exports = { makeTailremote, tailscaleSelf, viewerUrl, status: (force) => _default.status(force), PORT, TTL_MS };
