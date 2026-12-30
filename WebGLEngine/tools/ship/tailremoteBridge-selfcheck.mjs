#!/usr/bin/env node
// tools/ship/tailremoteBridge-selfcheck.mjs -- v4944: TailRemote on the peer rows, and Extensa as a local-model preset.
//
// TailRemote (github.com/LewisOrton/tailremote, AGPL-3.0) is a remote-desktop host the reader installs; SweK only
// notices it. Each box answers for itself in /node/caps (`tailremote`: the viewer URL, or null), the peer probe passes
// it through only when it is an https://host:port address, and server.html's peer row shows a TailRemote button on
// exactly the rows that carry one. Extensa (github.com/Dialectmaterial/extensa, Apache-2.0) is an OpenAI-compatible
// server on 127.0.0.1:8087: the local-model panel gets a preset for it and Detect probes its port.
//
// Held here, with no TailRemote, Tailscale or Extensa on the box: the parse of `tailscale status --json`, the URL
// rule, the probe's branches and its cache through injected connect/tailscale/clock, one real TCP listener, and the
// wiring in server.js, server.html, mlxInstallBridge.js and ui/localMlxPanel.js.
//
// Sabotaged (each restored byte for byte): see the log at the foot of this file.

import { bridgeText } from "./bridgeText.mjs";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TR = require(path.join(ENG, "ai-bridge", "tailremoteBridge.js"));
let fails = 0;
const ok = (name, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };

console.log("1. the parse of `tailscale status --json`");
{
    const s = TR.tailscaleSelf({ Self: { DNSName: "galaxina.tail1234.ts.net.", TailscaleIPs: ["fd7a:115c:a1e0::1", "100.90.1.5"] } });
    ok("the MagicDNS name without its trailing dot, and the IPv4 tailnet address", s.dnsName === "galaxina.tail1234.ts.net" && s.ip === "100.90.1.5", JSON.stringify(s));
    ok("no Self -> nothing", JSON.stringify(TR.tailscaleSelf(null)) === JSON.stringify({ dnsName: null, ip: null }) && TR.tailscaleSelf({}).dnsName === null);
    ok("a name that is not a hostname is dropped (it ends up in an href)", TR.tailscaleSelf({ Self: { DNSName: "x'><script>.ts.net." } }).dnsName === null);
}

console.log("\n2. the viewer URL");
{
    const V = TR.viewerUrl;
    ok("loopback answered + a ts.net name -> https://<name>:7443", V({ loopback: true, dnsName: "a.b.ts.net", ip: "100.1.1.1" }) === "https://a.b.ts.net:7443");
    ok("tailnet answered, no name -> the tailnet address", V({ tailnet: true, ip: "100.1.1.1" }) === "https://100.1.1.1:7443");
    ok("nothing answered -> null, whatever the names", V({ dnsName: "a.b.ts.net", ip: "100.1.1.1" }) === null);
    ok("loopback only, with no address a remote viewer could use -> null", V({ loopback: true }) === null);
}

