// WebGLEngine/ui/flyQuakeSeat.js -- 2026-12-28 -- WHO SITS WHERE IN QUAKE: the two players' places of one game, each with the same handles, so that a fly (ui/flyQuake.js) need not know which it has.
//
// Keith: "lets do all 5" (the fourth: two flies in one game). WebQuake holds one player, but its code goes over a list of them everywhere: only its own start says that the list is one long. So here it is made two long, and the second is joined to
// the game's server as somebody over a network would be, by messages, but from within the page: what the server says to it is thrown away, for whoever sits there reads the server's own memory.
// The game's files are not changed. They play together ("coop") and cannot hurt each other. Used on WebQuake's page only. Gate: tools/ship/flyQuakeTwo-selfcheck.mjs.
"use strict";
/* global CL, SV, PR, ED, Host, Mod, MSG, NET, Cvar, Protocol */
const AMMO = [0, 0, 0, 0, 0, 0, "ammo_shells", "ammo_nails", "ammo_rockets", "ammo_cells"];   // where Quake counts what for the bar below
const running = () => typeof CL !== "undefined" && CL.cls && CL.cls.signon === 4 && SV.server && SV.server.active && CL.state.intermission === 0;

/** The one the page shows. */
export const FIRST = {
    n: 0, ready: running, edict: () => SV.svs.clients[0].edict, get angles() { return CL.state.viewangles; }, get tall() { return CL.state.viewheight; }, get health() { return CL.state.stats[0]; }, get gun() { return CL.state.stats[10]; }, get items() { return CL.state.items; },
    count: (i) => CL.state.stats[i], take(key) { CL.impulse = key; },
    /** On its feet: this fast ahead, or nothing to say to its feet: null. Jumps, fires. */
    press(ahead, jump, fire) { const j = CL.kbuttons[CL.kbutton.jump], f = CL.kbuttons[CL.kbutton.attack]; if (ahead !== null) { CL.state.cmd.forwardmove = ahead; CL.state.cmd.sidemove = CL.state.cmd.upmove = 0; } if (jump) j.state |= 1; else j.state &= ~1; if (fire) f.state |= 1; else f.state &= ~1; },
    seeing: (draw) => draw(),
};

const v = (k) => SECOND.edict().v_float[PR.entvars[k]], hand = { ahead: 0, side: 0, jump: false, fire: false, key: 0 };
/** The second place. `hurt(from)` is called with the way to what hurt it; ahead, side, jump, fire are held until changed. */
export const SECOND = {
    n: 1, hand, angles: [0, 0, 0], hurt: null, ready: () => running() && !!SV.svs.clients[1] && SV.svs.clients[1].active === true && SV.svs.clients[1].spawned === true, edict: () => SV.svs.clients[1].edict,
    get tall() { return v("view_ofs2"); }, get health() { return v("health"); }, get gun() { return v("weapon"); }, get items() { return v("items"); }, count: (i) => v(AMMO[i]), take(key) { hand.key = key; },
    press(ahead, jump, fire) { hand.ahead = ahead || 0; hand.side = 0; hand.jump = jump; hand.fire = fire; },
    /** What the page draws has the second in it and not the first, whose eyes it is made for: for as long as `draw` takes it is the other way round. */
    seeing(draw) {
        const had = CL.visedicts.slice(0, CL.numvisedicts), now = had.filter((e) => e !== CL.entities[2]); if (CL.entities[1] && CL.entities[1].model && !now.includes(CL.entities[1])) now.push(CL.entities[1]);
        const put = (list) => { list.forEach((e, i) => { CL.visedicts[i] = e; }); CL.numvisedicts = list.length; }; put(now); try { return draw(); } finally { put(had); }
    },
};

