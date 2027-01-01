// FILE: render/cloudLayer.js
// VERSION: v438 — wind-driven cloud layer.
//
// Soft camera-facing billboard "puffs" grouped into clouds, drifting with
// the SAME wind vector the grass uses (so the sky and the field move
// together). Six meteorological types, each with its own altitude band,
// shape, coverage and shading (dark-based storm clouds, high wispy cirrus,
// flat stratus sheets, towering cumulonimbus, etc.). Opt-in: default off.
//
// GLSL note: no backticks inside the shader strings (they live in a JS
// template literal — a stray backtick would close it early).

// v4055 -- the TYPES table and the puff placement moved to render/cloudField.js so the Three.js planet
// page can build the SAME clouds. This file keeps what is genuinely its own: the WebGL2 program that
// draws them. One generator, two renderers -- rather than a second copy of the placement per sky.
import { CLOUD_TYPES as FIELD_TYPES, cloudType, buildPuffsFlat } from "./cloudField.js";

export const CLOUD_TYPES = FIELD_TYPES;

const VS = "#version 300 es\n" +
    "in vec2 aCorner;\n" +
    "uniform mat4 uViewProj;\n" +
    "uniform vec3 uCloudPos;\n" +
    "uniform vec2 uSize;\n" +
    "uniform vec3 uRight;\n" +
    "uniform vec3 uUp;\n" +
    "out vec2 vUv;\n" +
    "void main(){\n" +
    "  vec3 world = uCloudPos + aCorner.x * uSize.x * uRight + aCorner.y * uSize.y * uUp;\n" +
    "  gl_Position = uViewProj * vec4(world, 1.0);\n" +
    "  vUv = aCorner;\n" +
    "}\n";

const FS = "#version 300 es\n" +
    "precision highp float;\n" +
    "in vec2 vUv;\n" +
    "uniform vec3 uColTop;\n" +
    "uniform vec3 uColBot;\n" +
    "uniform vec3 uSun;\n" +
    "uniform float uDensity;\n" +
    "out vec4 frag;\n" +
    "void main(){\n" +
    "  float r = length(vUv);\n" +
    "  float a = smoothstep(1.0, 0.18, r) * uDensity;\n" +
    "  if (a < 0.01) discard;\n" +
    "  vec3 col = mix(uColBot, uColTop, clamp(vUv.y * 0.5 + 0.5, 0.0, 1.0));\n" +
    "  col *= (0.86 + 0.14 * clamp(uSun, 0.0, 1.0));\n" +
    "  frag = vec4(col, a);\n" +
    "}\n";

