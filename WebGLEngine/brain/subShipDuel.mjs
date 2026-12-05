// WebGLEngine/brain/subShipDuel.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SUB AGAINST SHIP (Keith, 2026-11-28: "then sub vs ship"). brain/subDuel.mjs's boat -- the same hull (physics/mechanics/subModel6dof.mjs), the same motion pilot and tactician
// contract, the same four torpedoes and 10-second reload, the same sonar -- against a SURFACE SHIP (physics/mechanics/surfaceShip.mjs) steered by a helm in the ship's seat
// (brain/shipHelm.mjs). EIGHT minutes (2026-11-28: four was the boat duel's, and a hunting escort's work comes after it has dodged the sub's four torpedoes -- at four
// minutes the hunter had combed torpedoes the whole time and never dropped a charge; at eight the hunting corvette sank the sub on 4 seeds of 8).
//
//   THE SHIP      starts 500 to 900 m off, on a course that crosses the sub's water (its closest point of approach, if it held course, 100 to 300 m from the sub: a convoy's
//                 lane through the patrol area); it steers by its helm and hears with its hull sonar the sub (a boat's noise) and every torpedo (classified, as the subs
//                 classify); since 2026-11-28 it PINGS and ROLLS DEPTH CHARGES (physics/mechanics/depthCharge.mjs) when its helm says so -- the hunter helm does
//   THE SUB       hears the ship as a BOAT contact (bearing, elevation; no range), pings for an echo off it, aims its nose and fires, as against a boat; its depth is held
//                 12 to 45 m as in the duel; it is lost to the floor, the surface or the crush depth
//   THE TORPEDOES home on the loudest target in their cone: the ship is offered as its three keel points (surfaceShip.targetsOf: the surface rule)
//   THE SCORE     for the sub: damage dealt / the ship's hit points, less damage taken / its own 100, +0.5 for sinking it (+ up to 0.5 more for sinking it early), -0.5 for losing the boat
// Deterministic from a seed. Pure: no DOM, no Math.random, no clock.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as K from "../physics/mechanics/subSonar.mjs";
import * as Tp from "../physics/mechanics/subTorpedo.mjs";
import * as SH from "../physics/mechanics/surfaceShip.mjs";
import * as HELM from "./shipHelm.mjs";
import * as DC from "../physics/mechanics/depthCharge.mjs";
import * as HH from "../physics/mechanics/hedgehog.mjs";
import * as KG from "../physics/mechanics/kgun.mjs";
import * as AS from "./autopilotSub.mjs";
import { duelModel } from "./subDuel.mjs";

