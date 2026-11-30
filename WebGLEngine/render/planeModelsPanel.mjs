// WebGLEngine/render/planeModelsPanel.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PICKER FOR A DOWNLOADED AIRCRAFT MODEL (docs/PLANE-GLB-MODEL-SWAP.md), over a render/planeModelsCore.mjs store and a render/planeModels3d.mjs host. It assigns a .glb (a url, a file listed by /assets/list,
// or a picked local file whose blob url lasts the session) to one kind of aircraft in the store's class list (dogfight.html: trainer, jet) or to "default", with the model's facing (yaw, up axis) and the facts the
// store insists on or keeps: name, author, LICENCE (required; "unknown" is a statement and is allowed), source url. A box draws the model in its own colours (the host's opts.keepColours). After an Assign, a Clear
// or the box, it calls `onChange()` (the page re-dresses its aircraft), and it shows, live, how the aircraft are doing, the warnings, why a load failed, and the attribution of every model in use.
"use strict";
import { DEFAULT_CLASS, UP_AXES, attributionLine, statusSummary } from "./planeModelsCore.mjs";
import { LICENCE_CHOICES } from "./subModelsPanel.mjs";

export const NOTE_TEXT = "A downloaded aircraft is drawn RIGID (its propeller and control surfaces do not move) and is only a picture: the hit spheres and the flight model are the page's own. Both sides wear the same model, "
    + "tinted toward their colours unless 'own colours' is ticked. Models carry their OWN licence (read the model's page; many need attribution, some forbid redistribution): write it below, it is shown while the model "
    + "is in use. Models stay on this machine; they are never added to the repository or the release unless the licence allows it.";

const STYLE = { box: "display:flex;flex-direction:column;gap:6px;font:11px ui-monospace,monospace;color:#cfe0f5;max-width:460px", row: "display:flex;gap:6px;align-items:center;flex-wrap:wrap", input: "background:#0b1424;color:#cfe0f5;border:1px solid #2a3a52;padding:3px 5px;font:inherit", btn: "background:#12324a;color:#cfe0f5;border:1px solid #2a5a7a;padding:4px 10px;cursor:pointer;font:inherit" };

/**
 * Build the form in `container`. Options: store, host (its opts.keepColours is the box), labels ({ class: text }), note (the paragraph at the top; default NOTE_TEXT, the dogfight's), suggestions ([{ title, author, licence, source, credit, cls, yaw, up }]: a model to
 * download from its own page, its credit line, and a button that fills the form with its details -- the file itself is never fetched or bundled), onChange(), getStates(), assetListUrl ("/assets/list"), refreshMs (500; 0 = no timer).
 * Answers { refresh(), dispose(), el }.
 */
