// =============================================================================
// FILE: /simulation/DayNightCycle.js
// ROUND: 238
// =============================================================================
//
// The hour of the day, for everything that asks in hours: window.time, the clock in the corner, the bots, a level's
// "time_of_day", the tint of the picture. It keeps NO time itself.
//
// *** THE SUN'S CLOCK IS THE ONLY ONE. *** This class used to count hours of its own, a day of 240 seconds beside the sun's 300
// (simulation/WeatherSystem.js), so ten minutes after the start it was midnight here and noon in the sky. Now it reads and
// sets the sun: setting the time either way moves both.
//
// It pairs with the vision modes (v235): at night the flashlight and night vision are worth having. A level can hold the
// hour ("haunted catacombs at midnight"): the sun then stands still until a level without one is loaded.
//
// HUD: top-right corner clock showing the hour with a sun/moon emoji that matches the period. Click-through
// (pointer-events: none) so it never gets in the way.
//
// API:
//   const dn = new DayNightCycle({ sun: weatherSystem, ollamaLevelGen });
//   dn.tick();
//   dn.setHour(18.5);           - or a name: "dusk", "midnight"
//   dn.setSecondsPerDay(120);
//   dn.pause() / dn.resume();
//   dn.getHour();
//   dn.getPeriod();             - "dawn" | "day" | "dusk" | "night"
// =============================================================================

import { CanvasFilter } from "./CanvasFilter.js";
import { PictureTint, tintOfHour } from "./pictureTint.mjs";

// Map an hour to a coarse-grained period label for the HUD + tests
function _periodLabel(hour) {
    if (hour < 5 || hour >= 20) return "night";
    if (hour < 7)               return "dawn";
    if (hour < 18)              return "day";
    return "dusk";
}

const PERIOD_EMOJI = {
    dawn: "🌅", day: "☀️", dusk: "🌇", night: "🌃",
};

// Named alias → hour. Used both by the schema field and by the
// console API for ergonomics.
const NAMED_TIMES = {
    midnight:    0,
    pre_dawn:    4,
    dawn:        6,
    morning:     9,
    noon:       12,
    afternoon:  15,
    dusk:       18,
    twilight:   19.5,
    night:      22,
};

export function resolveNamedTime(value) {
    if (typeof value === "number" && isFinite(value)) {
        return ((value % 24) + 24) % 24;
    }
    if (typeof value === "string" && NAMED_TIMES[value] != null) {
        return NAMED_TIMES[value];
    }
    return null;
}

export class DayNightCycle {
    constructor({ sun, ollamaLevelGen = null }) {
        this.sun = sun;              // simulation/WeatherSystem.js: timeOfDay 0..1 (0 = midnight), cycleSeconds, _paused, timeHeld
        this.ollamaLevelGen = ollamaLevelGen;
        this._pinnedHour = null;     // set when a dungeon fixes time
        this._hudEl = null;
        this._lastSeenLayout = null;
        CanvasFilter.apply();        // writes "none" on the canvas, as this clock did every frame: a page theme's own filter for #glCanvas has never shown
    }

    tick() {
        // Read possible time pin from the current dungeon (only on
        // first tick after a new dungeon loads — detect via reference)
        const layout = this.ollamaLevelGen?._lastLevel;
        if (layout !== this._lastSeenLayout) {
            this._lastSeenLayout = layout;
            this._pinnedHour = resolveNamedTime(layout?.time_of_day);
            this.sun.timeHeld = this._pinnedHour != null;
            if (this.sun.timeHeld) this.setHour(this._pinnedHour);
        }
        PictureTint.set("time", tintOfHour(this.getHour()));
        this._renderClock();
    }

    setHour(h) {
        const resolved = resolveNamedTime(h);
        if (resolved != null) this.sun.timeOfDay = resolved / 24;
    }
    setSecondsPerDay(s) { this.sun.cycleSeconds = Math.max(10, s); }
    pause()  { this.sun._paused = true; }
    resume() { this.sun._paused = false; }

    getHour()   { return this.sun.timeOfDay * 24; }
    getPeriod() { return _periodLabel(this.getHour()); }
    getStats()  {
        return {
            hour: this.getHour(),
            period: this.getPeriod(),
            paused: !!this.sun._paused,
            pinnedHour: this._pinnedHour,
            secondsPerDay: this.sun.cycleSeconds,
        };
    }

    dispose() {
        PictureTint.set("time", null);
        if (this._hudEl?.parentNode) this._hudEl.parentNode.removeChild(this._hudEl);
        this._hudEl = null;
    }

    // ----- Internal -----------------------------------------------------

    _renderClock() {
        if (typeof document === "undefined") return;
        if (!this._hudEl) {
            const el = document.createElement("div");
            el.id = "daynight-clock";
            Object.assign(el.style, {
                position: "fixed",
                right: "12px", top: "12px",
                padding: "5px 10px",
                background: "rgba(10,14,22,0.78)",
                border: "1px solid #345",
                borderRadius: "4px",
                fontFamily: "monospace",
                fontSize: "11px",
                letterSpacing: "1px",
                color: "#cef",
                zIndex: "8600",
                pointerEvents: "none",
            });
            document.body.appendChild(el);
            this._hudEl = el;
        }
        const hour = this.getHour(), emoji = PERIOD_EMOJI[_periodLabel(hour)];
        const hh = Math.floor(hour);
        const mm = Math.floor((hour - hh) * 60);
        const pinTag = this._pinnedHour != null ? ' <span style="color:#fc6;">📌</span>' : "";
        const html = `${emoji} ${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}${pinTag}`;
        if (this._hudEl._shown !== html) { this._hudEl._shown = html; this._hudEl.innerHTML = html; }   // asked every frame, changes once a minute of its day
    }
}