export const DT = S.DT, SECONDS = 480, LOOK_EVERY = 15, AMMO = 4, RELOAD_TICKS = 300, SUB_HP = 100, KILL_BONUS = 0.5, SPEED_BONUS = 0.5, SHIP_ID = 2;
// 2026-11-28 (Keith: "depth charges for the ship"): the ship carries CHARGES depth charges (physics/mechanics/depthCharge.mjs) and rolls one off its stern at most every
// CHARGE_RELOAD_TICKS; it may PING (its echo is delivered at its next look; the sub hears the ping, as boats hear each other's). A charge's blast damages the sub by its
// distance; the sub's score loses what it takes, as subDuel's does.
export const CHARGES = 20, CHARGE_RELOAD_TICKS = 60;
/** The escort's station on its target: [metres ahead, metres abeam toward the sub's side of the lane]. */
export const ESCORT_STATION = Object.freeze([150, 150]);
/** A two-ship screen (2026-11-29): one ahead on the threat side, one astern on it. */
export const ESCORT_SCREEN = Object.freeze([Object.freeze([150, 150]), Object.freeze([-150, 150])]);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** A scenario: { seed, cls, helm, sub: { depth, heading, speed }, ship: { pos, heading, speed }, cpa }. The sub starts at the origin heading 0 at 30 m. */
export function scenario(seed, { cls = "freighter", helm = "zigzag", escort = null, escorts = null } = {}) {
    if (!SH.SHIP_CLASSES[cls]) throw new Error(`subShipDuel.scenario: unknown class "${cls}"`);
    if (!HELM.HELMS.includes(helm)) throw new Error(`subShipDuel.scenario: unknown helm "${helm}"`);
    const r = mulberry((seed * 15485863 + Object.keys(SH.SHIP_CLASSES).indexOf(cls) * 7919 + HELM.HELMS.indexOf(helm) * 104729 + 13) >>> 0), u = (lo, hi) => lo + (hi - lo) * r();
    // the ship's lane: a line passing `cpa` from the sub, crossing ahead of it within 50 degrees of its nose; the ship starts `run` back along it
    const across = u(-0.9, 0.9), cpa = u(100, 300) * (r() < 0.5 ? -1 : 1), laneHeading = wrap(across + (r() < 0.5 ? Math.PI / 2 : -Math.PI / 2)), f = SH.forwardOf(laneHeading), n = [-f[1], f[0]], run = u(500, 900);
    const closest = [n[0] * cpa, n[1] * cpa], start = [closest[0] - f[0] * run, closest[1] - f[1] * run];
    const ship = Object.freeze({ pos: Object.freeze(start), heading: laneHeading, speed: SH.SHIP_CLASSES[cls].maxSpeed * HELM.HELM_DEFAULTS.cruise });
    const list = escorts && escorts.length ? escorts : escort ? [escort] : [];
    if (!list.length) return Object.freeze({ seed, cls, helm, cpa: Math.abs(cpa), sub: Object.freeze({ depth: 30, heading: 0, speed: 2 }), ship });
    // THE CONVOY (2026-11-28, Keith: "a convoy"): the ship above is the TARGET; an ESCORT (escort.cls, escort.helm) keeps station ESCORT_STATION ahead and abeam of it on the
    // side of the lane the sub is on (the screen faces the threat), at the target's speed. No extra draws: the single-ship scenario of a seed is unchanged
    // SEVERAL ESCORTS (2026-11-29, Keith: "escorts that work together"): `escorts` [{ cls, helm, station? }] -- each station [ahead, abeam], abeam positive on the sub's side
    // of the lane (default ESCORT_STATION); the usual screen is one ahead on the threat side and one astern (ESCORT_SCREEN)
    const right = [-Math.sin(laneHeading), -Math.cos(laneHeading)], side = (right[0] * -closest[0] + right[1] * -closest[1]) >= 0 ? 1 : -1;
    const made = list.map((e) => {
        if (!SH.SHIP_CLASSES[e.cls]) throw new Error(`subShipDuel.scenario: unknown escort class "${e.cls}"`);
        if (!HELM.HELMS.includes(e.helm)) throw new Error(`subShipDuel.scenario: unknown escort helm "${e.helm}"`);
        // the open station (opts.openWhen, brain/shipHelm.mjs stationNow) is on the same side as the station: abeam positive on the sub's side, as above
        const st0 = e.station || ESCORT_STATION, station = Object.freeze([st0[0], st0[1] * side]);
        const epos = [start[0] + f[0] * station[0] + right[0] * station[1], start[1] + f[1] * station[0] + right[1] * station[1]];
        // (2026-11-30) an escort's own helm settings, `opts` (e.g. { kgun: true }: tools/ship/takeSubShipKgun.mjs B), handed to its helm; none, the helm's defaults as before
        return Object.freeze({ cls: e.cls, helm: e.helm, station, pos: Object.freeze(epos), heading: laneHeading, speed: ship.speed, ...(e.opts ? { opts: Object.freeze({ ...e.opts, ...(e.opts.openWhen ? { openWhen: Object.freeze({ ...e.opts.openWhen, station: Object.freeze([e.opts.openWhen.station[0], e.opts.openWhen.station[1] * side]) }) } : {}) }) } : {}) });
    });
    const base = { seed, cls, helm, cpa: Math.abs(cpa), sub: Object.freeze({ depth: 30, heading: 0, speed: 2 }), ship, escort: made[0] };
    return Object.freeze(escorts && escorts.length ? { ...base, escorts: Object.freeze(made) } : base);
}

/** One duel: `side` is the sub ({ tactics, pilot } as subDuel's side). Returns { score, winner ("sub" | "ship" | "draw"), shipHp, subHp, fired, hits, events, trace? }.
 *  With a convoy (sc.escort), the ship is the TARGET -- the duel ends when it or the sub is sunk -- and the escort sails as a second ship (id SHIP_ID + 1): the return adds
 *  `ships` (each one's id, role, class, helm, hit points, charges dropped), events of a ship name it (`ship`), and the trace adds `ships`. `helm` replaces the TARGET's helm;
 *  `escortHelm` the escort's. A single ship's duel is what it always was, event for event (its sonar channels are the ones it always had). */
