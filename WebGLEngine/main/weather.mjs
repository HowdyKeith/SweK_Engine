// WebGLEngine/main/weather.mjs -- 2026-12-30 -- OUT OF main.js: weather, day and night, the vortex.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function weather1({ gameRainbow, gameWet, weatherSystem }) {
window.weatherSystem = weatherSystem;   // v519 — used by remote control panel

// v823 — Day/night cycle + weather control API.
// The WeatherSystem already advances timeOfDay and chooses weather
// states autonomously. These helpers let the player/dev override:
//   * jump to specific times (noon, dusk, etc.)
//   * pause + speed time
//   * pin a weather state (override the auto state machine)
//   * read current state + label
// All changes go through the same WeatherSystem fields the renderer
// already reads, so they propagate next frame without further wiring.
window.dayNight = {
    // Read
    get t()      { return weatherSystem.timeOfDay; },
    get label()  { return weatherSystem.timeOfDayLabel(); },
    get cycleSec(){ return weatherSystem.cycleSeconds; },
    get paused() { return !!weatherSystem._paused; },
    // Set absolute time (0=midnight, 0.25=sunrise, 0.5=noon, 0.75=sunset)
    setTime(t) {
        const v = Math.max(0, Math.min(0.999, Number(t) || 0));
        weatherSystem.timeOfDay = v;
        return weatherSystem.timeOfDayLabel();
    },
    // Presets — match WeatherSystem.timeOfDayLabel() boundaries
    midnight() { return window.dayNight.setTime(0.00); },
    predawn()  { return window.dayNight.setTime(0.15); },
    dawn()     { return window.dayNight.setTime(0.25); },
    morning()  { return window.dayNight.setTime(0.35); },
    noon()     { return window.dayNight.setTime(0.50); },
    afternoon(){ return window.dayNight.setTime(0.60); },
    dusk()     { return window.dayNight.setTime(0.75); },
    evening()  { return window.dayNight.setTime(0.85); },
    // Pause/play (intercept .tick by zeroing delta-of-time)
    pause()  { weatherSystem._paused = true;  return "paused at " + weatherSystem.timeOfDayLabel(); },
    play()   { weatherSystem._paused = false; return "playing"; },
    toggle() { weatherSystem._paused = !weatherSystem._paused; return weatherSystem._paused ? "paused" : "playing"; },
    // Cycle length (real seconds per in-game day). Default ~600s.
    setCycle(seconds) {
        const s = Math.max(10, Math.min(86400, Number(seconds) || 600));
        weatherSystem.cycleSeconds = s;
        return `cycle = ${s}s/day`;
    },
    // Fast-forward to a time without skipping weather state aging.
    // Useful for "skip to dawn" without changing weather.
    advanceTo(t) { return window.dayNight.setTime(t); },
    // v824 — derived weather readings
    get windSpeed()   { return weatherSystem._derived?.windSpeed ?? 0; },
    get temperature() { return weatherSystem._derived?.temperature ?? 15; },
    get nightT()      { return weatherSystem._derived?.nightT ?? 0; },   // 0 day, 1 night
    // v825 — lunar phase. 0 = new moon (dark), 0.5 = full moon (bright), 1 = new again.
    get lunarPhase() {
        const lunarAge = ((weatherSystem._lunarDay ?? 0) + weatherSystem.timeOfDay) % 29.5;
        return lunarAge / 29.5;
    },
    get lunarDay()   { return weatherSystem._lunarDay ?? 0; },
    get lunarLabel() {
        const p = window.dayNight.lunarPhase;
        if (p < 0.03 || p > 0.97) return "new moon";
        if (p < 0.22) return "waxing crescent";
        if (p < 0.28) return "first quarter";
        if (p < 0.47) return "waxing gibbous";
        if (p < 0.53) return "full moon";
        if (p < 0.72) return "waning gibbous";
        if (p < 0.78) return "last quarter";
        return "waning crescent";
    },
    setLunarDay(d) {
        const v = Math.max(0, Math.min(29.5, Number(d) || 0));
        weatherSystem._lunarDay = v;
        return `lunar day = ${v.toFixed(2)} (${window.dayNight.lunarLabel})`;
    },
};

