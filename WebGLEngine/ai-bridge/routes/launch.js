// WebGLEngine/ai-bridge/routes/launch.js -- 2026-12-30 -- /launch ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { PORT }) {
    // v679 — Shield Debug remote control. Wireless ADB to an Android device
    // on the LAN (designed for Nvidia Android TV Device at 192.168.10.114 but works
    // for any wireless-ADB Android). Whitelisted action set so the panel
    // can't be coerced into running arbitrary shell. Requires `adb` on PATH
    // on the PC + the target paired (Settings → Developer → Wireless debug
    // → "Allow" the fingerprint on first connect).
    // v681 — Launch a fresh Chrome window in the selected mode (tabbed / app
    // / kiosk). Spawned as a new process; the caller's current tab survives.
    // Only Chrome is supported; falls back with an error if not installed.
    if (req.method === "POST" && req.url === "/launch/window") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            const reply = (obj, code = 200) => {
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            let j;
            try { j = body ? JSON.parse(body) : {}; }
            catch { return reply({ ok: false, error: "bad JSON body" }, 400); }

            const mode = String(j.mode || "tabbed");
            const size = String(j.size || "1280x720");
            const url  = String(j.url || `http://localhost:${PORT}/`);

            // Strict URL validation — must point at our own host.
            if (!/^https?:\/\/[a-zA-Z0-9.\-_:]+\/?[\w/.\-?=&%#]*$/.test(url)) {
                return reply({ ok: false, error: "invalid URL" }, 400);
            }
            // Strict mode validation
            if (!["tabbed", "app", "kiosk"].includes(mode)) {
                return reply({ ok: false, error: "invalid mode" }, 400);
            }
            // Strict size validation (1234x567 or "default")
            const sizeArg = (size === "default") ? null
                : (/^\d{3,4}x\d{3,4}$/.test(size) ? size.replace("x", ",") : "1280,720");

            // Find Chrome
            const candidates = [
                "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
                "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
                process.env.LOCALAPPDATA && (process.env.LOCALAPPDATA + "\\Google\\Chrome\\Application\\chrome.exe"),
                "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                "/usr/bin/google-chrome",
                "/usr/bin/chromium",
                "chrome", // PATH fallback
            ].filter(Boolean);

            let chromeBin = null;
            try {
                const fs = require("fs");
                for (const c of candidates) {
                    if (c === "chrome") { chromeBin = "chrome"; break; }
                    try { if (fs.existsSync(c)) { chromeBin = c; break; } } catch {}
                }
            } catch {}
            if (!chromeBin) {
                return reply({ ok: false, error: "Chrome not found in standard paths. Install Chrome or add chrome.exe to PATH." });
            }

            // Build the args list
            const args = [];
            if (mode === "app") {
                args.push(`--app=${url}`);
                if (sizeArg) args.push(`--window-size=${sizeArg}`);
            } else if (mode === "kiosk") {
                args.push("--kiosk");
                args.push(url);
            } else {
                // tabbed — just open the URL in a fresh window
                args.push("--new-window");
                args.push(url);
            }

            try {
                const { spawn } = require("child_process");
                const child = spawn(chromeBin, args, {
                    detached: true,
                    stdio: "ignore",
                });
                child.unref();
                return reply({
                    ok: true,
                    mode, size: sizeArg || "default", url,
                    pid: child.pid,
                    note: `chrome ${args.join(" ")}`,
                });
            } catch (e) {
                return reply({ ok: false, error: e?.message || "spawn failed" });
            }
        });
        return;
    }
    return NEXT;
};
