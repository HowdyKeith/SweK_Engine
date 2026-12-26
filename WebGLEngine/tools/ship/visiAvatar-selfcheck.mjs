// WebGLEngine/tools/ship/visiAvatar-selfcheck.mjs -- 2026-12-23
//
// The gate for the Visi avatar choice: vendor/visi (joshkim456/visi's core, MIT, types erased), ui/visiDrive.mjs (what
// moves it), /visi-avatar.html (the page) and the "visi" mode in ui/avatarSwitch.js.
// Run: node tools/ship/visiAvatar-selfcheck.mjs (a few seconds; one headless page).
// SABOTAGED 2026-12-23, each restored after:
//   V1 talking off leaves the face speaking        -> 1 red (the relay)
//   V2 the drive ignores swek:move "error"         -> 1 red (the relay)
//   V3 mount always throws                         -> 2 red (the figure is drawn, the page runs)
//   V4 PROVENANCE names another commit             -> 1 red (PROVENANCE)
//   V5 the "visi" mode moved before the Ultron orb -> 1 red (the choice)
//   V6 the page drops swek:talking                 -> 1 red (the page runs)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createVisi } from "../../vendor/visi/state.mjs";
import { FEELING_NAMES } from "../../vendor/visi/feelings.mjs";
import { PAD_POINTS, nearestFeeling, sharesAt } from "../../vendor/visi/pad.mjs";
import * as DR from "../../ui/visiDrive.mjs";
import { MODES } from "../../ui/avatarSwitch.js";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), V = path.join(ENG, "vendor", "visi"), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const read = (f) => fs.readFileSync(path.join(V, f), "utf8");