// v823 — Weather override API (sits alongside dayNight). The
// WeatherSystem already has a state field; the random state machine
// reasserts itself every 60-120s. Use .pin() to lock a state until
// you call .unpin().
window.weather = window.weather || {};
Object.defineProperties(window.weather, Object.getOwnPropertyDescriptors({   // not Object.assign: that read each getter once, so state stayed "clear" for good
    get state()   { return weatherSystem.state; },
    get pinned()  { return !!weatherSystem._pinned; },
    setState(s) {
        const known = ["clear", "cloudy", "rain", "snow", "storm", "blizzard"];
        if (!known.includes(s)) return { error: `unknown state '${s}'. Known: ${known.join(", ")}` };
        const old = weatherSystem.state;
        weatherSystem.state = s;
        weatherSystem._stateAge = 0;
        // v856 — engine event on explicit setState transitions
        if (s !== old) {
            try {
                window.dispatchEvent(new CustomEvent("engine:weatherChanged", {
                    detail: { kind: s, prev: old, manual: true },
                }));
            } catch {}
        }
        return { ok: true, state: s };
    },
    pin(s) {
        if (s) window.weather.setState(s);
        weatherSystem._pinned = true;
        return `pinned to '${weatherSystem.state}'`;
    },
    unpin() {
        weatherSystem._pinned = false;
        return "unpinned (auto state machine resumes)";
    },
    clear()    { return window.weather.setState("clear"); },
    cloudy()   { return window.weather.setState("cloudy"); },
    rain()     { return window.weather.setState("rain"); },
    snow()     { return window.weather.setState("snow"); },
    storm()    { return window.weather.setState("storm"); },
    blizzard() { return window.weather.setState("blizzard"); },
    // Round RB (docs/rainbow.md): a rainbow opposite a low sun while it rains. On by default (Keith, 2026-12-23: "Turn rainbow on"); weather.rainbow(false) turns it off
    rainbow(on = true) { return gameRainbow.set(on); },
    // Round WG (docs/wet-ground.md): the ground darkens and shines while it rains, then dries. On by default; weather.wetGround(false) turns it off
    wetGround(on = true) { return gameWet.set(on); },
}));

// v823 — Patch WeatherSystem.tick to honor pause + pin without forking
// the file. We wrap the original method.
(function patchWeatherTick() {
    const origTick = weatherSystem.tick.bind(weatherSystem);
    weatherSystem.tick = function (delta, camera) {
        // If paused: don't advance timeOfDay or state machine.
        if (this._paused) {
            // Recompute sun colors using current timeOfDay (call with 0 delta
            // to keep sky/sun in sync if any external mutation happened).
            return origTick(0, camera);
        }
        // If pinned: capture state, run tick, restore state if it drifted.
        if (this._pinned) {
            const pinned = this.state;
            const r = origTick(delta, camera);
            if (this.state !== pinned) {
                // _pickNextState fired — undo
                this.state = pinned;
                this._stateAge = 0;
            }
            return r;
        }
        return origTick(delta, camera);
    };
})();