// Where each puff was a frame ago, for FSR 2 (render/fsr2Pass.js's `also`), which takes the sky for endlessly far. Only the eye's own flight slides a puff over the sky by enough to tell.
const MOTION_VS = `#version 300 es
in vec2 aCorner;
uniform mat4 uSee, uSeeWas;                       // from the eye to clip space, now and then
uniform vec3 uPos, uPosWas, uRight, uUp, uRightWas, uUpWas;   // the puff from the eye, now and then; the way it faced
uniform vec2 uSize, uShift;
out vec2 vUv;
out vec4 vWas;
void main() {
  vec3 p = uPos + aCorner.x * uSize.x * uRight + aCorner.y * uSize.y * uUp;
  gl_Position = uSee * vec4(p, 1.0); gl_Position.xy += uShift * gl_Position.w;
  vWas = uSeeWas * vec4(uPosWas + aCorner.x * uSize.x * uRightWas + aCorner.y * uSize.y * uUpWas, 1.0);
  vUv = aCorner;
}`;
const MOTION_FS = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
in vec4 vWas;
uniform highp sampler2D uDepth;
uniform vec2 uJit;
uniform float uDensity;
out vec4 frag;
void main() {
  vec2 size = vec2(textureSize(uDepth, 0));
  if (smoothstep(1.0, 0.18, length(vUv)) * uDensity < 0.05 || gl_FragCoord.z > texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r || vWas.w <= 0.0) discard;
  frag = vec4(vWas.xy / vWas.w * 0.5 + 0.5 - (gl_FragCoord.xy - uJit) / size, vWas.w, 0.5);
}`;

export class CloudLayer {
    constructor(gl) {
        this.gl = gl;
        this.enabled = false;
        this.type = "cumulus";
        this.speedScale = 1.6;       // clouds read faster than the gentle grass sway
        this.region = 480;           // half-extent of the wrap box around the camera
        this.puffs = [];
        this._cam = { x: 0, z: 0 };
        if (gl) this._init();
    }

    _compile(type, src) {
        const gl = this.gl;
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            console.warn("[clouds] shader compile failed:", gl.getShaderInfoLog(s));
        }
        return s;
    }

    _link(vs, fs) {
        const gl = this.gl, p = gl.createProgram();
        gl.attachShader(p, this._compile(gl.VERTEX_SHADER, vs));
        gl.attachShader(p, this._compile(gl.FRAGMENT_SHADER, fs));
        gl.bindAttribLocation(p, 0, "aCorner");
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
            console.warn("[clouds] link failed:", gl.getProgramInfoLog(p));
        }
        return p;
    }

    _init() {
        const gl = this.gl;
        const p = this._link(VS, FS);
        this.program = p;
        this.u = {
            viewProj: gl.getUniformLocation(p, "uViewProj"),
            cloudPos: gl.getUniformLocation(p, "uCloudPos"),
            size: gl.getUniformLocation(p, "uSize"),
            right: gl.getUniformLocation(p, "uRight"),
            up: gl.getUniformLocation(p, "uUp"),
            colTop: gl.getUniformLocation(p, "uColTop"),
            colBot: gl.getUniformLocation(p, "uColBot"),
            sun: gl.getUniformLocation(p, "uSun"),
            density: gl.getUniformLocation(p, "uDensity"),
        };
        const quad = new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
        this.vao = gl.createVertexArray();
        gl.bindVertexArray(this.vao);
        const vb = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);
    }

    setType(type, centerX = 0, centerZ = 0) {
        if (!cloudType(type)) return false;
        this.type = type;
        this.enabled = true;
        this.regenerate(centerX, centerZ);
        return true;
    }
    off() { this.enabled = false; this.puffs.length = 0; }

    // Build a fresh field of clouds (clusters of puffs) for the active type,
    // scattered across the wrap box centered on (cx,cz).
    regenerate(cx = this._cam.x, cz = this._cam.z) {
        if (!cloudType(this.type)) return;
        // v4055 -- placement comes from render/cloudField.js now. It is SEEDED where this used to call
        // Math.random() inline, so a sky can be rebuilt exactly; a fresh seed per call keeps the engine's own
        // behaviour (a new field every regenerate) identical to what it was.
        this.puffs = buildPuffsFlat({ type: this.type, cx, cz, region: this.region,
                                      seed: (Math.random() * 0xffffffff) >>> 0 });
        this._cam = { x: cx, z: cz };
    }

    update(dt, wind, camX, camZ) {
        if (!this.enabled || !this.puffs.length) return;
        const R = this.region;
        const vx = (wind?.dx || 0) * (wind?.speed || 0) * this.speedScale;
        const vz = (wind?.dz || 0) * (wind?.speed || 0) * this.speedScale;
        this._step = [vx * dt, vz * dt];
        for (const p of this.puffs) {
            p.x += vx * dt;
            p.z += vz * dt;
            // Keep the field wrapped around the camera so clouds are always
            // overhead and drift endlessly.
            if (p.x < camX - R) p.x += 2 * R; else if (p.x > camX + R) p.x -= 2 * R;
            if (p.z < camZ - R) p.z += 2 * R; else if (p.z > camZ + R) p.z -= 2 * R;
        }
        this._cam = { x: camX, z: camZ };
    }

    render(camera, sunColor) {
        if (!this.enabled || !this.puffs.length || !this.program) return;
        const gl = this.gl;
        const mvp = camera.getViewProjMatrix?.();
        if (!mvp) return;

        // Camera basis (engine convention: yaw=0 → -Z, +pitch up).
        const cy = Math.cos(camera.yaw), sy = Math.sin(camera.yaw);
        const cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
        const f = [sy * cp, sp, -cy * cp];
        // right = normalize(f × worldUp);  up = normalize(right × f)
        let r = [-f[2], 0, f[0]];
        let rl = Math.hypot(r[0], r[1], r[2]) || 1; r = [r[0] / rl, r[1] / rl, r[2] / rl];
        let u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
        let ul = Math.hypot(u[0], u[1], u[2]) || 1; u = [u[0] / ul, u[1] / ul, u[2] / ul];

        this._facedWas = this._faced; this._faced = [r, u]; this._fresh = true;
        gl.useProgram(this.program);
        const cullWas = gl.isEnabled(gl.CULL_FACE);
        if (cullWas) gl.disable(gl.CULL_FACE);
        const blendWas = gl.isEnabled(gl.BLEND);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        const oldDepthFunc = gl.getParameter(gl.DEPTH_FUNC);
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(false);

        gl.uniformMatrix4fv(this.u.viewProj, false, mvp);
        gl.uniform3f(this.u.right, r[0], r[1], r[2]);
        gl.uniform3f(this.u.up, u[0], u[1], u[2]);
        const sc = sunColor || [1, 1, 1];
        gl.uniform3f(this.u.sun, sc[0], sc[1], sc[2]);

        gl.bindVertexArray(this.vao);
        // Sort back-to-front (far first) for cleaner alpha over the dome.
        const cxp = camera.position.x, czp = camera.position.z;
        this.puffs.sort((a, b) =>
            ((b.x - cxp) ** 2 + (b.z - czp) ** 2) - ((a.x - cxp) ** 2 + (a.z - czp) ** 2));
        for (const p of this.puffs) {
            gl.uniform3f(this.u.cloudPos, p.x, p.y, p.z);
            gl.uniform2f(this.u.size, p.w, p.h);
            gl.uniform3fv(this.u.colTop, p.colTop);
            gl.uniform3fv(this.u.colBot, p.colBot);
            gl.uniform1f(this.u.density, p.density);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
        gl.bindVertexArray(null);

        gl.depthMask(true);
        gl.depthFunc(oldDepthFunc);
        if (!blendWas) gl.disable(gl.BLEND);
        if (cullWas) gl.enable(gl.CULL_FACE);
    }

    /** The puffs render() last drew, the nearest last, into FSR 2's motion picture. `v`: what render/fsr2Pass.js hands to each of its `also`. */
    renderMotion(v) {
        const go = this._fresh && this._facedWas && this.enabled; this._fresh = false;
        if (!go || v.eye.every((x, i) => x === v.eyeWas[i])) return;
        const gl = this.gl, M = this._motion ??= { p: this._link(MOTION_VS, MOTION_FS), at: {} }, at = (n) => M.at[n] ??= gl.getUniformLocation(M.p, n), [dx, dz] = this._step || [0, 0];
        gl.useProgram(M.p); gl.uniformMatrix4fv(at("uSee"), false, v.see); gl.uniformMatrix4fv(at("uSeeWas"), false, v.seeWas); gl.uniform2fv(at("uShift"), v.shift); gl.uniform2fv(at("uJit"), v.jit); gl.uniform1i(at("uDepth"), 0);
        gl.uniform3fv(at("uRight"), this._faced[0]); gl.uniform3fv(at("uUp"), this._faced[1]); gl.uniform3fv(at("uRightWas"), this._facedWas[0]); gl.uniform3fv(at("uUpWas"), this._facedWas[1]);
        gl.bindVertexArray(this.vao);
        for (const p of this.puffs) {
            gl.uniform3f(at("uPos"), p.x - v.eye[0], p.y - v.eye[1], p.z - v.eye[2]); gl.uniform3f(at("uPosWas"), p.x - dx - v.eyeWas[0], p.y - v.eyeWas[1], p.z - dz - v.eyeWas[2]);
            gl.uniform2f(at("uSize"), p.w, p.h); gl.uniform1f(at("uDensity"), p.density); gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
    }
}
