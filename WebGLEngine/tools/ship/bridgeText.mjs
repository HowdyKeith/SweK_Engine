// WebGLEngine/tools/ship/bridgeText.mjs -- 2026-12-30 -- THE BRIDGE AS ONE TEXT, for whoever reads it rather than runs it.
//
// ai-bridge/server.js was one file of 1.5 MB, and some ninety tests and tools look things up in its text: that a route asks who is there, that one stands before another, that nothing
// blocks. Most of its routes are in ai-bridge/routes/ now. Reading server.js alone, a search for what must NOT be there would go green over half the bridge. bridgeText() gives the text
// with every part put back in the place it is called from, in the words it had: `live.x` is x again, and the path of a require is the one server.js would write.
// Gate: tools/ship/bridgeParts-selfcheck.mjs.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const SERVER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "ai-bridge", "server.js");
/** The line of server.js that hands a request to a part, and what it hands over. */
export const CALL = /^    if \((\w+)Routes\.(part\d+)\(req, res, \{ ([^}]*) \}\) !== NEXT\) return;.*$/gm;
/** What the parts read and set of server.js while it runs, with the note above it. */
export const LIVE = /^\/\/ 2026-12-30 -- what the routes in[^\n]*\nconst live = \{\n((?:    get .*\n)+)\};\n/m;
/** The parts that server.js calls, in their order: { file, part, given, taken, text }; taken and text are null where the file has no such part. */
export function bridgeParts(file = SERVER) {
    const src = fs.readFileSync(file, "utf8"), dir = path.dirname(file), at = {}, texts = {}; for (const m of src.matchAll(/^const (\w+)Routes = require\("\.\/routes\/([\w.-]+)\.js"\);/gm)) at[m[1]] = m[2];
    return [...src.matchAll(CALL)].map(([line, fam, part, given]) => {
        const f = at[fam], all = f ? (texts[f] ??= fs.readFileSync(path.join(dir, "routes", f + ".js"), "utf8").replace(/\r\n/g, "\n")) : "", m = all.match(new RegExp(`^exports\\.${part} = function \\(req, res, \\{ ([^}]*) \\}\\) \\{\\n`, "m")), end = m ? all.indexOf("\n    return NEXT;\n};\n", m.index) : -1;
        return { line, file: f || null, part, given, taken: m ? m[1] : null, text: end < 0 ? null : all.slice(m.index + m[0].length, end) };
    });
}
/** The text of the bridge with its parts put back. `file`: the server.js of another copy of the engine; one from before 2026-12-30 comes back as it is. */
export function bridgeText(file = SERVER) {
    let src = fs.readFileSync(file, "utf8"); const parts = bridgeParts(file), out = new Set(parts.map((p) => p.file)); for (const p of parts) {
        if (p.text === null) throw new Error(`bridgeText: ${p.file || "?"}.js has no ${p.part}`); let t = p.text.replace(/((?:require(?:\.resolve)?|import)\(\s*(?:\/\*.*?\*\/\s*)?["'`])\.\.\/(\.\.\/)?/g, (_, a, up) => a + (up || "./"));
        if (/\blive\b/.test(p.given)) t = t.replace(/\(0, live\.(\w+)\)/g, "$1").replace(/\b(\w+): live\.\1\b/g, "$1").replace(/\blive\.(\w+)/g, "$1"); src = src.replace(p.line, () => t);
    }
    // what is there only to hand the parts over goes too: a route file that is all parts, NEXT, and `live`
    return !parts.length ? src : src.replace(/^const \w+Routes = require\("\.\/routes\/([\w.-]+)\.js"\);.*\n/gm, (l, f) => (out.has(f) ? "" : l)).replace(/^const NEXT = require\(.*\n/m, "").replace(LIVE, "");
}
