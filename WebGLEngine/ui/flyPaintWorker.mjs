// WebGLEngine/ui/flyPaintWorker.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatarWorker-selfcheck.mjs. Registered in docs/fly-avatar-worker.md.
//
// THE FLY AVATAR'S PAINTER, OFF THE PAGE'S THREAD. fly-avatar.html asks for one picture ({ id, state, t, gait, size, cam, tint }) and this module worker poses and paints it with the
// same two modules the page would use, unchanged, and hands the pixels back without copying them ({ id, data, hash, covered, ms }). The camera follows the pose, as on the page.
// A picture that throws is answered with { id, error }, and the page then paints by itself. It keeps no state: the same question gets the same bytes.
"use strict";
import { poseAt } from "../render/flyBody.mjs";
import { fitCam, paintFly } from "../render/flyPaint.mjs";

/** One picture, by the recipe of the page's own paint(): { data, hash, covered }. */
export function pictureFor({ state, t, gait, size, cam, tint = null }) {
    const pose = poseAt(state, t, { gait }), c = fitCam(pose, cam);
    return tint ? paintFly(pose, c, size, size, { tint }) : paintFly(pose, c, size, size);
}

if (typeof WorkerGlobalScope !== "undefined" && globalThis instanceof WorkerGlobalScope) {
    addEventListener("message", (e) => {
        const q = e.data, a = performance.now();
        try { const r = pictureFor(q); postMessage({ id: q.id, data: r.data, hash: r.hash, covered: r.covered, ms: performance.now() - a }, [r.data.buffer]); }
        catch (err) { postMessage({ id: q.id, error: String((err && err.message) || err).slice(0, 200) }); }
    });
}
