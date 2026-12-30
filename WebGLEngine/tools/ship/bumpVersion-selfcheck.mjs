// WebGLEngine/tools/ship/bumpVersion-selfcheck.mjs -- 2026-12-30 -- the version notes stay out of the code, and the next version keeps them so.
//
// Run: node tools/ship/bumpVersion-selfcheck.mjs        (~0.4 s)
//
// SABOTAGE LOG: see the bottom.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (r, f) => fs.readFileSync(path.join(r, f), "utf8"); let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); if (!c) fails++; }, J = JSON.stringify;
const FOUR = ["main.js", "brain/brain.js", "docs/version-notes-engine.md", "docs/version-notes-brain.md"], KIND = { "main.js": "ENGINE_VERSION", "brain/brain.js": "BRAIN_BUILD" };
console.log("bumpVersion-selfcheck");
const strays = Object.entries(KIND).map(([f, k]) => read(ENG, f).split("\n").filter((l) => new RegExp(`^\\s*//\\s*const ${k} = `).test(l)).length);
ok("!! *** NO OLD VERSION'S LINE STANDS IN THE CODE ***: a note that is over goes to docs/version-notes-*.md", J(strays) === "[0,0]", J(strays));
const kept = FOUR.slice(2).map((f, i) => read(ENG, f).split("\n").filter((l) => l.startsWith(`// const ${Object.values(KIND)[i]} = "v`)).length); ok("the notes that were moved are there: 189 lines of versions in each when they came, and only more since", kept.every((n) => n >= 189), J(kept));
const T = fs.mkdtempSync(path.join(os.tmpdir(), "swek-bump-")), note = path.join(T, "note.txt"), run = (...a) => spawnSync(process.execPath, [path.join(ENG, "tools", "ship", "bumpVersion.mjs"), ...a, "--root", T], { encoding: "utf8" }), now = () => FOUR.map((f) => read(T, f));
try {
    for (const d of ["brain", "docs"]) fs.mkdirSync(path.join(T, d)); for (const f of FOUR) fs.copyFileSync(path.join(ENG, f), path.join(T, f)); fs.writeFileSync(note, "one\ntwo $& three\n");
    const was = now(), live = (s, k) => s.split("\n").find((l) => l.startsWith(`const ${k} = `)), old = [live(was[0], "ENGINE_VERSION"), live(was[1], "BRAIN_BUILD")], r = run("v99998", "--note", note), is = now();
    ok("!! *** THE NEXT VERSION STANDS IN BOTH FILES ***, with its note on one line, and nothing else of the code moved", r.status === 0 && [0, 1].every((i) => is[i] === was[i].replace(old[i], () => `const ${Object.values(KIND)[i]} = "v99998";   // v99998 -- one two $& three`)), r.stderr);
    ok("!! and the line before it is whole, and first, in the notes; the rest of them is as it was", [0, 1].every((i) => is[i + 2] === was[i + 2].replace("````\n", () => "````\n// " + old[i] + "\n")));
    const bad = [["v99998", "--note", note], ["v1000", "--note", note], ["99999", "--note", note], ["v99999"], ["v99999", "--note", note + "x"]].map((a) => run(...a)); ok("the same again, an earlier one, no version, no note: refused in words", bad.every((x) => x.status === 1 && /Nothing was changed/.test(x.stderr)) && J(now()) === J(is), J(bad.map((x) => x.status)));
    fs.writeFileSync(path.join(T, FOUR[3]), "no place here\n"); const half = now(), h = run("v99999", "--note", note); ok("!! where one of the four cannot be changed, none is", h.status === 1 && J(now()) === J(half), h.stderr.trim());
} finally { fs.rmSync(T, { recursive: true, force: true }); }
console.log(fails ? `\n${fails} FAILED` : "\nall checks pass"); process.exit(fails ? 1 : 0);

// SABOTAGE LOG, 2026-12-30, each on the file itself and put back:
//   only the code is written, not the notes            -> red by name (the line before it is whole, and first, in the notes)
//   the note keeps its line breaks                     -> red by name (THE NEXT VERSION STANDS IN BOTH FILES)
//   each file is written as soon as it is read         -> red by name (where one of the four cannot be changed, none is)
//   an earlier version is let through                  -> red by name (the same again, an earlier one ...)
//   an old version's line stands in main.js again      -> red by name (NO OLD VERSION'S LINE STANDS IN THE CODE)
