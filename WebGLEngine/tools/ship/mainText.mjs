// WebGLEngine/tools/ship/mainText.mjs -- 2026-12-30 -- main.js AS ONE TEXT, for whoever reads it rather than runs it.
//
// Sixteen thousand lines of main.js stand in main/*.mjs now, as functions that main.js calls in the place where the lines were. Some hundred tests look things up in its text, and a search
// for what must not be there would go green over what is left. mainText() puts every part back where it is called, in the words it had. tools/ship/bridgeText.mjs does this for the bridge.
// Gate: tools/ship/mainParts-selfcheck.mjs.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const MAIN = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "main.js");
const IMPORT = /^import \{ ([^}]*) \} from "\.\/main\/(\w+)\.mjs";\n/gm, NOW = /^\/\/ 2026-12-30 -- what the files in main\/ read and set of this one[^\n]*\nconst main = \{\n((?:    get .*\n)+)\};\n/m;
const back = (t, given) => { t = t.replace(/(\bimport\(\s*(?:\/\*.*?\*\/\s*)?["'`])\.\.\//g, "$1./"); return !/\bmain\b/.test(given) ? t : t.replace(/\(0, main\.(\w+)\)/g, "$1").replace(/\b(\w+): main\.\1\b/g, "$1").replace(/(?<![\w$.\/"'`-])main\.(?!js\b)([A-Za-z_$][\w$]*)/g, (m, n) => (back.names.has(n) ? n : m)); };
/** The parts that main.js calls, in their order: { file, part, given, taken, text, value }. */
export function mainParts(file = MAIN) {
    const src = fs.readFileSync(file, "utf8"), out = []; for (const m of src.matchAll(IMPORT)) { const t = fs.readFileSync(path.join(path.dirname(file), "main", m[2] + ".mjs"), "utf8").replace(/\r\n/g, "\n"); for (const part of m[1].split(", ")) {
        const call = src.match(new RegExp(`(?<![\\w.])${part}\\(\\{ ([^}]*) \\}\\)`)), as = t.match(new RegExp(`^export (?:function ${part}\\(\\{ ([^}]*) \\}\\) \\{\\n|const ${part} = \\(\\{ ([^}]*) \\}\\) => )`, "m")), value = !!(as && as[2] !== undefined), end = as ? t.indexOf(value ? ";\n" : "\n}\n", 0) : -1;
        let text = null; if (as) { const from = as.index + as[0].length, next = t.indexOf("\nexport ", from), all = t.slice(from, next < 0 ? t.length : next); text = value ? all.replace(/;\n+$/, "") : all.replace(/\n\}\n+$/, ""); }
        out.push({ file: m[2], part, call: call ? call[0] : null, at: call ? call.index : -1, given: call ? call[1] : null, taken: as ? as[1] ?? as[2] : null, text, value }); } }
    return out.sort((a, b) => a.at - b.at);
}
/** What stands behind `main` for them: [name, can it be set]. */
export const mainNow = (file = MAIN) => [...((fs.readFileSync(file, "utf8").match(NOW) || [])[1] || "").matchAll(/^    get (\w+)\(\) \{ return (\w+); \},(?: set (\w+)\(v\) \{ (\w+) = v; \},)?$/gm)].map((m) => ({ name: m[1], same: m[2] === m[1] && (!m[3] || (m[3] === m[1] && m[4] === m[1])), set: !!m[3] }));
/** main.js with its parts put back; one from before 2026-12-30 comes back as it is. */
export function mainText(file = MAIN) {
    let src = fs.readFileSync(file, "utf8"); const parts = mainParts(file); if (!parts.length) return src; back.names = new Set(mainNow(file).map((x) => x.name)); for (const p of parts) { if (p.text === null || p.call === null) throw new Error(`mainText: main/${p.file}.mjs and main.js do not agree on ${p.part}`); src = src.replace(p.value ? p.call : p.call + ";", () => back(p.text, p.given)); }
    return src.replace(IMPORT, "").replace(NOW, "");
}
