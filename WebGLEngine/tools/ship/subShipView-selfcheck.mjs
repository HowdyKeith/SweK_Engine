// WebGLEngine/tools/ship/subShipView-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subShipView-selfcheck.mjs      (about a minute: sub-vs-ship3d.html on WebGL2 in headless Chromium)
//
// THE SUB-VERSUS-SHIP VIEW, HELD (sub-vs-ship3d.html; Keith, 2026-11-28: "a 3D sub-versus-ship view"). The page runs brain/subShipDuel.mjs in the browser and replays its
// trace in three.js. The replay is held still at chosen times (window.__subShip.at(t)) and read back:
//
//   1  THE SAME DUEL   no page error, no GL error; the duel the page ran is node's -- the same winner and ticks, the same events tick for tick, their numbers and the score
//                      within 1e-9 (the page's V8 may round a Math.sin differently from node's in the last bit: the same duel, not always the same bits)
//   2  WHERE IT WAS    at eleven times through the duel the sub's mesh is at its trace row (arena x, -depth, arena y) on its heading, the ship's at its row on its heading,
//                      and one torpedo mesh and one charge mesh is shown for each running in that row, each where the row has it
//   3  WHAT HAPPENED   just after a charge goes off a flash is shown AT the blast (its event's position) and the light flares; before the first blast none is; just after a torpedo
//                      hits, a flash at the ship
//   4  IT IS DRAWN     hiding the ship, then the sub, changes the pixels where each is projected (each is on screen, not only in the scene graph); the HUD shows the row's hit points
//   5  THE PICKERS     choosing another class, helm and seed reruns node's duel for them, and the ship drawn is that class's
//   6  THE CONVOY      (2026-11-28) &escort and &sub: a convoy with the knuckling sub is node's duel, the escort drawn at its trace row, the HUD showing it
//   8  DEFAULTS      (2026-11-29) the page opens on the study's verdicts (the hedgehog helm; the raider with an escort); a hedgehog salvo is drawn where the trace has it
//   12 THE POLISH    a mission sets its duel and is judged; the best score kept; every ping, salvo and blast sounded; the periscope and the bridge where they belong
//   11 THE GAME      the difficulty sets the AI; the sonar shows what the player's side knows; each side's touch buttons; the end screen, its verdict and score; Play again
//   9  PLAY          ?play=sub / ?play=ship: the keys turn, dive, fire, roll a charge and throw a salvo, and the AI flies the other side
//   7  AT NIGHT        ?lights=1: a searchlight from each ship, a light at a blast while its flash lasts (none before), and the lamps only add light
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, HEADLESS_SHELL, WEBGL_DEFAULT_ARGS } from "./playwrightResolve.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as EVA from "../../brain/subChargeEvasion.mjs";

const require = createRequire(import.meta.url), { chromium } = resolvePlaywright(require), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const section = async (fn) => { try { await fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };
console.log("subShipView-selfcheck -- sub-vs-ship3d.html: the duel in 3D\n");
const nodeDuel = (cls, helm, seed) => D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, D.scenario(seed, { cls, helm }));

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json" };
const srv = http.createServer((q, r) => {
    const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0])); if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); return r.end(fs.readFileSync(f)); }
    r.writeHead(404); r.end();
});
await new Promise((res) => srv.listen(0, "127.0.0.1", res));
const browser = await chromium.launch({ args: [...WEBGL_DEFAULT_ARGS], ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}) });
const page = await browser.newPage({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 }), errors = [];
page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (/GL_INVALID|Shader Error|WebGLProgram/.test(m.text())) errors.push(m.text().slice(0, 160)); });
const CLS = "corvette", HELM = "hunter", SEED = 1;
await page.goto(`http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html?cls=${CLS}&helm=${HELM}&seed=${SEED}&sub=plain&pause=1`);   // the plain sub named: with no escort the page opens on the trained one (the second study, C)
await page.waitForFunction(() => window.__subShip && window.__subShip.frames > 2, null, { timeout: 120000 });

console.log("1. THE SAME DUEL");
const want = nodeDuel(CLS, HELM, SEED);
await section(async () => {
    const got = await page.evaluate(() => { const r = window.__subShip.run.r; return { winner: r.winner, score: r.score, ticks: r.ticks, events: JSON.stringify(r.events) }; });
    ok("!! IT RUNS: no page error, no GL error", errors.length === 0, errors.slice(0, 2).join(" | "));
    // THE PAGE'S V8 IS NOT NODE'S: they can differ in the last bit of a Math.sin (found by this row: a datum depth 17.18882605056291 in the page, ...913 in node). So the events
    // are compared tick for tick and type for type EXACTLY, and every number in them to 1e-9 relative -- the same duel, not the same bits
    const ge = JSON.parse(got.events), same = (a, b) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)) : Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((v, i) => same(v, b[i])) : a && typeof a === "object" ? b && typeof b === "object" && Object.keys(a).join() === Object.keys(b).join() && Object.keys(a).every((k) => same(a[k], b[k])) : a === b);
    const exact = ge.length === want.events.length && ge.every((e, i) => e.tick === want.events[i].tick && e.type === want.events[i].type), bits = got.events === JSON.stringify(want.events);
    ok("!! THE DUEL THE PAGE RAN IS NODE'S: the same winner and ticks, the same events tick for tick, every number in them within 1e-9, the score within 1e-9 (corvette, hunter, seed 1)", got.winner === want.winner && got.ticks === want.ticks && exact && same(ge, JSON.parse(JSON.stringify(want.events))) && Math.abs(got.score - want.score) < 1e-9, `${got.winner}, ${got.ticks} ticks, ${want.events.length} events, ${bits ? "bit for bit" : "equal to rounding (not bit for bit)"}`);
});

console.log("2. WHERE IT WAS");
await section(async () => {
    const res = await page.evaluate(() => {
        const h = window.__subShip, run = h.run, out = [], near = (a, b, e = 1e-3) => Math.abs(a - b) < e;
        const angle = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 1e-3;
        for (let k = 0; k <= 10; k++) {
            const idx = Math.floor((run.trace.length - 1) * k / 10), t = (idx + 0.5) * 0.2, shown = h.at(t), row = run.trace[idx], sm = h.subMesh, shm = h.shipMesh;   // the middle of row idx's 0.2 s: the gate picks the row, not the page
            const sub = near(sm.position.x, row.sub.x) && near(sm.position.y, -row.sub.depth) && near(sm.position.z, row.sub.y) && angle(sm.rotation.y, row.sub.heading);
            const ship = near(shm.position.x, row.ship.x) && near(shm.position.z, row.ship.y) && angle(shm.rotation.y, row.ship.heading) && shm.visible;
            const vis = (l) => l.filter((m) => m.visible);
            const at = (meshes, list) => meshes.length === list.length && list.every((p) => meshes.some((m) => m.userData.id === p.id && near(m.position.x, p.x) && near(m.position.y, -p.depth) && near(m.position.z, p.y)));
            out.push({ t, rowOk: shown === row && row.tick === idx * 6, sub, ship, torps: at(vis(h.pools.torps), row.torps), charges: at(vis(h.pools.charges), row.charges), nt: row.torps.length, nc: row.charges.length });
        }
        return out;
    });
    ok("!! THE ROW SHOWN AT t IS THE TRACE'S ROW FOR t (one every 6 ticks, 0.2 s)", res.every((r) => r.rowOk));
    ok("!! THE SUB IS AT ITS TRACE ROW, eleven times through the duel: (x, -depth, y), on its heading", res.every((r) => r.sub));
    ok("!! THE SHIP IS AT ITS TRACE ROW, on its heading", res.every((r) => r.ship));
    const busy = await page.evaluate(() => { const h = window.__subShip, tr = h.run.trace, rt = tr.find((r) => r.torps.length > 0), rc = tr.find((r) => r.charges.length > 1); return [rt, rc].map((r) => r ? r.tick / 30 + 0.01 : null); });
    const more = await page.evaluate((ts) => ts.filter((t) => t !== null).map((t) => { const h = window.__subShip, row = h.at(t), near = (a, b) => Math.abs(a - b) < 1e-3, vis = (l) => l.filter((m) => m.visible);
        const at = (meshes, list) => meshes.length === list.length && list.every((p) => meshes.some((m) => m.userData.id === p.id && near(m.position.x, p.x) && near(m.position.y, -p.depth) && near(m.position.z, p.y)));
        return { torps: at(vis(h.pools.torps), row.torps), charges: at(vis(h.pools.charges), row.charges), nt: row.torps.length, nc: row.charges.length }; }), busy);
    const all = [...res, ...more];
    ok("!! ONE MESH FOR EACH TORPEDO AND EACH CHARGE IN THE ROW, where the row has it (and none more)", all.every((r) => r.torps && r.charges) && more.length === 2 && more[0].nt > 0 && more[1].nc > 1, all.map((r) => `${r.nt}/${r.nc}`).join(" "));
});

console.log("3. WHAT HAPPENED");
await section(async () => {
    const blast = want.events.find((e) => e.type === "blast"), hit = want.events.find((e) => e.type === "hit");
    const r = await page.evaluate(({ bt, ht, bpos }) => {
        const h = window.__subShip, vis = (l) => l.filter((m) => m.visible);
        h.at(bt * (1 / 30) - 1); const before = vis(h.pools.blasts).length;
        h.at(bt * (1 / 30) + 0.3); const b = vis(h.pools.blasts), first = b.find((m) => m.userData.event && m.userData.event.tick === bt);
        const at = first ? Math.hypot(first.position.x - bpos[0], first.position.y - bpos[2], first.position.z - bpos[1]) : Infinity, light = h.flash.intensity;
        h.at(ht * (1 / 30) + 0.2); const hm = vis(h.pools.hits).find((m) => m.userData.event && m.userData.event.tick === ht), row = h.at(ht * (1 / 30) + 0.2);
        const hitAt = hm ? Math.hypot(hm.position.x - row.ship.x, hm.position.z - row.ship.y) : Infinity;
        return { before, at, light, hitAt };
    }, { bt: blast.tick, ht: hit.tick, bpos: blast.pos });
    ok("!! A FLASH AT THE BLAST, just after a charge goes off (at its event's position), and the light flares", r.at < 1e-3 && r.light > 0, `${r.at.toFixed(4)} m off, light ${r.light.toFixed(0)}`);
    ok("!! NO FLASH BEFORE THE FIRST BLAST", r.before === 0);
    ok("!! A FLASH AT THE SHIP just after a torpedo hits it", r.hitAt < 20, `${r.hitAt.toFixed(1)} m from the ship`);
});

