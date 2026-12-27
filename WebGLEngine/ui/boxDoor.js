// WebGLEngine/ui/boxDoor.js -- 2026-12-27 -- WHERE A PAGE ASKS SOMETHING OF ANOTHER SWEK BOX: at its own bridge, which then asks the other one (ai-bridge/otherBox.js).
//
// A bridge no longer answers a page that is not its own (ai-bridge/fromHere.js): for all it knows, that is any website which happens to be open. So where a page used to write peer + "/sys/peer-versions" it writes
// boxDoor(peer) + "/sys/peer-versions", which is "/box/http%3A%2F%2F192.168.1.21%3A8787/sys/peer-versions". No address, and this page's own, stay what they were. Opening a page of the other box needs none of this.
// NO import AND NO export, ON PURPOSE: server.html and settings.html need it from plain scripts (<script src="/ui/boxDoor.js">), the modules beside it write `import "./boxDoor.js"`, and both find it as globalThis.boxDoor.
// Outside a page (a check, a worker of Node's) there is no bridge of one's own, and the address comes back as it was given.
globalThis.boxDoor = (at) => {
    const given = String(at == null ? "" : at).trim().replace(/\/+$/, ""); if (!/^https?:\/\//i.test(given) || typeof location === "undefined" || !/^https?:$/.test(location.protocol)) return given;
    let u; try { u = new URL(given); } catch (e) { return given; } const rest = u.pathname === "/" ? "" : u.pathname; return u.origin === location.origin ? rest : "/box/" + encodeURIComponent(u.origin) + rest;
};
