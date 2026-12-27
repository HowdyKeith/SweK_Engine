// WebGLEngine/ui/flyQuake.js -- 2026-12-27 -- A FLY LIVES IN QUAKE: it sees the level from where the player stands, walks, and gets out of the way of what grows.
//
// SweK adds this to the page of WebQuake (github.com/Triang3l/WebQuake, GPL, NOT part of SweK: you put it in ~/.swek/quake, ai-bridge/quakeHost.js) and works through its globals.
// EYES: five views a moment before each frame (ahead, left, right, up, down), so the fly sees to the sides as well; they are brought up in brightness, for Quake is dark.
// BRAIN: the looming model (flyReact.mjs) on the views ahead, left and right. It runs from what grows. It does not shoot.
// WALKING AND STANDING: while it walks everything grows, walls above all, so it goes in bursts and trusts the model only while it stands (2026-12-27, measured with the game's own list of monsters beside it: always
// listening, it jumped no more often at something coming than at nothing). While it walks it is blind to danger; what grows then foretells a wall too badly to steer by, so that was left out.
// ITS FACE (2026-12-27, Keith: "put in a fly head instead of human head"): the bar below shows the real fly's head where Quake has the man's, at each of his five states of health, hit, and with each power
// (vendor/flybody/heads.png, tools/ship/flyHeadBake.mjs). The game's own files are not changed: the pictures are changed in its memory.
// NOT THE BRAIN'S: walking and stopping, and a bump reflex that turns it when it has not moved. Gate: tools/ship/flyQuake-selfcheck.mjs.
/* global CL, SV, SCR, R, V, VID, PR, GL, Sbar, gl */
"use strict";
import { createFlyView } from "./flyTv.mjs";
import { createReactor, STANDING } from "./flyReact.mjs";

export const FACE = 128, LOOK = 1 / 15, WALK = 1.2, STAND = 0.9;
// yaw and pitch from where the body faces; Quake's pitch is down, and its yaw turns left
const FACES = [["ahead", 0, 0], ["left", 90, 0], ["right", -90, 0], ["up", 0, -90], ["down", 0, 90]];
const view = createFlyView({ faces: FACE }), reactors = { ahead: createReactor(STANDING), left: createReactor(STANDING), right: createReactor(STANDING) };
const atlas = Object.assign(document.createElement("canvas"), { width: 5 * FACE, height: FACE }), a = atlas.getContext("2d", { willReadFrequently: true });
const fly = { view, atlas, reactors, walking: true, until: 0, still: 0, stood: 0, faced: null, gain: 3, driving: true, jumps: 0, bumps: 0, looks: 0, last: "", yaw: null, left: 0, hop: 0, at: null, moved: null };
window.flyQuake = fly;

const ready = () => typeof CL !== "undefined" && CL.cls && CL.cls.signon === 4 && SV.server && SV.server.active && CL.state.intermission === 0;
const body = () => SV.svs.clients[0].edict.v_float.slice(10, 13);

/** Turns by `deg` (left is positive) over the next frames; while it turns it does not see (a fly's saccade). */
function turn(deg) { fly.left = deg; for (const r of Object.values(reactors)) r.reset(); }