// v823 — On-screen HUD showing current time + weather. Lightweight
// DOM overlay top-right of canvas. Click to toggle 12/24h. Updated
// once per second from the same frame loop the engine drives.
(function dayNightHud() {
    if (typeof document === "undefined") return;
    const hud = document.createElement("div");
    hud.id = "dayNightHud";
    Object.assign(hud.style, {
        position: "fixed",
        top: "8px", right: "8px",
        background: "rgba(0, 0, 0, 0.45)",
        color: "#cfe", fontFamily: "monospace",
        fontSize: "11px", padding: "4px 8px",
        borderRadius: "3px",
        pointerEvents: "auto", cursor: "pointer", userSelect: "none",
        zIndex: "200",
        display: "none",   // hidden until first tick paints it
        border: "1px solid rgba(140, 200, 255, 0.18)",
    });
    document.body.appendChild(hud);
    // v825 — HUD format preference loaded from restored state; falls back to 24h
    let use24h = weatherSystem._hudFormat24h ?? true;
    hud.addEventListener("click", () => {
        use24h = !use24h;
        weatherSystem._hudFormat24h = use24h;
        _saveDayNight();    // persist immediately on toggle
    });
    let lastShown = 0;
    let _hudOff = false;   // v1974 — hard off switch the tick respects, so the retired top-right timer stays gone
    window.dayNight._tickHud = function() {
        if (_hudOff) return;   // v1974 — retired timer: never paint/reveal it
        const now = performance.now();
        if (now - lastShown < 250) return;     // throttle to ~4Hz
        lastShown = now;
        const t = weatherSystem.timeOfDay;
        const totalMin = Math.floor(t * 24 * 60);
        const hh = Math.floor(totalMin / 60);
        const mm = totalMin % 60;
        let timeStr;
        if (use24h) {
            timeStr = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
        } else {
            const ampm = hh < 12 ? "am" : "pm";
            const h12 = hh === 0 ? 12 : (hh > 12 ? hh - 12 : hh);
            timeStr = `${h12}:${String(mm).padStart(2, "0")}${ampm}`;
        }
        const weatherIcon = {
            clear: "☀", cloudy: "☁", rain: "🌧", snow: "❄", storm: "⛈", blizzard: "🌨",
        }[weatherSystem.state] || "·";
        const pausedTag = weatherSystem._paused ? " ⏸" : "";
        const pinTag = weatherSystem._pinned ? " 📌" : "";
        // v824 — show wind + temperature derived from current weather state
        const d = weatherSystem._derived || {};
        let extra = "";
        if (typeof d.temperature === "number") {
            const tStr = (d.temperature >= 0 ? "+" : "") + d.temperature.toFixed(0) + "°";
            const wStr = d.windSpeed > 0 ? ` · ${d.windSpeed.toFixed(0)}m/s` : "";
            extra = ` · ${tStr}${wStr}`;
        }
        hud.style.display = "";
        hud.textContent = `${timeStr} · ${weatherIcon} ${weatherSystem.state}${extra}${pausedTag}${pinTag}`;
    };
    // Allow hiding entirely
    window.dayNight.showHud = () => { _hudOff = false; hud.style.display = ""; };
    window.dayNight.hideHud = () => { _hudOff = true; hud.style.display = "none"; };
    try { window.dayNight.hideHud(); } catch {}   // v1579 retired the top-right timer; v1974 makes the hide stick (tick respects _hudOff)
})();

// v824 — F-key shortcuts for the day/night presets. F1 is reserved
// for the perf overlay; we use F2-F6. The browser swallows some
// F-keys (F11 fullscreen, F12 devtools) but F2-F6 are reliably
// available across Chrome/Firefox/Edge.
window.addEventListener("keydown", (e) => {
    if (!window.dayNight) return;
    // Allow typing in inputs without triggering shortcuts
    const ae = document.activeElement;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.isContentEditable)) return;
    let handled = true;
    if (e.code === "F2") window.dayNight.dawn();
    else if (e.code === "F3") window.dayNight.noon();
    else if (e.code === "F4") window.dayNight.dusk();
    else if (e.code === "F5") window.dayNight.midnight();
    else if (e.code === "F6") window.dayNight.toggle();
    else if (e.key === "?" && !e.repeat) window.dayNight.showHelp();
    else handled = false;
    if (handled) e.preventDefault();
});

