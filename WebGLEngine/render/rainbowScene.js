// WebGLEngine/render/rainbowScene.js -- the rainbow in a picture: a small view (hills, the engine's own sky, rain) for rainbow.html and its gate, and the switch the game uses
//
// The sky and the bow are drawn by render/skyRenderer.js, the same shader the game runs; this file adds only the camera, the hills in front of it and the falling rain. The optics are render/rainbow.mjs.
import { SkyRenderer } from "./skyRenderer.js";
import { bowTableSteps, bowGain } from "./rainbow.mjs";
import { WET_GLSL, share, wetLook } from "./wetGround.mjs";

const RAD = Math.PI / 180;
/** The view's matrix, column by column: looking along compass angle `yaw` and up by `pitch` (radians) from the origin. */
export function viewProj(yaw, pitch, fovY, aspect, near = 0.1, far = 100) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), f = [sy * cp, sp, cy * cp], r = [-cy, 0, sy], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const t = 1 / Math.tan(fovY / 2), a = (far + near) / (near - far), b = 2 * far * near / (near - far), m = new Float32Array(16);
    for (let c = 0; c < 3; c++) { m[4 * c] = t / aspect * r[c]; m[4 * c + 1] = t * u[c]; m[4 * c + 2] = -a * f[c]; m[4 * c + 3] = f[c]; }
    m[14] = b; return m;
}
/** The direction through the centre of pixel (x, y from the bottom) of a w by h picture. */
export function pixelRay(x, y, w, h, yaw, pitch, fovY) {
    const t = Math.tan(fovY / 2), a = (2 * (x + 0.5) / w - 1) * t * w / h, b = (2 * (y + 0.5) / h - 1) * t, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const v = [sy * cp - cy * a - sy * sp * b, sp + cp * b, cy * cp + sy * a - cy * sp * b], l = Math.hypot(...v);
    return v.map((c) => c / l);
}
/** The sun `elevation` degrees up, behind someone who looks along +z. */
export const sunBehind = (elevation) => [0, Math.sin(elevation * RAD), -Math.cos(elevation * RAD)];
export const SKY = Object.freeze({ horizon: Object.freeze([0.50, 0.55, 0.62]), zenith: Object.freeze([0.30, 0.36, 0.46]), sun: Object.freeze([1.0, 0.93, 0.80]) });

/** The eye, metres above the ground. */
export const EYE = 1.7;
const HILL_VS = "#version 300 es\nlayout(location=0) in vec2 p; out vec2 c; void main() { c = p; gl_Position = vec4(p, 0.0, 1.0); }";
const HILL_FS = `#version 300 es
precision highp float; precision highp int;
in vec2 c; out vec4 o; uniform vec4 uCam; uniform float uAspect;     // yaw, pitch, tan(half fov), sun height
uniform vec4 uWet; uniform vec3 uHorizon, uZenith, uSun;             // Round WG: water (mm), how much of the sun is out, a pixel's angle, the eye's height (m)
${WET_GLSL}
float hill(float a, float s) { return 0.030 * sin(a * 3.0 + s) + 0.016 * sin(a * 7.3 + 2.1 * s) + 0.006 * sin(a * 19.0 + 4.0 * s); }
void main() {
    float A = c.x * uCam.z * uAspect, B = c.y * uCam.z, cy = cos(uCam.x), sy = sin(uCam.x), cp = cos(uCam.y), sp = sin(uCam.y);
    vec3 v = normalize(vec3(sy * cp - cy * A - sy * sp * B, sp + cp * B, cy * cp + sy * A - cy * sp * B));
    float az = atan(v.x, v.z), el = asin(v.y), far = 0.035 + hill(az, 1.7), near = -0.045 + hill(az * 1.6, 5.2);
    if (el > max(far, near)) discard;
    bool front = el < near; float depth = clamp(((front ? near : far) - el) * 5.0, 0.0, 1.0), light = 0.55 + 0.45 * clamp(uCam.w * 3.0, 0.0, 1.0);
    vec3 g = front ? mix(vec3(0.33, 0.43, 0.20), vec3(0.16, 0.24, 0.11), depth) : mix(vec3(0.34, 0.42, 0.36), vec3(0.27, 0.36, 0.27), depth);
    if (front) {
        // the ground: a plane under the eye, grass with a bare track across it
        float d = min(uWet.w / max(-v.y, 0.005), 200.0), foot = d * uWet.z / max(-v.y, 0.02); vec2 p = v.xz * d;
        float bare = 1.0 - smoothstep(0.9, 1.5, abs(p.x - 1.4 * sin(p.y * 0.22) + 0.8) + 0.5 * wetNoise(p * 2.3)), grain = mix(wetNoise(p * 21.0), 0.5, smoothstep(0.015, 0.06, foot));
        g = mix(g, vec3(0.53, 0.43, 0.31), bare * (1.0 - smoothstep(15.0, 60.0, d))) * (0.86 + 0.28 * grain);
        vec3 lin = pow(g * light, vec3(2.2));
        if (uWet.x > 0.0) lin = wetLook(lin, pow(g, vec3(2.2)), vec3(0.0, 1.0, 0.0), -v, uWet.x * wetShare(p, foot), pow(uHorizon, vec3(2.2)), pow(uZenith, vec3(2.2)), uSun, uWet.y);
        o = vec4(pow(lin, vec3(1.0 / 2.2)), 1.0); return;
    }
    o = vec4(g * light, 1.0);
}`;
/** What the shader does to the ground, worked out here: the picture's colour (0 to 1) of ground that was `dry` there, for the ray `v` (from the eye, down). */
export function groundLook(dry, v, { mm, shine, angle, eye = EYE, elevation, colors = SKY }) {
    const d = Math.min(eye / Math.max(-v[1], 0.005), 200), foot = d * angle / Math.max(-v[1], 0.02), s = sunBehind(elevation), light = 0.55 + 0.45 * Math.max(0, Math.min(1, s[1] * 3)), lin = (c) => c.map((q) => q ** 2.2);
    return wetLook({ lit: lin(dry), a: lin(dry.map((q) => q / light)), n: [0, 1, 0], e: v.map((q) => -q), mm: mm * share(v[0] * d, v[2] * d, foot), horizon: lin(colors.horizon), zenith: lin(colors.zenith), sun: s, shine }).map((q) => q ** (1 / 2.2));
}

