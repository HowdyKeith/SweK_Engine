// WebGLEngine/ui/askedFile.mjs -- 2026-12-27 -- A PAGE THAT LOADS WHAT ITS OWN ADDRESS NAMES LOADS A FILE, AND NOTHING ELSE.
//
// The bridge lets any website open one of our pages (ai-bridge/fromHere.js), and what is behind the "?" is then that site's to write. A page that fetches "?src=" asks with a page's own rights, so a link could have it open a
// door of the bridge that starts something, which the site itself may not. A model or a graph can name addresses too, and is as strange as the link that named it.
//   isFile(u, at)       u is no door of a bridge: its path ends as a file does, or it is one of the two doors that only hand out a model, or it is on a port where no bridge of ours answers
//   askedFile(u, at)    u itself if so, or ""
//   onlyFiles(manager)  the same for whatever a file loaded by three.js names in its turn
// A bridge answers under several names (localhost, 127.0.0.1, the network's), so the port is what is compared, not the name. Not a file, though it may end like one: what is asked of another box (/box/) or of ComfyUI.
// What a file SAYS is a stranger's as well: show it with textContent, or through esc() here. Gate: tools/ship/askedFile-selfcheck.mjs.
const FILE = /\.(glb|gltf|bin|vrm|graphml|xml|ply|splat|spz|swlod|png|jpe?g|webp|avif|gif|ktx2?|mp3|wav|ogg|oga|m4a|flac|aac|opus|webm|mp4|wasm)$/i, HANDS_OUT = /^\/(assets\/glb|asset-pipeline\/mesh)$/, PASSES_ON = /^\/+(box|comfyui)\//i;
const port = (u) => u.port || (u.protocol === "https:" ? "443" : "80");
export function isFile(u, at = globalThis.location?.href) {
    if (!at) return true;   // no page, so no address: node
    let to, from; try { to = new URL(u, at); from = new URL(at); } catch { return false; }
    if (to.protocol === "blob:" || to.protocol === "data:") return true; if (!/^https?:$/.test(to.protocol)) return false;
    if (/^https?:$/.test(from.protocol) && to.origin !== from.origin && port(to) !== port(from)) return true;
    return !PASSES_ON.test(to.pathname) && (FILE.test(to.pathname) || HANDS_OUT.test(to.pathname));
}
export const askedFile = (u, at) => (isFile(u, at) ? u : "");
export const onlyFiles = (manager) => { manager.setURLModifier((u) => (isFile(u) ? u : "data:,")); return manager; };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