// v825 — Keymap help dialog. Triggered by `?` key or window.dayNight.showHelp().
// Self-contained DOM overlay; ESC or click outside closes.
(function helpOverlay() {
    if (typeof document === "undefined") return;
    let overlay = null;
    window.dayNight.showHelp = () => {
        if (overlay) return;       // already open
        overlay = document.createElement("div");
        Object.assign(overlay.style, {
            position: "fixed", inset: "0",
            background: "rgba(0, 0, 0, 0.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: "2200", cursor: "pointer",
        });
        const dlg = document.createElement("div");
        Object.assign(dlg.style, {
            background: "rgba(18, 24, 36, 0.97)",
            border: "1px solid rgba(140, 200, 255, 0.3)",
            borderRadius: "8px", padding: "18px 22px",
            color: "#cde", fontSize: "12px",
            fontFamily: "monospace", lineHeight: "1.6",
            minWidth: "320px", maxWidth: "480px",
            cursor: "default",
        });
        dlg.addEventListener("click", (e) => e.stopPropagation());
        dlg.innerHTML = `
            <div style="font-size:14px;font-weight:600;color:#bfe;margin-bottom:10px">⌨ Keyboard Shortcuts</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">
                <div>
                    <div style="font-size:11px;color:#7af;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;border-bottom:1px solid #234;padding-bottom:3px">Day / Night</div>
                    <div style="display:grid;grid-template-columns:50px 1fr;gap:3px 10px">
                        <kbd style="text-align:right;color:#9cf">F2</kbd><span>Jump to dawn</span>
                        <kbd style="text-align:right;color:#9cf">F3</kbd><span>Jump to noon</span>
                        <kbd style="text-align:right;color:#9cf">F4</kbd><span>Jump to dusk</span>
                        <kbd style="text-align:right;color:#9cf">F5</kbd><span>Jump to midnight</span>
                        <kbd style="text-align:right;color:#9cf">F6</kbd><span>Pause / play time</span>
                    </div>
                </div>
                <div>
                    <div style="font-size:11px;color:#7af;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;border-bottom:1px solid #234;padding-bottom:3px">Diagnostics</div>
                    <div style="display:grid;grid-template-columns:50px 1fr;gap:3px 10px">
                        <kbd style="text-align:right;color:#9cf">F1</kbd><span>Perf overlay</span>
                        <kbd style="text-align:right;color:#9cf">\`</kbd><span>Perf overlay (alt)</span>
                        <kbd style="text-align:right;color:#9cf">?</kbd><span>Show this help</span>
                        <kbd style="text-align:right;color:#9cf">Esc</kbd><span>Close this help</span>
                    </div>
                </div>
                <div style="grid-column:1/-1">
                    <div style="font-size:11px;color:#7af;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;border-bottom:1px solid #234;padding-bottom:3px">Camera / Rig</div>
                    <div style="display:grid;grid-template-columns:70px 1fr 70px 1fr;gap:3px 10px">
                        <kbd style="text-align:right;color:#9cf">WASD</kbd><span>Move</span>
                        <kbd style="text-align:right;color:#9cf">Space</kbd><span>Up / fire</span>
                        <kbd style="text-align:right;color:#9cf">Shift</kbd><span>Down / strafe</span>
                        <kbd style="text-align:right;color:#9cf">Drag</kbd><span>Look around</span>
                        <kbd style="text-align:right;color:#9cf">Shift+LMB</kbd><span>Drag rig bones (rig editor)</span>
                        <kbd style="text-align:right;color:#9cf">Click HUD</kbd><span>Toggle 12/24h time</span>
                    </div>
                </div>
            </div>
            <div style="font-size:11px;color:#789;margin-top:14px;border-top:1px solid #234;padding-top:10px">
                Console: <code style="color:#cde">window.dayNight</code> · <code style="color:#cde">window.weather</code> · <code style="color:#cde">window.debugDraw</code> · <code style="color:#cde">window.worldLabels</code>
            </div>
            <div style="text-align:right;margin-top:14px">
                <button style="background:#345;color:#cde;border:1px solid #567;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:11px;font-family:inherit" id="dnHelpClose">Close (Esc)</button>
            </div>
        `;
        overlay.appendChild(dlg);
        const close = () => { try { document.body.removeChild(overlay); } catch {} overlay = null; };
        overlay.addEventListener("click", close);
        dlg.querySelector("#dnHelpClose").addEventListener("click", close);
        const esc = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                close();
                window.removeEventListener("keydown", esc, true);
            }
        };
        window.addEventListener("keydown", esc, true);
        document.body.appendChild(overlay);
    };
})();

