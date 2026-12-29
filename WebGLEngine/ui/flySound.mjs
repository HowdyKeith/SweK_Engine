// WebGLEngine/ui/flySound.mjs -- 2026-12-29 -- HOW THE FLY SOUNDS TO WHOEVER RIDES WITH IT IN A HEADSET (ui/voxelFlyHere.mjs): its wings, from where it is, and the wind. Keith: "2 through 6" (3).
//   createFlySound(context) -> { step({ on, at, head, speed, loud }), end() }     at: the fly, head: { position, orientation } of the headset, both in the headset's own room; speed: blocks a second
// A fruit fly beats its wings about two hundred times a second, and that is the pitch; how it sounds is made up, and so is the wind, which is noise that gets louder and higher with the speed. The room fly has a buzz of its own (ui/roomFlyHere.mjs, with three.js).
// Gate: tools/ship/flyRide-selfcheck.mjs, which hears whether there is sound, not whether it is a good one.
"use strict";
export function createFlySound(context) {
    const c = context, all = c.createGain(), wing = c.createOscillator(), low = c.createBiquadFilter(), v = c.createGain(), p = c.createPanner(), hiss = c.createBufferSource(), band = c.createBiquadFilter(), w = c.createGain(), buf = c.createBuffer(1, 2 * c.sampleRate, c.sampleRate), d = buf.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = 2 * s / 0x7fffffff - 1; }
    wing.type = "sawtooth"; wing.frequency.value = 205; low.type = "lowpass"; low.frequency.value = 1400; v.gain.value = w.gain.value = 0; p.panningModel = "HRTF"; p.refDistance = 2; p.rolloffFactor = 1; hiss.buffer = buf; hiss.loop = true; band.type = "bandpass"; band.frequency.value = 300; band.Q.value = 0.6; wing.connect(low).connect(v).connect(p).connect(all); hiss.connect(band).connect(w).connect(all); all.connect(c.destination); wing.start(); hiss.start(); const set = (q, x) => q.setTargetAtTime(x, c.currentTime, 0.03);
    return {
        step({ on, at, head, speed, loud }) {
            const t = c.currentTime, L = c.listener, { x, y, z, w: q } = head.orientation, o = head.position; set(all.gain, loud ? 1 : 0); v.gain.setTargetAtTime(on ? 0.12 : 0, t, 0.05); wing.frequency.value = 205 + 9 * Math.sin(7 * t) + 5 * Math.sin(17.3 * t) + 2 * Math.min(12, speed); w.gain.setTargetAtTime(Math.min(0.22, 0.02 * speed), t, 0.2); band.frequency.setTargetAtTime(250 + 45 * Math.min(14, speed), t, 0.2);
            if (at) ["positionX", "positionY", "positionZ"].forEach((k, i) => set(p[k], at[i])); if (L.positionX) { set(L.positionX, o.x); set(L.positionY, o.y); set(L.positionZ, o.z); const f = [-2 * (x * z + q * y), -2 * (y * z - q * x), -(1 - 2 * (x * x + y * y))], u = [2 * (x * y - q * z), 1 - 2 * (x * x + z * z), 2 * (y * z + q * x)]; ["forwardX", "forwardY", "forwardZ"].forEach((k, i) => set(L[k], f[i])); ["upX", "upY", "upZ"].forEach((k, i) => set(L[k], u[i])); }
        },
        end() { try { wing.stop(); hiss.stop(); all.disconnect(); c.close(); } catch (e) {} },
    };
}