export function createDuel(side, sc, { seconds = SECONDS, dt = DT, model = duelModel(), helm = null, escortHelm = null, trace = null, kgun = KG.KGUN } = {}) {
    const total = Math.round(seconds / dt), seed = sc.seed, events = [], multi = !!sc.escort;
    let sub = { id: 1, state: S.createState({ depth: sc.sub.depth, pos: [0, 0, -sc.sub.depth], speed: sc.sub.speed, heading: sc.sub.heading, model }), tactics: side.tactics, pilot: side.pilot || AS.pilot(), alive: true, fate: null, hp: SUB_HP, ammo: AMMO, cooldown: 0, echoes: [], pings: [], target: null, fired: 0, hits: 0 };
    const mk = (k, id, role, cls, helmKind, spec, decide, station) => { const st = SH.createShip({ cls, pos: spec.pos, heading: spec.heading, speed: spec.speed });
        return { k, id, role, cls, helm: helmKind, C: SH.SHIP_CLASSES[cls], st, alive: true, cmd: { heading: st.heading, speed: st.speed }, decide, echoes: [], chargesLeft: CHARGES, cooldown: 0, dropped: 0, station, salvos: HH.HEDGEHOG.salvos, hhCooldown: 0, fired: 0, kguns: kgun.throws, kgCooldown: 0, thrown: 0 }; };
    const ships = [mk(0, SHIP_ID, "target", sc.cls, sc.helm, sc.ship, helm || HELM.makeHelm(sc.helm, { base: sc.ship.heading }), null)];
    if (multi) (sc.escorts || [sc.escort]).forEach((e, k) => ships.push(mk(k + 1, SHIP_ID + 1 + k, "escort", e.cls, e.helm, e, (k === 0 && escortHelm) || HELM.makeHelm(e.helm, { base: e.heading, station: e.station, ...(e.opts || {}) }), e.station)));
    const tgt = ships[0], ch = (k, c) => (k === 0 ? c : c + 1000 * k), tag = (sh, e) => (multi ? { ...e, ship: sh.id } : e);
    const torps = [], charges = [], bombs = []; let nextTorp = 1, flown = 0, nextCharge = 1, taken = 0, dropped = 0, nextSalvo = 1;
    const subPlat = () => K.platformOf(sub.state), att = () => S.attitude(sub.state);
    let tick = 0, over = false;
    /** One tick of the duel; false once it is over (a side sunk, or the time up). */
    function step() {
        if (over || tick >= total) { over = true; return false; }
        // ---- the sub's look ----
        if (sub.alive && tick % LOOK_EVERY === 0) {
            const a = att(), me = subPlat(), contacts = [];
            for (const sh of ships) if (sh.alive) { const c = K.listen(me, SH.platformOf(sh.st), { seed, tick, channel: ch(sh.k, 1), sl: SH.sourceLevelOf(sh.st) }); if (c) contacts.push({ kind: "boat", bearing: c.bearing, elevation: c.elevation, snr: c.snr }); }
            sub.hp = Math.max(0, SUB_HP - taken);   // what the charges have done, in the gauges it is shown
            const obs = { t: tick * dt, self: { depth: a.depth, heading: a.heading, speed: a.speed, x: sub.state.pos[0], y: sub.state.pos[1], hp: sub.hp, ammo: sub.ammo, ready: sub.cooldown <= 0 && sub.ammo > 0 }, contacts, echoes: sub.echoes, pings: sub.pings };
            sub.echoes = []; sub.pings = [];
            const cmd = sub.tactics(obs) || {};
            sub.target = { depth: clamp(Number.isFinite(cmd.depth) ? cmd.depth : a.depth, 12, 45), heading: Number.isFinite(cmd.heading) ? cmd.heading : a.heading, speed: clamp(Number.isFinite(cmd.speed) ? cmd.speed : a.speed, 0.3, 4.5) };
            if (cmd.fire === true && sub.ammo > 0 && sub.cooldown <= 0) { torps.push(Tp.launch(1, { pos: sub.state.pos, heading: a.heading, pitch: a.pitch }, { id: nextTorp++ })); sub.ammo--; sub.fired++; sub.cooldown = RELOAD_TICKS; events.push({ tick, type: "fire" }); }
            if (cmd.ping === true && ships.some((sh) => sh.alive)) { for (const sh of ships) if (sh.alive) { const e = K.ping(me, SH.platformOf(sh.st), { seed, tick, channel: ch(sh.k, 1) }); if (e) sub.echoes.push({ bearing: e.bearing, elevation: e.elevation, range: e.range }); } events.push({ tick, type: "ping" }); }
        }
        // ---- each ship's look (staggered half a look from the sub's) ----
        if ((tick + 7) % LOOK_EVERY === 0) for (const sh of ships) {
            if (!sh.alive) continue;
            const me = SH.platformOf(sh.st), contacts = [], C = sh.C;
            if (sub.alive) { const c = K.listen(me, subPlat(), { seed, tick, channel: ch(sh.k, 30) }); if (c) contacts.push({ kind: "boat", bearing: c.bearing, elevation: c.elevation, snr: c.snr }); }
            for (const t of torps) { if (t.status !== "running") continue; const c = K.listen(me, Tp.platformOf(t), { seed, tick, channel: ch(sh.k, 40 + t.id), sl: K.SONAR.torpedoSL }); if (c) contacts.push({ kind: "torpedo", bearing: c.bearing, snr: c.snr }); }
            const echoes = sh.echoes; sh.echoes = [];
            const o = { t: tick * dt, self: { x: sh.st.pos[0], y: sh.st.pos[1], heading: sh.st.heading, speed: sh.st.speed, hp: sh.st.hp, cls: sh.cls, maxSpeed: C.maxSpeed, length: C.length, charges: sh.chargesLeft, ready: sh.cooldown <= 0 && sh.chargesLeft > 0, salvos: sh.salvos, salvoReady: sh.hhCooldown <= 0 && sh.salvos > 0, kguns: sh.kguns, kgunReady: sh.kgCooldown <= 0 && sh.kguns > 0 }, contacts, echoes };
            // THE MATES' FIXES (2026-12-01): where every other ship's echoes of the last 30 s put the sub (brain/shipHelm.mjs datumOf), as obs.mateFixes [{ x, y, depth, t }]
            // -- only what they heard; no helm reads them (the game's sonar draws them for the player). Each ship's own are kept as it hears them
            sh.heard = [...(sh.heard || []), ...echoes.map((e) => ({ ...HELM.datumOf(o.self, e), t: o.t }))].filter((f) => o.t - f.t <= 30);
            { const mf = ships.filter((x) => x !== sh && x.alive && x.heard && x.heard.length).flatMap((x) => x.heard); if (mf.length) o.mateFixes = mf; }
            if (sh.role === "escort") o.guide = tgt.alive ? { x: tgt.st.pos[0], y: tgt.st.pos[1], heading: tgt.st.heading, speed: tgt.st.speed } : null;   // whom it screens
            const cmd = sh.decide(o) || {};
            sh.cmd = { heading: Number.isFinite(cmd.heading) ? cmd.heading : sh.cmd.heading, speed: Number.isFinite(cmd.speed) ? cmd.speed : sh.cmd.speed };
            if (cmd.ping === true) {
                events.push(tag(sh, { tick, type: "shipPing" }));
                if (sub.alive) { const e = K.ping(me, subPlat(), { seed, tick, channel: ch(sh.k, 31) }); if (e) sh.echoes.push({ bearing: e.bearing, elevation: e.elevation, range: e.range });
                    const heard = K.pingHeard(subPlat(), me, { seed, tick, channel: ch(sh.k, 32) }); if (heard) sub.pings.push({ bearing: heard.bearing }); }
            }
            if (Number.isFinite(cmd.drop) && sh.chargesLeft > 0 && sh.cooldown <= 0) {
                const f = SH.forwardOf(sh.st.heading), stern = [sh.st.pos[0] - f[0] * C.length * 0.5, sh.st.pos[1] - f[1] * C.length * 0.5];
                charges.push(DC.drop(stern, cmd.drop, { id: nextCharge++, owner: sh.id })); sh.chargesLeft--; sh.dropped++; dropped++; sh.cooldown = CHARGE_RELOAD_TICKS; events.push(tag(sh, { tick, type: "drop", set: cmd.drop }));
            }
            // THE HEDGEHOG (2026-11-29, physics/mechanics/hedgehog.mjs): a salvo thrown ahead, while salvos last, one each reload
            if (cmd.hedgehog === true && sh.salvos > 0 && sh.hhCooldown <= 0) {
                const v = HH.salvo(sh.st.pos, sh.st.heading, { id: nextSalvo++, owner: sh.id }); bombs.push(...v.bombs); sh.salvos--; sh.fired++; sh.hhCooldown = Math.round(HH.HEDGEHOG.reload / dt);
                events.push(tag(sh, { tick, type: "hedgehog", centre: v.centre.slice() }));
            }
            // THE K-GUN (2026-11-30, physics/mechanics/kgun.mjs): a depth charge thrown abeam, { side: +1 starboard / -1 port, depth }, while throws last, one each reload
            if (cmd.kgun && (cmd.kgun.side === 1 || cmd.kgun.side === -1) && Number.isFinite(cmd.kgun.depth) && sh.kguns > 0 && sh.kgCooldown <= 0) {
                const c = KG.throwCharge(sh.st.pos, sh.st.heading, cmd.kgun.side, cmd.kgun.depth, { id: nextCharge++, owner: sh.id }, kgun); charges.push(c); sh.kguns--; sh.thrown++; sh.kgCooldown = Math.round(kgun.reload / dt);
                events.push(tag(sh, { tick, type: "kgun", side: cmd.kgun.side, set: c.set, at: [c.pos[0], c.pos[1]] }));
            }
        }
        // ---- the hulls ----
        if (sub.alive) { const res = S.stepSub(model, sub.state, sub.pilot(sub.state, sub.target || { depth: sc.sub.depth, heading: sc.sub.heading, speed: sc.sub.speed }, [0, 0, 0]), dt); sub.state = res.state; if (sub.cooldown > 0) sub.cooldown--; if (res.status !== "submerged") { sub.alive = false; sub.fate = res.status; events.push({ tick, type: "loss", who: "sub", why: res.status }); } }
        for (const sh of ships) { if (sh.alive) sh.st = SH.stepShip(sh.st, sh.cmd, dt); if (sh.cooldown > 0) sh.cooldown--; if (sh.hhCooldown > 0) sh.hhCooldown--; if (sh.kgCooldown > 0) sh.kgCooldown--; }
        // ---- the depth charges: they sink, and go off at their depth; the blast is measured to the sub's centre ----
        for (let i = 0; i < charges.length; i++) {
            if (charges[i].status !== "sinking") continue;
            const r = DC.stepCharge(charges[i], { dt, floor: model.spec.seabed }); charges[i] = r.charge;
            if (r.detonation) {
                const d = sub.alive ? Math.hypot(...[0, 1, 2].map((k) => sub.state.pos[k] - r.detonation.pos[k])) : Infinity, dmg = sub.alive ? DC.damageAt(d) : 0;
                taken = Math.min(SUB_HP, taken + dmg); events.push({ tick, type: "blast", pos: r.detonation.pos.slice(), distance: d, damage: dmg });
                if (sub.alive && taken >= SUB_HP) { sub.alive = false; sub.fate = "sunk"; sub.hp = 0; events.push({ tick, type: "loss", who: "sub", why: "sunk", by: charges[i].owner }); }   // by: the ship whose charge it was (2026-12-01)
            }
        }
        // ---- the hedgehog's bombs: contact-fused, against the boat's centre ----
        for (let i = 0; i < bombs.length; i++) {
            if (bombs[i].status !== "sinking") continue;
            const r = HH.stepBomb(bombs[i], sub.alive ? sub.state.pos : null, { dt, floor: model.spec.seabed }); bombs[i] = r.bomb;
            if (r.hit && sub.alive) { taken = Math.min(SUB_HP, taken + r.damage); events.push({ tick, type: "bombHit", pos: r.bomb.pos.slice(), damage: r.damage });
                if (taken >= SUB_HP) { sub.alive = false; sub.fate = "sunk"; sub.hp = 0; events.push({ tick, type: "loss", who: "sub", why: "sunk", by: bombs[i].owner }); } }
        }
        // ---- the torpedoes: every afloat ship's keel points, each with its id ----
        const targets = ships.flatMap((sh) => (sh.alive ? SH.targetsOf(sh.st, sh.id) : []));
        for (let i = 0; i < torps.length; i++) {
            if (torps[i].status !== "running") continue;
            const r = Tp.stepTorpedo(torps[i], targets, { dt, tick, seed, floor: model.spec.seabed }); torps[i] = r.torpedo;
            const sh = r.event ? ships.find((x) => x.id === r.event.target && x.alive) : null;
            if (sh) { sh.st = Object.freeze({ ...sh.st, hp: Math.max(0, sh.st.hp - r.event.damage) }); sub.hits++; events.push(tag(sh, { tick, type: "hit", damage: r.event.damage, distance: r.event.distance }));
                if (sh.st.hp <= 0) { sh.alive = false; events.push(tag(sh, { tick, type: "loss", who: "ship", why: "sunk" })); } }
        }
        flown++;
        if (trace && tick % 6 === 0) {
            const row = { tick, sub: { x: sub.state.pos[0], y: sub.state.pos[1], depth: att().depth, heading: att().heading, alive: sub.alive }, ship: { x: tgt.st.pos[0], y: tgt.st.pos[1], heading: tgt.st.heading, speed: tgt.st.speed, hp: tgt.st.hp, alive: tgt.alive }, subHp: Math.max(0, SUB_HP - taken), charges: charges.filter((c) => c.status === "sinking").map((c) => ({ id: c.id, x: c.pos[0], y: c.pos[1], depth: -c.pos[2] })), torps: torps.filter((t) => t.status === "running").map((t) => ({ id: t.id, x: t.pos[0], y: t.pos[1], depth: -t.pos[2] })) };
            if (bombs.length) row.bombs = bombs.filter((q) => q.status === "sinking").map((q) => ({ id: q.id, x: q.pos[0], y: q.pos[1], depth: -q.pos[2] }));   // only in a duel that threw one
            if (multi) row.ships = ships.map((sh) => ({ id: sh.id, role: sh.role, cls: sh.cls, x: sh.st.pos[0], y: sh.st.pos[1], heading: sh.st.heading, speed: sh.st.speed, hp: sh.st.hp, alive: sh.alive }));
            trace.push(row);
        }
        tick++;
        if (!sub.alive || !tgt.alive || tick >= total) over = true;
        return !over;
    }
    function result() {
    const C = tgt.C, ship = tgt.st, dealt = C.hp - ship.hp, sunk = !tgt.alive, lost = !sub.alive;
    // a convoy's escort: half credit for what the sub does to it (the target is the object); nothing else changes in the score
    const escortDealt = multi ? ships.slice(1).reduce((a, sh) => a + 0.5 * (sh.C.hp - sh.st.hp) / sh.C.hp, 0) : 0;
    const score = dealt / C.hp + escortDealt - taken / SUB_HP + (sunk ? KILL_BONUS : 0) - (lost ? KILL_BONUS : 0) + (sunk && !lost ? SPEED_BONUS * (1 - flown / total) : 0);
    const out = { score, winner: sunk && !lost ? "sub" : lost && !sunk ? "ship" : "draw", shipHp: ship.hp, subHp: SUB_HP - taken, taken, dropped, thrown: ships.reduce((n, sh) => n + sh.thrown, 0), subFate: sub.fate, fired: sub.fired, hits: sub.hits, ticks: flown, events, ship, sub: { pos: sub.state.pos.slice() },
        torpedoes: torps.map((t) => ({ id: t.id, status: t.status, depth: -t.pos[2] })) };
    if (multi) out.ships = ships.map((sh) => ({ id: sh.id, role: sh.role, cls: sh.cls, helm: sh.helm, hp: sh.st.hp, alive: sh.alive, dropped: sh.dropped, salvos: sh.fired, thrown: sh.thrown }));
    out.salvos = ships.reduce((a, sh) => a + sh.fired, 0); out.bombHits = events.filter((e) => e.type === "bombHit").length;
    return out;
    }
    // the live state, for a page that steps the duel itself (sub-vs-ship3d.html's player): the sub's and the ships' current states, the weapons in the water, the events so far
    return { step, result, get done() { return over; }, get tick() { return tick; }, total, dt, events, ships, torps, charges, bombs, get sub() { return sub; } };
}

