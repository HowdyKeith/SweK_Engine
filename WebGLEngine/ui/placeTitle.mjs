// WebGLEngine/ui/placeTitle.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// The name of a place across the upper part of the screen for a few seconds, with one line about it (world/placeNames.mjs says when and what). It takes no clicks, and what it shows is text: a name may
// come from a language model, so it is never read as HTML.
"use strict";

export class PlaceTitle {
    constructor(doc = document) { Object.assign(this, { doc, el: null, _timer: 0 }); }

    _make() {
        const el = this.doc.createElement("div"), name = this.doc.createElement("div"), line = this.doc.createElement("div");
        el.id = "place-title"; el.setAttribute("aria-live", "polite"); el.append(name, line);
        Object.assign(el.style, { position: "fixed", left: "50%", top: "15%", transform: "translateX(-50%)", width: "max-content", maxWidth: "min(88vw, 760px)", textAlign: "center", pointerEvents: "none", opacity: "0", transition: "opacity 0.9s ease", zIndex: "9050", color: "#fff", fontFamily: "Georgia, 'Times New Roman', serif", textShadow: "0 1px 2px rgba(0,0,0,0.9), 0 2px 14px rgba(0,0,0,0.75)" });
        Object.assign(name.style, { fontSize: "clamp(24px, 4.2vw, 46px)", fontWeight: "600", lineHeight: "1.15", letterSpacing: "0.04em" });
        Object.assign(line.style, { fontSize: "clamp(13px, 1.6vw, 18px)", fontStyle: "italic", lineHeight: "1.4", marginTop: "6px" });
        this.doc.body.appendChild(el); Object.assign(this, { el, name, line });
    }

    show({ name, line = "" }, ms = 6500) {
        if (!this.el) this._make();
        this.name.textContent = name; this.line.textContent = line; void this.el.offsetWidth;      // the browser has to have seen it at 0 for it to fade in
        this.el.style.opacity = "1"; clearTimeout(this._timer); this._timer = setTimeout(() => this.hide(), ms);
    }
    hide() { clearTimeout(this._timer); if (this.el) this.el.style.opacity = "0"; }
}