console.log("4. IT IS DRAWN");
await section(async () => {
    const r = await page.evaluate((ht) => {
        const h = window.__subShip, gl = h.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
        const grab = () => { const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
        const t = 100, row = h.at(t);
        const proj = (o) => { const v = o.position.clone().project(h.camera); return [Math.round((v.x + 1) / 2 * W), Math.round((v.y + 1) / 2 * H)]; };
        const changed = (a, b, c, rad) => { let n = 0; for (let y = c[1] - rad; y <= c[1] + rad; y++) for (let x = c[0] - rad; x <= c[0] + rad; x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const k = (y * W + x) * 4; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 12) n++; } return n; };
        const all = grab(), cs = proj(h.shipMesh), cb = proj(h.subMesh);
        h.shipMesh.visible = false; h.renderer.render(h.scene, h.camera); const noShip = grab(); h.shipMesh.visible = true;
        h.subMesh.visible = false; h.renderer.render(h.scene, h.camera); const noSub = grab(); h.subMesh.visible = true; h.renderer.render(h.scene, h.camera);
        const inView = (c) => c[0] >= 0 && c[1] >= 0 && c[0] < W && c[1] < H;
        const late = h.at(ht / 30 + 1);   // after the first hit: the ship's hit points are below its class's (a HUD showing the class's would pass at t = 100)
        return { ship: changed(all, noShip, cs, 6), sub: changed(all, noSub, cb, 6), inView: inView(cs) && inView(cb), hud: document.getElementById("stats").textContent, shipHp: late.ship.hp, subHp: late.subHp, full: late.ship.hp < 220 };
    }, want.events.find((e) => e.type === "hit").tick);
    ok("!! THE SHIP AND THE SUB ARE DRAWN WHERE THEY ARE: hiding each changes the pixels around its projected position", r.inView && r.ship > 20 && r.sub > 20, `ship ${r.ship}, sub ${r.sub} of 169 pixels`);
    ok("!! THE HUD SHOWS THE ROW'S HIT POINTS (after the first hit, the ship below its full 220)", r.full && r.hud.includes(`${r.shipHp.toFixed(0)} hp`) && r.hud.includes(`sub ${r.subHp.toFixed(0)} hp`), r.hud.slice(0, 90));
});

console.log("5. THE PICKERS");
await section(async () => {
    const got = await page.evaluate(() => { const h = window.__subShip, r = h.pick({ cls: "destroyer", helm: "evade", seed: 3 }); return { ...r, cls: h.shipMesh.userData.cls, events: JSON.stringify(h.run.r.events), sel: [document.getElementById("cls").value, document.getElementById("helm").value, document.getElementById("seed").value].join() }; });
    const w = nodeDuel("destroyer", "evade", 3);
    ok("!! ANOTHER CLASS, HELM AND SEED: node's duel for them, and that class's ship drawn", got.winner === w.winner && got.score === w.score && got.events === JSON.stringify(w.events) && got.cls === "destroyer" && got.sel === "destroyer,evade,3", `${got.winner}, ${got.ticks} ticks`);
    ok("!! still no page error", errors.length === 0, errors.slice(0, 2).join(" | "));
});

console.log("6. THE CONVOY AND THE KNUCKLE (the sub and escort pickers)");
await section(async () => {
    const got = await page.evaluate(() => { const h = window.__subShip, r = h.pick({ cls: "freighter", helm: "zigzag", seed: 2, escort: "corvette", sub: "knuckle" }), out = [];
        for (let k = 1; k <= 6; k++) { const idx = Math.floor((h.run.trace.length - 1) * k / 6), row = h.at((idx + 0.5) * 0.2), e = row.ships[1], m = h.escortMesh; out.push(m && m.visible !== false && Math.abs(m.position.x - e.x) < 1e-3 && Math.abs(m.position.z - e.y) < 1e-3 && Math.abs(Math.atan2(Math.sin(m.rotation.y - e.heading), Math.cos(m.rotation.y - e.heading))) < 1e-3); }
        return { ...r, escortAt: out, cls: h.escortMesh && h.escortMesh.userData.cls, hud: document.getElementById("stats").textContent, events: JSON.stringify(h.run.r.events) }; });
    const t = TA.makeTactician(), w = D.duel({ tactics: EVA.withChargeEvasion(t), pilot: AS.pilot() }, D.scenario(2, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } }));
    const ge = JSON.parse(got.events), same = ge.length === w.events.length && ge.every((e, i) => e.tick === w.events[i].tick && e.type === w.events[i].type && e.ship === w.events[i].ship);
    ok("!! A CONVOY WITH THE KNUCKLING SUB: node's duel for it (events tick for tick, each naming its ship), the escort drawn as its class AT ITS TRACE ROW six times through, and the HUD showing it", same && got.winner === w.winner && got.cls === "corvette" && got.escortAt.every(Boolean) && /escort corvette/.test(got.hud) && /\(knuckle\)/.test(got.hud), `${got.winner}, ${w.events.length} events, escort at its row ${got.escortAt.filter(Boolean).length} of 6`);
});

console.log("7. AT NIGHT (?lights=1: the ships' searchlights and the blasts' light)");
await section(async () => {
    const p2 = await browser.newPage({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 }), e2 = []; p2.on("pageerror", (e) => e2.push(e.message)); p2.on("console", (m) => { if (/GL_INVALID|Shader Error|WebGLProgram/.test(m.text())) e2.push(m.text().slice(0, 160)); });
    await p2.goto(`http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html?cls=freighter&helm=zigzag&seed=2&escort=corvette&lights=1&pause=1`);
    await p2.waitForFunction(() => window.__subShip && window.__subShip.frames > 2, null, { timeout: 120000 });
    const r = await p2.evaluate(() => {
        const h = window.__subShip, gl = h.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, lum = (px, i) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        const grab = () => { const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
        const blast = h.run.r.events.find((e) => e.type === "blast"), t = blast.tick / 30 + 0.2, row = h.at(t), L = h.lit.lights;
        const spots = L.filter((l) => l.type === "spot"), points = L.filter((l) => l.type === "point"), ships = [h.shipMesh, h.escortMesh];
        const lampsByShip = spots.every((l, k) => Math.hypot(l.position[0] - ships[k].position.x, l.position[2] - ships[k].position.z) < ships[k].userData.length && l.position[1] > 5 && l.direction[1] < 0);
        const atBlast = points.some((l) => Math.hypot(l.position[0] - blast.pos[0], l.position[1] - blast.pos[2], l.position[2] - blast.pos[1]) < 1e-6 && l.intensity > 0);
        const on = grab(); h.lit.lamps = false; h.at(t); const off = grab(); h.lit.lamps = true; h.at(t);
        let up = 0, down = 0; for (let i = 0; i < on.length; i += 4) { const d = lum(on, i) - lum(off, i); if (d > 3) up++; else if (d < -3) down++; }
        const before = h.at(blast.tick / 30 - 1), noPoint = h.lit.lights.filter((l) => l.type === "point").length;
        return { spots: spots.length, lampsByShip, atBlast, up, down, noPoint, stats: h.lit.stats && h.lit.stats.lights };
    });
    ok("!! IT RUNS AT NIGHT: no page error, no GL error", e2.length === 0, e2.slice(0, 2).join(" | "));
    ok("!! A SEARCHLIGHT FROM EACH SHIP (above it, within its length, pointing down) and A LIGHT AT THE BLAST while its flash lasts -- none before the first", r.spots === 2 && r.lampsByShip && r.atBlast && r.noPoint === 0, `${r.spots} searchlights, at the blast ${r.atBlast}, before it ${r.noPoint} point lights`);
    ok("!! THE SEARCHLIGHTS LIGHT THE SCENE: switched on, thousands of pixels brighten and almost none darken (the lamps only add light)", r.up > 2000 && r.down < r.up / 50, `${r.up} brighter, ${r.down} darker`);
    await p2.close();
});

console.log("8. THE STUDY'S DEFAULTS, AND THE HEDGEHOG DRAWN");
await section(async () => {
    const p3 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e3 = []; p3.on("pageerror", (e) => e3.push(e.message));
    await p3.goto(`http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html?pause=1`); await p3.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const plain = await p3.evaluate(() => ({ helm: window.__subShip.state.helm, sub: window.__subShip.state.sub }));
    await p3.goto(`http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html?escort=corvette&pause=1`); await p3.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const escorted = await p3.evaluate(() => ({ helm: window.__subShip.state.helm, sub: window.__subShip.state.sub }));
    const escOrder = await p3.evaluate(() => [...document.getElementById("escort").options].map((o) => o.value).join());
    ok("!! THE PAGE OPENS ON THE STUDIES' VERDICTS: the hedgehog helm (the first, A); the raider with an escort (the first, B); the TRAINED SUB with none (the second, C); the screen listed first after none (the second, B)", plain.helm === "hedgehog" && plain.sub === "trained" && escorted.helm === "hedgehog" && escorted.sub === "raider" && escOrder.split(",").slice(0, 2).join() === "none,screen" && ["corvette", "destroyer", "screen-hh"].every((k) => escOrder.split(",").includes(k))   /* 2026-11-30: the hedgehog screen added last; the order the study set is the first two */, JSON.stringify({ plain, escorted, escOrder }));
    const hh = await p3.evaluate(() => { const h = window.__subShip; h.pick({ cls: "corvette", helm: "hedgehog", seed: 1, escort: "none", sub: "knuckle" }); const ev = h.run.r.events.find((e) => e.type === "hedgehog"); if (!ev) return null;
        const row = h.at(ev.tick / 30 + 1.0), shown = h.pools.bombs.filter((m) => m.visible); return { n: (row.bombs || []).length, shown: shown.length, at: (row.bombs || []).every((b) => shown.some((m) => m.userData.id === b.id && Math.abs(m.position.x - b.x) < 1e-3 && Math.abs(m.position.y + b.depth) < 1e-3 && Math.abs(m.position.z - b.y) < 1e-3)) }; });
    ok("!! A HEDGEHOG SALVO IS DRAWN: a second after it is thrown, one mesh at each sinking bomb of the trace row", hh && hh.n > 0 && hh.shown === hh.n && hh.at && e3.length === 0, JSON.stringify(hh));
    await p3.close();
});

console.log("10. THE SCREEN (two escorts drawn)");
await section(async () => {
    const r = await page.evaluate(() => { const h = window.__subShip; h.pick({ cls: "freighter", helm: "zigzag", seed: 3, escort: "screen", sub: "raider", you: "watch" }); const idx = Math.floor(h.run.trace.length / 2), row = h.at((idx + 0.5) * 0.2), ms = h.escortMeshes;
        return { n: ms.length, ships: row.ships.length, at: ms.every((m, k) => Math.abs(m.position.x - row.ships[k + 1].x) < 1e-3 && Math.abs(m.position.z - row.ships[k + 1].y) < 1e-3), hud: (document.getElementById("stats").textContent.match(/escort corvette/g) || []).length }; });
    ok("!! THE SCREEN: two escorts drawn, each at its own trace row, both in the HUD", r.n === 2 && r.ships === 3 && r.at && r.hud === 2, JSON.stringify(r));
});

console.log("9. PLAY (?play=sub, ?play=ship: the keys at the controls of one side)");
await section(async () => {
    const res = {};
    for (const who of ["sub", "ship"]) {
        const p4 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e4 = []; p4.on("pageerror", (e) => e4.push(e.message));
        await p4.goto(`http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html?cls=corvette&seed=2&play=${who}&pause=1`); await p4.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
        const hd = (r) => (who === "sub" ? r.sub.heading : r.ship.heading), r0 = await p4.evaluate(() => window.__subShip.advance(2));
        const quiet = await p4.evaluate(() => window.__subShip.advance(4));
        await p4.keyboard.down("d"); const r1 = await p4.evaluate(() => window.__subShip.advance(6)); await p4.keyboard.up("d");
        await p4.keyboard.down("a"); const r2 = await p4.evaluate(() => window.__subShip.advance(6)); await p4.keyboard.up("a");
        let deeper = null; if (who === "sub") { const d0 = (await p4.evaluate(() => window.__subShip.advance(0.5))).sub.depth; await p4.keyboard.down("s"); const d1 = (await p4.evaluate(() => window.__subShip.advance(10))).sub.depth; await p4.keyboard.up("s"); deeper = d1 - d0; }
        const before = await p4.evaluate(() => window.__subShip.run.events.map((e) => e.type));
        await p4.keyboard.press(" "); if (who === "ship") await p4.keyboard.press("h");
        const after = await p4.evaluate(() => { window.__subShip.advance(1); return window.__subShip.run.events.map((e) => e.type); });
        const count = (list, t) => list.filter((x) => x === t).length;
        res[who] = { right: hd(r1) - hd(quiet), left: hd(r2) - hd(r1), deeper, fired: count(after, "fire") - count(before, "fire"), drop: count(after, "drop") - count(before, "drop"), hh: count(after, "hedgehog") - count(before, "hedgehog"), errs: e4.length, keysShown: await p4.evaluate(() => !document.getElementById("keys").hidden), aiOther: await p4.evaluate((w) => window.__subShip.run.events.some((e) => (w === "sub" ? e.type === "shipPing" : e.type === "ping" || e.type === "fire")), who) };
        await p4.close();
    }
    const S1 = res.sub, S2 = res.ship;
    ok("!! AS THE SUB: D turns it to starboard (its heading grows), A back to port, S takes it deeper, Space fires one torpedo; the ship is flown by its AI; the keys are shown", S1.right > 0.1 && S1.left < -0.1 && S1.deeper > 1 && S1.fired === 1 && S1.aiOther && S1.keysShown && S1.errs === 0, JSON.stringify(S1));
    ok("!! AS THE SHIP: D and A turn it, Space rolls one charge, H throws one hedgehog salvo; the sub is flown by its AI", S2.right > 0.1 && S2.left < -0.1 && S2.drop === 1 && S2.hh === 1 && S2.aiOther && S2.keysShown && S2.errs === 0, JSON.stringify(S2));
});

console.log("11. THE GAME (the end screen, the difficulty, the sonar, the touch buttons)");
await section(async () => {
    const p5 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e5 = []; p5.on("pageerror", (e) => e5.push(e.message));
    await p5.goto(`http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html?cls=corvette&seed=1&play=ship&diff=hard&pause=1&touch=1`); await p5.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const r = await p5.evaluate(async () => {
        const h = window.__subShip, out = { sub: h.state.sub, helm0: h.state.helm }; h.pick({ diff: "easy" }); out.easySub = h.state.sub;
        h.pick({ you: "sub", diff: "hard" }); out.hardHelm = h.state.helm; h.pick({ you: "ship", diff: "normal" }); out.normalSub = h.state.sub;
        const btn = [...document.querySelectorAll("#touch button")], vis = (k) => btn.find((x) => x.dataset.k === k && !x.hidden);
        out.shipButtons = { hh: !!vis("h"), up: !!vis("w") }; h.advance(4);
        let marks = 0; for (let i = 0; i < 40 && marks === 0; i++) { h.advance(2); marks = Number(document.getElementById("sonar").dataset.marks || 0); } out.marks = marks;
        const hBtn = vis("h"), before = h.run.events.filter((e) => e.type === "hedgehog").length;
        hBtn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); h.advance(1); hBtn.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
        out.hhFromTouch = h.run.events.filter((e) => e.type === "hedgehog").length - before;
        for (let i = 0; i < 80 && !h.live.d.done; i++) h.advance(10);
        const end = document.getElementById("end"), r0 = h.run.r, hp = 220;
        out.end = !end.hidden; out.verdict = end.dataset.verdict; out.score = Number(document.getElementById("endScore").textContent);
        out.want = (r0.subFate === "sunk" ? 1 : 0) + 0.5 * r0.taken / 100 - (r0.winner === "sub" ? 1 : 0) - 0.5 * (hp - r0.shipHp) / hp; out.verdictWant = r0.subFate === "sunk" ? "win" : r0.winner === "sub" ? "lost" : "draw";
        document.getElementById("again").click(); out.againSeed = h.state.seed; out.endHidden = document.getElementById("end").hidden; out.liveAgain = !!h.live && !h.live.d.done;
        return out;
    });
    ok("!! DIFFICULTY SETS THE AI: as the ship, hard is the wary sub, easy the plain one, normal the knuckle; as the sub, hard is the hedgehog ship", r.sub === "wary" && r.easySub === "plain" && r.normalSub === "knuckle" && r.hardHelm === "hedgehog", JSON.stringify({ sub: r.sub, easy: r.easySub, normal: r.normalSub, hard: r.hardHelm }));
    ok("!! THE SONAR SHOWS WHAT THE PLAYER'S SIDE KNOWS (marks drawn once a contact is heard); the ship's touch buttons are its own (HH, no dive), and HH thrown from the touch button throws a salvo", r.marks > 0 && r.shipButtons.hh && !r.shipButtons.up && r.hhFromTouch === 1, JSON.stringify({ marks: r.marks, buttons: r.shipButtons, hh: r.hhFromTouch }));
    ok("!! THE END SCREEN: shown when the duel is over, the verdict from the player's side, the score by its formula; Play again goes to the next seed and starts a live game", r.end && r.verdict === r.verdictWant && Math.abs(r.score - r.want) < 0.006 && r.againSeed === 2 && r.endHidden && r.liveAgain && e5.length === 0, JSON.stringify({ verdict: r.verdict, score: r.score, want: r.want.toFixed(3), again: r.againSeed }));
    await p5.close();
});