/** A scene on a WebGL2 context: draw({ yaw, pitch, fovY, elevation, rain, table, hills, wet, shine }): `wet` mm of water on the ground, `shine` how much of the sun is out. Returns what the bow was multiplied by. */
export function makeScene(gl) {
    const sky = new SkyRenderer(gl), prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, HILL_VS], [gl.FRAGMENT_SHADER, HILL_FS]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("hills: " + gl.getShaderInfoLog(s));
        gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    const uCam = gl.getUniformLocation(prog, "uCam"), uAspect = gl.getUniformLocation(prog, "uAspect"), at = Object.fromEntries(["uWet", "uHorizon", "uZenith", "uSun"].map((k) => [k, gl.getUniformLocation(prog, k)]));
    return {
        sky,
        draw({ yaw = 0, pitch = 0.25, fovY = 1, elevation = 15, rate = 5, metres = 1000, table = null, hills = true, colors = SKY, wet = 0, shine = 0 }) {
            const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, sunDir = sunBehind(elevation), gain = table ? bowGain({ rate, metres, sunDir, horizon: colors.horizon, zenith: colors.zenith }) : 0;
            gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
            sky.setSunDir(sunDir); sky.setColors({ horizon: [...colors.horizon], zenith: [...colors.zenith], sun: [...colors.sun] }); sky.setBow(table, gain);
            sky.render({ position: { x: 0, y: 0, z: 0 }, getViewProjMatrix: () => viewProj(yaw, pitch, fovY, w / h) });
            if (hills) {
                gl.disable(gl.DEPTH_TEST); gl.useProgram(prog); gl.uniform4f(uCam, yaw, pitch, Math.tan(fovY / 2), sunDir[1]); gl.uniform1f(uAspect, w / h);
                gl.uniform4f(at.uWet, wet, shine, 2 * Math.tan(fovY / 2) / h, EYE); gl.uniform3fv(at.uHorizon, colors.horizon); gl.uniform3fv(at.uZenith, colors.zenith); gl.uniform3fv(at.uSun, sunDir);
                gl.bindVertexArray(sky.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
            }
            return gain;
        },
    };
}

/** THE GAME'S SWITCH (weather.rainbow() in the console). While it is on and it rains, a bow stands opposite the sun; the table is worked out once, the first time it is needed. */
export const RAIN_OF = Object.freeze({ rain: 5, storm: 25 });                               // mm per hour
export const gameRainbow = {
    on: true, tables: {}, work: {}, last: Infinity,
    set(on) { this.on = !!on; return this.on ? "rainbow on: it shows while it rains, opposite a sun lower than about 42 degrees" : "rainbow off"; },
    /** The table for a rate, or null while it is still being worked out: a tenth of the time since the last frame, at least 2 ms and at most 20, so the first rain does not stop the game and the wait is about two seconds on a fast machine and a slow one. */
    table(rate, now) {
        if (this.tables[rate]) return this.tables[rate];
        const w = this.work[rate] ||= bowTableSteps({ rate, cells: 512, waves: 24, bands: 24 }), start = now(), end = start + Math.max(2, Math.min(20, (start - this.last) / 10)); this.last = start;
        do { const r = w.next(); if (r.done) { delete this.work[rate]; return this.tables[rate] = r.value; } } while (now() < end);
        return null;
    },
    frame(sky, weather, now = () => performance.now()) {
        const rate = this.on ? RAIN_OF[weather.state] : 0;
        if (!rate || weather.sunDir[1] <= 0) { if (sky.bowGain) sky.setBow(null); return 0; }
        const table = this.table(rate, now); if (!table) { if (sky.bowGain) sky.setBow(null); return 0; }
        const gain = bowGain({ rate, metres: 1000, sunDir: weather.sunDir, horizon: weather.horizonColor, zenith: weather.zenithColor });
        sky.setBow(table, gain); return gain;
    },
};