/** One duel to its end (createDuel stepped until it is over). */
export function duel(side, sc, opts = {}) {
    const d = createDuel(side, sc, opts);
    while (d.step());
    return d.result();
}

// ---- the command line: node brain/subShipDuel.mjs [--seeds 8] [--cls freighter,corvette,destroyer] [--helm steady,zigzag,evade] [--sub knuckle] [--escort corvette:hunter] (or node tools/ship/studyCmd.mjs subShipDuel ...) ----
// the hand tactician (brain/subTactics.mjs) against every class and helm asked, on seeds 1..n: how many ships it sank, torpedoes fired and hits. NOT a registered study: a look at the arena.
if (typeof process !== "undefined" && process.argv && /subShipDuel\.mjs$/.test(process.argv[1] || "")) {   // no node import: a page may import this module
    const rest = process.argv.slice(2), opt = (k, d) => { const i = rest.indexOf("--" + k); return i >= 0 ? rest[i + 1] : d; };
    const n = Number(opt("seeds", 8)), classes = opt("cls", Object.keys(SH.SHIP_CLASSES).join(",")).split(","), helms = opt("helm", HELM.HELMS.join(",")).split(",");
    const TA = await import("./subTactics.mjs"), EVA = await import("./subChargeEvasion.mjs"), CAt = await import("./subConvoyAttack.mjs"), subKind = opt("sub", "plain");   // --sub knuckle: the hand tactician with brain/subChargeEvasion.mjs over it; --sub raider: brain/subConvoyAttack.mjs's raider
    if (!["plain", "knuckle", "raider", "wary", "screen-raider", "trained"].includes(subKind)) { console.error("subShipDuel: --sub plain, knuckle, raider, wary, screen-raider or trained"); process.exit(2); }
    const escArg = opt("escort", null), escort = escArg && escArg !== "screen" ? { cls: escArg.split(":")[0], helm: escArg.split(":")[1] || "hunter" } : null;   // --escort corvette:hunter: a convoy, the ship its target
    const screenOf = escArg === "screen" ? { escorts: ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hunter", station: st })) } : null;   // --escort screen: two hunting corvettes, ahead and astern
    const TRn = subKind === "trained" ? await import("./subShipTrainedSub.mjs") : null;
    const tactics = () => (subKind === "trained" ? TRn.makeTrainedSub() : subKind === "screen-raider" ? CAt.makeScreenRaider() : subKind === "wary" ? EVA.makeWary(TA.makeTactician()) : subKind === "raider" ? CAt.makeRaider() : subKind === "knuckle" ? EVA.withChargeEvasion(TA.makeTactician()) : TA.makeTactician());
    console.log(`[subShipDuel] the hand tactician${subKind === "knuckle" ? " with the knuckle (brain/subChargeEvasion.mjs)" : subKind === "raider" ? " as the raider (brain/subConvoyAttack.mjs)" : subKind === "wary" ? " as the wary sub (brain/subChargeEvasion.mjs makeWary)" : ""} against each ship, seeds 1..${n} (not a registered study)`);
    for (const cls of classes) for (const helm of helms) {
        let sunk = 0, fired = 0, hits = 0, lost = 0, dropped = 0, taken = 0;
        for (let seed = 1; seed <= n; seed++) { const r = duel({ tactics: tactics(), pilot: AS.pilot() }, scenario(seed, { cls, helm, ...(escort ? { escort } : {}), ...(screenOf || {}) })); if (r.winner === "sub") sunk++; if (r.subFate === "sunk") lost++; fired += r.fired; hits += r.hits; dropped += r.dropped; taken += r.taken; }
        console.log(`  ${cls.padEnd(10)} ${helm.padEnd(7)}${escort ? ` + ${escort.cls} ${escort.helm}` : screenOf ? " + a screen of two hunting corvettes" : ""} ship sunk ${sunk} of ${n}   ${hits} hits of ${fired} torpedoes   sub sunk ${lost} of ${n}   ${dropped} charges, ${taken.toFixed(0)} hp taken`);
    }
}
