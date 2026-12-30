// WebGLEngine/tools/ship/bumpVersion.mjs -- 2026-12-30 -- THE NEXT VERSION, IN BOTH FILES, AND THE OLD LINE TO THE NOTES.
//
// Run: node tools/ship/bumpVersion.mjs vNNNN --note <file>        (at once; --root <folder> for another copy of the engine)
//
// main.js and brain/brain.js hold one version line each. Until 2026-12-30 the lines of all versions before it stood round it as comments: 2.1 of main.js's 3.9 MB, 1.4 of brain.js's 1.6,
// and every chat that shipped met every other in them. They are in docs/version-notes-engine.md and docs/version-notes-brain.md now. This writes the new line in its place and puts the old
// one, as a comment, on top of the notes. The note is one paragraph; its line breaks become spaces. It changes nothing unless it can change all four files.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import VM from "./versionMarker.js";

const A = process.argv.slice(2), at = (k) => { const i = A.indexOf(k); return i < 0 ? null : A[i + 1]; };
const root = path.resolve(at("--root") || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..")), next = A[0], file = at("--note");
const stop = (why) => { console.error(`[bump] ${why}. Nothing was changed.`); process.exit(1); };
if (!/^v\d{4,5}$/.test(next || "") || !file) stop("Say the version and the note: node tools/ship/bumpVersion.mjs vNNNN --note <file>");
let note; try { note = fs.readFileSync(file, "utf8").replace(/\s+/g, " ").trim(); } catch (e) { stop(`The note could not be read (${e.code})`); }
if (!note) stop("The note is empty");
const TOP = "## Above the version line\n\n````\n", out = [];
for (const [src, notes, name] of [["main.js", "docs/version-notes-engine.md", "ENGINE_VERSION"], ["brain/brain.js", "docs/version-notes-brain.md", "BRAIN_BUILD"]]) {
    let code, old; try { code = fs.readFileSync(path.join(root, src), "utf8"); old = fs.readFileSync(path.join(root, notes), "utf8"); } catch (e) { stop(`${e.path} could not be read (${e.code})`); }
    const m = VM.markerRe(name).exec(code), from = m ? code.lastIndexOf("\n", code.indexOf(`const ${name}`, m.index)) + 1 : -1, end = m ? code.indexOf("\n", from) : -1, line = m ? code.slice(from, end).replace(/\r$/, "") : "";
    if (!m || end < 0 || !line.startsWith(`const ${name} = "${m[1]}";`)) stop(`${src} has no ${name} line of its own`);
    if (+next.slice(1) <= +m[1].slice(1)) stop(`${src} is at ${m[1]} already, and ${next} is not after it`);
    if (old.split(TOP).length !== 2) stop(`${notes} has not the one place where a note goes`);
    out.push([src, code.slice(0, from) + `const ${name} = "${next}";   // ${next} -- ${note}` + code.slice(from + line.length)], [notes, old.replace(TOP, () => `${TOP}// ${line}\n`)]);
}
for (const [f, t] of out) fs.writeFileSync(path.join(root, f), t);
console.log(`[bump] ${next} in main.js and brain/brain.js; the line before it is on top of docs/version-notes-engine.md and docs/version-notes-brain.md`);