export function mountPlaneModelsPanel(container, { store, host = null, labels = {}, note: noteText = NOTE_TEXT, suggestions = [], onChange = () => {}, getStates = () => [], assetListUrl = "/assets/list", refreshMs = 500 } = {}) {
    if (!container || !store || typeof store.set !== "function" || !Array.isArray(store.classes)) throw new Error("planeModelsPanel.mountPlaneModelsPanel: a container and a store with its classes are needed");
    const doc = container.ownerDocument, mk = (tag, css, attrs = {}) => { const e = doc.createElement(tag); if (css) e.style.cssText = css; for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
    container.textContent = "";
    const box = mk("div", STYLE.box), note = mk("div", "color:#8de0c0"); note.textContent = noteText; box.appendChild(note);
    const field = (id, ph, w) => mk("input", STYLE.input + (w ? ";width:" + w : ""), { id: "pm_" + id, type: "text", placeholder: ph });
    const cls = mk("select", STYLE.input, { id: "pm_class", title: "Which kind of aircraft this model is for; 'default' is used by every kind without its own" });
    for (const c of store.classes) { const o = mk("option"); o.value = c; o.textContent = c === DEFAULT_CLASS ? "default (every kind)" : labels[c] || c; cls.appendChild(o); }
    const url = field("url", "/GPU_Assets/planes/plane.glb or https://...", "230px"), list = mk("datalist", "", { id: "pm_assets" }); url.setAttribute("list", "pm_assets");
    const file = mk("input", "width:170px;font:inherit;color:#7d8fa8", { id: "pm_file", type: "file", accept: ".glb,.gltf" });
    const yaw = mk("select", STYLE.input, { id: "pm_yaw", title: "turn the model about the vertical until its nose points forward" });
    for (const y of [0, 90, 180, 270]) { const o = mk("option"); o.value = String(y); o.textContent = y + " deg facing"; yaw.appendChild(o); }
    const up = mk("select", STYLE.input, { id: "pm_up", title: "which of the model's own axes is UP (a Z-up export needs 'z')" });
    for (const u of UP_AXES) { const o = mk("option"); o.value = u; o.textContent = "up " + u; up.appendChild(o); }
    const name = field("name", "name", "120px"), author = field("author", "author", "120px"), licence = field("licence", "licence (required): CC-BY-4.0, CC0-1.0, unknown...", "230px"), source = field("source", "source url (the model's page)", "230px");
    const lic = mk("datalist", "", { id: "pm_licences" }); for (const l of LICENCE_CHOICES) { const o = mk("option"); o.value = l; lic.appendChild(o); } licence.setAttribute("list", "pm_licences");
    const assign = mk("button", STYLE.btn, { id: "pm_assign" }); assign.textContent = "Assign";
    const clear = mk("button", STYLE.btn, { id: "pm_clear", title: "back to the drawn aircraft" }); clear.textContent = "Clear";
    const keepL = mk("label", "display:flex;gap:4px;align-items:center", { title: "draw the model in its own colours; off moves them 30 percent toward each side's colour so the two can be told apart" }), keep = mk("input", "", { id: "pm_keep", type: "checkbox" });
    keepL.append(keep, doc.createTextNode("own colours"));
    const msg = mk("div", "min-height:1.2em", { id: "pm_msg" }), status = mk("div", "color:#9fb4c8", { id: "pm_status" }), warn = mk("div", "color:#f6a623", { id: "pm_warn" }), attr = mk("div", "color:#8de0c0", { id: "pm_attr" });
    const r1 = mk("div", STYLE.row), r2 = mk("div", STYLE.row), r3 = mk("div", STYLE.row), r4 = mk("div", STYLE.row);
    r1.append(cls, url, file); r2.append(yaw, up, name, author); r3.append(licence, source); r4.append(assign, clear, keepL);
    box.append(r1, r2, r3, r4, list, lic, msg, status, warn, attr); container.appendChild(box);
    suggestions.forEach((sg, k) => {   // a SUGGESTED model: its page to download it from, its credit line, and a button that fills the form (the user still picks the downloaded file)
        const d = mk("div", "border-top:1px solid #2a3a52;padding-top:6px;color:#cfe0f5", { id: "pm_suggest_" + k }), a = mk("a", "color:#5ad6ff", { id: "pm_suggest_link_" + k, href: sg.source, target: "_blank", rel: "noopener noreferrer" });
        a.textContent = sg.title; d.append(doc.createTextNode("Suggested: "), a, doc.createTextNode(` by ${sg.author} (${sg.licence}) -- download it from its page, then pick the file above.`));
        const cr = mk("div", "color:#8fb6d0;font-size:10px", { id: "pm_suggest_credit_" + k }); cr.textContent = "Credit, shown while it is in use: " + sg.credit;
        const b = mk("button", STYLE.btn, { id: "pm_suggest_fill_" + k, title: "fill the form with this model's facing, up axis, name, author, licence and source" }); b.textContent = "use its details";
        b.addEventListener("click", () => {
            if (sg.cls && store.classes.includes(sg.cls)) { cls.value = sg.cls; fill(); }
            yaw.value = String(sg.yaw ?? 0); up.value = sg.up ?? "y"; name.value = sg.title; author.value = sg.author; licence.value = sg.licence; source.value = sg.source;
            say(`the details of ${sg.title} are in the form: pick the downloaded file, then Assign`, false);
        });
        d.append(cr, b); box.appendChild(d);
    });

    let blob = null;   // a picked local file: its blob url, which lasts the session
    const say = (text, bad) => { msg.textContent = text; msg.style.color = bad ? "#ff8a80" : "#8de0c0"; };
    const fill = () => { const e = store.get(cls.value); url.value = e ? e.url : ""; yaw.value = e ? String(e.yaw) : "0"; up.value = e ? e.up : "y"; name.value = e ? e.name : ""; author.value = e && e.author !== "unknown" ? e.author : ""; licence.value = e ? e.licence : ""; source.value = e ? e.sourceUrl : ""; };
    cls.addEventListener("change", () => { fill(); say(""); });
    file.addEventListener("change", () => { const f = file.files && file.files[0]; if (!f) return; blob = { label: f.name + " (this session)", url: URL.createObjectURL(f) }; url.value = blob.label; if (!name.value) name.value = f.name; });
    assign.addEventListener("click", () => {
        const useBlob = blob && url.value === blob.label, r = store.set(cls.value, { url: useBlob ? blob.url : url.value, yaw: Number(yaw.value), up: up.value, name: name.value, author: author.value, licence: licence.value, sourceUrl: source.value });
        if (!r.ok) { say("not assigned: " + r.error, true); return; }
        say(`assigned to ${cls.value === DEFAULT_CLASS ? "every kind without its own" : labels[cls.value] || cls.value}: ${r.entry.name}` + (useBlob ? " (a picked file: it lasts this session)" : ""), false); onChange(); refresh();
    });
    clear.addEventListener("click", () => { store.clear(cls.value); fill(); say("cleared: the drawn aircraft", false); onChange(); refresh(); });
    keep.addEventListener("change", () => { if (host && host.opts) host.opts.keepColours = keep.checked; onChange(); refresh(); });
    if (host && host.opts) keep.checked = !!host.opts.keepColours;
    // the asset list is fetched the first time the url box is used, not when the page loads (a server without /assets/list would otherwise log a failed request on every load)
    const loadList = async () => { try { const r = await fetch(assetListUrl); if (!r.ok) return; const j = await r.json(), arr = Array.isArray(j) ? j : (j && (j.assets || j.files || j.list)) || []; for (const x of arr.map((v) => (typeof v === "string" ? v : v && (v.url || v.path))).filter((v) => typeof v === "string" && /\.(glb|gltf)$/i.test(v)).slice(0, 200)) { const o = mk("option"); o.value = x; list.appendChild(o); } } catch (e) { /* no list here */ } };
    url.addEventListener("focus", loadList, { once: true });
    function refresh() {
        const s = statusSummary(getStates());
        status.textContent = `aircraft: ${s.text}`; warn.textContent = [...s.warnings, ...s.failures.map((f) => "load failed: " + f)].join(" | ");
        const used = [...new Set(store.classes.filter((c) => c !== DEFAULT_CLASS).map((c) => store.resolve(c)).filter(Boolean).map(attributionLine))];
        attr.textContent = used.length ? "in use: " + used.join(" | ") : "no model assigned: the drawn aircraft are shown";
        return s;
    }
    fill(); refresh();
    const timer = refreshMs > 0 && typeof setInterval === "function" ? setInterval(refresh, refreshMs) : null;
    return { refresh, dispose() { if (timer) clearInterval(timer); container.textContent = ""; }, el: box };
}

export function reportLines() {
    return ["[planeModelsPanel] the picker: a url, an asset or a picked file for one kind or the default, facing, up axis, name, author, a REQUIRED licence, source, own colours; live status, warnings, failures and the attributions"];
}