function look() {
    const rect = R.refdef.vrect, keep = { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, angles = [...R.refdef.viewangles], org = [...R.refdef.vieworg];
    const fov = [R.refdef.fov_x, R.refdef.fov_y], per = [R.perspective[0], R.perspective[5]], was = [V.gamma.value, R.drawviewmodel.value, R.waterwarp.value];
    const ratio = SCR.devicePixelRatio || 1, side = FACE / ratio, player = body();
    Object.assign(rect, { x: 0, y: VID.height - side, width: side, height: side }); R.refdef.fov_x = R.refdef.fov_y = 90; R.perspective[0] = R.perspective[5] = 1;
    V.gamma.value = 0.55; R.drawviewmodel.value = 0; R.waterwarp.value = 0;
    R.refdef.vieworg[0] = player[0]; R.refdef.vieworg[1] = player[1]; R.refdef.vieworg[2] = player[2] + CL.state.viewheight;
    try {
        FACES.forEach(([, yaw, pitch], i) => {
            R.refdef.viewangles[0] = pitch; R.refdef.viewangles[1] = CL.state.viewangles[1] + yaw; R.refdef.viewangles[2] = 0;
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); R.RenderScene();
            a.filter = `brightness(${fly.gain.toFixed(2)})`;
            a.drawImage(VID.mainwindow, 0, VID.mainwindow.height - FACE, FACE, FACE, i * FACE, 0, FACE, FACE);
        });
    } finally {
        Object.assign(rect, keep); [R.refdef.fov_x, R.refdef.fov_y] = fov; [R.perspective[0], R.perspective[5]] = per; [V.gamma.value, R.drawviewmodel.value, R.waterwarp.value] = was;
        for (let i = 0; i < 3; i++) { R.refdef.viewangles[i] = angles[i]; R.refdef.vieworg[i] = org[i]; }
    }
}

function think() {
    const now = SV.server.time, dt = fly.at === null ? 0 : now - fly.at; if (dt < 0) { fly.at = fly.moved = null; return; } if (fly.at !== null && dt < LOOK - 0.004) return; fly.at = now;   // the game's own clock, which goes slower than ours where the pictures take long
    look(); fly.looks++;
    if (now >= fly.until || fly.until > now + 5) { fly.walking = !fly.walking; fly.until = now + (fly.walking ? WALK : STAND); fly.moved = null; }
    const m = SV.svs.clients[0].edict.v_float, moves = Math.hypot(m[PR.entvars.velocity], m[PR.entvars.velocity1], m[PR.entvars.velocity2]) > 5; const yaw = CL.state.viewangles[1], turns = yaw !== fly.faced; fly.faced = yaw; fly.still = moves || turns || (fly.driving && (fly.left || fly.walking)) ? 0 : fly.still + 1;   // you drive: whenever you stand still
    if (fly.still) fly.stood++; else for (const r of Object.values(reactors)) r.reset();
    if (fly.still && !fly.left) for (const [i, name] of ["ahead", "left", "right"].entries()) {
        const d = a.getImageData(i * FACE, 0, FACE, FACE).data, j = reactors[name].push(d, FACE, FACE, dt); if (!j || fly.left) continue;
        const side = name === "ahead" ? j.side : name; fly.jumps++; fly.last = side; view.say(side, side === "ahead" ? "JUMP!  ahead" : `JUMP!  from the ${side}`);
        if (fly.driving) { turn(side === "left" ? -100 : side === "right" ? 100 : (Math.random() < 0.5 ? -1 : 1) * 150); fly.hop = 4; fly.walking = true; fly.until = now + 2; fly.still = 0; }   // and away, without stopping to look
    }
    view.draw(atlas, atlas);
    // the eye gets used to the light: slowly, so that it is not itself taken for something moving
    if (!fly.still) { const d = a.getImageData(0, 0, FACE, FACE).data; let sum = 0; for (let i = 0; i < d.length; i += 64) sum += d[i] + d[i + 1] + d[i + 2]; const mean = sum / (3 * d.length / 64); fly.gain = Math.max(1, Math.min(8, fly.gain * Math.pow(70 / Math.max(2, mean), 0.05))); }   // and not while it stands and listens for what moves
    // the bump reflex: not the brain's
    const p = body(); if (!fly.walking) fly.moved = null; else if (!fly.moved || now - fly.moved.at > 0.5) { if (fly.moved && fly.driving && !fly.left && Math.hypot(p[0] - fly.moved.p[0], p[1] - fly.moved.p[1]) < 24) { fly.bumps++; turn((Math.random() < 0.5 ? -1 : 1) * (90 + 90 * Math.random())); } fly.moved = { at: now, p }; }
}

