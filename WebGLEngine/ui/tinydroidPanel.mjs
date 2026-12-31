// WebGLEngine/ui/tinydroidPanel.mjs -- 2026-12-30 -- what tinydroid.html says and does. The bridge is ai-bridge/tinydroidBridge.js, the gate tools/ship/tinydroid-selfcheck.mjs.
const mb = (n) => (n / 1048576).toFixed(0) + " MB";
/** The line at the top of the page, from /tinydroid/status. Pure. */
export function sayNow(s) {
    if (!s || !s.ok) return "SweK's bridge does not answer: " + ((s && s.error) || "is SweK running?");
    if (!s.local) return "TinyDroid opens its window on the computer that runs SweK. Open this page there.";
    if (!s.supported) return s.why + ".";
    const j = s.job;
    if (j && !j.done) return j.step[0].toUpperCase() + j.step.slice(1) + (j.part ? ", " + Math.round(j.part * 100) + "%" : "") + "...";
    if (j && !j.ok) return "It did not work: " + j.error;
    if (j) return (j.note && /Drop /.test(j.note) ? "" : (j.app || "TinyDroid") + " is starting in TinyDroid. ") + (j.note || "");
    return s.open ? "TinyDroid is open." : s.ready ? "TinyDroid is ready. Pick an app." : `Pick an app. The first time, TinyDroid is fetched too (${mb(s.bytes)}).`;
}
/** What the person is asked before anything is fetched or started. Pure. */
export const askFirst = (s, name, bytes, ready) => `Run ${name} in TinyDroid on this computer?\n\n` + [s.ready ? "" : `This fetches TinyDroid (${mb(s.bytes)}) from GitHub.`, ready ? "" : `This fetches ${name} (${mb(bytes)}) from GitHub.`, "TinyDroid is made by somebody else and is not signed. It is free for your own, noncommercial use."].filter(Boolean).join("\n");

export function mountTinydroid(doc, { fetchFn = (...a) => fetch(...a), ask = (t) => confirm(t) } = {}) {
    const $ = (id) => doc.getElementById(id), el = (tag, text, cls) => { const e = doc.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
    let last = "", timer = null;
    const get = () => fetchFn("/tinydroid/status", { cache: "no-store" }).then((r) => r.json()).catch((e) => ({ ok: false, error: String((e && e.message) || e) }));
    async function run(what, s, name, bytes, ready) {
        if (!ask(askFirst(s, name, bytes, ready))) return;
        const r = await fetchFn("/tinydroid/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...what, net: $("net").checked, confirm: true }) }).then((x) => x.json()).catch((e) => ({ ok: false, error: String((e && e.message) || e) }));
        if (!r.ok) { $("now").textContent = "It did not work: " + r.error; return; } show();
    }
    async function show() {
        clearTimeout(timer); const s = await get(), busy = !!(s.job && !s.job.done), now = $("now"); now.textContent = sayNow(s); $("pick").hidden = !(s.ok && s.local && s.supported);
        if (busy && s.job.part) { const p = el("progress"); p.max = 1; p.value = s.job.part; now.append(p); }
        if (s.page && !busy) { const a = el("a", " Open its screen"); a.href = s.page; a.target = "_blank"; a.rel = "noopener"; now.append(a); }
        if (busy) timer = setTimeout(show, 700);
        if ($("pick").hidden) return; const key = JSON.stringify([s.apps, s.own, busy, s.ready]); if (key === last) return; last = key;
        const row = (name, about, label, go) => { const r = el("div", "", "row"), d = el("div"), b = el("button", label); d.append(el("b", name), el("div", about, "dim")); b.disabled = busy; b.setAttribute("aria-label", label + " " + name); b.onclick = go; r.append(d, b); return r; };
        $("apps").replaceChildren(...s.apps.map((a) => row(a.name, `${a.what[0].toUpperCase() + a.what.slice(1)}. ${a.version}, ${mb(a.bytes)}. Its author's trial: ${a.went}.`, a.ready && s.ready ? "Open" : "Get and open", () => run({ app: a.id }, s, a.name, a.bytes, a.ready))),
                                  row("Only TinyDroid", "Its home screen, with what is installed already. An .apk can be dropped on its window.", s.ready ? "Open" : "Get and open", () => run({}, s, "TinyDroid", 0, true)));
        $("own").replaceChildren(...(s.own.length ? s.own.map((f) => row(f.file, mb(f.bytes), "Open", () => run({ own: f.file }, s, f.file, 0, true))) : [el("div", "None yet.", "dim")]));
    }
    return show();
}
