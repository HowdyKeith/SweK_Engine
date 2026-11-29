// WebGLEngine/render/shipModelsPanel.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PICKER FOR A DOWNLOADED SHIP MODEL on battleship3d.html (docs/SHIP-GLB-MODEL-SWAP.md), over a render/shipModelsCore.mjs store. It assigns a .glb (a url, a file listed by /assets/list, or a picked local file
// whose blob url lasts the session) to one class of ship (CARRIER, BATTLESHIP, CRUISER, DESTROYER) or to "default", with the model's facing (yaw, up axis), its DRAFT, and the facts the store insists on or keeps:
// name, author, LICENCE (required; "unknown" is a statement and is allowed), source url. After an Assign or a Clear it calls `onChange()` (the page re-dresses its ships), and it shows, live, how the ships are doing
// (statusSummary), the warnings, why a load failed, and the attribution of every model in use. It changes nothing about the game; a form that assigns nothing leaves every ship procedural.
"use strict";
import { SHIP_MODEL_CLASSES, SHIP_CLASSES, DEFAULT_CLASS, UP_AXES, DRAFT_MAX, attributionLine, statusSummary } from "./shipModelsCore.mjs";
import { LICENCE_CHOICES } from "./subModelsPanel.mjs";

export const NOTE_TEXT = "A downloaded ship is drawn RIGID (its turrets do not turn) and is cut into the ship's board cells, so a hit still lights the cell it struck and a ship still breaks in half. Both fleets wear the same model per class. "
    + "Models carry their OWN licence (read the model's page; many need attribution, some forbid redistribution): write it below, it is shown while the model is in use. Models stay on this machine; they are never added to the repository "
    + "or the release unless the licence allows it. DRAFT lowers a full-hull model into the sea (0 = its bottom at the waterline of the drawn hull).";

const STYLE = { box: "display:flex;flex-direction:column;gap:6px;font:11px ui-monospace,monospace;color:#cfe0f5;max-width:420px", row: "display:flex;gap:6px;align-items:center;flex-wrap:wrap", input: "background:#0b1424;color:#cfe0f5;border:1px solid #2a3a52;padding:3px 5px;font:inherit", btn: "background:#12324a;color:#cfe0f5;border:1px solid #2a5a7a;padding:4px 10px;cursor:pointer;font:inherit" };

/**
 * Build the form in `container`. Options: store, onChange() (after Assign or Clear), getStates() (the ships' model states), assetListUrl ("/assets/list"), refreshMs (500; 0 = no timer).
 * Answers { refresh(), dispose(), el }.
 */
