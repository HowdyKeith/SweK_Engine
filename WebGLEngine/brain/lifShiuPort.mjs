// WebGLEngine/brain/lifShiuPort.mjs -- 2026-12-18 (Round H168): the Shiu port (brain/lifShiuWgsl.mjs) with flysim's refractory rule as the
// default. lifShiuWgsl.mjs defaults to Brian2's rule since H168 (input arriving at a refractory neuron is dropped, as in Shiu et al.'s
// code); every fly round recorded before that (H141-H167), its gate and tools/ship/takeLifScale.mjs import this file instead, so each
// reruns exactly what it ran. An explicit `rules` still wins. Everything else is re-exported unchanged.
import * as B from "./lifShiuWgsl.mjs";
export * from "./lifShiuWgsl.mjs";

const port = (o) => ({ rules: "port", ...(o || {}) });
export function stepCpu(net, inp, st, steps, o) { return B.stepCpu(net, inp, st, steps, port(o)); }
export function stepCpuActive(net, inp, st, steps, o) { return B.stepCpuActive(net, inp, st, steps, port(o)); }
export function makeLifCpu(net, o) { return B.makeLifCpu(net, port(o)); }
export function makeLifGpu(gpu, net, o) { return B.makeLifGpu(gpu, net, port(o)); }
export function lifWgsl(o) { return B.lifWgsl(port(o)); }
export const LIF_WGSL = B.lifWgsl({ rules: "port" });