// v824 — save/restore for timeOfDay + weather state. Uses localStorage
// (not the world IDB payload) because the values are small + structured
// and we want them to apply before the first weather tick. Saved every
// 10s + on beforeunload; restored synchronously during init below.
const DAYNIGHT_LS_KEY = "engine:dayNight:v1";
function _saveDayNight() {
    try {
        localStorage.setItem(DAYNIGHT_LS_KEY, JSON.stringify({
            timeOfDay:     weatherSystem.timeOfDay,
            state:         weatherSystem.state,
            stateAge:      weatherSystem._stateAge,
            paused:        !!weatherSystem._paused,
            pinned:        !!weatherSystem._pinned,
            cycleSeconds:  weatherSystem.cycleSeconds,
            lunarDay:      weatherSystem._lunarDay,      // v825 — lunar phase
            hudFormat24h:  weatherSystem._hudFormat24h ?? true,   // v825 — HUD pref
            savedAt:       Date.now(),
        }));
    } catch (e) { /* quota or unavailable — silent */ }
}
function _restoreDayNight() {
    try {
        const raw = localStorage.getItem(DAYNIGHT_LS_KEY);
        if (!raw) return false;
        const d = JSON.parse(raw);
        if (typeof d.timeOfDay === "number") weatherSystem.timeOfDay = d.timeOfDay;
        if (typeof d.state === "string")     weatherSystem.state = d.state;
        if (typeof d.stateAge === "number")  weatherSystem._stateAge = d.stateAge;
        if (typeof d.paused === "boolean")   weatherSystem._paused = d.paused;
        if (typeof d.pinned === "boolean")   weatherSystem._pinned = d.pinned;
        if (typeof d.cycleSeconds === "number") weatherSystem.cycleSeconds = d.cycleSeconds;
        if (typeof d.lunarDay === "number")  weatherSystem._lunarDay = d.lunarDay;     // v825
        if (typeof d.hudFormat24h === "boolean") weatherSystem._hudFormat24h = d.hudFormat24h;
        console.log(`[dayNight] restored: t=${weatherSystem.timeOfDay.toFixed(3)} state=${weatherSystem.state}${d.paused ? " ⏸" : ""}${d.pinned ? " 📌" : ""}`);
        return true;
    } catch (e) {
        console.warn("[dayNight] restore failed:", e?.message);
        return false;
    }
}
// Restore immediately (synchronous) — must happen before first tick
_restoreDayNight();
// Autosave every 10s + on unload + on tab-hidden (mobile-safe)
setInterval(_saveDayNight, 10_000);
window.addEventListener("beforeunload", _saveDayNight);
// v825 — visibilitychange handler. iOS/Android browsers sometimes skip
// beforeunload (tab swipe-close, app backgrounded). Save when the tab
// becomes hidden so mobile users don't lose their state.
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") _saveDayNight();
});
// Expose for manual control
window.dayNight.save    = _saveDayNight;
window.dayNight.restore = _restoreDayNight;
window.dayNight.clear   = () => { try { localStorage.removeItem(DAYNIGHT_LS_KEY); return "cleared"; } catch { return "failed"; } };
}