console.log("\n3. the probe's branches and its cache (injected connect, tailscale, clock)");
{
    const ts = { Self: { DNSName: "rig.tn.ts.net.", TailscaleIPs: ["100.64.0.9"] } };
    const mk = (open, tsj, clock) => { const calls = []; const t = TR.makeTailremote({ connect: async (h, p) => { calls.push(h + ":" + p); return open.includes(h); }, tailscale: async () => tsj, now: () => clock.t }); return { t, calls }; };
    let c = { t: 0 };
    let m = mk(["127.0.0.1"], ts, c); let r = await m.t.status();
    ok("loopback open -> running, via loopback, at the ts.net name; the tailnet address is not tried", r.running && r.via === "loopback" && r.url === "https://rig.tn.ts.net:7443" && m.calls.join() === "127.0.0.1:7443", JSON.stringify({ r, calls: m.calls }));
    m = mk(["100.64.0.9"], ts, c); r = await m.t.status();
    ok("loopback closed, tailnet open -> running, via tailnet", r.running && r.via === "tailnet" && r.url === "https://rig.tn.ts.net:7443" && m.calls.join() === "127.0.0.1:7443,100.64.0.9:7443", JSON.stringify(r));
    m = mk([], ts, c); r = await m.t.status();
    ok("nothing open -> not running, no URL", !r.running && r.url === null && r.via === null);
    m = mk(["127.0.0.1"], null, c); r = await m.t.status();
    ok("no Tailscale at all, loopback open -> running but no URL (no address to hand a viewer)", r.running && r.url === null);
    c = { t: 1000 }; m = mk(["127.0.0.1"], ts, c); await m.t.status(); const n1 = m.calls.length;
    c.t += TR.TTL_MS - 1; await m.t.status(); const n2 = m.calls.length;
    c.t += 1; await m.t.status(); const n3 = m.calls.length;   // exactly TTL after the first probe: stale
    await m.t.status(true); const n4 = m.calls.length;
    ok(`cached for under ${TR.TTL_MS / 1000} s, asked again at it, and on force`, n1 === 1 && n2 === 1 && n3 === 2 && n4 === 3, [n1, n2, n3, n4].join(","));
    let n = 0; const t2 = TR.makeTailremote({ connect: async () => { n++; await new Promise((z) => setTimeout(z, 20)); return true; }, tailscale: async () => ts, now: () => 0 });
    await Promise.all([t2.status(), t2.status(), t2.status()]);
    ok("three callers at once share one probe", n === 1, String(n));
    const t3 = TR.makeTailremote({ connect: async () => { throw new Error("boom"); }, tailscale: async () => ts, now: () => 0 });
    let r3 = null; try { r3 = await t3.status(); } catch (e) { r3 = { threw: String(e && e.message) }; }
    ok("a probe that throws reads as not running rather than failing /node/caps", !!r3 && r3.running === false && r3.url === null, JSON.stringify(r3));
}

console.log("\n4. a real listener: the default connect sees an open port, and a closed one");
{
    const srv = net.createServer((s) => s.destroy()); await new Promise((z) => srv.listen(0, "127.0.0.1", z));
    const port = srv.address().port, ts = async () => ({ Self: { DNSName: "box.tn.ts.net." } });
    const a = await TR.makeTailremote({ tailscale: ts, port }).status();
    await new Promise((z) => srv.close(z));
    const b = await TR.makeTailremote({ tailscale: ts, port }).status();
    ok(`listening on ${port}: running at https://box.tn.ts.net:${port}; closed: not running`, a.running && a.url === `https://box.tn.ts.net:${port}` && !b.running, JSON.stringify({ a, b }));
}

console.log("\n5. the wiring: /node/caps, the peer probe, the peer row");
const SJ = bridgeText(path.join(ENG, "ai-bridge", "server.js"));
const SH = fs.readFileSync(path.join(ENG, "server.html"), "utf8");
{
    const i = SJ.indexOf('req.url.split("?")[0] === "/node/caps"'), caps = SJ.slice(i, i + 1600);
    ok("/node/caps waits on the bridge and reports `tailremote` as its URL or null", i > 0 && /tailremoteBridge\.status\(\)\.catch\(\(\) => null\)/.test(caps) && /tailremote: \(_tr && _tr\.url\) \|\| null/.test(caps));
    const m = SJ.match(/tailremote: \(typeof caps\.tailremote === "string" && (\/.+?\/i)\.test\(caps\.tailremote\)\) \? caps\.tailremote : null/);
    let rule = null; try { rule = m && eval(m[1]); } catch {}
    const good = ["https://rig.tn.ts.net:7443", "https://100.64.0.9:7443"], bad = ["http://rig:7443", "https://rig.tn.ts.net:7443/x", "javascript:alert(1)", "https://a'b:7443", "https://rig.tn.ts.net"];
    ok("the peer probe passes a peer's `tailremote` through only as https://host:port", !!rule && good.every((u) => rule.test(u)) && bad.every((u) => !rule.test(u)), rule ? String(rule) : "no rule found");
    const j = SH.indexOf("pr.caps.tailremote"), row = SH.slice(j - 40, j + 1400);
    ok("the peer row shows the button only when the peer carries a URL, escaped, opening a new tab",
        j > 0 && /\(\(pr&&pr\.caps&&pr\.caps\.tailremote\)\s*\?\(/.test(row) && /href='"\+esc\(pr\.caps\.tailremote\)\+"\/'/.test(row) && /target='_blank' rel='noopener'/.test(row) && /:""\)\)?\+/.test(row));
    ok("it sits in the peer row renderer, beside RustDesk", SH.indexOf("function renderPeers(") < j && j < SH.indexOf("pr.caps.rustdeskId", j) && SH.indexOf("function probePeer(") > j);
}

