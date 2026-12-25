// WebGLEngine/ai-bridge/fromHere.js -- 2026-12-25 -- WHETHER A PAGE OF THIS BRIDGE IS ASKING, OR SOME OTHER WEBSITE THAT HAPPENS TO BE OPEN IN THE SAME BROWSER.
//
// A browser lets any website send things to this computer. What comes back may be kept from that site, but what was asked for is done all the same, and a socket is not even kept from it. So being asked from this computer is
// not yet being asked by its owner. A browser says which page is asking (Origin, Sec-Fetch-Site); a program (VBA, curl, another SweK box) says nothing of the kind, and is not meant here: it passes.
//   fromHere   the page asking came from this bridge itself. Asked by whatever works something real: lamps, films (routes/town.js).
//   atHome     and it was opened under a name that nobody else can own. A public name can be pointed at this computer by whoever owns it, and their page would then count as one of ours. Asked by the terminal.
// Gate: tools/ship/tunnelLogin-selfcheck.mjs.
"use strict";
const net = require("node:net");
/** False for a page of any other site, and for one of another port or name of this same computer. */
const fromHere = (req) => { const h = (req && req.headers) || {}; if (/^cross-/.test(h["sec-fetch-site"] || "") || h["sec-fetch-site"] === "same-site") return false; if (!h.origin) return true; try { return new URL(h.origin).host === h.host; } catch (e) { return false; } };
/** localhost, an address, a name without a dot, or one of the endings that are kept for homes: none of them can be bought. */
const ownName = (host) => { let n; try { n = new URL("http://" + host).hostname.toLowerCase().replace(/\.$/, ""); } catch (e) { return false; } return net.isIP(n.replace(/^\[|\]$/g, "")) > 0 || !n.includes(".") || /\.(localhost|local|lan|home|home\.arpa|internal|localdomain)$/.test(n); };
const atHome = (req) => { const h = (req && req.headers) || {}; return fromHere(req) && ((!h.origin && !h["sec-fetch-site"]) || ownName(h.host || "")); };
module.exports = { fromHere, atHome, ownName };