console.log("12. THE POLISH (missions, sound, the cockpit views, the best scores)");
await section(async () => {
    const p6 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e6 = []; p6.on("pageerror", (e) => e6.push(e.message));
    await p6.goto(`http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html?mission=hunt&seed=2&pause=1`); await p6.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const r = await p6.evaluate(() => {
        const h = window.__subShip, st = h.state, out = { set: { you: st.you, cls: st.cls, helm: st.helm, sub: st.sub } };
        out.touchShown = getComputedStyle(document.getElementById("touch")).display !== "none";
        try { localStorage.removeItem(h.bestKey()); } catch {}
        for (let i = 0; i < 80 && !h.live.d.done; i++) h.advance(10);
        const end = document.getElementById("end"), r0 = h.run.r; out.mission = end.dataset.mission; out.missionWant = r0.subFate === "sunk" ? "done" : "failed"; out.newBest = /a new best/.test(end.textContent); out.stored = h.readBest();
        const types = new Set(h.run.events.map((e) => e.type)), log = h.sound.log; out.sounded = ["shipPing", "hedgehog", "drop"].filter((t) => types.has(t)).every((t) => t === "drop" || log.includes(t)); out.logN = log.length;
        out.blastSound = !types.has("blast") || log.includes("blast");
        // the cockpit views: the periscope over the sub, the bridge on the ship, each looking along its own heading
        h.pick({ mission: "free", you: "watch", cls: "corvette", helm: "hunter", seed: 1, sub: "plain", escort: "none" });
        return out;
    });
    const kinds = await p6.evaluate(() => { const h = window.__subShip; h.pick({ mission: "free", you: "watch", cls: "corvette", helm: "hunter", seed: 1, sub: "plain", escort: "none" }); h.sound.log.length = 0; h.sound.lastTick = -1;
        const ev = h.run.r.events; h.soundTo(ev[ev.length - 1].tick); const want = ["blast", "hit", "fire", "shipPing"].filter((t) => ev.some((e) => e.type === t)); return { want, got: want.filter((t) => h.sound.log.includes(t)), blasts: ev.filter((e) => e.type === "blast").length, logged: h.sound.log.filter((t) => t === "blast").length }; });
    ok("!! A REPLAY SOUNDS EACH OF ITS EVENTS ONCE (a hunter corvette's duel: its blasts, hits, launches and pings)", kinds.want.includes("blast") && kinds.got.length === kinds.want.length && kinds.blasts === kinds.logged, JSON.stringify(kinds));
    const views = await p6.evaluate(() => { const h = window.__subShip, res = {};
        for (const view of ["periscope", "bridge"]) { h.state.view = view; const row = h.at(60), c = h.camera, d = c.position.clone(); c.getWorldDirection(d); const v = view === "periscope" ? row.sub : row.ship;
            res[view] = { at: Math.hypot(c.position.x - v.x, c.position.z - v.y), up: c.position.y, along: Math.cos(v.heading) * d.x + -Math.sin(v.heading) * d.z }; }
        h.state.view = "orbit"; return res; });
    ok("!! A MISSION SETS UP ITS DUEL (hunt the sub: you the ship, a hedgehog corvette, the knuckling sub) and the end screen judges its objective", r.set.you === "ship" && r.set.cls === "corvette" && r.set.helm === "hedgehog" && r.set.sub === "knuckle" && r.mission === r.missionWant, JSON.stringify({ set: r.set, mission: r.mission }));
    ok("!! THE BEST SCORE IS KEPT: the first game is a new best, stored for that mission, side and difficulty", r.newBest && Number.isFinite(r.stored), `stored ${r.stored}`);
    ok("!! EVERY PING, SALVO AND BLAST IS SOUNDED (logged, the sound off or on); the touch buttons stay hidden on a desktop", r.sounded && r.blastSound && r.logN > 0 && !r.touchShown && e6.length === 0, `${r.logN} sounds; ${e6[0] || ""}`);
    ok("!! THE PERISCOPE IS AT THE SUB, JUST ABOVE THE WATER, AND THE BRIDGE ON THE SHIP, 14 m UP -- each looking along its own heading", views.periscope.at < 1e-6 && Math.abs(views.periscope.up - 2.5) < 1e-6 && views.periscope.along > 0.9 && views.bridge.at < 1e-6 && Math.abs(views.bridge.up - 14) < 1e-6 && views.bridge.along > 0.9, JSON.stringify(views));
    await p6.close();
});