console.log("\n6. Extensa: the preset and Detect's port");
{
    const MI = fs.readFileSync(path.join(ENG, "ai-bridge", "mlxInstallBridge.js"), "utf8"), P = fs.readFileSync(path.join(ENG, "ui", "localMlxPanel.js"), "utf8");
    ok("Detect probes 127.0.0.1:8087", /for \(const p of \[[^\]]*\b8087\b[^\]]*\]\) bases\.add\("http:\/\/127\.0\.0\.1:" \+ p\)/.test(MI));
    ok("the panel has an Extensa preset that sets the base URL to :8087 and empties the model field (so /v1/models names it)",
        /\["Extensa \(NVIDIA, :8087\)", "http:\/\/127\.0\.0\.1:8087"/.test(P) && /b\.onclick = \(\) => \{ url\.value = base; model\.value = ""; \};/.test(P) && P.indexOf("host.appendChild(presets)") > P.indexOf("host.append(url, model, key)"));
}

console.log("\n7. install on ask: the plan, the checksum, the signature-first commands, and the branches (injected download and run)");
{
    const P = TR.installPlan;
    ok("Windows x64 -> the setup.exe; Apple Silicon -> the .dmg; Linux, Intel Mac and Windows arm64 refused with a reason",
        P("win32", "x64").asset === "TailRemote-windows-x64-setup.exe" && P("darwin", "arm64").asset === "TailRemote-arm64.dmg" && !P("linux", "x64").ok && !P("darwin", "x64").ok && !P("win32", "arm64").ok && /linux/.test(P("linux", "x64").reason));
    const h = "ab".repeat(32);
    ok("the checksum file read by name, `*name` too, and a lone-hex .sha256; another asset's line is not taken",
        TR.sumFor(h + "  TailRemote-arm64.dmg\n" + "cd".repeat(32) + "  other.exe", "TailRemote-arm64.dmg") === h && TR.sumFor(h + " *dist/TailRemote-arm64.dmg", "TailRemote-arm64.dmg") === h &&
        TR.sumFor(h + "\n", "x") === h && TR.sumFor("cd".repeat(32) + "  other.exe\n" + "ef".repeat(32) + "  more.exe", "TailRemote-arm64.dmg") === null);
    const [wc, wa] = TR.installCommand("win", "C:\\T\\a'b.exe"), wps = wa[wa.length - 1];
    ok("Windows: the Authenticode signature must be Valid before the installer runs, then /VERYSILENT elevated; quotes doubled",
        wc === "powershell" && wps.indexOf("Get-AuthenticodeSignature") >= 0 && wps.indexOf("Get-AuthenticodeSignature") < wps.indexOf("Start-Process") && /\$s\.Status -ne 'Valid'\)\{[^}]*exit 3 \}/.test(wps) && /-ArgumentList '\/VERYSILENT' -Verb RunAs/.test(wps) && wps.includes("'C:\\T\\a''b.exe'"));
    const ms = TR.installCommand("mac", "/tmp/swek_TailRemote-arm64.dmg")[1][1];
    ok("macOS: set -e, codesign --verify before the copy into /Applications, then opened",
        ms.startsWith("set -e;") && ms.indexOf("codesign --verify --deep --strict") > 0 && ms.indexOf("codesign") < ms.indexOf("ditto") && ms.indexOf("ditto") < ms.indexOf("open -a /Applications/TailRemote.app"));
    const asset = Buffer.from("pretend installer bytes"), good = require("node:crypto").createHash("sha256").update(asset).digest("hex");
    const mkI = (o) => { const runs = [], gets = []; const files = {}; const I = TR.makeInstaller({ platform: "win32", arch: "x64", tmpdir: "/tmp/x",
        get: async (u) => { gets.push(u.replace(TR.RELEASE, "")); if (o.gets && u.replace(TR.RELEASE, "") in o.gets) { const v = o.gets[u.replace(TR.RELEASE, "")]; if (v instanceof Error) throw v; return Buffer.from(v); } if (u.endsWith(".exe")) return asset; throw new Error("HTTP 404"); },
        run: async (c, a) => { runs.push([c, a]); return o.run || { code: 0, out: "done" }; }, writeFile: (f, b) => { files[f] = b; }, isRunning: async () => !!o.running, ...(o.extra || {}) }); return { I, runs, gets, files }; };
    let t = mkI({ gets: { "SHA256SUMS.txt": good + "  TailRemote-windows-x64-setup.exe\n" } }); let r = await t.I.install(); await r.done;
    ok("a matching SHA-256 -> written to the temp dir and the signature-first command run once; exit 0 recorded",
        r.started && t.runs.length === 1 && t.runs[0][0] === "powershell" && !!t.files[path.join("/tmp/x", "swek_TailRemote-windows-x64-setup.exe")]   /* v4944: was the literal "/tmp/x/swek_...", red on the rig: the bridge joins with the native path module, so on win32 it writes "\\tmp\\x\\swek_..."; reproduced here by loading the bridge with path = path.win32 */ && t.I.installStatus().code === 0 && !t.I.installStatus().running, JSON.stringify(t.I.installStatus()));
    t = mkI({ gets: { "SHA256SUMS.txt": "00".repeat(32) + "  TailRemote-windows-x64-setup.exe" } }); r = await t.I.install(); await r.done;
    ok("a mismatching SHA-256 -> nothing written, nothing run, exit 2 and the reason in the log", t.runs.length === 0 && !Object.keys(t.files).length && t.I.installStatus().code === 2 && /mismatch/.test(t.I.installStatus().log));
    t = mkI({}); r = await t.I.install(); await r.done;
    ok("no checksum published (both files 404) -> not installed", t.runs.length === 0 && t.I.installStatus().code === 2 && /no published SHA-256/.test(t.I.installStatus().log) && t.gets.join() === "TailRemote-windows-x64-setup.exe,SHA256SUMS.txt,TailRemote-windows-x64-setup.exe.sha256");
    t = mkI({ gets: { "SHA256SUMS.txt": new Error("HTTP 404"), "TailRemote-windows-x64-setup.exe.sha256": good + "\n" } }); r = await t.I.install(); await r.done;
    ok("no SHA256SUMS.txt but an <asset>.sha256 -> that one is used", t.runs.length === 1 && t.I.installStatus().code === 0);
    t = mkI({ gets: { "SHA256SUMS.txt": good + "  TailRemote-windows-x64-setup.exe" }, run: { code: 3, out: "signature: NotSigned" } }); r = await t.I.install(); await r.done;
    ok("a signature the OS rejects (exit 3) is reported, with its reason", t.I.installStatus().code === 3 && /NotSigned/.test(t.I.installStatus().log));
    t = mkI({ running: true }); r = await t.I.install();
    ok("already serving -> alreadyInstalled, nothing downloaded", r.alreadyInstalled === true && t.gets.length === 0);
    t = mkI({ extra: { platform: "linux" } }); r = await t.I.install();
    ok("an unsupported platform -> refused with its reason, nothing downloaded", r.ok === false && r.unsupported && t.gets.length === 0 && t.I.canInstall() === false);
    let release; t = mkI({ gets: { "SHA256SUMS.txt": good + "  TailRemote-windows-x64-setup.exe" }, extra: { get: async (u) => { await new Promise((z) => (release = z)); return u.endsWith(".exe") ? asset : Buffer.from(good + "  TailRemote-windows-x64-setup.exe"); } } });
    const r1 = await t.I.install(), r2 = await t.I.install(); release();
    ok("a second install while one runs is refused", r1.started && r2.ok === false && /already running/.test(r2.error));
}