export function mountShipModelsPanel(container, { store, onChange = () => {}, getStates = () => [], assetListUrl = "/assets/list", refreshMs = 500 } = {}) {
    if (!container || !store || typeof store.set !== "function") throw new Error("shipModelsPanel.mountShipModelsPanel: a container and a store are needed");
    const doc = container.ownerDocument, mk = (tag, css, attrs = {}) => { const e = doc.createElement(tag); if (css) e.style.cssText = css; for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
    container.textContent = "";
    const box = mk("div", STYLE.box), note = mk("div", "color:#8de0c0"); note.textContent = NOTE_TEXT; box.appendChild(note);
    const field = (id, ph, w) => mk("input", STYLE.input + (w ? ";width:" + w : ""), { id: "shm_" + id, type: "text", placeholder: ph });
    const cls = mk("select", STYLE.input, { id: "shm_class", title: "Which class of ship this model is for; 'default' is used by every class without its own" });
    for (const c of SHIP_MODEL_CLASSES) { const o = mk("option"); o.value = c; o.textContent = c === DEFAULT_CLASS ? "default (every class)" : c.toLowerCase(); cls.appendChild(o); }
    const url = field("url", "/GPU_Assets/ships/ship.glb or https://...", "230px"), list = mk("datalist", "", { id: "shm_assets" }); url.setAttribute("list", "shm_assets");
    const file = mk("input", "width:170px;font:inherit;color:#7d8fa8", { id: "shm_file", type: "file", accept: ".glb,.gltf" });
    const yaw = mk("select", STYLE.input, { id: "shm_yaw", title: "turn the model about the vertical until its nose points forward" });
    for (const y of [0, 90, 180, 270]) { const o = mk("option"); o.value = String(y); o.textContent = y + " deg facing"; yaw.appendChild(o); }
    const up = mk("select", STYLE.input, { id: "shm_up", title: "which of the model's own axes is UP (a Z-up export needs 'z')" });
    for (const u of UP_AXES) { const o = mk("option"); o.value = u; o.textContent = "up " + u; up.appendChild(o); }
    const draft = mk("input", STYLE.input + ";width:64px", { id: "shm_draft", type: "number", min: "0", max: String(DRAFT_MAX), step: "0.05", value: "0", title: `how much of the model's height sits below the drawn hull's waterline (0 to ${DRAFT_MAX})` });
    const name = field("name", "name", "120px"), author = field("author", "author", "120px"), licence = field("licence", "licence (required): CC-BY-4.0, CC0-1.0, unknown...", "230px"), source = field("source", "source url (the model's page)", "230px");
    const lic = mk("datalist", "", { id: "shm_licences" }); for (const l of LICENCE_CHOICES) { const o = mk("option"); o.value = l; lic.appendChild(o); } licence.setAttribute("list", "shm_licences");
    const assign = mk("button", STYLE.btn, { id: "shm_assign" }); assign.textContent = "Assign";
    const clear = mk("button", STYLE.btn, { id: "shm_clear", title: "back to the drawn ship" }); clear.textContent = "Clear";
    const msg = mk("div", "min-height:1.2em", { id: "shm_msg" }), status = mk("div", "color:#9fb4c8", { id: "shm_status" }), warn = mk("div", "color:#f6a623", { id: "shm_warn" }), attr = mk("div", "color:#8de0c0", { id: "shm_attr" });
    const r1 = mk("div", STYLE.row), r2 = mk("div", STYLE.row), r3 = mk("div", STYLE.row), r4 = mk("div", STYLE.row);
    r1.append(cls, url, file); r2.append(yaw, up, draft, name, author); r3.append(licence, source); r4.append(assign, clear);
    box.append(r1, r2, r3, r4, list, lic, msg, status, warn, attr); container.appendChild(box);

    let blob = null;   // a picked local file: its blob url, which lasts the session
    const say = (text, bad) => { msg.textContent = text; msg.style.color = bad ? "#ff8a80" : "#8de0c0"; };
    const fill = () => { const e = store.get(cls.value); url.value = e ? e.url : ""; yaw.value = e ? String(e.yaw) : "0"; up.value = e ? e.up : "y"; draft.value = e ? String(e.draft) : "0"; name.value = e ? e.name : ""; author.value = e && e.author !== "unknown" ? e.author : ""; licence.value = e ? e.licence : ""; source.value = e ? e.sourceUrl : ""; };
    cls.addEventListener("change", () => { fill(); say(""); });
    file.addEventListener("change", () => { const f = file.files && file.files[0]; if (!f) return; blob = { label: f.name + " (this session)", url: URL.createObjectURL(f) }; url.value = blob.label; if (!name.value) name.value = f.name; });
    assign.addEventListener("click", () => {
        const useBlob = blob && url.value === blob.label, r = store.set(cls.value, { url: useBlob ? blob.url : url.value, yaw: Number(yaw.value), up: up.value, draft: draft.value, name: name.value, author: author.value, licence: licence.value, sourceUrl: source.value });
        if (!r.ok) { say("not assigned: " + r.error, true); return; }
        say(`assigned to ${cls.value === DEFAULT_CLASS ? "every class without its own" : cls.value.toLowerCase()}: ${r.entry.name}` + (useBlob ? " (a picked file: it lasts this session)" : ""), false); onChange(); refresh();
    });
    clear.addEventListener("click", () => { store.clear(cls.value); fill(); say("cleared: the drawn ship", false); onChange(); refresh(); });
    // the asset list is fetched the first time the url box is used, not when the page loads (a server without /assets/list would otherwise log a failed request on every load)
    const loadList = async () => { try { const r = await fetch(assetListUrl); if (!r.ok) return; const j = await r.json(), arr = Array.isArray(j) ? j : (j && (j.assets || j.files || j.list)) || []; for (const x of arr.map((v) => (typeof v === "string" ? v : v && (v.url || v.path))).filter((v) => typeof v === "string" && /\.(glb|gltf)$/i.test(v)).slice(0, 200)) { const o = mk("option"); o.value = x; list.appendChild(o); } } catch (e) { /* no list here */ } };
    url.addEventListener("focus", loadList, { once: true });
    function refresh() {
        const s = statusSummary(getStates());
        status.textContent = `ships: ${s.text}`; warn.textContent = [...s.warnings, ...s.failures.map((f) => "load failed: " + f)].join(" | ");
        const used = [...new Set(SHIP_CLASSES.map((c) => store.resolve(c)).filter(Boolean).map(attributionLine))];
        attr.textContent = used.length ? "in use: " + used.join(" | ") : "no model assigned: the drawn ships are shown";
        return s;
    }
    fill(); refresh();
    const timer = refreshMs > 0 && typeof setInterval === "function" ? setInterval(refresh, refreshMs) : null;
    return { refresh, dispose() { if (timer) clearInterval(timer); container.textContent = ""; }, el: box };
}

export function reportLines() {
    return ["[shipModelsPanel] the picker: a url, an asset or a picked file for one class or the default, facing, up axis, draft, name, author, a REQUIRED licence, source; live status, warnings, failures and the attributions; rigid and local-only said in words"];
}
