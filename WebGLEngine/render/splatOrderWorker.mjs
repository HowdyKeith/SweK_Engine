// WebGLEngine/render/splatOrderWorker.mjs -- the worker of render/splatOrder.mjs: a scan's positions once, then an order for each place the camera is at.
import { orderer } from "./splatOrder.mjs";
const answer = orderer();
self.onmessage = ({ data }) => { const a = answer(data); if (a) self.postMessage(a, [a.order.buffer]); };