// 1. the vendored body carries its licence and says what was changed
const lic = read("LICENSE"), prov = read("PROVENANCE.txt");
const mods = fs.readdirSync(V, { recursive: true }).map((f) => String(f).split(path.sep).join("/")).filter((f) => f.endsWith(".mjs")).sort();
ok("!! vendor/visi carries the MIT License with its holder", /^MIT License\n\nCopyright \(c\) 2026 joshkim456\n/.test(lic) && /The above copyright notice and this permission notice shall be included/.test(lic));
ok("!! PROVENANCE names the upstream, the commit, what was taken and what was not", /github\.com\/joshkim456\/visi/.test(prov) && /commit a33c738/.test(prov) && /TAKEN: src\/core\/render\.ts/.test(prov) && /NOT TAKEN: src\/react/.test(prov));
ok("all twenty-two modules say where they came from and that only the types and import names changed; none imports React, or anything outside the directory",
    mods.length === 22 && mods.every((f) => { const s = read(f); return s.startsWith(`// vendor/visi -- joshkim456/visi src/core/${f.replace(/\.mjs$/, ".ts")} at a33c738 (MIT, see LICENSE). MODIFIED:`) &&
        [...s.matchAll(/^(?:import|export)[^;]*?from "([^"]+)"/gm)].every((m) => m[1].startsWith(".") && mods.includes(path.posix.join(path.posix.dirname(f), m[1]))); }), `${mods.length} modules`);

// 2. the feelings, as upstream placed them
const anger = sharesAt(PAD_POINTS.angry), mid = sharesAt({ pleasure: -0.8, arousal: 0.7, dominance: 0.6 });
ok("eleven feelings, each its own nearest; on a named point it is that feeling alone, and between them the shares sum to 1", FEELING_NAMES.length === 11 && FEELING_NAMES.every((n) => nearestFeeling(PAD_POINTS[n]) === n) &&
    anger.angry === 1 && Math.abs(Object.values(mid).reduce((a, b) => a + b, 0) - 1) < 1e-12 && mid.angry > 0.5 && mid.angry < 1);

// 3. what moves it in SweK, against the real store
const rig = () => { const visi = createVisi({ figure: "visitor" }), accents = [], accent = visi.accent; visi.accent = (k) => { accents.push(k); accent(k); };
    return { visi, accents, d: DR.createVisiDrive(visi), st: () => visi.state.activity + ":" + (visi.state.feeling ? nearestFeeling(visi.state.feeling) : "-") }; };
{
    const { visi, accents, d, st } = rig(), seq = [st()];
    d.wakeState("capturing"); seq.push(st());
    d.wakeState("busy"); seq.push(st());
    d.wakeState("nonsense"); seq.push(st());
    d.reply(3000); seq.push(st()); d.tick(3000 + DR.REPLY_MS - 1); seq.push(st()); d.tick(3000 + DR.REPLY_MS); seq.push(st());
    d.error(); seq.push(st());
    visi.feel(null); d.transcript(); d.tick(99999); seq.push(st());
    ok("!! the voice layer's events: capturing -> listening with a nod; busy -> thinking; an unknown state nothing; a reply speaks for REPLY_MS, then idle and warm; an error startles; a transcript thinks",
        J(seq) === J(["idle:-", "listening:-", "thinking:-", "thinking:-", "speaking:-", "speaking:-", "idle:warm", "idle:startled", "thinking:-"]) && J(accents) === J(["soft-nod"]), J(seq));
}
{
    const { visi, accents, d, st } = rig(), seq = [], step = (f) => { f(); seq.push(st()); };
    step(() => d.talking(false)); step(() => d.talking(true)); step(() => d.move("nod")); step(() => d.talking(false));
    step(() => d.move("error")); step(() => d.move("cheer")); step(() => d.move("idle")); step(() => d.move("wave")); step(() => d.move("dance"));
    visi.feel(null); step(() => { d.move("spin"); d.move("__proto__"); });
    ok("!! the switch's relay: talking -> speaking, its end idle and warm; error -> startled; cheer and dance -> delighted; wave and nod -> warm; idle clears the look; spin, an unknown name, and talking off when not talking change nothing",
        J(seq) === J(["idle:-", "speaking:-", "speaking:warm", "idle:warm", "idle:startled", "idle:delighted", "idle:-", "idle:warm", "idle:delighted", "idle:-"]) && J(accents) === J(["soft-nod"]), J(seq));
}
{
    const { visi, d } = rig(); d.move("error"); const left = visi.state.feeling.until - Date.now(); visi.feel(null);
    ok("a look passes: it is held LOOK_S seconds, then the resting mood returns", Math.abs(left - DR.LOOK_S * 1000) < 200, `${left} ms`);
}

// 4. the choice in the avatar switch, and the page
const ids = MODES.map((m) => m.id), u = MODES.find((m) => m.id === "visi"), page = fs.readFileSync(path.join(ENG, "visi-avatar.html"), "utf8"), server = fs.readFileSync(path.join(ENG, "server.html"), "utf8");
ok("!! \"visi\" is a choice in ui/avatarSwitch.js, right after the Ultron orb, framing /visi-avatar.html?embed=1", u && u.kind === "frame" && u.src === "/visi-avatar.html?embed=1" && ids.indexOf("visi") === ids.indexOf("ultron") + 1, ids.join(","));
ok("the page takes the relay from its own origin only, honours reduced motion, and has a door on server.html", /e\.origin !== location\.origin/.test(page) && /prefers-reduced-motion/.test(page) && /href="\/visi-avatar\.html"/.test(server));

// 5. it draws: two feelings that must look different, and the page as the switch frames it, moved by the switch's own message
const SCRIPT = `async () => {
    const { mount } = await import("/vendor/visi/render.mjs"), { createVisi } = await import("/vendor/visi/state.mjs");
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // 2026-12-25 -- one figure that is angry and then calm, and not two of them: it is what the page does, and every figure more is another second of making its shader ready
    const c = document.createElement("canvas"); c.style.cssText = "width:160px;height:160px;display:block"; document.body.appendChild(c);
    const visi = createVisi({ figure: "visitor", restingMood: "angry" }), view = mount(c, visi, { still: true });
    const drawn = async () => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const t = document.createElement("canvas"); t.width = t.height = 160; const g = t.getContext("2d");
        await new Promise((r) => requestAnimationFrame(() => { g.drawImage(c, 0, 0, 160, 160); r(); }));
        const px = g.getImageData(0, 0, 160, 160).data, m = [0, 0, 0]; let lit = 0;
        for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) { lit++; m[0] += px[i]; m[1] += px[i + 1]; m[2] += px[i + 2]; }
        return { lit, corner: px[3], rgb: m.map((x) => Math.round(x / Math.max(1, lit))) };
    };
    const f = document.createElement("iframe"); f.src = "/visi-avatar.html?embed=1"; f.style.cssText = "width:200px;height:200px"; document.body.appendChild(f);
    const both = async () => { const angry = await drawn(); visi.setRestingMood("calm"); const calm = await drawn(); view.destroy(); c.remove(); return [angry, calm]; };
    const [[angry, calm]] = await Promise.all([both(), new Promise((r) => f.onload = r)]);   // 2026-12-24 -- at once, and it waits for the face to say it is there and not for a fixed time
    const b = f.contentDocument.body.dataset, until = async (ok) => { const t = performance.now(); while (!ok() && performance.now() - t < 9000) await wait(20); }; await until(() => b.visi && b.activity); const start = [b.visi, b.activity, b.feeling].join();
    f.contentWindow.postMessage({ type: "swek:talking", on: true }, location.origin); f.contentWindow.postMessage({ type: "swek:move", move: "error" }, location.origin); await until(() => b.activity === "speaking" && b.feeling === "startled"); await wait(60);
    return { angry, calm, start, moved: [b.activity, b.feeling].join() };
}`;
const r = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, timeoutMs: 90000 });
if (r.skipped) console.log(`  ----  the render rows were not run: ${r.reason}`);
else {
    const x = r.result || {}, a = x.angry, c = x.calm;
    ok("!! in a real browser the figure is drawn on a clear canvas, red while it is angry and blue once it is calm", r.ok && a && c && a.lit > 1000 && c.lit > 1000 && a.corner === 0 && a.rgb[0] > 1.5 * a.rgb[2] && c.rgb[2] > 1.5 * c.rgb[0], J({ ok: r.ok, reason: r.reason, angry: a, calm: c, errors: r.pageErrors }));
    ok("!! and the page, framed as the switch frames it, runs at rest, then speaks and startles on the switch's own messages, with no page error", x.start === "running,idle,neutral" && x.moved === "speaking,startled" && (r.pageErrors || []).length === 0, J({ start: x.start, moved: x.moved, errors: r.pageErrors }));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
