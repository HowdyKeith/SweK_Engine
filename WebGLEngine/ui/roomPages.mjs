// WebGLEngine/ui/roomPages.mjs -- 2026-12-28 -- what the two pages share that measure your room: room-corners.html on a phone, room-headset.html (and room-fly.html, which takes only roomNow) in a headset. Lines drawn in the room, words that stand in it, and the plan from above.
// Raw WebGL, for the door they come through (ai-bridge/phoneDoor.js) hands out no library. Gates: tools/ship/roomCorners-selfcheck.mjs, tools/ship/roomHeadset-selfcheck.mjs.
"use strict";
import { area } from "../world/roomCorners.mjs";
const COLOURS = { wall: [1, 0.83, 0.47], corner: [1, 1, 1], aim: [0.45, 0.95, 1], door: [0.6, 1, 0.6], window: [0.55, 0.75, 1], thing: [1, 0.6, 0.8], old: [0.5, 0.58, 0.66] };
const make = (gl, type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
/** paint(lines, view, port): lines as [from, to, colour name]. */
export function painter(gl) {
    const p = gl.createProgram(); gl.attachShader(p, make(gl, gl.VERTEX_SHADER, "attribute vec3 a; attribute vec3 c; uniform mat4 m, v; varying vec3 k; void main(){ k = c; gl_Position = m * v * vec4(a, 1.0); }")); gl.attachShader(p, make(gl, gl.FRAGMENT_SHADER, "precision mediump float; varying vec3 k; void main(){ gl_FragColor = vec4(k, 1.0); }")); gl.linkProgram(p);
    const buf = gl.createBuffer(), A = gl.getAttribLocation(p, "a"), C = gl.getAttribLocation(p, "c"), M = gl.getUniformLocation(p, "m"), V = gl.getUniformLocation(p, "v");
    return (lines, view, port) => {
        const e = view.transform.matrix, eye = [e[12], e[13], e[14]], out = []; for (const [a, b, k] of lines) {   // a ribbon that faces the phone, as wide in the picture wherever it is
            const d = [0, 1, 2].map((i) => b[i] - a[i]), t = [0, 1, 2].map((i) => eye[i] - (a[i] + b[i]) / 2), n = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]], l = Math.hypot(...n) || 1, col = COLOURS[k] || [1, 1, 1], at = (p, s) => { const w = s * (0.002 + 0.0022 * Math.hypot(p[0] - eye[0], p[1] - eye[1], p[2] - eye[2])); return [p[0] + n[0] / l * w, p[1] + n[1] / l * w, p[2] + n[2] / l * w, ...col]; };
            const [p, q, r, s] = [at(a, -1), at(a, 1), at(b, 1), at(b, -1)]; out.push(...p, ...q, ...r, ...p, ...r, ...s);
        }
        gl.viewport(port.x, port.y, port.width, port.height); if (!out.length) return; gl.useProgram(p); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(A); gl.enableVertexAttribArray(C); gl.vertexAttribPointer(A, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(C, 3, gl.FLOAT, false, 24, 12); gl.uniformMatrix4fv(M, false, view.projectionMatrix); gl.uniformMatrix4fv(V, false, view.transform.inverse.matrix); gl.drawArrays(gl.TRIANGLES, 0, out.length / 6);
    };
}
/** Words that stand in the room, for a headset shows nothing of a page. show(text); paint(view, port, at: [x, y, z], turn: which way it faces, in radians about y). */
export function sign(gl, wide = 1.1) {
    const p = gl.createProgram(); gl.attachShader(p, make(gl, gl.VERTEX_SHADER, "attribute vec2 a; uniform mat4 m, v; uniform vec4 at; uniform vec2 s; varying vec2 k; void main(){ k = vec2(a.x + 0.5, 0.5 - a.y); gl_Position = m * v * vec4(at.x + a.x * s.x * cos(at.w), at.y + a.y * s.y, at.z - a.x * s.x * sin(at.w), 1.0); }")); gl.attachShader(p, make(gl, gl.FRAGMENT_SHADER, "precision mediump float; varying vec2 k; uniform sampler2D t; void main(){ gl_FragColor = texture2D(t, k); }")); gl.linkProgram(p);
    const board = document.createElement("canvas"), g = board.getContext("2d"), tex = gl.createTexture(), buf = gl.createBuffer(), U = (n) => gl.getUniformLocation(p, n), [M, V, AT, S] = ["m", "v", "at", "s"].map(U); board.width = 1024; board.height = 320; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW); let now = null;
    return {
        get text() { return now; }, show(text) {
            if (text === now) return; now = text; g.fillStyle = "#101a28"; g.fillRect(0, 0, 1024, 320); g.fillStyle = "#eaf1fb"; g.font = "46px system-ui, sans-serif"; let y = 66, line = ""; for (const w of text.split(" ")) { if (g.measureText(line + w).width > 950) { g.fillText(line, 36, y); y += 58; line = ""; } line += w + " "; } g.fillText(line, 36, y);
            gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, board); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        },
        paint(view, port, at, turn) { if (now === null) return; gl.viewport(port.x, port.y, port.width, port.height); gl.useProgram(p); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindBuffer(gl.ARRAY_BUFFER, buf); const A = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 2, gl.FLOAT, false, 0, 0); gl.uniformMatrix4fv(M, false, view.projectionMatrix); gl.uniformMatrix4fv(V, false, view.transform.inverse.matrix); gl.uniform4f(AT, ...at, turn); gl.uniform2f(S, wide, wide * 320 / 1024); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
    };
}
/** What was measured, from above. */
export function planMap(p) {
    const xs = p.corners.map((c) => c[0]), zs = p.corners.map((c) => c[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), w = Math.max(...xs) - x0, h = Math.max(...zs) - z0, u = Math.max(w, h) / 100, at = ([x, z]) => `${((x - x0) / u).toFixed(2)},${((z - z0) / u).toFixed(2)}`, n = p.corners.length;
    let s = `<polygon points="${p.corners.map(at).join(" ")}" fill="#22344d" stroke="#ffd479" stroke-width="1"/>`; const spot = (i, d) => { const a = p.corners[i], b = p.corners[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; };
    for (const t of p.things) { const C = Math.cos(t.turn), S = Math.sin(t.turn); s += `<polygon points="${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at([t.x + (x * t.wide * C - z * t.deep * S) / 2, t.z + (x * t.wide * S + z * t.deep * C) / 2])).join(" ")}" fill="#6b4f6a"/>`; }
    for (const o of p.openings) { const [a, b] = [at(spot(o.wall, o.from)), at(spot(o.wall, o.to))].map((q) => q.split(",")); s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${o.kind === "door" ? "#9f9" : "#8cf"}" stroke-width="2.4"/>`; }
    for (let i = 0; i < n; i++) { const a = p.corners[i], b = p.corners[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]).split(","); if (l > 0.5) s += `<text x="${m[0]}" y="${m[1]}" fill="#fff" font-size="5" text-anchor="middle" dominant-baseline="middle" stroke="#101a28" stroke-width="1.4" paint-order="stroke">${l.toFixed(2)}</text>`; }
    return { svg: `<svg viewBox="-8 -8 ${(w / u + 16).toFixed(1)} ${(h / u + 16).toFixed(1)}" role="img" aria-label="Your room from above">${s}</svg>`, words: `${Math.abs(area(p.corners)).toFixed(1)} square metres, ${p.height.toFixed(2)} m high, ${n} corners. The lengths are in metres.` };
}

const through = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
/** What the headset knows at this moment, in the room's own metres. shapes: with the meshes, which are large. */
export function roomNow(frame, space, shapes) {
    const flat = [], solid = []; for (const p of frame.detectedPlanes || []) { const at = frame.getPose(p.planeSpace, space); if (!at) continue; const m = at.transform.matrix; flat.push({ label: p.semanticLabel || "", up: p.orientation ? p.orientation === "horizontal" : Math.abs(m[5]) > 0.7, points: [...p.polygon].map((q) => through(m, q.x, q.y, q.z)) }); }
    if (shapes) for (const s of frame.detectedMeshes || []) { const at = frame.getPose(s.meshSpace, space); if (!at) continue; const m = at.transform.matrix, v = s.vertices, positions = new Float32Array(v.length); for (let i = 0; i + 2 < v.length; i += 3) positions.set(through(m, v[i], v[i + 1], v[i + 2]), i); solid.push({ label: s.semanticLabel || "", positions, indices: Uint32Array.from(s.indices) }); } return { flat, solid };
}
/** A room that is measured already, as lines to see it stand there. floor: how high its floor is. */
export function outline(plan, floor) { const c = plan.corners, at = (p, y) => [p[0], floor + y, p[1]], out = []; c.forEach((a, i) => { const b = c[(i + 1) % c.length]; out.push([at(a, 0), at(b, 0), "old"], [at(a, 0), at(a, plan.height), "old"], [at(a, plan.height), at(b, plan.height), "old"]); }); for (const o of plan.openings) { const a = c[o.wall], b = c[(o.wall + 1) % c.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (u) => [a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l], q = [at(p(o.from), o.low), at(p(o.to), o.low), at(p(o.to), o.high), at(p(o.from), o.high)]; q.forEach((v, i) => out.push([v, q[(i + 1) % 4], o.kind])); } return out; }
