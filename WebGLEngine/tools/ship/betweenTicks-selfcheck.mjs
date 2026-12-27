// WebGLEngine/tools/ship/betweenTicks-selfcheck.mjs -- 2026-12-27 -- the gate for smooth flight: render/betweenTicks.mjs, and dogfight.html, bomber.html and es-flight6dof.html, which draw with it.
// Run: node tools/ship/betweenTicks-selfcheck.mjs [--pure] (about a minute). The pages are given a clock of their own, 60 and 144 pictures a second, and asked how far each aircraft went from picture to picture.
"use strict";
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import * as B from "../../render/betweenTicks.mjs"; import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0; const ok = (n, c, d) => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); if (!c) fails++; };
{
    const s = Math.SQRT1_2, q = B.turnBetween([1, 0, 0, 0], [-s, 0, 0, -s], 0.5), a = 2 * Math.atan2(q[3], q[0]) * 180 / Math.PI; ok("halfway through a quarter turn is an eighth of one, the short way round", Math.abs(a - 45) < 1e-9 && Math.abs(Math.hypot(...q) - 1) < 1e-12, J(a));
    const st = (x) => ({ pos: [x, 0, 9], vel: [30, 0, 0], q: [1, 0, 0, 0], omega: [0, 0, 0] }), seat = { state: { yaw: 3.1, pitch: 0 } }, c = { state: st(0), seats: [seat] }, r = { pos: [100, 0, 0], vel: [600, 0, 0] }, t = B.createBetween(1 / 30); t.keep([c]); const [one, two] = [c.state = st(1), seat.state = { yaw: -3.1, pitch: 0.2, gun: 5 }], place = r.pos, seen = []; for (const u of [0, 0.25, 1]) t.show([c], [r], u, () => seen.push([c.state.pos[0], +seat.state.yaw.toFixed(3), r.pos[0], seat.state.gun])); try { t.show([c], [r], 0.5, () => { throw new Error("x"); }); } catch (e) { /* asked for */ }
    ok("!! shown a quarter of the way, aircraft, turret and round are a quarter of the way, and afterwards everything is what it was, even if the drawing failed", J(seen) === J([[0, 3.1, 80, 5], [0.25, 3.121, 85, 5], [1, -3.1, 100, 5]]) && c.state === one && seat.state === two && r.pos === place, J(seen));
    c.state = st(500); let x = 0; t.show([c], [], 0.5, () => { x = c.state.pos[0]; }); ok("what was put somewhere else is there at once, not on its way", x === 500, J(x));
    const go = (hz) => { let p = 0; for (let i = 0; i < hz; i++) p += (1 - p) * B.ease(0.03, 1 / hz); return p; }; ok("a camera comes as far in a second on every screen, and at 60 pictures as it always did", Math.abs(go(60) - go(144)) < 1e-9 && Math.abs(go(60) - go(30)) < 1e-9 && Math.abs(B.ease(0.15, 1 / 60) - 0.15) < 1e-12 && B.ease(0.15, 0) === 0.15);
}
let pw = {}; const require = createRequire(import.meta.url); try { pw = resolvePlaywright(require); } catch (e) {} const why = process.argv.includes("--pure") ? "--pure" : browserSkipReason(pw.chromium, pw.from, HEADLESS_SHELL);
if (why) console.log(`  ----  no page was opened: ${why}`); else {
    const TYPE = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css" }, srv = http.createServer((q, r) => { const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": TYPE[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }); await new Promise((r) => srv.listen(0, "127.0.0.1", r)); let b = null;
    try {
        b = await pw.chromium.launch({ headless: true, executablePath: HEADLESS_SHELL || undefined, args: ["--no-sandbox", ...webglLaunchArgs().args] });
        const look = async ([file, hook, again]) => {
            const p = await (await b.newContext({ viewport: { width: 640, height: 400 } })).newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); await p.addInitScript(() => { window.__next = null; window.requestAnimationFrame = (f) => { window.__next = f; return 1; }; }); await p.goto(`http://127.0.0.1:${srv.address().port}/${file}`); await p.waitForFunction((h) => window[h] && window.__next, hook, { timeout: 60000 }); await p.evaluate((h) => window[h].ready, hook);
            const o = await p.evaluate(({ hook, again }) => {
                const D = window[hook], list = () => D.state().crafts || D.state().fleet, exact = () => list().map((c) => [c.pos, c.vel]); let clock = 1e6; const run = (hz, secs) => { const drawn = [], real = []; for (let i = 0; i < hz * secs; i++) { clock += 1000 / hz; const f = window.__next; window.__next = null; f(clock); drawn.push(D.drawn()); real.push(list().map((c) => c.pos)); } const uneven = (l) => { const s = l.slice(1).map((d, i) => Math.hypot(...d[0].map((x, k) => x - l[i][0][k]))).slice(6); return (Math.max(...s) - Math.min(...s)) / (s.reduce((a, x) => a + x, 0) / s.length); }; return { smooth: uneven(drawn), before: uneven(real), tick: D.state().tick, exact: JSON.stringify(exact()), camera: D.mainCamera().pos }; };
                clock = 1e6; { const f = window.__next; window.__next = null; f(clock); } const fresh = () => { if (again) D.newFight({ seed: 3 }); else D.reset(); }, out = {};
                fresh(); out.a = run(60, 1.5); fresh(); out.b = run(144, 1.5); fresh(); D.step(out.b.tick); out.told = JSON.stringify(exact()) === out.b.exact; return out;
            }, { hook, again }); await p.close(); return { file, ...o, errs };
        };
        for (const o of await Promise.all([["dogfight.html", "__dogfight", true], ["bomber.html", "__bomber", true], ["es-flight6dof.html", "__flightDemo", false]].map(look))) {
            ok(`!! *** ${o.file}: AN AIRCRAFT GOES AS FAR FROM EVERY PICTURE TO THE NEXT ***, where it stood and jumped`, [o.a, o.b].every((r) => r.smooth < 0.05 && r.before > 1.5), J([o.a, o.b].map((r) => [+r.smooth.toFixed(4), "was", +r.before.toFixed(2)])));
            ok(`!! ...and flies as it did, to the bit`, o.told && o.b.tick > 40 && !o.errs.length, J([o.b.tick, o.errs.slice(0, 2)]));
        }
    } catch (e) { ok("the pages ran", false, String((e && e.stack) || e).slice(0, 600)); } finally { if (b) await b.close(); srv.close(); }
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
