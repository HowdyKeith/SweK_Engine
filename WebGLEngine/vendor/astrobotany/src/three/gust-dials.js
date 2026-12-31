// The gust field of src/gorge/gusts.js on the graphics card: change both together. Any scene can read it: gustNode(point) gives the push at a
// place in the world, the same for a branch and all that grows on it. gusts.strength 0 (the start) means still air and leaves plants alone.
// After shaders/gusts.wgsl of Ravine (https://github.com/diffusionstudio/procedural-webgpu-vegitation), MIT, (c) 2026 Diffusion Studio Inc.
import * as THREE from 'three/webgpu'
import { cos, float, sin, uniform, vec4 } from 'three/tsl'
/** Turn these at any time: strength (0 off), dir (a unit Vector2, x and z), speed (metres a second), swell (0 air .. 1 water). */
export const gusts = { strength: uniform(0), dir: uniform(new THREE.Vector2(0.541, 0.841)), speed: uniform(2.4), swell: uniform(0) }
/** p: a vec3 node, metres in the world. Returns vec4: the push, and in w a quick flutter for small loose leaves. */
export function gustNode(p, t) {
  const { dir, speed, swell, strength } = gusts, down = p.x.mul(dir.x).add(p.z.mul(dir.y)).toVar(), across = p.x.mul(dir.y).sub(p.z.mul(dir.x)).toVar(), travel = down.sub(speed.mul(t)).sub(p.y.mul(0.18)).toVar(), packet = sin(travel.mul(0.347).add(sin(across.mul(0.63).add(t.mul(0.424))).mul(0.41))).mul(0.5).add(0.5), surge = packet.mul(packet).mul(0.85).add(0.35).toVar()
  const eddy = across.mul(0.71).add(down.mul(0.83)).add(p.y.mul(0.383)).sub(t.mul(2.19)).toVar(), bend = sin(travel.mul(0.31).add(sin(across.mul(0.38).sub(t.mul(0.24))).mul(0.52))).mul(0.75).add(0.25), sweep = cos(across.mul(0.34).add(down.mul(0.16)).sub(t.mul(0.91))).mul(0.35), flutter = surge.mul(sin(travel.mul(0.596).add(eddy.mul(0.5))).mul(0.6).add(sin(eddy.mul(1.9).add(p.y.mul(1.3))).mul(0.4)))
  const sway = sin(down.mul(0.16).sub(t.mul(0.85))).add(sin(down.mul(0.31).sub(t.mul(1.7)).add(across.mul(0.4))).mul(0.25)).toVar(), dry = float(1).sub(swell), a = surge.mul(bend).mul(dry).add(sway.mul(swell)).toVar(), b = surge.mul(sweep).mul(dry).add(sin(across.mul(0.21).sub(t.mul(0.6))).mul(0.22).mul(swell)).toVar()
  return vec4(dir.x.mul(a).add(dir.y.mul(b)), a.abs().mul(-0.12).add(swell.mul(sway).mul(0.12)), dir.y.mul(a).sub(dir.x.mul(b)), flutter.mul(float(1).sub(swell.mul(0.7)))).mul(strength)
}
