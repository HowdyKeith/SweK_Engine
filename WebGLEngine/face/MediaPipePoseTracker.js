// WebGLEngine/face/MediaPipePoseTracker.js -- 2026-12-27 -- A WHOLE BODY SEEN BY A CAMERA, OR IN A VIDEO: 33 points of it, for "My moves" in Avatar Town (ui/townMoves.mjs, world/moveSolve.mjs).
//
// The third of its kind here, after the face and the hands (MediaPipeFaceTracker.js, MediaPipeHandTracker.js), and loaded as they are: nothing until somebody asks, and then Google's MediaPipe
// (tasks-vision, Apache-2.0) and its body model (BlazePose GHUM Full, Apache-2.0 by its own model card) come from where they are published, about 19 MB, which the browser keeps. They run in this page: no
// picture and no video is sent anywhere. Google says of the model that it is for entertainment, for one person, two to four metres from the camera, and not for judging anybody.
//   openReader   loads it: read(picture) gives { w, i }, the points in metres about the hips and in the picture, or null when nobody is there
//   openCamera   the webcam, on asking; stop() lets go of it at once
//   readVideo    every picture of a video, thirty a second, one after another, however long each takes
// Gate: tools/ship/townMoves-selfcheck.mjs, with another reader in its place: the model itself is not run there.
"use strict";

export const FROM = Object.freeze({ code: Object.freeze(["https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21", "https://unpkg.com/@mediapipe/tasks-vision@0.10.21"]), model: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task" });
/** The bones of a drawn body, as pairs of points. */
export const LINES = Object.freeze([[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32], [15, 19], [16, 20]]);
const LARGE = 720;   // the longer side of what the model is given, in dots: it looks at 256 of them, so more is only slower

export async function openReader({ code = FROM.code, model = FROM.model, load = (u) => import(/* @vite-ignore */ u) } = {}) {
    let lib = null, base = "", why = null; for (const u of code) try { lib = await load(u + "/vision_bundle.mjs"); base = u; break; } catch (e) { why = e; } if (!lib) throw new Error("the body tracker could not be fetched. It comes from the internet the first time" + (why && why.message ? ` (${why.message})` : ""));
    const files = await lib.FilesetResolver.forVisionTasks(base + "/wasm"), make = (delegate) => lib.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: model, delegate }, runningMode: "VIDEO", numPoses: 1 }); let mark; try { mark = await make("GPU"); } catch (e) { mark = await make("CPU"); }
    let last = 0; const board = document.createElement("canvas"), g = board.getContext("2d");
    return {
        /** The last picture it looked at. */ board,
        /** picture: a <video>. ms: how far on it is since the one before. */
        read(picture, ms = 33) {
            const W = picture.videoWidth, H = picture.videoHeight; if (!W || !H) return null; const k = Math.min(1, LARGE / Math.max(W, H)), w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k)); if (board.width !== w || board.height !== h) { board.width = w; board.height = h; } g.drawImage(picture, 0, 0, w, h);
            last += Math.max(1, Math.round(ms)); const r = mark.detectForVideo(board, last), a = r.worldLandmarks && r.worldLandmarks[0], b = r.landmarks && r.landmarks[0], out = a && b ? { w: a.map((p) => [p.x, p.y, p.z, p.visibility ?? 1]), i: b.map((p) => [p.x, p.y, p.z]) } : null; if (r.close) r.close(); return out;
        },
        /** Before another film: what was seen before has nothing to do with it. */ fresh() { last += 5000; }, close() { try { mark.close(); } catch (e) {} },
    };
}

/** The webcam. Throws, in words, when there is none or it is not allowed. */
export async function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(window.isSecureContext ? "this browser gives no camera" : "a browser gives its camera only to https pages and to the computer that runs SweK itself");
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }, audio: false }); } catch (e) { throw new Error(e && e.name === "NotAllowedError" ? "the camera was not allowed" : e && e.name === "NotFoundError" ? "there is no camera" : "the camera did not start: " + ((e && e.message) || e)); }
    const v = document.createElement("video"); v.muted = v.playsInline = v.autoplay = true; v.srcObject = stream; const stop = () => { for (const t of stream.getTracks()) t.stop(); v.srcObject = null; }; try { await v.play(); } catch (e) { stop(); throw new Error("the camera did not start"); }
    return { video: v, stop, ended: (f) => stream.getVideoTracks()[0].addEventListener("ended", f) };
}

const when = (v, name, ms) => new Promise((ok, no) => { const done = (f, a) => { clearTimeout(t); v.removeEventListener(name, good); v.removeEventListener("error", bad); f(a); }, good = () => done(ok), bad = () => done(no, new Error("this browser cannot play that video. An iPhone's can be made ones it can: Settings, Camera, Formats, Most Compatible")), t = setTimeout(() => done(no, new Error("the video did not go on")), ms); v.addEventListener(name, good); v.addEventListener("error", bad); });
/**
 * Everything the reader sees in a video: { frames, wide, high, cut }. frames: [{ t, w, i }]. on(done, all, video, points) after each picture; going(): false ends it, with what there is so far. most: seconds.
 */
export async function readVideo(reader, blob, { rate = 30, most = 60, on = () => {}, going = () => true } = {}) {
    const v = document.createElement("video"), url = URL.createObjectURL(blob), frames = []; v.muted = v.playsInline = true; v.preload = "auto"; try {
        const ready = when(v, "loadeddata", 20000); v.src = url; await ready; if (!v.videoWidth) throw new Error("there is no picture in that file");
        if (!Number.isFinite(v.duration)) { const far = when(v, "seeked", 20000); v.currentTime = 1e6; await far; }   // a film a browser made does not say how long it is until it has been wound to its end
        const long = Number.isFinite(v.duration) ? v.duration : v.currentTime, n = Math.max(1, Math.floor(Math.min(most, long) * rate)); reader.fresh(); let missed = 0;
        for (let k = 0; k < n && going(); k++) { const t = Math.min(long - 1e-3, (k + 0.5) / rate); if (Math.abs(v.currentTime - t) > 1e-4) { const there = when(v, "seeked", 8000); v.currentTime = t; try { await there; } catch (e) { if (++missed > 3) throw e; continue; } } const p = reader.read(v, 1000 / rate); frames.push({ t: k / rate, w: p && p.w, i: p && p.i }); on(k + 1, n, v, p); if (k % 4 === 3) await new Promise((r) => setTimeout(r)); }
        return { frames, wide: v.videoWidth, high: v.videoHeight, cut: long > most + 0.5 };
    } finally { v.removeAttribute("src"); v.load(); URL.revokeObjectURL(url); }
}
