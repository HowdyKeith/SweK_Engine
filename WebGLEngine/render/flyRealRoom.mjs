// WebGLEngine/render/flyRealRoom.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealFirst-selfcheck.mjs
//
// WHAT SHINES BACK IN THE LIFELIKE FLY, AS A FILE (registered first: docs/fly-real-first-picture.md). The dark room with its two soft boxes and a strip is always the same, and a card that has never drawn it needs about a second
// to blur it (three.js's PMREMGenerator). So the blurred picture is made once, by tools/ship/flyRealRoomBake.mjs, and the page reads it. Where it does not come, render/flyRealLook.mjs makes it on the card, as it always did.
//
//   ROOM                 how large the picture is: { width, height }, four half floats a dot, the layout PMREMGenerator gives
//   loadRoom({ url })    the picture's numbers (a Uint16Array), or null: no file, a browser that cannot unpack it, or a file that is not this picture. It never throws: a fly without the file is still a fly
//
// The file is the numbers themselves, packed with deflate, which carries its own check sum: half a file, or a changed one, does not unpack.
"use strict";
export const ROOM = Object.freeze({ width: 768, height: 1024, url: "/render/flyRealRoom.bin" });

export async function loadRoom({ url = ROOM.url } = {}) {
    try {
        const r = await fetch(url); if (!r.ok) return null;
        const b = await new Response(r.body.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer(); return b.byteLength === ROOM.width * ROOM.height * 8 ? new Uint16Array(b) : null;
    } catch { return null; }
}