console.log("13. THE CAMPAIGN, REPLAYS AND ACCESSIBILITY (2026-11-29)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`;
    const p7 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e7 = []; p7.on("pageerror", (e) => e7.push(e.message));
    await p7.goto(`${base}?cls=corvette&seed=3&play=ship&pause=1`); await p7.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    // a game played with keys: turns, a charge, a salvo; then to its end
    const codec = await p7.evaluate(() => { const h = window.__subShip, a = []; let x = 7; for (let i = 0; i < 500; i++) { x = (x * 1103515245 + 12345) % 2147483648; a.push(x % 7 < 4 ? 0 : x % 37000); }
        const e = h.encodeLooks(a), b = h.decodeLooks(e); return { same: a.length === b.length && a.every((v, i) => v === b[i]), short: h.encodeLooks(Array(900).fill(0)).length }; });
    await p7.evaluate(() => window.__subShip.advance(5)); await p7.keyboard.down("d"); await p7.evaluate(() => window.__subShip.advance(8)); await p7.keyboard.up("d");
    await p7.keyboard.press(" "); await p7.keyboard.press("h"); await p7.keyboard.down("a"); await p7.evaluate(() => window.__subShip.advance(6)); await p7.keyboard.up("a");
    const first = await p7.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 200 && !h.live.d.done; i++) h.advance(10); const r = h.run.r;
        return { url: h.replayUrl, shareShown: !document.getElementById("share").hidden, r: { ticks: r.ticks, shipHp: r.shipHp, subHp: r.subHp, fired: r.fired, dropped: r.dropped, salvos: r.salvos || 0, sub: JSON.stringify(h.live.d.sub) } }; });
    await p7.close();
    const p8 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e8 = []; p8.on("pageerror", (e) => e8.push(e.message));
    await p8.goto(first.url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base)); await p8.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const again = await p8.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 400 && !h.live.d.done; i++) h.advance(10); const r = h.run.r;
        return { replaying: !!h.live.rec.replay, keysText: document.getElementById("keys").textContent, r: { ticks: r.ticks, shipHp: r.shipHp, subHp: r.subHp, fired: r.fired, dropped: r.dropped, salvos: r.salvos || 0, sub: JSON.stringify(h.live.d.sub) } }; });
    await p8.close();
    ok("!! THE LOOKS' KEYS ROUND-TRIP THROUGH THE CODE (500 looks), and a quiet game's 900 looks are a few characters", codec.same && codec.short < 12, JSON.stringify(codec));
    ok("!! A SHARED REPLAY IS THE SAME GAME: its link, opened, plays the recorded keys and ends where the game ended -- the same ticks, hit points, torpedoes, charges, salvos and sub", first.shareShown && again.replaying && /replay/.test(again.keysText) && JSON.stringify(first.r) === JSON.stringify(again.r) && first.r.dropped + first.r.salvos > 0 && e7.length + e8.length === 0, JSON.stringify({ a: { ...first.r, sub: undefined }, b: { ...again.r, sub: undefined }, err: e7[0] || e8[0] }));
    // the campaign: from its first stage; a stage done moves it on, one failed does not
    const p9 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e9 = []; p9.on("pageerror", (e) => e9.push(e.message));
    await p9.goto(`${base}?pause=1`); await p9.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const camp = await p9.evaluate(() => { const h = window.__subShip, out = {}; try { localStorage.removeItem("subShip.campaign"); } catch {}
        const sel = document.getElementById("mission"); sel.value = "campaign"; sel.dispatchEvent(new Event("change"));
        out.first = h.state.mission; out.set = { you: h.state.you, cls: h.state.cls, sub: h.state.sub }; out.stage0 = h.campaignStage();
        h.live.d.result = ((f) => () => ({ ...f(), winner: "sub", subFate: "afloat" }))(h.live.d.result);   // a stage won: the sub sinks the freighter
        for (let i = 0; i < 400 && !h.live.d.done; i++) h.advance(10);
        out.goal = h.MISSIONS[out.first].goal(h.run.r); out.stage1 = h.campaignStage(); out.next = !!document.getElementById("nextStage");
        if (out.next) document.getElementById("nextStage").click(); out.second = h.state.mission;
        h.live.d.result = ((f) => () => ({ ...f(), winner: null, subFate: "sunk" }))(h.live.d.result);   // a stage lost
        for (let i = 0; i < 400 && !h.live.d.done; i++) h.advance(10); out.stage2 = h.campaignStage(); out.tryAgain = /try again/.test(document.getElementById("end").textContent);
        out.order = [...h.CAMPAIGN]; return out; });
    await p9.close();
    ok("!! THE CAMPAIGN: it starts at its first stage (sink the freighter, you the sub); a stage done moves it on, and Next mission sets up the next (survive); a stage failed stays, with try again",
        camp.stage0 === 0 && camp.first === "freighter" && camp.set.you === "sub" && camp.goal && camp.stage1 === 1 && camp.next && camp.second === "survive" && camp.stage2 === 1 && camp.tryAgain && camp.order.at(-1) === "huntHider" && camp.order.at(-2) === "huntTrained" && e9.length === 0, JSON.stringify(camp));
    // accessibility: every select named by a label, captions in an aria-live region
    const pA = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 });
    await pA.goto(`${base}?cls=corvette&helm=hunter&sub=plain&seed=1&pause=1`); await pA.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const acc = await pA.evaluate(() => { const h = window.__subShip, sels = [...document.querySelectorAll("select")], unl = sels.filter((s) => !document.querySelector(`label[for="${s.id}"]`)).map((s) => s.id);
        document.getElementById("captionsBtn").click(); const cap = document.getElementById("captions"); h.sound.lastTick = -1; h.captions.log.length = 0;
        const ev = h.run.r.events; h.soundTo(ev[ev.length - 1].tick); const kinds = new Set(ev.map((e) => e.type));
        return { n: sels.length, unlabelled: unl, live: cap.getAttribute("aria-live"), pressed: document.getElementById("captionsBtn").getAttribute("aria-pressed"), captioned: h.captions.log.length, blast: kinds.has("blast") ? h.captions.log.includes("a depth charge explodes") : null, text: cap.textContent }; });
    await pA.close();
    ok("!! ACCESSIBLE: every picker named by its label; the captions, turned on, put each sound into words in an aria-live region (a hunter corvette's blasts among them)",
        acc.n >= 8 && acc.unlabelled.length === 0 && acc.live === "polite" && acc.pressed === "true" && acc.captioned > 0 && acc.blast === true && acc.text.length > 0, JSON.stringify(acc));
});

console.log("14. THE REPLAY PLAYER, THE HEDGEHOG SCREEN, TODAY'S CHALLENGE, THE KEYBOARD AND THE CONTRAST (2026-11-30)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url, opts = {}) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, ...opts }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // a game played as the sub, then its replay: stepped to the end at once, scrubbed, the sonar as it was at each look
    const A = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await A.pg.evaluate(() => window.__subShip.advance(4)); await A.pg.keyboard.down("d"); await A.pg.evaluate(() => window.__subShip.advance(10)); await A.pg.keyboard.up("d"); await A.pg.keyboard.press("p");
    const game = await A.pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 300 && !h.live.d.done; i++) h.advance(10); return { url: h.replayUrl, ticks: h.run.r.ticks, shipHp: h.run.r.shipHp }; }); await A.pg.close();
    const B = await newPage(game.url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#"));
    const rp = await B.pg.evaluate(() => { const h = window.__subShip, r = h.run, out = { replay: !!r.replay, live: !!r.live, seconds: r.seconds, ticks: r.r.ticks, shipHp: r.r.shipHp, looks: r.obsLog.length, sonarShown: !document.getElementById("sonar").hidden };
        const a = h.at(r.seconds * 0.8), mid = h.obsAt(r.seconds * 0.8), early = h.obsAt(0.5); out.tAt = h.state.t; out.scrub = Number(document.getElementById("scrub").value);
        out.midT = mid && mid.t; out.earlyT = early && early.t; out.midOk = !!mid && mid.t <= r.seconds * 0.8 + 0.2 && mid.t > r.seconds * 0.8 - 1.5; out.rowSub = a.sub.x;
        // (added when its mutant came back green) WHAT THE SONAR DRAWS is that moment's look: at 40 scrubbed times, its marks are the look's contacts, echoes and pings
        out.drawn = []; for (let k = 1; k <= 40; k++) { const t = r.seconds * k / 41; h.at(t); h.drawSonar(); const o = h.obsAt(t), want = o ? (o.contacts || []).length + (o.echoes || []).length + (o.pings || []).length : 0; out.drawn.push([Number(document.getElementById("sonar").dataset.marks), want]); }
        out.drawnOk = out.drawn.every(([a, b]) => a === b) && new Set(out.drawn.map(([, b]) => b)).size > 1; out.drawn = out.drawn.map(([a, b]) => `${a}/${b}`).join(" ");
        h.at(r.seconds * 0.2); out.back = h.state.t; out.subBack = h.at(r.seconds * 0.2).sub.x !== a.sub.x; return out; }); await B.pg.close();
    ok("!! THE REPLAY PLAYER: the link's game is stepped to its end at once (the same ticks and hit points as played), then scrubbed back and forth like a watched duel",
        rp.replay && !rp.live && rp.ticks === game.ticks && rp.shipHp === game.shipHp && Math.abs(rp.tAt - rp.seconds * 0.8) < 1e-9 && rp.scrub === 800 && Math.abs(rp.back - rp.seconds * 0.2) < 1e-9 && rp.subBack && B.errs.length + A.errs.length === 0, JSON.stringify({ ...rp, err: A.errs[0] || B.errs[0] }));
    ok("!! AND ITS SONAR IS THE PLAYER'S AT THAT MOMENT: each look kept, the one shown the last at or before the scrubbed time", rp.sonarShown && rp.looks > 100 && rp.midOk && rp.earlyT < rp.midT && rp.drawnOk, `${rp.looks} looks; at ${(rp.seconds * 0.8).toFixed(1)} s the look of ${rp.midT}; drawn/wanted ${rp.drawn}`);
    // the hedgehog screen: two hedgehog corvettes, ahead and astern; its campaign stage
    const C = await newPage(`${base}?mission=hedgehogScreen&seed=2&pause=1`);
    const hs = await C.pg.evaluate(() => { const h = window.__subShip, sc = h.run.sc; return { you: h.state.you, escort: h.state.escort, escorts: (sc.escorts || []).map((e) => e.helm + "/" + e.cls), stage: h.CAMPAIGN.indexOf("hedgehogScreen"), screen: h.CAMPAIGN.indexOf("screen"), meshes: h.escortMeshes.length }; }); await C.pg.close();
    ok("!! THE HEDGEHOG SCREEN: you the sub, the freighter screened by TWO HEDGEHOG corvettes (both drawn); in the campaign, the stage after the hunting screen", hs.you === "sub" && hs.escort === "screen-hh" && JSON.stringify(hs.escorts) === '["hedgehog/corvette","hedgehog/corvette"]' && hs.meshes === 2 && hs.stage === hs.screen + 1 && C.errs.length === 0, JSON.stringify(hs));
    // today's challenge: the same mission and seed for a day, other days others; its best kept for that day
    const Dp = await newPage(`${base}?mission=daily&daily=2026-11-30&pause=1`);
    const dl = await Dp.pg.evaluate(() => { const h = window.__subShip, t = h.dailyOf("2026-11-30"), days = Array.from({ length: 40 }, (_, i) => h.dailyOf(`2027-01-${String(i % 28 + 1).padStart(2, "0")}-${i}`));
        const m = h.MISSIONS[t.mission]; return { t, same: JSON.stringify(h.dailyOf("2026-11-30")) === JSON.stringify(t), state: { mission: h.state.mission, seed: h.state.seed, daily: h.state.daily, you: h.state.you }, setOk: Object.entries(m.set).every(([k, v]) => h.state[k] === v), key: h.bestKey(),
            missions: new Set(days.map((d) => d.mission)).size, seeds: new Set(days.map((d) => d.seed)).size, inRange: days.every((d) => d.seed >= 1 && d.seed <= 8 && h.CAMPAIGN.includes(d.mission)), picker: document.getElementById("mission").value }; }); await Dp.pg.close();
    ok("!! TODAY'S CHALLENGE: ?mission=daily opens one campaign mission and one seed for the day, set up as that mission; the same for the same day, others on other days; its best kept for that day",
        dl.same && dl.state.mission === dl.t.mission && dl.state.seed === dl.t.seed && dl.state.daily === "2026-11-30" && dl.setOk && dl.key === "subShip.best.daily.2026-11-30" && dl.picker === "daily" && dl.missions >= 4 && dl.seeds >= 5 && dl.inRange && Dp.errs.length === 0, JSON.stringify(dl));
    // the keyboard: Space on a focused button presses it and fires nothing; a mouse click gives the focus back; the end screen takes the focus; Escape closes it
    const E = await newPage(`${base}?cls=corvette&seed=2&play=sub&pause=1`);
    await E.pg.focus("#captionsBtn"); await E.pg.keyboard.press(" "); const kb1 = await E.pg.evaluate(() => { const h = window.__subShip; h.advance(1); return { fired: h.run.events.filter((e) => e.type === "fire").length, cap: h.captions.on }; });
    await E.pg.click("#mute"); const kb2 = await E.pg.evaluate(() => document.activeElement && document.activeElement.id);
    await E.pg.keyboard.press(" "); const kb3 = await E.pg.evaluate(() => { const h = window.__subShip; h.advance(1); return h.run.events.filter((e) => e.type === "fire").length; });
    const kb4 = await E.pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 300 && !h.live.d.done; i++) h.advance(10); return { shown: !document.getElementById("end").hidden, focus: document.activeElement && document.activeElement.id }; });
    await E.pg.keyboard.press("Escape"); const kb5 = await E.pg.evaluate(() => document.getElementById("end").hidden); await E.pg.close();
    ok("!! THE KEYBOARD: Space on a focused button presses it and fires no torpedo; a button clicked with the mouse gives its focus back (Space fires again); the end screen takes the focus, Escape closes it",
        kb1.fired === 0 && kb1.cap === true && kb2 !== "mute" && kb3 === 1 && kb4.shown && (kb4.focus === "again" || kb4.focus === "nextStage") && kb5 && E.errs.length === 0, JSON.stringify({ kb1, kb2, kb3, kb4, kb5 }));
    // the contrast: the button turns it on and off; a system that asks for more contrast gets it by itself
    const F = await newPage(`${base}?pause=1`);
    const ct = await F.pg.evaluate(() => { try { localStorage.removeItem("subShip.contrast"); } catch {} const b = document.getElementById("contrast"), ink = () => getComputedStyle(document.documentElement).getPropertyValue("--ink").trim(), off = { c: document.documentElement.dataset.contrast, ink: ink() };
        b.click(); const on = { c: document.documentElement.dataset.contrast, ink: ink(), pressed: b.getAttribute("aria-pressed"), panel: getComputedStyle(document.documentElement).getPropertyValue("--panel").trim() }; b.click(); try { localStorage.removeItem("subShip.contrast"); } catch {} return { off, on, back: document.documentElement.dataset.contrast }; }); await F.pg.close();
    const G = await newPage(`${base}?pause=1`, { reducedMotion: "no-preference" }); await G.pg.emulateMedia({ contrast: "more" }).catch(() => {});
    await G.pg.reload(); await G.pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); const auto = await G.pg.evaluate(() => document.documentElement.dataset.contrast); await G.pg.close();
    ok("!! HIGH CONTRAST: the button turns it on (white on black) and off; a system asking for more contrast opens with it on", ct.off.c !== "high" && ct.on.c === "high" && ct.on.ink === "#fff" && ct.on.panel === "#000" && ct.on.pressed === "true" && ct.back !== "high" && auto === "high" && F.errs.length === 0, JSON.stringify({ ...ct, auto }));
});