// ---- its line to the server
const line = {
    initialized: false,   // nobody comes in or goes out by this one but who is put there
    CheckNewConnections() {}, CheckForResend() {}, CanSendMessage: () => true, SendMessage: () => 1, SendUnreliableMessage: () => 1, Close() {},
    /** Its hands, as the game's own page sends its player's: once a frame. */
    GetMessage(sock) {
        const m = NET.message; sock.lastMessageTime = NET.time; if (sock.asks.length) { m.cursize = 0; MSG.WriteByte(m, Protocol.clc.stringcmd); MSG.WriteString(m, sock.asks.shift()); return 1; }
        if (sock.said === Host.framecount || SV.svs.clients[1].spawned !== true) return 0; sock.said = Host.framecount; m.cursize = 0;
        MSG.WriteByte(m, Protocol.clc.move); MSG.WriteFloat(m, SV.server.time); for (const a of SECOND.angles) MSG.WriteAngle(m, a); MSG.WriteShort(m, hand.ahead); MSG.WriteShort(m, hand.side); MSG.WriteShort(m, 0); MSG.WriteByte(m, (hand.fire ? 1 : 0) + (hand.jump ? 2 : 0)); MSG.WriteByte(m, hand.key); hand.key = 0; return 2;
    },
};
/** The first is in the game and the second is not yet, or not any more: in it comes. Once a frame. */
export function seat() {
    const c = SV.svs.clients[1]; if (!c || c.active === true || !running()) return; let at = NET.drivers.indexOf(line); if (at < 0) at = NET.drivers.push(line) - 1;
    c.num = 1; c.spawned = false; c.netconnection = { connecttime: NET.time, lastMessageTime: NET.time, driver: at, address: "the second fly", asks: [], said: -1 }; SV.ConnectClient(1); ++NET.activeconnections;
}
/** Most levels have places for more than one to start from. Where one has not, both would start in the same, and in Quake whoever stands where another appears dies: so places are made beside it, on the same floor, or as high in the air: e0m1 lets its player fall. */
export function apart() {
    const P = PR.entvars, all = SV.server.edicts.slice(0, SV.server.num_edicts).filter((e) => e.free !== true), of = (name) => all.filter((e) => PR.GetString(e.v_int[P.classname]) === name); if (of("info_player_coop").length > 1) return 0;
    const from = of("info_player_start")[0]; if (!from) return 0; const lo = [-16, -16, -24], hi = [16, 16, 32], go = (a, b) => SV.Move(a, lo, hi, b, SV.move.nomonsters, SV.server.edicts[0]), o = Array.from(from.v_float.slice(P.origin, P.origin + 3)), below = Array.from(go(o, [o[0], o[1], o[2] - 300]).endpos), foot = below[2], spots = [];
    for (const b of [o, [o[0], o[1], foot + 1]]) for (const far of [80, 128, 56, 40]) for (let i = 0; i < 8 && spots.length < 2; i++) {
        const p = [o[0] + far * Math.cos(i * Math.PI / 4), o[1] + far * Math.sin(i * Math.PI / 4), b[2]], t = go(b, p); if (t.startsolid === true || t.fraction < 1) continue; const down = go(p, [p[0], p[1], p[2] - 300]); if (Math.abs(down.endpos[2] - foot) > 24 || SV.PointContents(down.endpos) !== Mod.contents.empty) continue;
        if (spots.some((s) => Math.hypot(s[0] - p[0], s[1] - p[1]) < 40)) continue; spots.push(p);
    }
    if (!spots.length) return 0; const name = PR.NewString("info_player_coop", 17); for (const p of spots) { const e = ED.Alloc(); e.v_int[P.classname] = name; ED.SetVector(e, P.origin, p); for (let k = 0; k < 3; k++) e.v_float[P.angles + k] = from.v_float[P.angles + k]; } return spots.length;
}
/** Before the game starts: two places in it. duel: they play against each other, and there are no monsters; whoever dies starts again at another of the level's places. */
export function forTwo(duel = false) {
    const one = Host.FindMaxClients; Host.FindMaxClients = function () { one.apply(this, arguments); SV.svs.maxclients = SV.svs.maxclientslimit = 2; SV.svs.clients.push({ num: 1, message: { data: new ArrayBuffer(8000), cursize: 0, allowoverflow: true }, colors: 0, old_frags: 0 }); };
    // it is told of a level, its first or the next, and asks to be put in it: two words, one a frame. What a page would load first it need not
    const info = SV.SendServerinfo; SV.SendServerinfo = function (client) { if (client === SV.svs.clients[1]) client.netconnection.asks = ["spawn", "begin"]; return info.apply(this, arguments); };
    const start = SV.SpawnServer; SV.SpawnServer = function () { Cvar.SetValue("coop", duel ? 0 : 1); Cvar.SetValue("deathmatch", duel ? 1 : 0); Cvar.SetValue("teamplay", duel ? 0 : 1); const r = start.apply(this, arguments); if (SV.server.active === true && !duel) apart(); return r; };
    // the page is told of whatever either of them can see
    const fat = SV.FatPVS; SV.FatPVS = function (org) { fat.apply(this, arguments); if (!SECOND.ready()) return; const at = SECOND.edict().v_float, o = PR.entvars.origin; SV.AddToFatPVS([at[o], at[o + 1], at[o + 2] + SECOND.tall], SV.server.worldmodel.nodes[0]); };
    SV.clientdatagram = { data: new ArrayBuffer(4000), cursize: 0 };   // and that is more than one of them sees
    const tell = SV.WriteClientdataToMessage; SV.WriteClientdataToMessage = function (ent) {
        if (SV.svs.clients[1].active === true && ent === SECOND.edict()) {
            const f = ent.v_float, P = PR.entvars; if (f[P.fixangle] !== 0) SECOND.angles = [f[P.angles], f[P.angles + 1], 0];   // put somewhere, and turned
            if ((f[P.dmg_take] !== 0 || f[P.dmg_save] !== 0) && SECOND.hurt) { const by = SV.server.edicts[ent.v_int[P.dmg_inflictor]].v_float, d = [0, 1, 2].map((i) => by[P.origin + i] + 0.5 * (by[P.mins + i] + by[P.maxs + i]) - f[P.origin + i]), far = Math.hypot(...d); if (far > 8) SECOND.hurt(d.map((x) => x / far)); }
        } return tell.apply(this, arguments);
    };
}