export function weather2({ _sfx, camera, ENGINE_VERSION, floatingDebris, initPhoneConnectQR, initRemoteControl, KIND_TO_ATTACK, main, renderBridge, vortexSystem, weatherSystem, world }) {
window.vortexSystem = vortexSystem;
const _vtx = (type) => { _sfx("ogre_breach", 0.5); return vortexSystem.spawn(Math.round(camera.position.x), Math.round(camera.position.z), type); };   // v531 — ominous roar
window.vortex = {
    tornado:    () => _vtx("tornado"),
    whirlpool:  () => _vtx("whirlpool"),
    waterspout: () => _vtx("waterspout"),
    cyclone:    () => _vtx("cyclone"),
    clear:      () => vortexSystem.clear(),
    count:      () => vortexSystem.count(),
};
// v520 — camera-relative kaiju summon for the phone Spawn tab (explicit coords
// so it doesn't need a civ to target).
window.summon = (kind = "sky") => { try { return main.kaijuManager.summon({ kind, x: Math.round(camera.position.x), y: 32, z: Math.round(camera.position.z) }); } catch (e) { console.warn("[summon]", e?.message); return null; } };
// v533 — kaiju react to real-world conditions: pick a kaiju kind that fits the
// current (real) weather + time of day (set by window.irl). Reuses window.summon.
window.kaijuWeather = {
    kindFor: () => {
        const state = (window.weatherSystem?.state) || "clear";
        let period = "day"; try { period = window.time?.period?.() || "day"; } catch {}
        const t = window.irl?.last?.temperatureC;
        if (typeof t === "number") { if (t >= 30) return "hell"; if (t <= 0) return "water"; }   // heat / ice override
        if (state === "storm") return "sky";
        if (state === "rain") return "water";
        if (state === "snow" || state === "blizzard") return "water";
        if (state === "cloudy") return "space";
        return (period === "night" || period === "dusk") ? "hell" : "sky";   // clear
    },
    describe: () => {
        const k = window.kaijuWeather.kindFor();
        const why = { sky: "clear / stormy skies", water: "rain & cold", space: "overcast", hell: "night or heat" };
        return { kind: k, reason: why[k] || "" };
    },
    summon: () => {
        const d = window.kaijuWeather.describe();
        try { window.kpop?.info?.("Weather kaiju", `conditions favour a ${d.kind} kaiju (${d.reason})`); } catch {}
        return window.summon(d.kind);
    },
    // v534 — spawn the weather-kind kaiju AND immediately fire its signature
    // ranged attack at the camera (storm-sky → lightning, rain/cold-water →
    // tidal wave, overcast-space → plasma, night/heat-hell → fireball). The
    // attack TYPES already exist (KAIJU_ATTACKS); this is the on-demand,
    // no-combat-needed demonstration that ties weather → kaiju → its attack.
    strike: () => {
        const d = window.kaijuWeather.describe();
        const k = window.summon(d.kind);
        if (!k) return null;
        const attackName = KIND_TO_ATTACK[d.kind] || "lightning";
        const yaw = camera.yaw || 0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
        const target = { x: camera.position.x + fx * 14, y: camera.position.y, z: camera.position.z + fz * 14 };
        setTimeout(() => { try { window.kaiju.fire(k.id, attackName, target); } catch (e) { console.warn("[weather strike]", e?.message); } }, 350);
        // v534 — real damage: the attack scorches terrain (crater/lava in its
        // execute path); this also harms civilians caught near the impact.
        setTimeout(() => {
            try {
                const civs = window.civManager?.getAll?.() || [];
                let hit = 0;
                for (const c of civs) { const p = c.position || c; const dx = (p.x ?? 1e9) - target.x, dz = (p.z ?? 1e9) - target.z; if (dx * dx + dz * dz <= 100) { c.applyDamage?.(60); hit++; } }
                if (hit) window.kpop?.info?.("Weather strike", `${hit} civ${hit !== 1 ? "s" : ""} caught in the blast`);
            } catch {}
        }, 500);
        try { window.kpop?.info?.("Weather strike", `${d.kind} kaiju → ${attackName} (${d.reason})`); } catch {}
        return { kind: d.kind, attack: attackName, id: k.id };
    },
};
console.log("[kaijuWeather] window.kaijuWeather.summon() — spawns a kaiju matched to the real-world weather (run window.irl.sync() first for live conditions)");

// v534 — procedural caves already generate at world-gen (_caveDensityAt 3D-noise
// tunnels, hidden below the surface). This makes them usable: find cavities,
// drop the camera into one to explore, and populate them with cave-dwellers
// (the cave/underground kaiju kinds — themed rock-spike / rad-pulse attackers).
window.caves = {
    find: ({ radius = 32, max = 12 } = {}) => {
        const cx = Math.round(camera.position.x), cz = Math.round(camera.position.z);
        const out = [];
        for (let dx = -radius; dx <= radius && out.length < max; dx += 3) {
            for (let dz = -radius; dz <= radius && out.length < max; dz += 3) {
                const x = cx + dx, z = cz + dz;
                if (!world.getChunk(x, z)) continue;
                let surf = 1; for (let y = 60; y >= 1; y--) { const v = world.voxelAt(x, y, z); if (v !== 0 && v !== 10 && v !== 11) { surf = y; break; } }
                for (let y = surf - 5; y >= 5; y--) {   // air pocket with a stone roof, below the surface
                    if (world.voxelAt(x, y, z) === 0 && world.voxelAt(x, y + 1, z) === 1 && world.voxelAt(x, y - 1, z) !== 0) { out.push({ x, y, z }); break; }
                }
            }
        }
        return out;
    },
    goto: () => {
        const c = window.caves.find({ radius: 44, max: 1 })[0];
        if (!c) { try { window.kpop?.info?.("Caves", "no cavern found nearby — try elsewhere"); } catch {} return null; }
        camera.position.x = c.x + 0.5; camera.position.y = c.y + 1; camera.position.z = c.z + 0.5;
        try { camera.setMode?.("observer"); } catch {}
        try { window.kpop?.info?.("Caves", `into a cavern @ ${c.x},${c.y},${c.z} — look around`); } catch {}
        return c;
    },
    populate: (n = 4) => {
        const spots = window.caves.find({ radius: 38, max: n });
        let spawned = 0;
        for (const c of spots) {
            const kind = Math.random() < 0.5 ? "cave" : "underground";
            try { main.kaijuManager.summon({ kind, x: c.x, y: c.y, z: c.z }); spawned++; } catch {}
        }
        try { window.kpop?.info?.("Cave dwellers", spawned ? `${spawned} stirred from the depths` : "no caverns nearby to populate"); } catch {}
        return spawned;
    },
};
console.log("[caves] window.caves.goto() drops into a nearby cavern · window.caves.populate(n) spawns cave-dwellers");
// v520 — the state the engine publishes to the phone control panel (3-way).
// Compact: demo + list, weather, fps, counts, camera, and a capped list of
// entity positions for the remote minimap.
window.engineSnapshot = () => {
    let ents = [];
    try {
        const all = renderBridge.getVisibleEntities?.() || [];
        for (const e of all) { if (e && e.x != null) { ents.push({ k: e.kind || "?", x: Math.round(e.x), z: Math.round(e.z) }); if (ents.length >= 140) break; } }
    } catch {}
    let demos = [];
    try { demos = main.DEMO_MODES.filter(d => d.id !== "dealer_choice").map(d => ({ id: d.id, label: d.label, play: d.autoplay !== false && typeof d.start === "function" })); } catch {}
    return {
        v: ENGINE_VERSION,
        demo: { id: main.demoManager?.current?.id, label: main.demoManager?.current?.label, paused: !!main.demoManager?._paused, stopped: !!main.demoManager?._stopped },
        demos,
        padControls: (() => { try { return main.demoManager.getPadControls(); } catch { return []; } })(),   // v1411 — active demo's remote controls
        weather: (typeof weatherSystem !== "undefined" ? weatherSystem.state : null),
        fps: window._perfStats?.fps ?? 0,
        counts: { kaiju: main.kaijuManager?.kaiju?.size ?? 0, floaters: floatingDebris?.count?.() ?? 0, vortices: vortexSystem?.count?.() ?? 0 },
        cam: { x: Math.round(camera.position.x), y: Math.round(camera.position.y), z: Math.round(camera.position.z), yaw: +((camera.yaw || 0).toFixed(2)) },
        ents,
        ai: (() => { try { const s = window.assetService?.status?.(); return s ? { enabled: s.enabled, inflight: s.inflight || [], active: s.active || 0, queued: s.queued || 0, done: s.done || 0, threeD: !!s.threeDEnabled, fails: s.threeDFails || 0, cooldownMs: s.cooldownLeftMs || 0, kagglePending: s.kagglePending || 0, kaggleWaiting: s.kaggleWaiting || [] } : null; } catch { return null; } })(),
        workers: (() => { try { const w = window.meshPP; const ps = w?.stats?.(); return { enabled: w?.enabled?.() ?? false, workers: ps?.workers ?? 0, pending: ps?.pending ?? 0, jobs: ps?.jobs ?? 0, failures: ps?.failures ?? 0, avgMs: ps ? +(ps.avgMs || 0).toFixed(1) : 0 }; } catch { return null; } })(),
        // v705 — Tamagotchi stats so the phone Listener tab can render
        // the same HUNGER / HAPPY / ENERGY donuts as the PC KPop LISTENER
        // panel. The Tamagotchi runs headless on PC (sim only) but the
        // values are kept fresh every tick.
        tama: (() => { try {
            const s = window._tamagotchi?.stats;
            return s ? { hunger: Math.round(s.hunger), happiness: Math.round(s.happiness), energy: Math.round(s.energy) } : null;
        } catch { return null; } })(),
        // v719 — CPU/GPU utilization for the phone's ENERGY gauge when
        // solar isn't available. CPU% derived from frame budget (16.67ms
        // = 60fps target); GPU% from gpuMemory snapshot's used/budget
        // ratio if it provides one.
        perf: (() => { try {
            const fps = window._perfStats?.fps || 0;
            const frameMs = window._perfStats?.frameMs || (fps > 0 ? 1000/fps : 0);
            // CPU% = clamp(0..100) of frameMs / 16.67. >16.67ms = at/over budget.
            const cpu = Math.min(100, Math.max(0, Math.round((frameMs / 16.67) * 100)));
            let gpu = 0;
            try {
                const g = window.gpuMemory?.snapshot?.();
                if (g && typeof g.usedBytes === "number" && typeof g.budgetBytes === "number" && g.budgetBytes > 0) {
                    gpu = Math.min(100, Math.round((g.usedBytes / g.budgetBytes) * 100));
                }
            } catch {}
            return { cpu, gpu, frameMs: Math.round(frameMs * 10) / 10 };
        } catch { return null; } })(),
        // v705 — single queue-depth number so the phone can drive a
        // multi-pulse heartbeat matching the PC HeartbeatAvatar.
        heartQueue: (() => { try {
            const ai = window.assetService?.status?.();
            const wp = window.meshPP?.stats?.();
            return ((ai?.queued || 0) + (ai?.kagglePending || 0) + (ai?.inflight?.length || 0) + (wp?.pending || 0));
        } catch { return 0; } })(),
        // v639 — external pipeline status (Kaggle queue + Gemini commentary).
        // Filled from the 15s background poller above; phone Monitor + PC HUD
        // surface this so "stuff sent out, waiting to return" is visible.
        kaggle: window._externalPipelineStatus?.kaggle || null,
        gemini: window._externalPipelineStatus?.gemini || null,
    };
};
try { initRemoteControl(); } catch (e) { console.warn("[remoteControl] init failed:", e?.message); }   // v519 — phone panel
try { initPhoneConnectQR(); } catch (e) { console.warn("[phoneQR] init failed:", e?.message); }   // v525 — scan-to-connect QR
}