console.log("15. THE CREDITED SHIP (2026-11-30: tools/ship/takeSubShipArmsRace4.mjs A)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, res = {};
    for (const diff of ["hard", "normal"]) {
        const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
        await pg.goto(`${base}?cls=corvette&seed=3&play=sub&diff=${diff}&pause=1`); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
        res[diff] = await pg.evaluate(() => { const h = window.__subShip; h.advance(60); const pings = h.run.events.filter((e) => e.type === "shipPing" && e.tick * (1 / 30) <= 60).length; return { helm: h.state.helm, numbers: h.state.helmNumbers, pings }; });
        res[diff].credited = await pg.evaluate(() => import("/brain/shipHelm.mjs").then((m) => m.HEDGEHOG_CREDITED)); res[diff].errs = errs.length; await pg.close();
    }
    const H = res.hard, N = res.normal;
    ok("!! HARD, AS THE SUB: THE HEDGEHOG SHIP FLIES THE CREDITED NUMBERS (and, since tools/ship/takeSubShipKgun.mjs A, its K-gun) -- pinging every 2 s (some 30 pings in the first minute, against the default's 10 a notch down); normal keeps the hunter's own",
        H.helm === "hedgehog" && JSON.stringify(H.numbers) === JSON.stringify({ ...H.credited, kgun: true }) && H.credited.pingEvery === 2 && H.pings >= 25 && N.numbers === null && N.helm === "hunter" && N.pings <= 12 && H.errs + N.errs === 0, JSON.stringify({ hard: { pings: H.pings, numbers: !!H.numbers }, normal: { pings: N.pings, helm: N.helm } }));
});

console.log("15b. THE K-GUN ON EVERY AI HEDGEHOG SHIP, AND THE THIRD CO-TRAINING'S SUB (2026-11-30: tools/ship/takeSubShipKgun.mjs A and B, takeSubShipArmsRace5.mjs A)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto(`${base}?pause=1`); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    // watched duels, replayed in node with and without the K-gun: the page's must be the K-gun's, for the hedgehog picked by hand and for the hedgehog screen's corvettes
    const got = await pg.evaluate(() => { const h = window.__subShip, out = {}; h.pick({ cls: "corvette", helm: "hedgehog", seed: 2, escort: "none", sub: "screen-raider" }); out.alone = JSON.stringify(h.run.r.events);
        h.pick({ cls: "freighter", helm: "zigzag", seed: 2, escort: "screen-hh", sub: "screen-raider" }); out.screen = JSON.stringify(h.run.r.events); out.opts = (h.run.sc.escorts || []).map((e) => e.opts && e.opts.kgun); return out; });
    const trainedNow = await pg.evaluate(() => Promise.all([import("/brain/subShipTrainedSub.mjs")]).then(([m]) => JSON.stringify(m.CO3_THETA)));
    await pg.close();
    const CA = await import("../../brain/subConvoyAttack.mjs"), HM = await import("../../brain/shipHelm.mjs"), sa = D.scenario(2, { cls: "corvette", helm: "hedgehog" });
    const alone = (kg) => JSON.stringify(D.duel({ tactics: CA.makeScreenRaider(), pilot: AS.pilot() }, sa, kg ? { helm: HM.makeHelm("hedgehog", { base: sa.ship.heading, kgun: true }) } : {}).events);
    const ss = (kg) => D.scenario(2, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hedgehog", station: st, ...(kg ? { opts: { kgun: true } } : {}) })) }), screen = (kg) => JSON.stringify(D.duel({ tactics: CA.makeScreenRaider(), pilot: AS.pilot() }, ss(kg)).events);
    const near = (a, b) => { const x = JSON.parse(a), y = JSON.parse(b); return x.length === y.length && x.every((e, i) => e.tick === y[i].tick && e.type === y[i].type); };
    const aOn = alone(true), aOff = alone(false), sOn = screen(true), sOff = screen(false);
    ok("!! EVERY AI HEDGEHOG SHIP THROWS THE K-GUN: the hedgehog picked by hand flies node's K-gun duel, and so do the hedgehog screen's two corvettes (each told kgun)",
        near(got.alone, aOn) && !near(got.alone, aOff) && near(got.screen, sOn) && !near(got.screen, sOff) && JSON.stringify(got.opts) === "[true,true]" && errs.length === 0, JSON.stringify({ alone: [near(got.alone, aOn), near(got.alone, aOff)], screen: [near(got.screen, sOn), near(got.screen, sOff)], opts: got.opts }));
    const TS = await import("../../brain/subShipTrainedSub.mjs"), rec = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "subShipCoTrained3.json"), "utf8"));
    const src = fs.readFileSync(path.join(ENG, "sub-vs-ship3d.html"), "utf8");
    ok("!! THE PAGE'S \"trained\" SUB IS THE THIRD CO-TRAINING'S (credited over the trained sub): the page makes it with makeCo3Sub, whose numbers are the record's last sub",
        /state\.sub === "trained" \? makeCo3Sub\(\)/.test(src) && trainedNow === JSON.stringify(rec.pairs.at(-1).sub) && JSON.stringify(TS.CO3_THETA) !== JSON.stringify(TS.TRAINED_THETA));
});

