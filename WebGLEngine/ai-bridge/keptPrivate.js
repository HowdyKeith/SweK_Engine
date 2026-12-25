"use strict";
// WebGLEngine/ai-bridge/keptPrivate.js -- 2026-12-25 -- WHAT THE PAGE SERVER KEEPS TO ITSELF.
//
// The bridge keeps what it must remember beside its own code: the token for Home Assistant, the keys for Govee, Kaggle and Discord, the password for the Xbox. And the page server gave every file below the engine's folder to
// whoever asked for it by name. Found on 2026-12-25, while looking for a place for a stream key: GET /ai-bridge/ha.config.json came back with the token in it, to anybody on the network, and to a tunnel's visitor as
// well where no password was set, or to one who had logged in. No page asks for any of these files: the routes tell what a page may know.
//   So of the bridge's own folder only code and writing are served, and of its data only what is in the project for everybody to read (KNOWN). The folders below it (the voices it made, the models it found) are as
// before, but for the one with its certificate in it, and for settings and logs. A private key is given out from nowhere.
//   THE NAME IS JUDGED AS THE DISK HAS IT: on Windows HA.CONFIG.JSON, "ha.config.json." and HACONF~1.JSO are all one file, and a list of names to refuse would let two of them through. Hence a list of what may go.
//   THE SAME RULE HOLDS FOR WHAT LEAVES THE COMPUTER AS A FOLDER OR A ZIP (packagerBridge.js, showcase-export.js), each of which had a list of names of its own, and each was short of some; and for git, which knew
// two of the sixty (the project's .gitignore). None of them was in any commit or in any of the 134 release zips that could be read, as far as names tell.
// Gate: tools/ship/keptPrivate-selfcheck.mjs, with the real bridge.
const fs = require("fs"), path = require("path");
const CODE = /^[^:]+\.(js|mjs|cjs|css|html|md|svg|png|jpg|ico|wasm|bat|ps1|vbs|py|sh)$/i, KNOWN = new Set(["asset-heights.seed.json", "catalog-snapshot.json", "drive.example.json", "ha.config.example.json", "install_catalog.json", "package.json", "rgb.config.example.json"]);
/** Whether one path names something the page server must not give out. Pure. `sep`-blind: both kinds of slash count. */
function secret(file) {
    const parts = String(file).split(/[\\/]+/).filter(Boolean).map((p) => (/^\.+$/.test(p) ? p : p.replace(/[. ]+$/, "").replace(/(.):.*$/, "$1"))), name = parts.pop() || "", at = parts.map((p) => p.toLowerCase()).lastIndexOf("ai-bridge");   // Windows drops a dot at the end, and a colon begins the name of a stream
    if (/^\.env/i.test(name) || /\.(pem|key|p12|pfx|jks|keystore)$/i.test(name)) return true; if (at < 0) return false;
    if (at === parts.length - 1) return !CODE.test(name) && !KNOWN.has(name.toLowerCase()); return /^certs/i.test(parts[at + 1]) || /\.(ya?ml|log|flag)(\.\d+)?$/i.test(name);
}
/** The same for a file on the disk, by the name it was asked for and by the one it has. */
function isPrivate(file, real = fs.realpathSync.native) { let own = ""; try { own = real(file); } catch (e) { own = path.resolve(file); } return secret(file) || secret(own); }
module.exports = { isPrivate, secret, KNOWN };