/** The fly's hand on the controls, after yours. */
function steer() {
    const jump = CL.kbuttons[CL.kbutton.jump], fire = CL.kbuttons[CL.kbutton.attack];
    if (!fly.driving || !ready()) { if (fly.held) { jump.state &= ~1; fire.state &= ~1; fly.held = false; } fly.yaw = null; return; }
    if (fly.yaw === null) fly.yaw = CL.state.viewangles[1];
    if (fly.left) { const step = Math.sign(fly.left) * Math.min(Math.abs(fly.left), 300 * Math.min(0.1, Host.frametime)); fly.yaw += step; fly.left -= step; if (Math.abs(fly.left) < 0.5) fly.left = 0; }
    CL.state.viewangles[0] = 0; CL.state.viewangles[1] = ((fly.yaw % 360) + 360) % 360;
    const cmd = CL.state.cmd; cmd.forwardmove = fly.walking || fly.left ? 0.6 * CL.forwardspeed.value : 0; cmd.sidemove = cmd.upmove = 0;
    fly.held = true; if (fly.hop > 0) { fly.hop--; jump.state |= 1; } else jump.state &= ~1;
    if (CL.state.stats[0] <= 0 && SV.server.time % 2 < 0.1) fire.state |= 1; else fire.state &= ~1;   // dead: the button that starts the level again
}
/* global Host */

// ---- its face
const heads = new Image(); heads.src = new URL("../vendor/flybody/heads.png", import.meta.url).href;
/** Puts the fly's head where the man's was, once the game has its own and ours has come. */
function wear() {
    if (fly.face || typeof Sbar === "undefined" || !Sbar.face_quad || !Sbar.faces || Sbar.faces.length !== 5 || !heads.complete || !heads.naturalWidth) return;
    const side = heads.naturalWidth / 7, at = Object.assign(document.createElement("canvas"), { width: 128, height: 128 }), x = at.getContext("2d");
    const pic = (i, was) => {
        x.clearRect(0, 0, 128, 128); x.drawImage(heads, (i % 7) * side, Math.floor(i / 7) * side, side, side, 0, 0, 128, 128); const texnum = gl.createTexture(); GL.Bind(0, texnum);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        return { width: was.width, height: was.height, data: was.data, texnum };
    };
    Sbar.faces = Sbar.faces.map((two, i) => two.map((was, hit) => pic(2 * i + hit, was))); ["face_invis", "face_invuln", "face_invis_invuln", "face_quad"].forEach((k, i) => { Sbar[k] = pic(10 + i, Sbar[k]); }); fly.face = true;
}

// ---- on WebQuake's page
const update = SCR.UpdateScreen;
SCR.UpdateScreen = function () { try { wear(); } catch (e) { fly.face = String((e && e.message) || e); } if (ready() && !SCR.disabled_for_loading) try { think(); } catch (e) { fly.error = String((e && e.message) || e); } return update.apply(this, arguments); };
const move = CL.BaseMove;
CL.BaseMove = function () { move.apply(this, arguments); steer(); };

if (window.top === window) {   // on its own page: the eyes in a corner, and who drives
    const box = document.createElement("div"), who = document.createElement("button"), note = document.createElement("div");
    box.style.cssText = "position:fixed;right:8px;top:8px;width:min(46vw,460px);z-index:5;font:13px system-ui,sans-serif;color:#fff;background:#000c;padding:6px;border-radius:8px;cursor:default";
    view.canvas.style.cssText = "position:static;display:block;width:100%";
    who.type = "button"; const say = () => { who.textContent = fly.driving ? "The fly drives. Take over" : "You drive. Give it back"; };
    who.addEventListener("click", (e) => { fly.driving = !fly.driving; fly.left = 0; say(); who.blur(); e.stopPropagation(); }); say();
    box.append(view.canvas, who, note); document.body.append(box); document.body.style.cursor = "default";
    setInterval(() => { note.textContent = `jumped ${fly.jumps}, bumped ${fly.bumps}`; }, 500);
}