console.log("16. THE K-GUN, TWO PLAYERS, THE GHOST RACE, THE SETTINGS (2026-11-30)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url, opts = {}) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, ...opts }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    const count = (pg, t) => pg.evaluate((tt) => window.__subShip.run.events.filter((e) => e.type === tt).map((e) => ({ side: e.side, set: e.set })), t);
    // the K-gun as the ship: K to starboard, J to port, at the charges' set depth
    const A = await newPage(`${base}?cls=corvette&seed=2&play=ship&pause=1`);
    await A.pg.evaluate(() => window.__subShip.advance(2)); await A.pg.keyboard.press("k"); await A.pg.evaluate(() => window.__subShip.advance(10)); await A.pg.keyboard.press("j"); await A.pg.evaluate(() => window.__subShip.advance(2));
    const kg = await count(A.pg, "kgun"), keysText = await A.pg.evaluate(() => document.getElementById("keys").textContent); await A.pg.close();
    ok("!! THE SHIP'S K-GUN: K throws to starboard, J to port, each one charge at the set depth; the keys say so", kg.length === 2 && kg[0].side === 1 && kg[1].side === -1 && kg.every((e) => e.set === 30) && /K-gun/.test(keysText) && A.errs.length === 0, JSON.stringify(kg));
    // two players at one keyboard: each side's keys move only its own boat, and a press is never taken by the other side
    const B = await newPage(`${base}?cls=corvette&seed=2&play=both&pause=1`);
    const r0 = await B.pg.evaluate(() => window.__subShip.advance(3));
    await B.pg.keyboard.down("d"); await B.pg.keyboard.down("ArrowLeft"); const r1 = await B.pg.evaluate(() => window.__subShip.advance(6)); await B.pg.keyboard.up("d"); await B.pg.keyboard.up("ArrowLeft");
    const before = await B.pg.evaluate(() => window.__subShip.run.events.map((e) => e.type));
    await B.pg.keyboard.press(" "); await B.pg.keyboard.press("/"); await B.pg.keyboard.press("."); const after = await B.pg.evaluate(() => { window.__subShip.advance(1); return window.__subShip.run.events.map((e) => e.type); });
    const n = (L, t) => L.filter((x) => x === t).length, two = { subTurn: r1.sub.heading - r0.sub.heading, shipTurn: r1.ship.heading - r0.ship.heading, fire: n(after, "fire") - n(before, "fire"), drop: n(after, "drop") - n(before, "drop"), hh: n(after, "hedgehog") - n(before, "hedgehog"), text: await B.pg.evaluate(() => /two players/.test(document.getElementById("keys").textContent)) };
    await B.pg.close();
    ok("!! TWO PLAYERS, ONE KEYBOARD: D turns the SUB to starboard while the left arrow turns the SHIP to port; Space fires one torpedo, / rolls one charge, . throws one salvo -- none taken by the other side",
        two.subTurn > 0.1 && two.shipTurn < -0.1 && two.fire === 1 && two.drop === 1 && two.hh === 1 && two.text && B.errs.length === 0, JSON.stringify(two));
    // the ghost race: a game played and shared, then raced -- the recorded run stepped alongside, drawn, and scored on the end screen
    const C = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await C.pg.evaluate(() => window.__subShip.advance(4)); await C.pg.keyboard.down("a"); await C.pg.evaluate(() => window.__subShip.advance(12)); await C.pg.keyboard.up("a");
    const played = await C.pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 300 && !h.live.d.done; i++) h.advance(10); return { url: h.replayUrl, score: Number(document.getElementById("endScore").textContent), end: { ticks: h.run.r.ticks, shipHp: h.run.r.shipHp, sub: JSON.stringify(h.run.r.sub.pos) } }; }); await C.pg.close();
    const Dg = await newPage(played.url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#") + "&ghost=1");
    const race = await Dg.pg.evaluate(() => { const h = window.__subShip, out = { live: !!h.run.live, replay: !!(h.live.rec && h.live.rec.replay), ghost: !!h.ghost }; h.advance(30); const g = h.ghost.trace.at(-1);
        out.sameTick = h.ghost.d.tick === h.live.d.tick; out.meshAt = h.ghostMesh && h.ghostMesh.visible && Math.hypot(h.ghostMesh.position.x - g.sub.x, h.ghostMesh.position.z - g.sub.y) < 1e-6; out.apart = Math.hypot(g.sub.x - h.run.trace.at(-1).sub.x, g.sub.y - h.run.trace.at(-1).sub.y);
        for (let i = 0; i < 300 && !h.live.d.done; i++) h.advance(10); const m = /the ghost scored ([-\d.]+)/.exec(document.getElementById("end").textContent); out.ghostScore = m ? Number(m[1]) : null; const gr = h.ghost.d.result(); out.ghostEnd = { ticks: gr.ticks, shipHp: gr.shipHp, sub: JSON.stringify(gr.sub.pos) }; out.liveSub = JSON.stringify(h.run.r.sub.pos); return out; }); await Dg.pg.close();
    ok("!! THE GHOST RACE: the link with ghost=1 is played LIVE, the recorded run stepped tick for tick beside it and drawn where it is; the end screen gives the ghost's score -- the score the recorded game made",
        race.live && !race.replay && race.ghost && race.sameTick && race.meshAt && race.apart > 1 && race.ghostScore !== null && Math.abs(race.ghostScore - played.score) < 0.006 && JSON.stringify(race.ghostEnd) === JSON.stringify(played.end) && race.liveSub !== played.end.sub && C.errs.length + Dg.errs.length === 0, JSON.stringify({ ...race, played: played.score }));
    // the settings: a key moved (fire to X), the old one then dead, the standard keys back; reduced motion takes the flash away and follows the system
    const E = await newPage(`${base}?cls=corvette&seed=2&play=sub&pause=1`);
    await E.pg.evaluate(() => { try { localStorage.removeItem("subShip.keys"); localStorage.removeItem("subShip.calm"); } catch {} });
    await E.pg.click("#settingsBtn"); await E.pg.click('[data-rebind="space"]'); await E.pg.keyboard.press("x");
    const st1 = await E.pg.evaluate(() => ({ bound: window.__subShip.binding[" "], shown: document.getElementById("settings").textContent.includes("X"), kept: localStorage.getItem("subShip.keys") }));
    await E.pg.keyboard.press("Escape"); const closed = await E.pg.evaluate(() => document.getElementById("settings").hidden);
    const f0 = (await count(E.pg, "fire")).length; await E.pg.keyboard.press(" "); await E.pg.evaluate(() => window.__subShip.advance(1)); const f1 = (await count(E.pg, "fire")).length;
    await E.pg.keyboard.press("x"); await E.pg.evaluate(() => window.__subShip.advance(1)); const f2 = (await count(E.pg, "fire")).length;
    await E.pg.click("#settingsBtn"); await E.pg.click("#keysReset"); const back = await E.pg.evaluate(() => window.__subShip.binding[" "]); await E.pg.click("#calmBox");
    const calm = await E.pg.evaluate(() => { const h = window.__subShip; h.pick({ mission: "free", you: "watch", cls: "corvette", helm: "hunter", seed: 1, sub: "plain", escort: "none" }); const b = h.run.r.events.find((e) => e.type === "blast"); h.at(b.tick / 30 + 0.2); return { on: h.calm.on, flash: h.flash.intensity }; });
    await E.pg.click("#calmBox"); const loud = await E.pg.evaluate(() => { const h = window.__subShip, b = h.run.r.events.find((e) => e.type === "blast"); h.at(b.tick / 30 + 0.2); return h.flash.intensity; });
    await E.pg.evaluate(() => { try { localStorage.removeItem("subShip.keys"); localStorage.removeItem("subShip.calm"); } catch {} }); await E.pg.close();
    const F = await newPage(`${base}?pause=1`, { reducedMotion: "reduce" }), sysCalm = await F.pg.evaluate(() => window.__subShip.calm.on); await F.pg.close();
    ok("!! THE SETTINGS: fire moved to X (shown, kept) -- then Space fires nothing and X fires; Escape closes them; the standard keys come back", st1.bound === "x" && st1.shown && /"x"/.test(st1.kept) && closed && f1 === f0 && f2 === f0 + 1 && back === " " && E.errs.length === 0, JSON.stringify({ st1, closed, f0, f1, f2, back }));
    ok("!! REDUCED MOTION: on, a blast throws no flash of light (off, it does); a system asking for reduced motion opens with it on", calm.on && calm.flash === 0 && loud > 0 && sysCalm === true && F.errs.length === 0, JSON.stringify({ calm, loud, sysCalm }));
});