console.log("\n8. install on ask: the wiring, and the console asks before anything is sent");
{
    const i = SJ.indexOf('req.url.split("?")[0] === "/node/caps"'), caps = SJ.slice(i, i + 1700);
    ok("/node/caps says whether this box can take TailRemote; the probe passes it on only as true", /tailremoteCan: tailremoteBridge\.canInstall\(\)/.test(caps) && /tailremoteCan: caps\.tailremoteCan === true/.test(SJ));
    ok("the peer answers POST /tailremote/install and GET /tailremote/install/status; the console proxies both to a peer",
        /req\.url === "\/tailremote\/install"\) \{ tailremoteBridge\.install\(\)/.test(SJ) && /req\.url === "\/tailremote\/install\/status"\) \{ sendJson\(tailremoteBridge\.installStatus\(\)\)/.test(SJ) &&
        /"\/peer\/tailremote\/install"\) \{[\s\S]{0,300}_peerJSON\(base, "\/tailremote\/install", "POST"/.test(SJ) && /"\/peer\/tailremote\/install\/status"\) \{[\s\S]{0,400}_peerJSON\(base, "\/tailremote\/install\/status", "GET"/.test(SJ));
    const j = SH.indexOf("data-trinstall='"), btn = SH.slice(j - 120, j);
    ok("the Install button shows only on an online peer that can take it and is not serving it (the open button's else branch)",
        j > 0 && /:\(\(!off&&pr&&pr\.caps&&pr\.caps\.tailremoteCan\)\s*\?\("<button $/.test(btn) && SH.indexOf("pr.caps.tailremote)") < j);
    const k = SH.indexOf('closest("button[data-trinstall]")'), h = SH.slice(k, k + 3000);
    ok("clicking it asks first: confirm(...) returns before any request, and the prompt names the checksum, UAC and the Mac permissions",
        k > 0 && /if\(!confirm\(/.test(h) && h.indexOf("confirm(") < h.indexOf('fetch("/peer/tailremote/install"') && /\)\) return;/.test(h.slice(h.indexOf("confirm("), h.indexOf('fetch("/peer/tailremote/install"'))) && /SHA-256/.test(h) && /UAC/.test(h) && /Screen Recording/.test(h));
    ok("then it watches: a failed install is shown with its log, and the row re-renders once the peer reports a URL",
        /st\.running===false&&st\.code!==null&&st\.code!==0/.test(h) && /pr\.caps\.tailremote\)\|\|tries>36/.test(h));
}

console.log(fails ? `\n${fails} FAILED` : "\nALL GREEN");
process.exit(fails ? 1 : 0);

// Sabotage log (v4944, an isolated worktree, each restored byte for byte):
// T1 the trailing dot kept -> 4; T2 an IPv6 address taken -> 1; T3 the hostname filter dropped -> 1; T4 a URL with nothing
// answering -> 2; T5 the address preferred over the name -> 3; T6 the tailnet tried after loopback answered -> 3; T7 the
// tailnet never tried -> 1; T8 no cache -> 1; T9 force ignored -> 1; T10 no shared in-flight probe -> 1; T11 a throwing probe
// rethrown -> at first the gate itself died (exit 1, no row named), closed by catching it in its row -> 1; T12 the cache
// boundary `<` as `<=` -> 0 at first (the clock stepped past TTL, never onto it), closed by stepping onto it -> 1. S1 /node/caps
// reporting null -> 1; S2 the probe passing any string -> 1; S3 its rule unanchored -> 1; H1 the href unescaped -> 1; H2 the
// button on every row -> 1; E1 8087 not probed -> 1; E2 the preset keeping a typed model -> 1; E3 the preset on :8080 -> 1.
// Install on ask (same day, same worktree discipline), each -> 1 unless noted: I1 the SHA-256 compare skipped; I2 installing with
// no published sum; I3 the <asset>.sha256 fallback dropped -> 2; I4 any checksum line taken; I5 the Authenticode check dropped;
// I6 /VERYSILENT dropped; I7 codesign dropped; I8 `set -e` dropped; I9 PowerShell quotes not doubled; I10 Linux allowed -> 2;
// I11 an Intel Mac allowed; I12 a second concurrent install allowed; I13 reinstalling over a running TailRemote; I14 the exit
// code lost; W1 /node/caps never saying it can; W2 the probe passing any truthy value; W3 the peer route gone; W4 no confirm
// before the request; W5 the button on offline peers; W6 a failed install not shown.