console.log("17. THE TUTORIAL, THE SCORES, THE TOUCH CONTROLS (2026-11-30)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url, opts = {}) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, ...opts }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    const tut = (pg) => pg.evaluate(() => ({ now: document.getElementById("tutor").dataset.now, hidden: document.getElementById("tutor").hidden, done: (window.__subShip.tutor || { done: [] }).done.slice(), text: document.getElementById("tutor").textContent }));
    // the tutorial: the sub against a zigzagging freighter, its steps ticked off one by one by the player's own keys
    const A = await newPage(`${base}?mission=tutorial&pause=1`), seen = [];
    const set = await A.pg.evaluate(() => { const s = window.__subShip.state; return { you: s.you, cls: s.cls, helm: s.helm, escort: s.escort }; }); seen.push((await tut(A.pg)).now);
    for (const k of ["d", "s", "e"]) { await A.pg.keyboard.down(k); await A.pg.evaluate(() => window.__subShip.advance(1)); await A.pg.keyboard.up(k); seen.push((await tut(A.pg)).now); }
    for (const k of ["p", " "]) { await A.pg.keyboard.press(k); await A.pg.evaluate(() => window.__subShip.advance(1)); seen.push((await tut(A.pg)).now); }
    const t1 = await tut(A.pg), sink = await A.pg.evaluate(() => ({ won: window.__subShip.tutorOf([], { winner: "sub" }).done.includes("sink"), lost: window.__subShip.tutorOf([], { winner: "ship" }).done.includes("sink") }));
    ok("!! THE TUTORIAL: the sub against a lone zigzagging freighter; turn, depth, speed, ping and fire each ticked off by its own key, in order; the last step is the freighter sunk",
        set.you === "sub" && set.cls === "freighter" && set.helm === "zigzag" && set.escort === "none" && !t1.hidden && JSON.stringify(seen) === JSON.stringify(["turn", "depth", "speed", "ping", "fire", "sink"]) && sink.won && !sink.lost && /Turn: hold D or A|Turn: hold A or D/.test(t1.text) && A.errs.length === 0, JSON.stringify({ seen, set }));
    // the same steps at the same times in its replay: the steps are read off the recorded looks
    await A.pg.evaluate(() => window.__subShip.advance(500)); const url = await A.pg.evaluate(() => window.__subShip.replayUrl), live = (await tut(A.pg)).done; await A.pg.close();
    const R = await newPage(url.replace(/^http:\/\/[^/]+/, `http://127.0.0.1:${srv.address().port}`).replace("#", "?pause=1#")); const early = await R.pg.evaluate(() => { const h = window.__subShip; h.at(0.5); return (h.tutor || { done: [] }).done.length; }); await R.pg.evaluate(() => { const h = window.__subShip; h.at(h.run.seconds); }); const replayed = (await tut(R.pg)).done; await R.pg.close();
    ok("!! ITS REPLAY TICKS THE SAME STEPS, BY THE TIME SHOWN (read off the recorded keys, not the keyboard): none at the start, all of the live game's at the end", !!url && early === 0 && replayed.length >= 5 && JSON.stringify(replayed) === JSON.stringify(live) && R.errs.length === 0, JSON.stringify({ live, replayed, early }));
    const F = await newPage(`${base}?play=sub&pause=1`), freeTut = await tut(F.pg); await F.pg.close();
    ok("!! AND NO TUTORIAL ON ANY OTHER MISSION", freeTut.hidden === true);
    // the scores: every best kept here, labelled, the campaign's stage; Escape closes it
    const S = await newPage(`${base}?pause=1`);
    await S.pg.evaluate(() => { localStorage.setItem("subShip.best.hunt.ship.hard", "0.75"); localStorage.setItem("subShip.best.freighter.sub.normal", "1.2"); localStorage.setItem("subShip.best.daily.2026-11-30", "0.5"); localStorage.setItem("subShip.campaign", "2"); localStorage.setItem("unrelated", "9"); });
    await S.pg.click("#scoresBtn"); const sc = await S.pg.evaluate(() => { const el = document.getElementById("scores"); return { hidden: el.hidden, rows: el.dataset.rows, text: el.textContent }; });
    await S.pg.keyboard.press("Escape"); const closed = await S.pg.evaluate(() => document.getElementById("scores").hidden);
    await S.pg.evaluate(() => localStorage.clear()); await S.pg.close();
    ok("!! THE SCORES: every best this browser keeps (and only those), by mission label, side and difficulty, today's challenges by day, the campaign's stage; Escape closes it",
        !sc.hidden && sc.rows === "3" && /hunt the sub\s*ship\s*hard\s*0\.75/.test(sc.text) && /sink the freighter\s*sub\s*normal\s*1\.20/.test(sc.text) && /today's challenge, 2026-11-30/.test(sc.text) && /stage 3 of 7 \(break the screen\)/.test(sc.text) && !/9\.00/.test(sc.text) && closed && S.errs.length === 0, sc.text.replace(/\s+/g, " ").slice(0, 200));
    // the touch controls: the ship's K-gun and charge depth on its own buttons, none of them the sub's; SLOW and FAST for both
    const T = await newPage(`${base}?cls=corvette&seed=2&play=ship&pause=1&touch=1`), shown = (pg) => pg.evaluate(() => [...document.querySelectorAll("#touch button")].filter((b) => !b.hidden).map((b) => b.dataset.k).join(""));
    const shipKeys = await shown(T.pg); await T.pg.evaluate(() => window.__subShip.advance(2));
    const tap = async (k) => { const b = T.pg.locator(`#touch button[data-k="${k}"]`); await b.dispatchEvent("pointerdown"); await T.pg.evaluate(() => window.__subShip.advance(1)); await b.dispatchEvent("pointerup"); };
    const v0 = await T.pg.evaluate(() => window.__subShip.live.want.shipSpeed); await tap("q"); const v1 = await T.pg.evaluate(() => window.__subShip.live.want.shipSpeed);
    await tap("k"); const kg = await T.pg.evaluate(() => window.__subShip.run.events.filter((e) => e.type === "kgun").map((e) => e.side)); await T.pg.close();
    const U = await newPage(`${base}?cls=corvette&seed=2&play=sub&pause=1&touch=1`), subKeys = await shown(U.pg); await U.pg.close();
    ok("!! TOUCH: the ship has SLOW, FAST, the charge depth and both K-guns on buttons (K-gun starboard throws to starboard, SLOW slows it); the sub has SLOW and FAST but none of the ship's",
        ["q", "e", "r", "f", "j", "k", "h"].every((k) => shipKeys.includes(k)) && !shipKeys.includes("w") && v1 < v0 && JSON.stringify(kg) === "[1]" && ["q", "e", "w", "s"].every((k) => subKeys.includes(k)) && !["j", "k", "r", "f", "h"].some((k) => subKeys.includes(k)) && T.errs.length === 0 && U.errs.length === 0, JSON.stringify({ shipKeys, subKeys, v0, v1, kg }));
});
console.log("18. THE PAIR AGAINST THE HIDER, THE SHIP'S TUTORIAL, HOW A BEST WAS WON, A PHONE'S SCREEN (2026-12-01)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url, opts = {}) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, ...opts }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // the pair: you a hedgehog corvette, your mate another with the K-gun 250 m astern and abeam, against the hider -- the campaign's last stage; node's duel for it
    const A = await newPage(`${base}?mission=huntHider&seed=3&pause=1`);
    const HM18 = await import("../../brain/shipHelm.mjs"), got = await A.pg.evaluate(() => { const h = window.__subShip, sc = h.run.sc, out = { you: h.state.you, sub: h.state.sub, escorts: (sc.escorts || []).map((e) => ({ helm: e.helm, cls: e.cls, kgun: !!(e.opts && e.opts.kgun), station: [e.station[0], Math.abs(e.station[1])] })), meshes: h.escortMeshes.length, last: h.CAMPAIGN.at(-1) };
        // (added when the hider swapped for the co3 sub came back green) the hider the page FLIES: a watched duel with it, against the hedgehog with the K-gun
        h.pick({ mission: "free", you: "watch", cls: "corvette", helm: "hedgehog", seed: 5, escort: "none", sub: "hider" }); return { ...out, watched: JSON.stringify(h.run.r.events) }; });
    await A.pg.close();
    const scW = D.scenario(5, { cls: "corvette", helm: "hedgehog" }), flown = (mk) => JSON.parse(JSON.stringify(D.duel({ tactics: mk(), pilot: AS.pilot() }, scW, { helm: HM18.makeHelm("hedgehog", { base: scW.ship.heading, kgun: true }) }).events)), sameRun = (a, b) => a.length === b.length && a.every((e, i) => e.tick === b[i].tick && e.type === b[i].type), watched = JSON.parse(got.watched);
    const TS = await import("../../brain/subShipTrainedSub.mjs"), rec1 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "subShipCoTrained.json"), "utf8"));
    ok("!! HUNT THE HIDER, AS A PAIR: you the ship (a hedgehog corvette), the hider (the first co-training's round-2 sub) against you, your mate a hedgehog corvette with the K-gun 250 m astern and abeam, drawn; the campaign's last stage; the hider the page flies is node's (a watched duel, event for event)",
        got.you === "ship" && got.sub === "hider" && JSON.stringify(got.escorts) === JSON.stringify([{ helm: "hedgehog", cls: "corvette", kgun: true, station: [-250, 250] }]) && sameRun(watched, flown(TS.makeHider)) && !sameRun(watched, flown(TS.makeCo3Sub)) && got.meshes === 1 && got.last === "huntHider" && JSON.stringify(TS.HIDER_THETA) === JSON.stringify(rec1.pairs[2].sub) && A.errs.length === 0, JSON.stringify({ ...got, watched: watched.length }));
    // the ship's tutorial: its steps ticked off by the ship's own keys, in order
    const T = await newPage(`${base}?mission=tutorialShip&pause=1`), seen = [], now = () => T.pg.evaluate(() => document.getElementById("tutor").dataset.now);
    seen.push(await now());
    for (const k of ["a", "e"]) { await T.pg.keyboard.down(k); await T.pg.evaluate(() => window.__subShip.advance(1)); await T.pg.keyboard.up(k); seen.push(await now()); }
    await T.pg.keyboard.press("p"); await T.pg.evaluate(() => window.__subShip.advance(1)); seen.push(await now());
    await T.pg.keyboard.down("f"); await T.pg.evaluate(() => window.__subShip.advance(1)); await T.pg.keyboard.up("f"); seen.push(await now());
    for (const k of [" ", "h", "k"]) { await T.pg.keyboard.press(k); await T.pg.evaluate(() => window.__subShip.advance(9)); seen.push(await now()); }
    const tset = await T.pg.evaluate(() => ({ you: window.__subShip.state.you, sub: window.__subShip.state.sub, title: document.getElementById("tutor").textContent.slice(0, 40), sink: window.__subShip.tutorOf([], { subFate: "sunk" }, "ship").done.includes("sink") }));
    await T.pg.close();
    ok("!! THE SHIP'S TUTORIAL: you the ship against the plain sub; turn, speed, ping, the charges' depth, a charge, the hedgehog and the K-gun each ticked off by its own key, in order; the last step the sub sunk",
        tset.you === "ship" && tset.sub === "plain" && /as the ship/.test(tset.title) && tset.sink && JSON.stringify(seen) === JSON.stringify(["turn", "speed", "ping", "depth", "drop", "hedgehog", "kgun", "sink"]) && T.errs.length === 0, JSON.stringify({ seen, tset }));
    // how a best was won: the end of a game stores it beside the best, and the scores list shows it
    const H = await newPage(`${base}?mission=hunt&seed=2&pause=1`);
    await H.pg.evaluate(() => localStorage.clear()); await H.pg.evaluate(() => window.__subShip.advance(500));
    const how = await H.pg.evaluate(() => { const h = window.__subShip, r = h.run.r, k = h.bestKey(); return { stored: localStorage.getItem(k.replace("subShip.best.", "subShip.how.")), want: h.howOf(r, "ship"), sunk: r.subFate === "sunk", t: Math.round(r.ticks / 30) }; });
    await H.pg.click("#scoresBtn"); const list = await H.pg.evaluate(() => document.getElementById("scores").textContent); await H.pg.evaluate(() => localStorage.clear()); await H.pg.close();
    ok("!! HOW A BEST WAS WON: the end of the game stores it beside the best (the sub sunk and when, or what was left), and the scores list shows it",
        !!how.stored && how.stored === how.want && (how.sunk ? how.stored === `sank the sub at ${how.t} s` : /got away|lost at/.test(how.stored)) && list.includes(how.stored) && H.errs.length === 0, JSON.stringify(how));
    // a phone's screen: the touch controls shown by themselves, each a finger's size, inside the screen, none over another, nothing wider than the screen; a tap fires
    const PHONE = { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, P = await newPage(`${base}?cls=corvette&seed=2&play=sub&pause=1`, PHONE);   // an iPhone 13's screen, by hand
    const lay = await P.pg.evaluate(() => { const bs = [...document.querySelectorAll("#touch button")].filter((b) => !b.hidden).map((b) => b.getBoundingClientRect()), W = innerWidth, Hh = innerHeight;
        const over = bs.some((a, i) => bs.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
        return { shown: !document.getElementById("touch").hidden, n: bs.length, small: bs.filter((r) => r.width < 44 || r.height < 44).length, outside: bs.filter((r) => r.left < 0 || r.right > W || r.top < 0 || r.bottom > Hh).length, over, wide: document.documentElement.scrollWidth > W + 1, W }; });
    const f0 = await P.pg.evaluate(() => window.__subShip.run.events.filter((e) => e.type === "fire").length);
    await P.pg.tap('#touch button[data-k=" "]'); await P.pg.evaluate(() => window.__subShip.advance(1)); const f1 = await P.pg.evaluate(() => window.__subShip.run.events.filter((e) => e.type === "fire").length);
    await P.pg.close();
    ok("!! A PHONE'S SCREEN (390 x 664, touch, an iPhone 13's): the touch controls shown by themselves, every button at least 44 px, inside the screen, none over another, the page no wider than the screen; a tap on FIRE fires one torpedo",
        lay.shown && lay.n >= 7 && lay.small === 0 && lay.outside === 0 && !lay.over && !lay.wide && f1 - f0 === 1 && P.errs.length === 0, JSON.stringify({ ...lay, fired: f1 - f0 }));
});
console.log("19. WHERE THE MATE SAILS, AND WHO SANK THE SUB (2026-12-01)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // the mate's station, as picked: astern, abeam, ahead (ahead-or-astern kept; abeam on the sub's side); the picker and ?mate= agree; a replay link carries it
    const A = await newPage(`${base}?mission=huntHider&mate=ahead&seed=3&pause=1`);
    const st = await A.pg.evaluate(() => { const h = window.__subShip, out = { url: [h.state.mate, document.getElementById("mate").value, h.run.sc.escorts[0].station[0]] };
        for (const m of ["astern", "abeam", "ahead"]) { h.pick({ mate: m }); out[m] = [h.run.sc.escorts[0].station[0], Math.abs(h.run.sc.escorts[0].station[1])]; } return out; });
    await A.pg.evaluate(() => window.__subShip.advance(500)); const link = await A.pg.evaluate(() => window.__subShip.replayUrl); await A.pg.close();
    ok("!! WHERE THE MATE SAILS: ?mate= and the picker set its station -- astern 250 m back, abeam 300 m off, ahead 250 m on -- and a replay link carries it",
        JSON.stringify(st.url) === '["ahead","ahead",250]' && JSON.stringify(st.astern) === "[-250,250]" && JSON.stringify(st.abeam) === "[0,300]" && JSON.stringify(st.ahead) === "[250,250]" && /[#&]mate=ahead/.test(link || "") && A.errs.length === 0, JSON.stringify({ ...st, link: !!link }));
    // who sank the sub: the end screen names the ship whose charge or bomb it was (the loss event's `by`) -- played with the player idle until the mate sinks one
    const B = await newPage(`${base}?mission=huntHider&mate=ahead&seed=1&pause=1`);
    const seen = await B.pg.evaluate(() => { const h = window.__subShip; for (let seed = 1; seed <= 8; seed++) { h.pick({ mission: "huntHider", sub: "plain", mate: "ahead", seed }); h.advance(500);
        const loss = h.run.events.find((e) => e.type === "loss" && e.who === "sub"); if (loss) { const el = document.getElementById("sunkBy"); return { seed, by: loss.by, shown: el ? el.textContent : null, word: h.sunkBy(h.run.events) }; } } return null; });
    const pure = await B.pg.evaluate(() => { const h = window.__subShip, D2 = 2; return [h.sunkBy([{ type: "loss", who: "sub", by: D2 }], "ship", "pair"), h.sunkBy([{ type: "loss", who: "sub", by: D2 + 1 }], "ship", "pair"), h.sunkBy([{ type: "loss", who: "sub", by: D2 + 2 }], "sub", "screen"), h.sunkBy([{ type: "loss", who: "ship" }], "ship", "pair")]; });
    await B.pg.close();
    ok("!! WHO SANK THE SUB: the end screen names it from the loss event -- your ship, your mate (as the ship in a pair), an escort by number; nothing when the sub was not sunk",
        !!seen && seen.shown === `the sub was sunk by ${seen.word}` && (seen.by === 2 ? seen.word === "your ship" : seen.word === "your mate") && JSON.stringify(pure) === JSON.stringify(["your ship", "your mate", "escort 2", null]) && B.errs.length === 0, JSON.stringify({ seen, pure }));
    // hard as the sub against the hedgehog: the hard ship and a mate (tools/ship/takeSubShipPair.mjs, credited); normal and an escort named: none added
    const Hd = await newPage(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&pause=1`);
    const hp = await Hd.pg.evaluate(() => { const h = window.__subShip, m = (sc) => (sc.escorts || []).map((e) => [e.helm, e.cls, !!(e.opts && e.opts.kgun), e.station[0], Math.abs(e.station[1])]); const out = { hard: m(h.run.sc), meshes: h.escortMeshes.length, numbers: !!h.state.helmNumbers };
        h.pick({ diff: "normal", helm: "hedgehog" }); out.normal = m(h.run.sc); h.pick({ diff: "hard", helm: "hedgehog", escort: "screen" }); out.screen = m(h.run.sc).length; return out; });
    await Hd.pg.close();
    ok("!! HARD, AS THE SUB, AGAINST THE HEDGEHOG: the hard ship and its MATE (a hedgehog corvette with the K-gun, 250 m astern and abeam, drawn); normal has none; an escort named keeps its own",
        JSON.stringify(hp.hard) === '[["hedgehog","corvette",true,-250,250]]' && hp.meshes === 1 && hp.numbers && JSON.stringify(hp.normal) === "[]" && hp.screen === 2 && Hd.errs.length === 0, JSON.stringify(hp));
    // the loss event's `by` is the ship whose weapon it was: node's duel, a charge by the lead alone, and the mate's in a pair
    const TA2 = await import("../../brain/subTactics.mjs"), HM2 = await import("../../brain/shipHelm.mjs");
    const one = D.duel({ tactics: TA2.makeTactician(), pilot: AS.pilot() }, D.scenario(1, { cls: "corvette", helm: "hunter" })), l1 = one.events.find((e) => e.type === "loss" && e.who === "sub");
    ok("!! THE DUEL SAYS WHOSE WEAPON SANK THE SUB (brain/subShipDuel.mjs): a lone hunter's kill is the ship's (id 2)", !!l1 && l1.by === D.SHIP_ID, JSON.stringify(l1));
});
await browser.close(); srv.close();
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-28): 14 mutants of sub-vs-ship3d.html. 13 RED at first -- the depth's sign, the ship's heading ignored, torpedoes never hidden, a blast's y and z swapped,
// another seed run, the ship never added to the scene, no flash light, flashes shown before their events, the picked class ignored, the trace row off by one (green before
// this gate picked the row itself: it compared the meshes with the row the PAGE returned), the sub hidden, a hit's flash at the origin, the charges drawn at the surface;
// a HUD showing the class's full hit points was GREEN (read at 100 s, before any hit) -- now read after the first hit.
// SABOTAGE LOG (2026-11-28, the convoy, the knuckle and the night): 8 mutants. ALL 8 RED -- the escort left out of the duel, the knuckle not applied, the escort drawn at the
// target, no searchlights, a blast's light always on, a blast's light misplaced, the materials not lit by the clusters, the lamp below the hull.
// SABOTAGE LOG (2026-11-29, play, the study's defaults, the hedgehog drawn): 9 mutants. ALL 9 RED -- the sub and the ship turning backwards, W diving, firing at every look,
// H ignored, the AI flying the player's sub, the helm defaulting to the hunter, no raider default with an escort, the bombs not drawn.
// SABOTAGE LOG (2026-11-29, the screen): 3 mutants. ALL 3 RED -- one escort mesh, every escort drawn on the first's row, the HUD naming one escort.
// SABOTAGE LOG (2026-11-29, the game): 8 mutants. ALL 8 RED -- hard (as the ship) facing the knuckle, the ship's score ignoring its own loss, the verdict always from the sub's
// side, no end screen, Play again on the same seed, a blind sonar, dead touch buttons, every button shown to both sides.
// SABOTAGE LOG (2026-11-29, the polish): 8 mutants. 7 RED at first -- a mission ignoring its setup, never judged, the best never stored, a silent sound log, the periscope
// under the water, the bridge looking astern, the touch buttons shown on a desktop; NO BLAST SOUND was GREEN (the hunt mission's duel had no blasts to sound) -- now red by
// the row that replays a hunter corvette's duel and wants each of its events sounded once.
// SABOTAGE LOG (2026-11-29, the second study's consequences): 2 mutants. BOTH RED -- no trained-sub default with no escort, the screen listed last.
// SABOTAGE LOG (2026-11-29, the campaign, replays and accessibility): 11 mutants, ALL 11 RED:
//   - a replay reading the keyboard;
//   - the run length off by one;
//   - the presses not recorded;
//   - the replay's settings ignored (the section threw and was counted red: the replayed game never ended);
//   - the campaign never advancing;
//   - the campaign advancing on a failure;
//   - Next mission restarting the campaign;
//   - a label without for=;
//   - the captions not aria-live;
//   - the captions not written;
//   - the share link without its seed.
// SABOTAGE LOG (2026-11-30, the replay player, the hedgehog screen, today's challenge, the keyboard, the contrast): 13 mutants. 12 RED at first:
//   - the replay not stepped at once (the section threw: counted red);
//   - obsAt giving the first look;
//   - the hedgehog screen sailing hunters;
//   - the campaign without its stage;
//   - the daily challenge the same every day;
//   - its best not kept per day;
//   - Space firing from a focused button;
//   - a mouse click keeping the focus;
//   - Escape ignored;
//   - the end screen taking no focus;
//   - the contrast kept at load;
//   - the system's contrast ignored.
// THE REPLAY'S SONAR DRAWN FROM THE LAST LIVE LOOK was GREEN: the rows read obsAt, not what the sonar drew. It is now red by the row that scrubs to 40 times and wants
// the sonar's marks to be that moment's look.
// The contrast row also found a page bug before any mutant: applying the contrast at load saved it, freezing the system's setting at the first visit.
// SABOTAGE LOG (2026-11-30, the credited hard ship, the K-gun, two players, the ghost race, the settings): 15 mutants. ALL 15 RED:
//   - the K-gun's sides swapped;
//   - its depth fixed;
//   - a press taken by the other side;
//   - two players sharing one key map;
//   - "both" leaving the sub to the AI;
//   - the ghost not stepped (the section threw: counted red);
//   - the ghost on live keys;
//   - the ghost drawn at the live sub;
//   - ghost=1 still a replay (threw: counted red);
//   - the remap ignored;
//   - a moved key still working;
//   - reset doing nothing;
//   - reduced motion ignored;
//   - the system's reduced motion ignored;
//   - hard facing the default numbers.
// The ghost row was tightened before the sweep: the game it raced scored 0, as a ghost that never ran would, so it now also wants the ghost's finished game to be the
// recorded one (ticks, hit points, the sub's last position).
// SABOTAGE LOG (2026-11-30, the tutorial, the scores, the touch controls; the K-gun on the AI hedgehog ships, the third co-training's sub): 10 mutants. ALL 10 RED:
//   - the turn step ticked always;
//   - the replay's steps read at its last look, not the time shown;
//   - the tutorial on a corvette;
//   - every stored key listed as a score;
//   - Escape leaving the scores open;
//   - the K-gun buttons shown to the sub;
//   - hard without the K-gun;
//   - the hedgehog screen without it;
//   - the hand-picked hedgehog without it;
//   - the trained sub not the co3 one.
// The tutorial's replay row found a page bug before any mutant: a replay is stepped to its end at once, so the steps read off its last look were all or nothing; they
// now follow the time shown.
// SABOTAGE LOG (2026-12-01, the pair against the hider, the ship's tutorial, how a best was won, a phone's screen): 10 mutants. 8 RED at first:
//   - the mate without the K-gun;
//   - the hider not the campaign's last stage;
//   - the ship's depth step on W and S;
//   - the K-gun step on J only;
//   - the ship's tutorial given the sub's steps;
//   - how never stored;
//   - how not listed;
//   - the touch buttons too small for a finger.
// THE HIDER SWAPPED FOR THE CO3 SUB and THE MATE MOVED AHEAD were GREEN: the row checked the hider's numbers, not the sub the page flies, and compared the station
// without its signs. It now flies a watched duel with the hider against node's (on seed 5, where the two subs' runs differ: on seeds 1-4 they differ only in
// numbers), and keeps the ahead-or-astern sign. Both are red now.
// SABOTAGE LOG (2026-12-01, where the mate sails, who sank the sub, hard with a mate; and the duel's `by`): 6 mutants, ALL 6 RED:
//   - the mate picker ignored;
//   - the replay link without the mate;
//   - every kill named the lead's;
//   - no sunk-by line;
//   - hard without the mate;
//   - the duel's loss without who sank it (brain/subShipDuel.mjs).
