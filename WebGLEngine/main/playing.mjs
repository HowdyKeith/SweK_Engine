// WebGLEngine/main/playing.mjs -- 2026-12-30 -- OUT OF main.js: first person, terrain, export, the HUD, the dock.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function playing1({ camera, civEvents, cloudPeer, dayNightCycle, FpsStateSaver, hud, installAdsb, installArrivalLayers, installFpsSaveConsoleAPI, installOrbitPass, installPeerRadar, installPlaneMesh, installPresenceWire, installStt, installWake, installWled, kaijuManager, mountDockedGauges, mountPeerCameo, playerEnergy, renderer, visibility, waterField, weatherSystem, world }) {
const fpsStateSaver = new FpsStateSaver({ camera, playerEnergy, dayNightCycle });
installFpsSaveConsoleAPI(fpsStateSaver);
window.time = {
    set:    (h) => dayNightCycle.setHour(h),
    pause:  () => dayNightCycle.pause(),
    resume: () => dayNightCycle.resume(),
    speed:  (secsPerDay) => dayNightCycle.setSecondsPerDay(secsPerDay),
    hour:   () => dayNightCycle.getHour(),
    period: () => dayNightCycle.getPeriod(),
    stats:  () => dayNightCycle.getStats(),
    getHour: () => dayNightCycle.getHour(), getDarkness: () => Math.max(0, -weatherSystem.sunDir[1]),   // 0 by day, 1 at midnight: the aquarium and the ocean demo have always asked for these two, so their fish and plankton never glowed at night
};
// v532 — match the engine sky to your real-world location: the device clock
// sets time-of-day (the sun, via DayNightCycle), and Open-Meteo current
// weather sets the weather state. Geolocation (HTTPS + permission) is only
// needed for weather; daylight works from the device clock alone.
window.irl = {
    daylight: () => {
        const now = new Date();
        const h = now.getHours() + now.getMinutes() / 60;
        try { dayNightCycle.setHour(h); } catch {}
        return h;
    },
    // WMO weather code → engine weather state (clear/cloudy/rain/snow/storm)
    codeToState: (code) => {
        if (code == null) return "clear";
        if (code >= 95) return "storm";              // thunderstorm
        if (code >= 85) return "snow";               // snow showers
        if (code >= 80) return "rain";               // rain showers
        if (code >= 71 && code <= 77) return "snow"; // snowfall
        if (code >= 51 && code <= 67) return "rain"; // drizzle / rain
        if (code === 45 || code === 48) return "cloudy"; // fog
        if (code === 2 || code === 3) return "cloudy";   // partly cloudy / overcast
        return "clear";                              // 0,1
    },
    weather: async () => {
        if (typeof navigator === "undefined" || !navigator.geolocation) throw new Error("no geolocation");
        const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000, maximumAge: 600000 }));
        const { latitude, longitude } = pos.coords;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(3)}&longitude=${longitude.toFixed(3)}&current=temperature_2m,weather_code,cloud_cover`;
        const j = await (await fetch(url)).json();
        const code = j?.current?.weather_code;
        const state = window.irl.codeToState(code);
        try { weatherSystem.state = state; weatherSystem._stateAge = 0; } catch {}
        const out = { code, state, temperatureC: j?.current?.temperature_2m, cloud: j?.current?.cloud_cover, lat: +latitude.toFixed(2), lon: +longitude.toFixed(2) };
        window.irl.last = out;   // v533 — kaiju reactivity reads this
        return out;
    },
    sync: async () => {
        const h = window.irl.daylight();
        let w = null, err = null;
        try { w = await window.irl.weather(); } catch (e) { err = e?.message || "weather unavailable"; }
        const hh = String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.round((h % 1) * 60)).padStart(2, "0");
        const msg = `🌍 ${hh} local` + (w ? ` · ${w.state} · ${Math.round(w.temperatureC)}°C` : ` · weather: ${err}`);
        try { window.kpop?.info?.("Real-world sky", msg); } catch {}
        return { hour: h, weather: w, error: err };
    },
    // v1047 — 7-day forecast for the THE WEATHER panel. The bridge auto-detects
    // location via IP (no geolocation prompt) and pulls it from Open-Meteo.
    forecast: async () => { try { let _q = ""; try { const _m = window.engineLocation && window.engineLocation.manual && window.engineLocation.manual(); if (_m) _q = "?lat=" + _m.lat + "&lon=" + _m.lon; } catch {} return await (await fetch("/weather/forecast" + _q)).json(); } catch (e) { return { ok: false, error: e?.message }; } },
    // weather state -> the cloud-layer style that best matches it.
    stateToClouds: (state) => ({ clear: "off", cloudy: "stratocumulus", rain: "nimbostratus", snow: "stratus", storm: "cumulonimbus", fog: "stratus", mist: "stratus" }[state] || "off"),
    // v1454 — accurate cloud TYPE from the granular WMO weather_code + cloud-cover %.
    // Returns one of the cloudLayer types (or "off").
    codeToClouds: (code, cover) => {
        code = +code; const c = (cover == null ? null : +cover);
        if (code >= 95) return "cumulonimbus";                 // thunderstorm
        if (code >= 80 && code <= 82) return "cumulonimbus";   // rain showers (convective)
        if (code >= 85 && code <= 86) return "nimbostratus";   // snow showers
        if (code >= 71 && code <= 77) return "stratus";        // snowfall
        if (code >= 61 && code <= 67) return "nimbostratus";   // rain
        if (code >= 51 && code <= 57) return "nimbostratus";   // drizzle
        if (code === 45 || code === 48) return "stratus";      // fog
        if (code === 3) return (c != null && c >= 90) ? "stratus" : "stratocumulus";   // overcast
        if (code === 2) return "cumulus";                      // partly cloudy
        if (c != null && c >= 55) return "stratocumulus";      // clear/mainly-clear (0,1): let cover decide
        if (c != null && c >= 20) return "cumulus";
        if (c != null && c >= 8)  return "cirrus";
        return "off";
    },
    // Style the sky clouds (and weather state) from the bridge's current
    // condition — no permission prompt, runs off the IP-detected location.
    autoClouds: async (opts = {}) => {
        const f = (opts && opts.forecast) || await window.irl.forecast();
        if (!f || !f.ok || !f.current) return null;
        const state = window.irl.codeToState(f.current.code);
        const ct = window.irl.codeToClouds(f.current.code, f.current.cloud);
        try { if (ct === "off") window.clouds?.off?.(); else window.clouds?.set?.(ct); } catch {}
        try { weatherSystem.state = state; weatherSystem._stateAge = 0; } catch {}
        window.irl.last = { code: f.current.code, state, clouds: ct, tempF: f.current.tempF, cloud: f.current.cloud, pressure: f.current.pressure, place: f.place, lat: f.lat, lon: f.lon };
        return window.irl.last;
    },
    // v1454 — geocode a typed place ("Boston, MA" / "Tokyo") -> { lat, lon, name }.
    // Open-Meteo's geocoding API is CORS-open, so this runs client-side.
    geocode: async (query) => {
        const q = String(query || "").trim(); if (!q) return null;
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`;
        try { const j = await (await fetch(url)).json(); const r = j && j.results && j.results[0]; if (!r) return null; return { lat: r.latitude, lon: r.longitude, name: [r.name, r.admin1, r.country_code].filter(Boolean).join(", ") }; } catch (e) { return null; }
    },
};
console.log("[irl] window.irl.sync() — time-of-day from your clock + weather from Open-Meteo (location permission needed for weather)");
console.log("[DAY-NIGHT] time.set('night') · time.speed(60) for 1min cycle · time.pause()");
// v1096 — Real Terrain (Stage 2): voxelize real elevation + paint OSM streets,
// with the house at the origin (kaiju epicenter). Data = world/realTerrainData.js,
// voxelizer = world/realTerrainStamp.js (installs world._heightOverride + regenerate).
window.realTerrain = {
    last: null,
    // Demo options (persisted). raisedRoads = curb/causeway look; buildings = OSM 3D.
    opts: (() => { try { return Object.assign({ raisedRoads: false, buildings: true, water: true, source: "open-meteo", mapboxToken: "" }, JSON.parse(localStorage.getItem("voxelengine.realTerrainOpts") || "{}")); } catch { return { raisedRoads: false, buildings: true, water: true, source: "open-meteo", mapboxToken: "" }; } })(),
    setOpt(k, v) { this.opts[k] = v; try { localStorage.setItem("voxelengine.realTerrainOpts", JSON.stringify(this.opts)); } catch {} },
    preview: () => { try { window.open("/realterrain.html", "_blank"); } catch {} },
    /**
     * v4058 -- A CINEMATIC ARRIVAL ONTO THE REAL TERRAIN, from the same module the planet page flies.
     *
     * *** A FLAT WORLD IS A SPHERE WHOSE CENTRE IS FAR BELOW YOU, AND THE RIG NEEDED NO CHANGES FOR THAT. ***
     * orbitRig builds its frame from `target - center`, so putting the centre a long way straight down makes
     * the local up EXACTLY world +Y -- which is what a voxel world's up is. The whole descent, the seam
     * chaining and the settling orbit therefore come across from the planet unmodified; only the numbers are in
     * voxels instead of planet radii.
     *
     * And it is DRIVEN THROUGH rig/cameraCinematic.js rather than by a second per-frame loop in here: toClip()
     * turns the sequence into the exact keyframe clip that player already consumes, and main.js already ticks
     * it every frame (see the cameraCinematic.tick call in the render loop). v4057 built that bridge; this is
     * the first thing to walk across it, and it is why this method is short.
     *
     * The cloud deck is switched on so the descent passes THROUGH weather: TYPES.cumulus sits at altitude 135
     * in engine units, and the shot settles at 60 above the ground, so the flight crosses it on the way down.
     */
    async flyIn(o = {}) {
        const ground = Number.isFinite(+o.ground) ? +o.ground : 24;
        const [{ chainLegs, toClip }] = await Promise.all([import("../rig/cinematicShot.js")]);
        if (o.clouds !== false) { try { window.clouds?.set?.(o.clouds || "cumulus"); } catch {} }
        const target = [0, ground, 0];
        const center = [0, ground - 100000, 0];   // far below: makes the local up exactly +Y on a flat world
        const LAND_AZ = 0.9, SWEEP = 1.8, SETTLE = 60;
        // v4134 -- *** THE ARRIVAL NOW STARTS ABOVE THE AIRCRAFT, BECAUSE IT NEVER DID. ***
        // Keith: "we would fly into the satellite layer briefly, then see the adsblayer". Measured before
        // building anything: the old first leg starts at distance 4000 but pitch 0.05, and 4000*sin(0.05) is
        // an ALTITUDE OF 200 -- while adsbLayer puts a 40,000 ft airliner at world Y 190. So the "fly-in from
        // space" has always been a low flat approach that skims the top of the airliners; there was no height
        // for a satellite layer to be in. A 4s leg above them is added rather than the existing three being
        // retimed, because chainLegs DERIVES each seam and the three legs below are what the shot is known to
        // look like -- reshaping them to make room would have been changing the arrival to add to it.
        const legs = chainLegs([
            { shot: "dive", dur: 4, p: { center, target,
                from: { distance: 5200, pitch: 0.42, azimuth: -1.1, fov: 70, roll: 0 },
                to:   { distance: 4000, pitch: 0.05, azimuth: -0.6, fov: 62, roll: 0 } } },
            { shot: "dive", dur: 4, p: { center, target,
                from: { distance: 4000, pitch: 0.05, azimuth: -0.6, fov: 62, roll: 0 },
                to:   { distance: 600,  pitch: 0.22, azimuth: 0.0,  fov: 52, roll: 0 } } },
            { shot: "descent", dur: 8, p: {
                to: { distance: SETTLE, pitch: 0.85, azimuth: LAND_AZ, fov: 42, roll: 0 } } },
            { shot: "orbit", dur: 10, p: {
                to: { distance: SETTLE, pitch: 0.85, azimuth: LAND_AZ + SWEEP, fov: 42, roll: 0 } } },
        ]);
        const clip = toClip(legs, 30);
        if (window.cameraCinematic?.play) {
            window.cameraCinematic.play(clip, { loop: false, ease: "linear" });
            // v4134 -- WHAT YOU PASS THROUGH ON THE WAY DOWN. ui/arrivalLayers.js watches the camera's own
            // ALTITUDE rather than this clock, so the bands stay true if the legs above are ever retimed.
            // Opt out with flyIn({layers:false}); a tree without the layers installed simply does nothing.
            if (o.layers !== false) { try { window.arrivalLayers?.run?.(clip.duration); } catch {} }
            return { ok: true, duration: clip.duration, frames: clip.bones[0].frames.length };
        }
        return { error: "cameraCinematic not installed" };
    },
    async load(o = {}) {
        const lat = +o.lat, lon = +o.lon;
        if (!isFinite(lat) || !isFinite(lon)) throw new Error("realTerrain.load needs {lat, lon}");
        const sizeM = +o.sizeM || 2000, grid = +o.grid || 32;
        const wantBuildings = (o.buildings !== undefined) ? !!o.buildings : !!this.opts.buildings;
        const wantWater     = (o.water !== undefined) ? !!o.water : !!this.opts.water;
        const raisedRoads   = (o.raisedRoads !== undefined) ? !!o.raisedRoads : !!this.opts.raisedRoads;
        const source        = o.source || this.opts.source || "open-meteo";
        const mapboxToken   = o.mapboxToken || this.opts.mapboxToken || "";
        console.log(`[realTerrain] fetching ${grid}\u00d7${grid} @ ${lat.toFixed(4)},${lon.toFixed(4)} (${(sizeM/1000).toFixed(2)}km) buildings=${wantBuildings} raised=${raisedRoads}\u2026`);
        const { fetchRealTerrain } = await import("../world/realTerrainData.js");
        const { applyRealTerrain } = await import("../world/realTerrainStamp.js");
        const data = await fetchRealTerrain({ lat, lon, sizeM, grid, buildings: wantBuildings, water: wantWater, source, mapboxToken });
        window.realTerrain.last = data;
        window.realTerrain._lastCenter = { lat, lon, sizeM, grid, source };
        const summary = applyRealTerrain(world, data, { baseY: o.baseY, amp: o.amp, region: o.region, raisedRoads, metersPerVoxel: o.metersPerVoxel, maxBuildings: o.maxBuildings, maxBuildingVox: o.maxBuildingVox });
        try {
            // v4058 -- ARRIVE ON IT RATHER THAN BE TELEPORTED ONTO IT. This used to snap the camera to
            // (0, centerSurface+18, 0) and set a pitch: a cut, not an arrival, and the one moment the fetched
            // terrain has anything to show. flyIn() runs the same rig/cinematicShot.js machinery the planet
            // page uses. Opt out with load({fly:false}) and the old snap is exactly what you get.
            if (o.fly === false) {
                const y = (summary.centerSurface || 24) + 18;
                camera.position.x = 0; camera.position.z = 0; camera.position.y = y;
                if ("pitch" in camera) camera.pitch = -0.45;
            } else {
                await this.flyIn({ ground: summary.centerSurface || 24, clouds: o.clouds });
            }
        } catch {}
        try {
            const clip = summary.buildingsClipped > 0 ? ` (+${summary.buildingsClipped} clipped)` : "";
            window._toaster?.show?.({ title: "\\uD83C\\uDF0D Real terrain", msg: `${summary.roadsPainted} roads \u00b7 ${summary.buildingsPainted} buildings${clip} \u00b7 elev ${data.min.toFixed(0)}\u2013${data.max.toFixed(0)}m`, type: "system", duration: 4500 });
            if (summary.buildingsClipped > 0) window._toaster?.show?.({ title: "\\uD83C\\uDFD9 Buildings capped", msg: `${summary.buildingsTotal} found; drew ${summary.buildingsPainted}, skipped ${summary.buildingsClipped} (dense area). Raise via realTerrain.load({maxBuildings, maxBuildingVox}) or shrink the box.`, type: "warning", duration: 6500 });
        } catch {}
        return summary;
    },
    // v1454 — load real terrain for a TYPED place (geocodes via window.irl.geocode),
    // then matches the sky clouds to that location's live weather.
    async goTo(query, o = {}) {
        const g = await window.irl?.geocode?.(query);
        if (!g) { console.warn(`[realTerrain] couldn't find "${query}"`); try { window._toaster?.show?.({ title: "Location not found", msg: String(query), type: "warning", duration: 3500 }); } catch {} return null; }
        console.log(`[realTerrain] ${g.name} \u2192 ${g.lat.toFixed(4)},${g.lon.toFixed(4)}`);
        const summary = await window.realTerrain.load(Object.assign({ lat: g.lat, lon: g.lon }, o));
        try { const f = await (await fetch(`/weather/forecast?lat=${g.lat}&lon=${g.lon}`)).json(); if (f && f.ok) await window.irl.autoClouds({ forecast: f }); } catch {}
        return { place: g.name, lat: g.lat, lon: g.lon, summary };
    },
    here(o = {}) {
        if (typeof navigator === "undefined" || !navigator.geolocation) { console.warn("[realTerrain] no geolocation"); return; }
        console.log("[realTerrain] requesting your location\u2026");
        navigator.geolocation.getCurrentPosition(
            (p) => window.realTerrain.load(Object.assign({ lat: p.coords.latitude, lon: p.coords.longitude }, o)).catch((e) => console.warn("[realTerrain]", e.message)),
            (e) => console.warn("[realTerrain] location failed:", e.message),
            { timeout: 8000, maximumAge: 600000 }
        );
    },
    // Drop a kaiju on the house (world origin = epicenter), falling in from above.
    spawnKaiju(kind = "sky") {
        try { return kaijuManager.summon({ kind, x: 0, y: 32, z: 0 }); }
        catch (e) { console.warn("[realTerrain] spawnKaiju:", e?.message); return null; }
    },
    async clear() {
        const { clearRealTerrain } = await import("../world/realTerrainStamp.js");
        clearRealTerrain(world);
    },
    // --- Saved locations ---
    presets() { try { return JSON.parse(localStorage.getItem("voxelengine.realTerrainPresets") || "{}"); } catch { return {}; } },
    savePreset(name) {
        const c = this._lastCenter; if (!c) { console.warn("[realTerrain] nothing loaded yet"); return; }
        name = (name || `${c.lat.toFixed(4)},${c.lon.toFixed(4)}`).trim();
        const all = this.presets(); all[name] = c;
        try { localStorage.setItem("voxelengine.realTerrainPresets", JSON.stringify(all)); } catch {}
        console.log(`[realTerrain] saved preset "${name}"`); return name;
    },
    loadPreset(name) { const p = this.presets()[name]; if (!p) { console.warn("[realTerrain] no preset:", name); return; } return this.load(p); },
    delPreset(name) { const all = this.presets(); delete all[name]; try { localStorage.setItem("voxelengine.realTerrainPresets", JSON.stringify(all)); } catch {} },
    // --- Shareable link: open this URL and the Real Terrain demo loads this exact spot ---
    shareLink() {
        const c = this._lastCenter; if (!c) { console.warn("[realTerrain] nothing loaded yet"); return ""; }
        const u = `${location.origin}/?rtlat=${c.lat.toFixed(5)}&rtlon=${c.lon.toFixed(5)}&rtsize=${c.sizeM}&rtsrc=${c.source || "open-meteo"}`;
        try { navigator.clipboard?.writeText?.(u); console.log("[realTerrain] share link copied:", u); } catch { console.log("[realTerrain] share link:", u); }
        return u;
    },
    _fromUrl() {
        try {
            const q = new URLSearchParams(location.search);
            const lat = parseFloat(q.get("rtlat")), lon = parseFloat(q.get("rtlon"));
            if (!isFinite(lat) || !isFinite(lon)) return null;
            return { lat, lon, sizeM: +q.get("rtsize") || 2000, source: q.get("rtsrc") || undefined };
        } catch { return null; }
    },
    // Picked up from the preview page's "Send to engine" (shared localStorage).
    loadPending() {
        let p = this._fromUrl();
        if (!p) { try { const raw = localStorage.getItem("voxelengine.realTerrainPending"); if (raw) { p = JSON.parse(raw); localStorage.removeItem("voxelengine.realTerrainPending"); } } catch {} }
        if (p && isFinite(+p.lat) && isFinite(+p.lon)) { this.load(p).catch((e) => console.warn("[realTerrain]", e.message)); return true; }
        return false;
    },
    // Demo start hook: prefer a shared/pending location, else geolocation.
    autoStart() { if (!this.loadPending()) this.here(); },
};
console.log("[realTerrain] window.realTerrain.here() / .load({lat,lon,sizeM,grid,buildings,water,raisedRoads}) / .spawnKaiju() / .savePreset() / .shareLink() / .clear()");

// v4149 -- *** A SOURCE TREE, WALKED AS GROUND. *** Keith: "What about github into a terrain view? ... I have
// at times described my VBA programming as mountains of code. maybe 3 mountains." -- then, on seeing the first
// map, "data-storage as water" and "we have a fairly healthy biome selection".
//
// This object is short because it builds nothing new. ai-bridge/repoTerrainBridge.js counts the files,
// world/repoHeightfield.js turns that count into a heightfield, and then it is handed to the SAME
// applyRealTerrain() that voxelizes fetched elevation and the SAME flyIn() that arrives on it. A repo is just
// another place to stand.
window.repoTerrain = {
    last: null, lastField: null,
    // *** THE HTTP STATUS IS CONSULTED BEFORE THE BODY IS PARSED, ON BOTH OF THESE. *** They did not, and
    // tools/ship/boundaryLint-selfcheck.mjs counted them. The bridge answers 400 with a JSON body for a
    // refused directory, so the happy path looked fine -- but a route that is not mounted at all (an older
    // engine, a server started without the bridge) returns an HTML 404, and .json() on that throws
    // "Unexpected token <", which reads as a bug in this code rather than as a missing route.
    async _get(url, what) {
        const res = await fetch(url);
        let body = null;
        try { body = await res.json(); } catch { body = null; }
        // A JSON error body is the useful message; only fall back to the status when there is no body at all.
        if (!res.ok || !body || !body.ok) {
            throw new Error("repoterrain " + what + ": " + ((body && body.error) || ("HTTP " + res.status + " " + res.statusText)));
        }
        return body;
    },
    async roots() { return (await this._get("/repoterrain/roots", "roots")).roots || []; },
    async scan(dir) {
        return await this._get("/repoterrain/scan" + (dir ? "?dir=" + encodeURIComponent(dir) : ""), "scan");
    },
    /**
     * load({ dir, grid, massif, water, baseY, amp, fly })
     * baseY defaults BELOW WATER_LEVEL(8) on purpose: repoHeightfield leaves an unlaid margin around the
     * treemap, so the repository comes up as an ISLAND with a real coastline rather than filling the region
     * edge to edge. Peaks land near snowCap(44), which is why the biggest file in a tree gets a snow cap.
     */
    async load(o = {}) {
        const scan = await this.scan(o.dir);
        const { repoHeightfield } = await import("../world/repoHeightfield.js");
        const field = repoHeightfield(scan.entries, {
            grid: +o.grid || 128,
            massif: (o.massif !== undefined) ? +o.massif : undefined,
            water: o.water !== false,
        });
        this.last = scan; this.lastField = field;
        const { applyRealTerrain } = await import("../world/realTerrainStamp.js");
        const baseY = Number.isFinite(+o.baseY) ? +o.baseY : 4;
        const amp   = Number.isFinite(+o.amp)   ? +o.amp   : 46;
        const summary = applyRealTerrain(world, field, { baseY, amp, region: o.region });
        const top = field.peaks[0];
        console.log("[repoTerrain] " + scan.root + " -- " + field.stats.files + " files as land, " +
                    field.stats.lakeFiles + " as water; tallest " + (top ? top.path + " (" + top.lines + " lines)" : "(none)"));
        console.table && field.peaks.length && console.table(field.peaks.map((p) => ({ lines: p.lines, biome: p.biome, file: p.path })));
        try {
            if (o.fly === false) {
                const y = (summary.centerSurface || 24) + 18;
                camera.position.x = 0; camera.position.z = 0; camera.position.y = y;
                if ("pitch" in camera) camera.pitch = -0.45;
            } else {
                await window.realTerrain.flyIn({ ground: summary.centerSurface || 24, clouds: o.clouds });
            }
        } catch {}
        try {
            window._toaster?.show?.({ title: "🗻 " + (scan.root || "").split(/[\\/]/).pop(),
                msg: field.stats.files + " files · " + field.stats.lines.toLocaleString() + " lines · " +
                     field.stats.lakeFiles + " data lakes" + (top ? " · peak " + top.path.split("/").pop() : ""),
                type: "system", duration: 5000 });
        } catch {}
        return Object.assign({ root: scan.root, peaks: field.peaks, lakes: field.lakes }, summary, field.stats);
    },
    legend() { return this.lastField ? this.lastField.biomeLegend : null; },
    async clear() { const { clearRealTerrain } = await import("../world/realTerrainStamp.js"); clearRealTerrain(world); },
};
console.log("[repoTerrain] window.repoTerrain.load() -- this engine's own tree as terrain · .load({dir}) another repo · .roots() · .legend() · .clear()");

// v4280 -- *** A SONG AS TERRAIN, THROUGH THE SAME STAMPER, BECAUSE IT IS THE SAME OBJECT. ***
// world/songHeightfield.mjs returns exactly what repoHeightfield returns -- same thirteen keys, same types,
// water as { areas, ways } polygons -- so applyRealTerrain needs no song-specific branch and neither does
// the fly-in. That is the entire reason the round was worth doing: physics/fft.js had been bit-reproducible
// for a long time and had NO GEOMETRIC CONSUMER, while the consumer was sitting here the whole time.
//
// Rows are time (north to south is the song playing forward), columns are frequency (east is treble), height
// is magnitude in dB, and a passage quieter than silenceDb becomes a lake.
window.songTerrain = {
    lastField: null,
    /**
     * load({ url, samples, sampleRate, hz, seconds, grid, baseY, amp, fly })
     * With no arguments it flies over a rising sweep, the way repoTerrain.load() with no dir walks this
     * engine's own tree: something must happen when a button is pressed with nothing filled in.
     */
    async load(o = {}) {
        const S = await import("../world/songHeightfield.mjs");
        let samples = o.samples, sampleRate = +o.sampleRate || 8000, label = o.label || "";
        if (!samples && (o.url || o.file)) {
            // decodeAudioData is the browser's own decoder: whatever it can play, this can walk. v4298: a
            // File from a picker takes the same path as a URL -- the bytes differ in where they came from,
            // not in what they are, so there is one decoder here and not two.
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) throw new Error("songTerrain: no AudioContext, so nothing here can decode audio");
            const ctx = new Ctx();
            let bytes;
            if (o.file) { bytes = await o.file.arrayBuffer(); }
            else { const r = await fetch(o.url); if (!r.ok) throw new Error(`songTerrain fetch failed: ${r.status} ${o.url}`); bytes = await r.arrayBuffer(); }
            const buf = await ctx.decodeAudioData(bytes);
            samples = buf.getChannelData(0); sampleRate = buf.sampleRate;
            label = label || (o.file ? o.file.name : o.url.split("/").pop());
            try { ctx.close(); } catch {}
        }
        if (!samples && o.hz) { samples = S.tone(+o.hz, +o.seconds || 2, sampleRate); label = label || (o.hz + " Hz"); }
        if (!samples) { samples = S.sweep(200, 2000, 4, sampleRate); label = label || "a rising sweep"; }

        const field = S.songHeightfield(samples, { sampleRate, grid: +o.grid || 128 });
        if (!field) throw new Error("songTerrain: too short -- a frame is " +
            S.DEFAULTS.frameSize + " samples and the clip has " + samples.length);
        this.lastField = field;
        const { applyRealTerrain } = await import("../world/realTerrainStamp.js");
        const summary = applyRealTerrain(world, field, {
            baseY: Number.isFinite(+o.baseY) ? +o.baseY : 4,
            amp: Number.isFinite(+o.amp) ? +o.amp : 46, region: o.region });
        const st = field.stats;
        console.log("[songTerrain] " + (label || "audio") + " -- " + st.seconds.toFixed(1) + "s, " +
            st.frameCount + " frames x " + st.binCount + " bins, " + st.hzPerBin.toFixed(1) + " Hz per bin, " +
            st.waterCells + " silent cells as water");
        try {
            if (o.fly === false) { camera.position.x = 0; camera.position.z = 0;
                camera.position.y = (summary.centerSurface || 24) + 18;
                if ("pitch" in camera) camera.pitch = -0.45; }
            else await window.realTerrain.flyIn({ ground: summary.centerSurface || 24, clouds: o.clouds });
        } catch {}
        try {
            window._toaster?.show?.({ title: "🎵 " + (label || "song as terrain"),
                msg: st.seconds.toFixed(1) + "s · " + st.frameCount + " frames · " +
                     st.waterCells + " silent cells", type: "system", duration: 5000 });
        } catch {}
        return Object.assign({ label }, summary, st);
    },
    legend() { return this.lastField ? this.lastField.biomeLegend : null; },
    async clear() { const { clearRealTerrain } = await import("../world/realTerrainStamp.js"); clearRealTerrain(world); },
    /** v4302: the same song as a planet -- song-globe.html, with the url carried across if one was given. */
    globe(url) { return window.open("/song-globe.html" + (url ? "?song=" + encodeURIComponent(url) : ""), "_blank", "noopener"); },
};
console.log("[songTerrain] window.songTerrain.load() -- a rising sweep as terrain · .load({url}) any audio file · .load({hz}) one tone · .legend() · .clear() · .globe(url) the same song as a planet");

// v4298 -- *** THE ?terrain=1 DEEP LINK NEVER FIRED, AND THE GATE THAT WOULD HAVE SAID SO WAS WRITTEN THIS
// ROUND. *** v4267 hung it on window.addEventListener("load"). By the time this part of main.js runs the
// document's readyState is already "complete" -- the load event fired while the engine was still importing --
// so the listener waited for an event that had already happened, and the GitHub Terrain button on server.html
// booted a plain engine for thirty-one rounds. Nothing noticed because realTerrainFlyIn-selfcheck.mjs calls
// .load() itself rather than arriving by the link. The box3d demo at main.js:20422 had the right shape all
// along (check readyState first, listen only if it is not complete); this is that shape, shared by both links.
function afterBoot(fn, delayMs = 400) {
    if (document.readyState === "complete") setTimeout(fn, delayMs);
    else window.addEventListener("load", () => setTimeout(fn, delayMs));
}

// v4267 -- *** A DEEP LINK, BECAUSE UNTIL NOW THIS WAS CONSOLE-ONLY. *** repoTerrain has been able to turn a
// repository into walkable terrain since v4114 and the ONLY way to reach it was typing window.repoTerrain
// .load() at a console. server.html's big-button row is where this tree puts the things a person is meant to
// find, and a button cannot type into a console -- so ?terrain=1 does it on boot, the same shape as the
// ?go= demo-mode deep link at main.js:17519 rather than a second mechanism.
//
// The dir is passed through so ?terrain=/path/to/repo works, which is the whole point of .load({dir}).
try {
    const q = new URLSearchParams(location.search).get("terrain");
    if (q) {
        const opts = (q === "1" || q === "true") ? {} : { dir: q };
        // After boot: the world has to exist before terrain can be stamped into it.
        afterBoot(() => {
            window.repoTerrain.load(opts).catch((e) => console.warn("[repoTerrain] ?terrain= failed:", e && e.message));
        });
    }
} catch {}

// v4298 -- *** THE SONG BUTTON, AND WHY IT CANNOT SIMPLY OPEN A FILE DIALOG. *** songTerrain has walked a
// song since v4280 and, like repoTerrain before v4267, was console-only. ?song=1 is its deep link, the same
// shape as ?terrain=1. But "a big button that turns an audio file into terrain" wants a LOCAL file, and a
// file picker opens only from a user gesture -- a page cannot click <input type=file> for itself on boot,
// and the browser is right to refuse. So the deep link does two things: it flies the rising sweep at once,
// because something must happen when the button is pressed with nothing filled in, and it puts a small
// chooser on screen whose click IS the gesture. ?song=<url> skips the sweep and walks that file instead.
try {
    const q = new URLSearchParams(location.search).get("song");
    if (q) {
        const wantsSweep = (q === "1" || q === "true");
        afterBoot(() => {
            import("../ui/askedFile.mjs").then((m) => window.songTerrain.load(wantsSweep ? {} : { url: m.askedFile(q) }))   // 2026-12-27: a link may name a file, not a door of the bridge
                .catch((e) => console.warn("[songTerrain] ?song= failed:", e && e.message));
            window.songTerrain.chooser();
        });
    }
} catch {}

/** The on-screen chooser: one file input, one label, drop target. Idempotent -- a second call focuses it. */
window.songTerrain.chooser = function () {
    let box = document.getElementById("songChooser");
    if (box) { box.querySelector("input")?.focus(); return box; }
    box = document.createElement("label");
    box.id = "songChooser";
    box.title = "Choose an audio file on this machine and walk it as terrain. Rows are time, columns are frequency, height is loudness, silence is water.";
    box.style.cssText = "position:fixed;right:16px;top:16px;z-index:9000;padding:10px 14px;border-radius:10px;" +
        "background:#12230f;color:#8effc4;border:1px solid #2a5a3a;font:13px system-ui,sans-serif;cursor:pointer;" +
        "box-shadow:0 2px 12px #0008;user-select:none;";
    box.innerHTML = '&#127925; Choose a song to walk&hellip; <input type="file" accept="audio/*" style="display:none">';
    const input = box.querySelector("input");
    const walk = (file) => {
        if (!file) return;
        box.firstChild.textContent = "\u{1F3B5} " + file.name + " \u2014 decoding\u2026 ";
        window.songTerrain.load({ file })
            .then(() => { box.firstChild.textContent = "\u{1F3B5} " + file.name + " \u2014 choose another\u2026 "; })
            .catch((e) => { box.firstChild.textContent = "\u{1F3B5} could not walk " + file.name + ": " + (e && e.message) + " "; });
    };
    input.addEventListener("change", () => walk(input.files && input.files[0]));
    // Dropping a file on the chooser is the second gesture that works without a dialog.
    box.addEventListener("dragover", (e) => { e.preventDefault(); box.style.borderColor = "#8effc4"; });
    box.addEventListener("dragleave", () => { box.style.borderColor = "#2a5a3a"; });
    box.addEventListener("drop", (e) => { e.preventDefault(); box.style.borderColor = "#2a5a3a";
        walk(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); });
    document.body.appendChild(box);
    return box;
};

// v4301 -- *** TWO CONSOLE HANDLES FOR THE ROUND'S TWO IDEAS. *** Both are pure modules with gates; these are
// the doors a person reaches them by. window.rangefinder.ping() plays a 17.5-20.5 kHz chirp and reports the
// echoes it hears in metres (audio/rangefinder.mjs, idea from ruvnet/batvu). window.qrChannel.show(bytes)
// puts the frames of a payload on screen, one symbol at a time, for a camera on another device to read
// (ui/qrChannel.mjs, idea from ruvnet/rvQR) -- the camera half is not in this tree, and the handle says so.
window.rangefinder = {
    live: null, last: null,
    /** ping({ listenSeconds, f0, f1, gain }) -> { detections: [{ metres, snrDb }], blindMetres, ... } */
    async ping(o = {}) {
        const { LiveRangefinder } = await import("../audio/rangefinderLive.mjs");
        if (!this.live) { this.live = new LiveRangefinder(); await this.live.open(); }
        this.last = await this.live.ping(o);
        const d = this.last.detections;
        console.log("[rangefinder] " + (d.length ? d.map((x) => x.metres.toFixed(2) + " m (" + x.snrDb.toFixed(0) + " dB)").join(", ") : "no echo") +
            " -- blind under " + (this.last.maxMetres ? (this.last.blindMetres || 0.94).toFixed(2) : "?") + " m, listening to " + this.last.maxMetres.toFixed(1) + " m");
        return this.last;
    },
    close() { try { this.live?.close(); } catch {} this.live = null; },
};
window.qrChannel = {
    /** show(bytes|string, { version, ec, fps, chunkBytes, size }) -> stops the previous show; returns { total, stop } */
    async show(payload, o = {}) {
        const C = await import("../ui/qrChannel.mjs");
        this.stop();
        const P = await C.payloadToMatrices(payload, o);
        const size = o.size || 420, box = document.createElement("div");
        box.id = "qrChannelShow";
        box.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9000;background:#fff;padding:16px;border-radius:12px;box-shadow:0 4px 24px #000a;text-align:center;font:12px system-ui,sans-serif;color:#222";
        const cv = document.createElement("canvas"); cv.width = size; cv.height = size; box.appendChild(cv);
        const cap = document.createElement("div"); box.appendChild(cap);
        document.body.appendChild(box);
        const ctx = cv.getContext("2d"); let i = 0;
        const draw = () => {
            const m = P.matrices[i % P.total], cell = size / (m.n + 8);
            ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, size, size); ctx.fillStyle = "#000";
            for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.isDark(r, c)) ctx.fillRect(Math.floor((c + 4) * cell), Math.floor((r + 4) * cell), Math.ceil(cell), Math.ceil(cell));
            cap.textContent = "frame " + (i % P.total) + " of " + P.total + " -- " + P.length + " bytes, v" + P.version + "-" + P.ec + " -- click to stop";
            i++;
        };
        draw();
        this._timer = setInterval(draw, 1000 / (o.fps || C.DEFAULTS.fps));
        box.onclick = () => this.stop();
        console.log("[qrChannel] showing " + P.total + " frames, " + P.length + " bytes, id " + P.id + " -- a camera on another device reads them; that half is not in this tree yet");
        return { total: P.total, id: P.id, stop: () => this.stop() };
    },
    stop() { if (this._timer) clearInterval(this._timer); this._timer = null; document.getElementById("qrChannelShow")?.remove(); },
};
console.log("[rangefinder] window.rangefinder.ping() -- a chirp out, the echoes back in metres · [qrChannel] window.qrChannel.show(bytes) -- a payload as animated QR frames");

// v4156 -- *** THE RETURN LEG. *** ui/assetVoxelizer.js has turned a GLB into voxels since v1391 and nothing
// went the other way: the tree vendors three's GLTFExporter, and its only caller (tools/krbn/riggedExport.js)
// is skeleton-specific. So there was no way to get the stamped world OUT -- neither the fetched real terrain
// nor, since v4149, a repository rendered as ground.
//
// It writes the container by hand rather than through GLTFExporter because THE VOXEL WORLD IS NOT A three.js
// SCENE (render/voxelrenderer.js is raw WebGL), so there would be nothing to traverse; see
// tools/export/voxelGlb.mjs. The upshot is that the export path runs in node and is gated without a browser.
window.swekExport = {
    /** Bytes + stats without downloading anything -- so a caller can look before it leaps. */
    async build(o = {}) {
        const { exportWorldGlb } = await import("../world/worldGlbExport.js");
        return exportWorldGlb(world, o);
    },
    /**
     * Export the loaded world as a .glb and save it.
     * swekExport.glb()                    -- everything currently loaded
     * swekExport.glb({ skipWater: false }) -- keep the water surface
     */
    async glb(o = {}) {
        const r = await this.build(o);
        if (!r.ok) { console.warn("[swekExport]", r.error); try { window._toaster?.show?.({ title: "Nothing to export", msg: r.error, type: "warning", duration: 4000 }); } catch {} return r; }
        const name = (o.name || "swek-world") + ".glb";
        try {
            const blob = new Blob([r.bytes], { type: "model/gltf-binary" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = name; a.style.display = "none";
            document.body.appendChild(a); a.click(); a.remove();
            // REVOKED ON A TIMER, NOT IMMEDIATELY: revoking in the same tick can cancel the download in
            // Chromium before it has read the blob, which reads as "the button does nothing".
            setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 10000);
        } catch (e) { console.warn("[swekExport] save failed:", e?.message || e); return { ok: false, error: String(e?.message || e) }; }
        const mb = (r.bytes.length / 1048576).toFixed(2);
        console.log("[swekExport] " + name + " -- " + r.stats.triangles.toLocaleString() + " triangles, " + mb + " MB");
        try { window._toaster?.show?.({ title: "📦 " + name, msg: r.stats.triangles.toLocaleString() + " triangles · " + mb + " MB · " + r.stats.meshes + " meshes", type: "system", duration: 5000 }); } catch {}
        return { ok: true, name, stats: r.stats };
    },

    // 2026-11-27 -- *** THE SAME WORLD AS A .usdz, SO AN iPHONE OPENS IT IN AR QUICK LOOK *** (tools/export/usdz.mjs; Keith: "lets do 1 through 6",
    // 6 being USDZ export). The very meshes .glb() writes; their per-vertex palette becomes one material per colour, because Quick Look shows no
    // vertex colours. swekExport.usdz() -- everything loaded; swekExport.usdz({ name: "harbour" })
    async usdz(o = {}) {
        const [{ worldMeshes }, { meshesToUsdz }] = await Promise.all([import("../world/worldGlbExport.js"), import("../tools/export/usdz.mjs")]);
        const meshes = worldMeshes(world, o);
        if (!meshes.length) { const error = "nothing to export -- no loaded chunk produced any geometry"; console.warn("[swekExport]", error); return { ok: false, error }; }
        const r = meshesToUsdz(meshes, { name: o.name || "SweK_world" }), name = (o.name || "swek-world") + ".usdz";
        try {
            const url = URL.createObjectURL(new Blob([r.bytes], { type: "model/vnd.usdz+zip" })), a = document.createElement("a");
            a.href = url; a.download = name; a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 10000);   // on a timer, as .glb() does
        } catch (e) { console.warn("[swekExport] save failed:", e?.message || e); return { ok: false, error: String(e?.message || e) }; }
        console.log("[swekExport] " + name + " -- " + r.stats.triangles.toLocaleString() + " triangles, " + r.stats.materials + " colours, " + (r.bytes.length / 1048576).toFixed(2) + " MB");
        return { ok: true, name, stats: r.stats };
    },

    // v4176 -- *** THE SAME WORLD, BUT AS A SCENE: WHERE YOU WERE STANDING AND WHAT THE AIR LOOKED LIKE. ***
    // .glb() above answers "give me this world as a model" -- correct for Blender or a printer, and useless
    // on a TV across the room, where the file lands and the viewer has no idea which way to face in a world
    // that may be a kilometre across. A model has no viewpoint; a scene does.
    //
    // WHAT IS BAKED AND WHAT IS DESCRIBED. Geometry travels as triangles. Sun, fog, hour and water level are
    // shader uniforms here, not meshes -- so they travel as the SAME NUMBERS this frame used, in the file's
    // scene.extras, and the far end applies them. Grass, water and particles are not exported at all, and
    // saying so plainly is better than shipping a flattened guess at them.
    async scene(o = {}) {
        const { exportSceneGlb } = await import("../world/worldGlbExport.js");
        // The forward vector, derived the way the rest of this file derives it (see the rig-showcase code):
        // fx = sin(yaw)cos(pitch), fy = sin(pitch), fz = -cos(yaw)cos(pitch). At yaw = pitch = 0 that is
        // (0, 0, -1), which is ALSO the direction a glTF camera looks by default -- so the two conventions
        // already agree and nothing here has to rotate anything. Stated because a silent axis mismatch is how
        // an export arrives on its side with nobody able to say why.
        const cy = Math.cos(camera.yaw), sy = Math.sin(camera.yaw);
        const cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
        const cam = { position: [camera.position.x, camera.position.y, camera.position.z],
                      forward: [sy * cp, sp, -cy * cp], yfov: 0.96, znear: 0.1,
                      zfar: Math.max(200, (renderer.fogFar || 400) * 2) };
        const sun = renderer.sunDir || null;
        const fog = renderer.fogColor || null;
        const env = {
            sunDir:   sun ? [sun[0] ?? sun.x, sun[1] ?? sun.y, sun[2] ?? sun.z] : undefined,
            fogColor: fog ? [fog[0] ?? fog.r, fog[1] ?? fog.g, fog[2] ?? fog.b] : undefined,
            fogNear:  renderer.fogNear, fogFar: renderer.fogFar,
            hour:     (() => { try { return window.dayNight?.hour?.() ?? window.time?.hour?.(); } catch { return undefined; } })(),
            waterLevel: (() => { try { return waterField?.baseLevel; } catch { return undefined; } })(),
            weather:  (() => { try { return weatherSystem?.state; } catch { return undefined; } })(),
        };
        const r = exportSceneGlb(world, { ...o, camera: cam, environment: env });
        if (!r.ok) { console.warn("[swekExport]", r.error); return r; }
        if (o.build) return r;                       // bytes + stats, no download
        // 2026-11-28 -- swekExport.scene({ usdz: true }): the same scene as a .usdz for AR Quick Look (tools/export/usdz.mjs glbToUsdz: every prop placement's transform
        // baked in; the camera and the environment recipe are left out -- Quick Look places its own camera and has no fog or sun to set)
        if (o.usdz) {
            const { glbToUsdz } = await import("../tools/export/usdz.mjs"), u = glbToUsdz(r.bytes, { name: o.name || "SweK_scene" }), uname = (o.name || "swek-scene") + ".usdz";
            try { const url = URL.createObjectURL(new Blob([u.bytes], { type: "model/vnd.usdz+zip" })), a = document.createElement("a"); a.href = url; a.download = uname; a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 10000); }
            catch (e) { console.warn("[swekExport] save failed:", e?.message || e); return { ok: false, error: String(e?.message || e) }; }
            console.log("[swekExport] " + uname + " -- " + u.stats.triangles.toLocaleString() + " triangles, " + u.stats.materials + " colours" + (u.skipped.length ? "; left out: " + u.skipped.join("; ") : ""));
            return { ok: true, name: uname, stats: u.stats, skipped: u.skipped };
        }
        const name = (o.name || "swek-scene") + ".glb";
        try {
            const blob = new Blob([r.bytes], { type: "model/gltf-binary" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = name; a.style.display = "none";
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 10000);
        } catch (e) { console.warn("[swekExport] save failed:", e?.message || e); return { ok: false, error: String(e?.message || e) }; }
        const mb = (r.bytes.length / 1048576).toFixed(2);
        console.log("[swekExport] " + name + " -- " + r.stats.triangles.toLocaleString() + " triangles, " + mb +
                    " MB, camera " + (r.stats.hasCamera ? "included" : "absent") + ". Open it on the TV at /scene-view.html");
        try { window._toaster?.show?.({ title: "📺 " + name, msg: r.stats.triangles.toLocaleString() + " triangles · " + mb + " MB · open /scene-view.html on the TV", type: "system", duration: 6000 }); } catch {}
        return { ok: true, name, stats: r.stats };
    },
};
console.log("[swekExport] window.swekExport.glb() -- the loaded world (real terrain OR a repo) as a .glb · .build() for the stats only");
console.log("[swekExport] window.swekExport.scene() -- the same world PLUS your viewpoint and the sky's numbers, for /scene-view.html on a phone or TV");

// v4157 -- *** RESKIN A RIGGED MODEL AND EXPORT IT, KEEPING EVERY BONE AND EVERY CLIP. ***
// Keith: "i would have thought a penciled robot expressive would have the same skin dimensions as the original.
// sort of just paste the new skin over the old skin and it still has the same joints etc." He is right, and the
// asset is why it looked otherwise: RobotExpressive.glb has 7,214 vertices, 14 clips and NO UVs AND NO TEXTURE
// (measured), so there is no image to swap. COLOR_0 needs no UVs, which is what makes route 1 below his idea,
// working. See tools/export/reskin.js.
window.swekReskin = {
    _paths: { model: "/GPU_Assets/RobotExpressive.glb" },
    /** Load a rigged .glb through three, the way krbn-rigged.html does. */
    async _load(url) {
        const [{ GLTFLoader }, T] = await Promise.all([
            import("../vendor/three/jsm/loaders/GLTFLoader.js"), import("three")]);
        const res = await fetch(url);
        if (!res.ok) throw new Error("could not fetch " + url + " -- HTTP " + res.status);
        const buf = await res.arrayBuffer();
        const gltf = await new Promise((ok, no) => new GLTFLoader().parse(buf, "", ok, no));
        return { THREE: T, gltf, buf };
    },
    /**
     * *** ROUTE 1 -- VERTEX COLOURS. *** Same vertices, same joints, same weights, same clips; only COLOR_0 is
     * new. No UVs needed, and none of riggedExport's four-influence machinery is even reached.
     */
    async colour(o = {}) {
        const url = o.url || this._paths.model;
        const { THREE, gltf, buf } = await this._load(url);
        const [{ vertexColourReskin }, { GLBParser }, { exportReskinnedGLB }] = await Promise.all([
            import("../tools/export/reskin.js"), import("../gpu/GLBParser.js"),
            import("../tools/krbn/riggedExport.js")]);
        const parsed = await GLBParser.parse(buf, { postProcess: false });
        const r = vertexColourReskin(parsed, o);
        // Attach COLOR_0 to the model's OWN skinned meshes rather than building new geometry -- that is the
        // whole point of this route, and it is why nothing here touches the skeleton.
        let painted = 0, off = 0;
        gltf.scene.traverse((n) => {
            if (!n.isMesh || !n.geometry) return;
            const c = n.geometry.attributes.position.count;
            const slice = r.colors.subarray(off * 3, (off + c) * 3);
            if (slice.length === c * 3) { n.geometry.setAttribute("color", new THREE.BufferAttribute(slice.slice(), 3)); painted++; }
            if (n.material) { n.material = n.material.clone(); n.material.vertexColors = true; }
            off += c;
        });
        const { GLTFExporter } = await import("../vendor/three/jsm/exporters/GLTFExporter.js");
        const glb = await new Promise((ok, no) => new GLTFExporter().parse(gltf.scene, ok, no,
            { binary: true, animations: gltf.animations || [], includeCustomExtensions: false }));
        this._save(glb, o.name || "reskin-colour");
        console.log("[swekReskin] colour:", r.stats.vertices, "vertices,", r.stats.levelsUsed + "/" + r.stats.levels,
                    "ramp levels, painted", painted, "meshes");
        return { ok: true, stats: r.stats, meshesPainted: painted };
    },
    /**
     * *** ROUTE 2 -- ASCII GLYPH QUADS. *** New geometry, so it DOES pay the four-influence cost -- through
     * riggedExport's own blendInfluences, not a second copy. Each quad sits in the surface's tangent plane and
     * carries the glyph its shade picks off asciify's ramp.
     */
    async glyphs(o = {}) {
        const url = o.url || this._paths.model;
        const { THREE, gltf, buf } = await this._load(url);
        const [{ surfaceSamples, buildGlyphQuads }, { GLBParser }, rex] = await Promise.all([
            import("../tools/export/reskin.js"), import("../gpu/GLBParser.js"),
            import("../tools/krbn/riggedExport.js")]);
        const parsed = await GLBParser.parse(buf, { postProcess: false });
        const samples = surfaceSamples(parsed.positions, parsed.indices, { count: +o.count || 4000, seed: +o.seed || 1337 });
        const g = buildGlyphQuads(parsed, samples, rex.blendInfluences, o);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(g.positions, 3));
        geo.setAttribute("uv", new THREE.BufferAttribute(g.uvs, 2));
        geo.setAttribute("skinIndex", new THREE.BufferAttribute(g.joints, 4));
        geo.setAttribute("skinWeight", new THREE.BufferAttribute(g.weights, 4));
        geo.setIndex(new THREE.BufferAttribute(g.indices, 1));
        const mat = new THREE.MeshBasicMaterial({ map: this._atlas(THREE, o), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
        const { GLTFExporter } = await import("../vendor/three/jsm/exporters/GLTFExporter.js");
        const glb = await rex.exportReskinnedGLB(THREE, GLTFExporter, gltf, geo,
            { sceneName: "ascii-reskin", meshName: "ascii-glyphs", material: mat });
        this._save(glb, o.name || "reskin-ascii");
        console.log("[swekReskin] glyphs:", g.stats.quads, "quads,", g.stats.triangles, "triangles");
        return { ok: true, stats: g.stats };
    },
    /**
     * The glyph atlas: one row of cells, one character each, drawn with a canvas. IT LIVES HERE AND NOT IN
     * tools/export/reskin.js ON PURPOSE -- that module stays pure so the gate can run every number in node,
     * and a canvas is the one thing it could not have.
     */
    _atlas(THREE, o = {}) {
        const RAMP = o.ramp || " .:-=+*#%@";
        const cell = +o.cellPx || 96, cv = document.createElement("canvas");
        cv.width = cell * RAMP.length; cv.height = cell;
        const g = cv.getContext("2d");
        g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height);   // black = transparent under alphaTest
        g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
        g.font = Math.round(cell * 0.8) + "px ui-monospace, Menlo, Consolas, monospace";
        for (let i = 0; i < RAMP.length; i++) g.fillText(RAMP[i], i * cell + cell / 2, cell / 2);
        const t = new THREE.CanvasTexture(cv);
        t.flipY = false;                 // glTF's UV origin is top-left; three's default flip would invert every glyph
        return t;
    },
    _save(buf, base) {
        try {
            const blob = new Blob([buf], { type: "model/gltf-binary" });
            const url = URL.createObjectURL(blob), a = document.createElement("a");
            a.href = url; a.download = base + ".glb"; a.style.display = "none";
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 10000);
        } catch (e) { console.warn("[swekReskin] save failed:", e?.message || e); }
    },
};
console.log("[swekReskin] window.swekReskin.colour() -- pencil shading as vertex colours (no UVs needed) · .glyphs() -- ASCII quads pinned to the surface · both keep the skeleton and all 14 clips");

// v1112 — shared location resolver. Prefers Real Terrain (the spot you're
// looking at), then a shared link, then a saved preset / last opts, then the
// browser's geolocation. Used by location-aware features like ADS-B aircraft.
window.engineLocation = {
    _cacheKey: "voxelengine.lastLocation",
    cached() { try { const j = JSON.parse(localStorage.getItem(this._cacheKey) || "null"); return (j && isFinite(j.lat) && isFinite(j.lon)) ? j : null; } catch { return null; } },
    _save(loc) { try { localStorage.setItem(this._cacheKey, JSON.stringify({ lat: loc.lat, lon: loc.lon, source: loc.source, at: Date.now() })); } catch {} return loc; },
    // v1588 — a manually pinned lat/lon (paste "41.7315, -71.4008" from Google Maps). Wins over every
    // auto source for weather / NEXRAD radar / live aircraft, and sidesteps the browser's "secure
    // origins only" geolocation block on an http:// LAN page.
    _manualKey: "voxelengine.manualLocation",
    manual() { try { const m = JSON.parse(localStorage.getItem(this._manualKey) || "null"); return (m && isFinite(m.lat) && isFinite(m.lon)) ? { lat: m.lat, lon: m.lon, source: "manual" } : null; } catch { return null; } },
    setManual(lat, lon) {
        if (typeof lat === "string" && (lon === undefined || lon === null)) { const m = lat.match(/(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)/); if (!m) throw new Error('paste as "lat, lon" e.g. 41.7315, -71.4008'); lat = +m[1]; lon = +m[2]; }
        lat = +lat; lon = +lon;
        if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error("lat must be -90..90, lon -180..180");
        try { localStorage.setItem(this._manualKey, JSON.stringify({ lat, lon, at: Date.now() })); } catch {}
        // v1589 — one pin drives everything: also feed the STATUS-panel live weather (wxLat/wxLon) and refresh it.
        try { localStorage.setItem("voxelengine.wxLat", String(lat)); localStorage.setItem("voxelengine.wxLon", String(lon)); if (window._hud && window._hud._fetchLiveWx) window._hud._fetchLiveWx(); } catch {}
        return this._save({ lat, lon, source: "manual" });
    },
    clearManual() { try { localStorage.removeItem(this._manualKey); } catch {} },
    async get({ allowGeo = true } = {}) {
        const _man = this.manual(); if (_man) return this._save(_man);   // v1588 — explicit pin wins
        const rt = window.realTerrain;
        if (rt && rt._lastCenter && isFinite(rt._lastCenter.lat)) return this._save({ lat: rt._lastCenter.lat, lon: rt._lastCenter.lon, source: "real terrain (loaded)" });
        try { const u = rt && rt._fromUrl && rt._fromUrl(); if (u && isFinite(u.lat)) return this._save({ lat: u.lat, lon: u.lon, source: "shared link" }); } catch {}
        try { const ps = (rt && rt.presets && rt.presets()) || {}; const keys = Object.keys(ps); const k = keys.find(x => /home/i.test(x)) || keys[0]; if (k && isFinite(ps[k].lat)) return this._save({ lat: ps[k].lat, lon: ps[k].lon, source: `real terrain preset '${k}'` }); } catch {}
        try { const o = JSON.parse(localStorage.getItem("voxelengine.realTerrainOpts") || "null"); if (o && isFinite(o.lat) && isFinite(o.lon)) return this._save({ lat: o.lat, lon: o.lon, source: "real terrain (last opts)" }); } catch {}
        const c = this.cached(); if (c) return c;
        if (allowGeo && navigator.geolocation) {
            return await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(
                    (p) => resolve(this._save({ lat: p.coords.latitude, lon: p.coords.longitude, source: "geolocation" })),
                    (e) => reject(new Error("geolocation: " + (e && e.message || e))),
                    { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
                );
            });
        }
        throw new Error("no location available (load Real Terrain or allow geolocation)");
    },
};
console.log("[engineLocation] window.engineLocation.get() -> {lat,lon,source} (manual pin first, then Real Terrain, then geolocation) - pin one: engineLocation.setManual('41.7315, -71.4008')");
try { installPlaneMesh(); } catch (e) { console.warn("[planeMesh] install failed:", e?.message ?? e); }
try { installAdsb(); } catch (e) { console.warn("[adsb] install failed:", e?.message ?? e); }
// v4134 -- the arrival's layers. orbitPass FIRST: arrivalLayers drives it, and an installer that runs before
// the thing it drives would leave the first band silently empty.
try { installOrbitPass(); } catch (e) { console.warn("[orbitPass] install failed:", e?.message ?? e); }
try { installArrivalLayers(); } catch (e) { console.warn("[arrivalLayers] install failed:", e?.message ?? e); }
// v1530 -- retired the old NEXRAD weather radar (radarLayer, v1114). Its draggable
// scope was the legacy thing appearing/disappearing in the top-right corner; the
// v1510 peerRadar below is the current network scope and stays. We do NOT mount
// radarLayer anymore. window.radar is left as a no-op stub so the Settings
// "weather radar" controls and any .status() callers don't throw. To bring the
// NEXRAD scope + real-weather coupling back, restore the installRadar() call.
try {
    if (!window.radar) {
        const _noop = () => ({ ok: true, shown: false, weatherSync: false, allow: false, syncAllow: false, nexradOn: false, planesOn: false, planes: 0, cfg: { rangeDeg: 1.1 }, center: null });
        window.radar = { show: _noop, hide: _noop, toggle: _noop, refresh: _noop, status: _noop, config: _noop,
            setAllow: _noop, setSyncAllow: _noop, request: _noop, requestSync: _noop, syncWeather: _noop, setNexrad: _noop, _retired: true };
    }
} catch (e) { console.warn("[radar] stub failed:", e?.message ?? e); }
try {
    installPeerRadar();
    // v1560 — dock the peer radar to the RIGHT of the STATUS panel's FPS/CHUNKS row (was the
    // title bar in v1559). Pinned visible, so the sandbox show/hide below is a no-op while docked.
    try { if (typeof hud !== "undefined" && hud && hud.radarSlot) window.peerRadar.dockInto(hud.radarSlot, 160); } catch (e) { console.warn("[radar dock]", e?.message ?? e); }
    // v1510 — gate the presence radar to the sandbox: show when the blank/clean stage is active,
    // hide when leaving. _stage.active() === (_demoIsolation === "exclusive"). A light transition
    // poll keeps it decoupled from how the sandbox is entered (blank(), _stage.enter, etc.).
    let _sbRadarOn = false;
    setInterval(() => {
        let on = false; try { on = !!(window._stage && window._stage.active()); } catch {}
        if (on !== _sbRadarOn) { _sbRadarOn = on; try { on ? window.peerRadar.show() : window.peerRadar.hide(); } catch {} }
    }, 800);
} catch (e) { console.warn("[peerRadar] install failed:", e?.message ?? e); }
// v1612 — top-center SVG gauge dock, parked under the compass (the docked 1.5in x 3in dials view).
try { mountDockedGauges(); } catch (e) { console.warn("[dockedGauges] mount failed:", e?.message ?? e); }

// v1738 - peer bootstrap: the moment we reach our first peer, inherit its whole known-peer map so the UI paints the full
// network at once, hold the active scan through the rest of the load, then resume scanning once the world has drawn.
try {
    import("../ui/peerBootstrap.js").then((m) => m.runPeerBootstrap({
        fetchJson: (u) => fetch(u, { cache: "no-store" }).then((r) => r.json()).catch(() => null),
        postJson: (u, b) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json()).catch(() => null),
        selfUrl: () => { try { return location.origin; } catch { return ""; } },
        setScanPaused: (b) => { try { window.__swekPollsPaused = !!b; } catch {} },
        onSeeded: () => { try { if (window.peerRadar && window.peerRadar.refresh) window.peerRadar.refresh(); } catch {} },
        waitForLoaded: () => new Promise((res) => { const t0 = performance.now(); const iv = setInterval(() => { let n = 0; try { n = world.chunks.size; } catch {} if (n >= 6 || performance.now() - t0 > 12000) { clearInterval(iv); res(); } }, 200); }),
    }).then((r) => { try { console.log("[peerBootstrap]", JSON.stringify(r)); } catch {} })).catch(() => {});
} catch {}

// v1739 - peer identity (#1): load-or-create this box's keypair (private key stays in localStorage, never sent) and publish
// the PUBLIC half so peers can seal chat messages / keys to us. Foundation for E2E chat (#3) + the encrypted key move (#5).
try {
    import("../ui/peerIdentity.js").then((m) => m.initIdentity()).then((r) => { try { console.log("[peerIdentity]", JSON.stringify(r)); } catch {} }).catch(() => {});
} catch {}

// v1740 - non-secret config auto-share (#2): publish portable prefs, then fill any blanks (and the cloud rendezvous URL,
// never the token) from a peer. Manual settings always win - only blanks get filled.
try {
    import("../ui/configShare.js").then((m) => m.syncConfigWithPeers({
        getLocal: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
        setLocal: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
        fetchJson: (u) => fetch(u, { cache: "no-store" }).then((r) => r.json()).catch(() => null),
        postJson: (u, b) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json()).catch(() => null),
    })).then((r) => { try { console.log("[configShare]", JSON.stringify(r)); } catch {} }).catch(() => {});
} catch {}
// v1691 — the engine robot reacts to CIV events too (not just toasts): a kaiju goes down -> cheer; a model placed -> nod.
// (Render-pipeline events are handled in the self-healing render loop's catch below: a frame error -> the robot flashes.)
try {
    civEvents.subscribe((evt) => {
        try {
            const bot = window.dockedGauges && window.dockedGauges.robot && window.dockedGauges.robot();
            if (!bot || !bot.react || !evt || !evt.type) return;
            if (evt.type === "kaiju_death") bot.react({ msg: "kaiju defeated", level: "success" });   // -> cheer (throttled)
            else if (evt.type === "model_placed") bot.react({ msg: "model placed (building)" });        // -> nod (throttled)
        } catch (e) {}
    });
    console.log("[swekRobot] engine robot wired to civ events (kaiju_death -> cheer, model_placed -> nod)");
} catch (e) {}
// v1643 — docked renderless mode. While the top-center SVG dock is the active view (the default in the bare
// sandbox), throttle the 3D render to a low fps so CPU drops, and tuck the separate avatar panel away. The dock's
// full-render / full-avatar controls promote back to a live render. window.renderMode for console control.
(() => {
    let _floorFps = 2, _on = false;
    const apply = (on) => { _on = !!on; try { visibility.setRenderFloor(on ? _floorFps : null); } catch {} };
    // v1677 — the dock showing no longer auto-throttles the 3D to 2fps (that made the sandbox choppy). The bare
    // sandbox now renders at full fps; the low-fps "dock leads" mode is opt-in via window.renderMode.renderless(true).
    window.addEventListener("swek:dockActive",     () => { try { window.pip && window.pip.hide && window.pip.hide(); } catch {} });
    window.addEventListener("swek:dockInactive",   () => { apply(false); try { window.pip && window.pip.show && window.pip.show(); } catch {} });   // left the sandbox -> full render + restore the avatar for the demo
    window.addEventListener("swek:dockFullRender", () => { apply(false); try { window.demoChrome && window.demoChrome.setSvg && window.demoChrome.setSvg(false); } catch {} });   // v1771 - bring up the existing 3D gauge/avatar diorama (the demoChrome stage: avatars + llama + 3D gauges + fidget scenes)
    window.addEventListener("swek:dockSvg",        () => { apply(true);  try { window.demoChrome && window.demoChrome.setSvg && window.demoChrome.setSvg(true); } catch {} });   // v1771 - drop the diorama back to its low-power SVG tier (pauses the GPU stage)
    window.addEventListener("swek:dockFullAvatar", () => { apply(false); try { window.pip && window.pip.show && window.pip.show(); } catch {} });
    window.renderMode = {
        renderless: (on) => apply(on !== false),
        full: () => apply(false),
        isRenderless: () => _on,
        setFloorFps: (n) => { _floorFps = Math.max(0.5, Math.min(30, +n || 2)); if (_on) apply(true); return _floorFps; },
    };
    try { console.log("[renderMode] ready \u2014 sandbox renders full fps; window.renderMode.renderless(true) drops to ~" + _floorFps + "fps, .full() resumes, .setFloorFps(n)"); } catch {}
})();
// v1613 — visiting-avatar cameo: a peer that announces (e.g. low disk) makes a red, frantic visitor walk in.
try { mountPeerCameo(); } catch (e) { console.warn("[peerCameo] mount failed:", e?.message ?? e); }
// v1617 — bring up the cloud P2P link if the bridge has a rendezvous configured (no-op otherwise). Lazy: start()
// only begins polling when /cloud/config returns an id; connecting to a peer is user-driven from the panel.
try { cloudPeer.start().catch(() => {}); } catch (e) { console.warn("[cloudPeer] start failed:", e?.message ?? e); }
// v1620 — console/gallery convenience: window.sendToFrame(imageUrl, "media_player.living_room") casts an image
// to a Home Assistant display. The bridge makes the URL LAN-reachable for the cast device.
try { window.sendToFrame = async (imageUrl, entityId) => { try { return await fetch("/frame/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity_id: entityId, imageUrl }) }).then((x) => x.json()); } catch (e) { return { ok: false, error: String(e && e.message || e) }; } }; } catch {}
// v1623 — wave to a cloud peer, preferring the free WebRTC data channel when a P2P link is open, else the cloud
// relay. The remote already turns a {t:"announce"} channel message into a peerCameo, so P2P waves cost no egress.
try { window.cloudWave = async (peerId, text) => { try {
    const open = window.cloudPeer && window.cloudPeer.peers && window.cloudPeer.peers().some((x) => x.id === peerId && x.state === "open");
    if (open) { const c = await fetch("/cloud/config").then((r) => r.json()).catch(() => ({})); const me = (c && c.name) || "A peer"; const n = window.cloudPeer.send({ t: "announce", ann: { fromName: me, kind: "info", text: text || (me + " waves hello"), gestures: ["wave", "speak"], id: "wave-" + Date.now().toString(36) } }, peerId); return { ok: n > 0, via: "p2p" }; }
    const j = await fetch("/cloud/wave", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: peerId, text }) }).then((r) => r.json()); return Object.assign({ via: "relay" }, j);
} catch (e) { return { ok: false, error: String(e && e.message || e) }; } }; } catch {}
// v1624 — send art to a REMOTE peer's HA frame: fetch the image (same-origin, authed), base64 it, hand it to the
// bridge which relays it via the cloud blob + a targeted "frame" message. The peer casts it to its own display.
try { window.sendArtToPeer = async (peerId, imageUrl) => { try {
    const res = await fetch(imageUrl); if (!res.ok) return { ok: false, error: "fetch " + res.status };
    const blob = await res.blob();
    const b64 = await new Promise((rs, rj) => { const fr = new FileReader(); fr.onload = () => rs(String(fr.result).split(",")[1]); fr.onerror = () => rj(new Error("read failed")); fr.readAsDataURL(blob); });
    return await fetch("/cloud/frame", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: peerId, imageData: b64, type: blob.type || "image/jpeg" }) }).then((r) => r.json());
} catch (e) { return { ok: false, error: String(e && e.message || e) }; } }; } catch {}
try { installWled(); } catch (e) { console.warn("[wled] install failed:", e?.message ?? e); }
try { installPresenceWire(); } catch (e) { console.warn("[presence] install failed:", e?.message ?? e); }
try { installStt(); } catch (e) { console.warn("[stt] install failed:", e?.message ?? e); }
try { installWake(); } catch (e) { console.warn("[wake] install failed:", e?.message ?? e); }
}

export function playing2({  }) {
// v491 — ONE settings panel. The old left-side LCARS SettingsPanel is retired;
// every control it had is migrated into this consolidated Hub as schema tabs,
// alongside the new Erosion/Flooding sim controls. The Hub render wraps every
// get/set/action in try/catch, so lazy/guarded bindings here are safe and a
// missing dependency degrades gracefully instead of breaking the panel.
// v1055 — Presence: greet on arrival / note departures from an HA person entity.
// Client-side (only acts while the engine is open). Config in localStorage.
window.presence = (() => {
    const LS = "voxelengine.presence";
    const def = { enabled: false, person: "person.keith_swerling", greet: true, greetText: "Welcome home, Keith.", announceLeave: false, intervalMs: 30000 };
    let cfg = (() => { try { return Object.assign({}, def, JSON.parse(localStorage.getItem(LS) || "{}")); } catch { return { ...def }; } })();
    let last = null, timer = null;
    const save = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch {} };
    const isHome = (st) => st === "home";
    async function tick() {
        if (!cfg.enabled || !cfg.person) return;
        try {
            const r = await fetch("/ha/states?domain=person", { cache: "no-store" });
            if (!r.ok) return;
            const arr = await r.json(); if (!Array.isArray(arr)) return;
            const p = arr.find(e => e.entity_id === cfg.person); if (!p) return;
            const st = p.state;
            if (last !== null && st !== last) {
                if (isHome(st) && !isHome(last)) onArrive();
                else if (!isHome(st) && isHome(last)) onLeave();
            }
            last = st;
        } catch (e) {}
    }
    function onArrive() {
        try { window._toaster && window._toaster.show({ title: "\uD83C\uDFE0 Home", msg: cfg.greetText || "Welcome home.", type: "info" }); } catch {}
        if (cfg.greet) { try { window.pipAvatar && window.pipAvatar.speak({ Text: cfg.greetText || "Welcome home." }); } catch {} }
        try { window.dispatchEvent(new CustomEvent("engine:presence", { detail: { state: "home" } })); } catch {}
    }
    function onLeave() {
        if (cfg.announceLeave) { try { window._toaster && window._toaster.show({ title: "\uD83D\uDC4B Away", msg: "See you later.", type: "info" }); } catch {} }
        try { window.dispatchEvent(new CustomEvent("engine:presence", { detail: { state: "away" } })); } catch {}
    }
    function start() { if (timer) { clearInterval(timer); timer = null; } if (cfg.enabled) { timer = setInterval(tick, Math.max(10000, cfg.intervalMs)); tick(); } }
    start();
    return {
        config() { return { ...cfg }; },
        set(c) { cfg = Object.assign(cfg, c || {}); save(); last = null; start(); return { ...cfg }; },
        now: tick, testArrive: onArrive, status: () => ({ last }),
    };
})();

// v1055 — HA weather -> engine sky, GATED. Off by default. You choose what it
// drives (weather and/or day-night), follow-continuously vs manual-sync, and it
// disables in one click. Only touches the main-world sky (weather.html panel is
// independent). Config in localStorage.
window.haSky = (() => {
    const LS = "voxelengine.hasky";
    const def = { enabled: false, driveWeather: true, driveDayNight: false, mode: "follow", intervalMin: 10, weatherEntity: "weather.forecast_home", sunEntity: "sun.sun" };
    let cfg = (() => { try { return Object.assign({}, def, JSON.parse(localStorage.getItem(LS) || "{}")); } catch { return { ...def }; } })();
    let timer = null, lastMap = null;
    const save = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch {} };
    const condMap = { sunny: "clear", "clear-night": "clear", exceptional: "clear", windy: "clear", "windy-variant": "cloudy", partlycloudy: "cloudy", cloudy: "cloudy", fog: "cloudy", hail: "storm", lightning: "storm", "lightning-rainy": "storm", pouring: "rain", rainy: "rain", "snowy-rainy": "snow", snowy: "snow" };
    async function syncNow() {
        try {
            const r = await fetch("/ha/states", { cache: "no-store" });
            if (!r.ok) return { ok: false, error: "HA " + r.status };
            const arr = await r.json(); if (!Array.isArray(arr)) return { ok: false };
            const out = { ok: true };
            if (cfg.driveWeather) {
                const w = arr.find(e => e.entity_id === cfg.weatherEntity);
                if (w) { const state = condMap[String(w.state).toLowerCase()] || "clear"; out.condition = w.state; out.weather = state; try { window.weather && window.weather.setState(state); } catch {} }
            }
            if (cfg.driveDayNight) {
                const sun = arr.find(e => e.entity_id === cfg.sunEntity);
                const now = new Date(); const frac = (now.getHours() + now.getMinutes() / 60) / 24;
                out.dayNight = (sun && sun.state) || ((frac < 0.25 || frac > 0.78) ? "below_horizon" : "above_horizon");
                try { window.dayNight && window.dayNight.setTime(frac); } catch {}
            }
            lastMap = out; return out;
        } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    }
    function start() {
        if (timer) { clearInterval(timer); timer = null; }
        if (cfg.enabled && cfg.mode === "follow") { timer = setInterval(syncNow, Math.max(2, cfg.intervalMin) * 60000); syncNow(); }
    }
    start();
    return {
        config() { return { ...cfg }; },
        set(c) { cfg = Object.assign(cfg, c || {}); save(); start(); return { ...cfg }; },
        syncNow, last: () => lastMap,
    };
})();

// v1060 — Motion / doorbell -> engine reaction. The bridge already detects HA
// motion sensors (incl. doorbells) and pushes {type:"motion"} over SSE /ha/stream;
// this subscribes and reacts. Client-side, localStorage cfg.
window.haMotion = (() => {
    const LS = "voxelengine.hamotion";
    const def = { enabled: false, react: "announce", onlyDoorbell: false, cooldownMs: 20000 };
    let cfg = (() => { try { return Object.assign({}, def, JSON.parse(localStorage.getItem(LS) || "{}")); } catch { return { ...def }; } })();
    let es = null, lastFire = {}, lastEvent = null;
    const save = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch {} };
    const pretty = (id, name) => name || String(id || "").replace(/^binary_sensor\./, "").replace(/_/g, " ");
    function react(ev) {
        const id = ev.entity_id || ""; const name = pretty(id, ev.name);
        if (cfg.onlyDoorbell && !/doorbell|door|bell/i.test(id)) return;
        const now = Date.now();
        if (lastFire[id] && now - lastFire[id] < (cfg.cooldownMs || 20000)) return;
        lastFire[id] = now; lastEvent = { id, name, at: now };
        try { window._toaster?.show({ title: "\uD83D\uDEA8 Motion", msg: name, type: "system", duration: 4000 }); } catch {}
        if (cfg.react === "announce" || cfg.react === "all") { try { window.pipAvatar?.speak?.({ Text: "Motion detected at " + name + "." }); } catch {} }
        if (cfg.react === "kaiju" || cfg.react === "all") { try { window.kaijuSim?.start?.(); } catch {} }
        if (cfg.react === "wall" || cfg.react === "all") { try { const cam = String(id).replace(/^binary_sensor\./, "camera.").replace(/_motion$/, ""); window.screenWall?.showImage?.("/ha/camera_snapshot?entity=" + encodeURIComponent(cam) + "&t=" + now); } catch {} }
        try { window.dispatchEvent(new CustomEvent("engine:haMotion", { detail: { id, name } })); } catch {}
    }
    function connect() {
        if (es) { try { es.close(); } catch {} es = null; }
        if (!cfg.enabled || typeof EventSource === "undefined") return;
        try {
            es = new EventSource("/ha/stream");
            es.onmessage = (m) => { let d; try { d = JSON.parse(m.data); } catch { return; } if (d && d.type === "motion" && d.state === "on") react(d); };
            es.onerror = () => { /* SSE auto-reconnects */ };
        } catch (e) {}
    }
    connect();
    return {
        config() { return { ...cfg }; },
        set(c) { cfg = Object.assign(cfg, c || {}); save(); connect(); return { ...cfg }; },
        test() { react({ entity_id: "binary_sensor.front_doorbell_motion", name: "Front Doorbell", state: "on" }); },
        status: () => ({ connected: !!es, last: lastEvent }),
    };
})();

// v1062 — Fallout 4 live state -> engine reactions. Polls /fallout/state (the
// bridge taps the Pip-Boy Companion App protocol) and edge-triggers reactions:
// connect, level-up, death, VATS, radio change, low-HP avatar alarm. The
// Pip-Boy effect color is exposed via window.fallout.color().
window.fallout = (() => {
    let timer = null, prev = null, started = false, lastLowHp = 0, color = null;
    const toast = (t, m, type) => { try { window._toaster?.show({ title: t, msg: m, type: type || "system", duration: 4500 }); } catch {} };
    const speak = (t) => { try { window.pipAvatar?.speak?.({ Text: t }); } catch {} };
    const vatsOf = (st) => !!(st && (st.IsInVats != null ? st.IsInVats : st.IsInVATS));
    const lvlOf = (p) => p ? (p.XPLevel != null ? p.XPLevel : p.Level) : null;
    function react(s) {
        if (!s || !s.ready) { prev = s; return; }
        const p = s.player || {}, st = s.status || {};
        const lvl = lvlOf(p), hp = p.CurrHP, mhp = p.MaxHP;
        const dead = !!st.IsPlayerDead, vats = vatsOf(st);
        const radio = s.radio && s.radio.active;
        if (Array.isArray(st.EffectColor)) color = st.EffectColor;
        const pv = (prev && prev.ready) ? prev : null;
        if (!pv) {
            toast("\u2622 Pip-Boy linked", (p.PlayerName || "Vault Dweller") + (lvl != null ? (" \u00b7 level " + lvl) : ""));
        } else {
            const plvl = lvlOf(pv.player);
            const _emit = (n, d) => { try { window.dispatchEvent(new CustomEvent(n, { detail: d || {} })); } catch {} };
            if (lvl != null && plvl != null && lvl > plvl) { toast("\u2B50 Level up", "Level " + lvl); speak("Level up. Level " + lvl + "."); _emit("engine:falloutLevelUp", { level: lvl }); }
            if (dead && !(pv.status && pv.status.IsPlayerDead)) { toast("\uD83D\uDC80 You died", "War never changes."); _emit("engine:falloutDeath", {}); }
            if (vats && !vatsOf(pv.status)) { toast("\uD83C\uDFAF VATS", "Targeting engaged"); _emit("engine:falloutVats", {}); }
            const pradio = pv.radio && pv.radio.active;
            if (radio && radio !== pradio) { toast("\uD83D\uDCFB Radio", radio); _emit("engine:falloutRadio", { station: radio }); }
        }
        if (hp != null && mhp) { const frac = hp / mhp; if (frac > 0 && frac < 0.25 && Date.now() - lastLowHp > 30000) { lastLowHp = Date.now(); toast("\u2764 Low HP", Math.round(frac * 100) + "%", "warn"); speak("Warning. Health critical."); } }
        prev = s;
    }
    async function tick() { try { const r = await fetch("/fallout/state", { cache: "no-store" }); if (r.ok) react(await r.json()); } catch {} }
    function startPolling() { if (started) return; started = true; tick(); timer = setInterval(tick, 2000); }
    function stopPolling() { started = false; if (timer) { clearInterval(timer); timer = null; } prev = null; }
    fetch("/fallout/status", { cache: "no-store" }).then(r => r.json()).then(j => { if (j && j.enabled) startPolling(); }).catch(() => {});
    return {
        startPolling, stopPolling,
        color: () => color,
        async setEnabled(on, host, autoDetect) { const body = { enabled: !!on, host: host || "auto" }; if (autoDetect != null) body.autoDetect = !!autoDetect; const j = await (await fetch("/fallout/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json(); if (on || autoDetect) startPolling(); else stopPolling(); return j; },
        async state() { try { return await (await fetch("/fallout/state", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
        async status() { try { return await (await fetch("/fallout/status", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
    };
})();

// v1063 — Starfield live state -> engine reactions. Polls /starfield/state (the
// bridge talks to the SFSE Console API plugin). Edge-triggered: connect, level-up,
// taking damage (health drop), low oxygen.
window.starfield = (() => {
    let timer = null, prev = null, started = false, lastO2 = 0;
    const toast = (t, m, type) => { try { window._toaster?.show({ title: t, msg: m, type: type || "system", duration: 4500 }); } catch {} };
    const speak = (t) => { try { window.pipAvatar?.speak?.({ Text: t }); } catch {} };
    function react(s) {
        if (!s || !s.ready) { prev = s; return; }
        const p = s.player || {};
        const pv = (prev && prev.ready) ? (prev.player || {}) : null;
        if (!pv) {
            toast("\uD83D\uDE80 Starfield linked", "Level " + (p.level != null ? p.level : "?"));
        } else {
            if (p.level != null && pv.level != null && p.level > pv.level) { toast("\u2B50 Level up", "Level " + p.level); speak("Level up. Level " + p.level + "."); }
            if (p.health != null && pv.health != null && (pv.health - p.health) > 25) { toast("\uD83D\uDCA5 Taking damage", "HP " + Math.round(p.health)); }
        }
        if (p.o2 != null && p.o2 < 20 && Date.now() - lastO2 > 30000) { lastO2 = Date.now(); toast("\uD83E\uDEC1 Low oxygen", Math.round(p.o2) + "%", "warn"); speak("Warning. Oxygen low."); }
        prev = s;
    }
    async function tick() { try { const r = await fetch("/starfield/state", { cache: "no-store" }); if (r.ok) react(await r.json()); } catch {} }
    function startPolling() { if (started) return; started = true; tick(); timer = setInterval(tick, 3000); }
    function stopPolling() { started = false; if (timer) { clearInterval(timer); timer = null; } prev = null; }
    fetch("/starfield/status", { cache: "no-store" }).then(r => r.json()).then(j => { if (j && j.enabled) startPolling(); }).catch(() => {});
    // v1129 — auto-switch: poll a lightweight "is Starfield running?" probe; when the
    // game appears, flip Starfield mode on by itself (and optionally off when it quits).
    let _watchTimer = null, _wasRunning = false;
    async function _watchTick() {
        try {
            const j = await fetch("/starfield/detect", { cache: "no-store" }).then(r => r.json());
            const running = !!(j && j.running);
            if (running && !_wasRunning) {
                if (!started) { await api.setEnabled(true); try { window._toaster?.show({ title: "\uD83D\uDE80 Starfield detected", msg: "switching into Starfield mode", type: "system", duration: 4000 }); } catch {} }
            } else if (!running && _wasRunning) {
                if (localStorage.getItem("voxelengine.sfAutoOff") === "1" && started) { await api.setEnabled(false); try { window._toaster?.show({ title: "Starfield closed", msg: "left Starfield mode", type: "system", duration: 3000 }); } catch {} }
            }
            _wasRunning = running;
        } catch {}
    }
    function setAutoWatch(on) {
        localStorage.setItem("voxelengine.sfAutoWatch", on ? "1" : "0");
        if (_watchTimer) { clearInterval(_watchTimer); _watchTimer = null; }
        if (on) { _watchTick(); _watchTimer = setInterval(_watchTick, 6000); }
    }
    const api = {
        startPolling, stopPolling, setAutoWatch,
        autoWatchOn: () => localStorage.getItem("voxelengine.sfAutoWatch") === "1",
        async detect() { try { return await (await fetch("/starfield/detect", { cache: "no-store" })).json(); } catch (e) { return { ok: false, error: String(e) }; } },
        async setEnabled(on, host, port) { const b = { enabled: !!on }; if (host) b.host = host; if (port) b.port = port; const j = await (await fetch("/starfield/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) })).json(); if (on) startPolling(); else stopPolling(); return j; },
        async command(c) { return await (await fetch("/starfield/command", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: c }) })).json(); },
        async state() { try { return await (await fetch("/starfield/state", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
        async status() { try { return await (await fetch("/starfield/status", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
    };
    if (localStorage.getItem("voxelengine.sfAutoWatch") === "1") setAutoWatch(true);
    return api;
})();

// v1244 — X4: Foundations live state -> engine reactions. Polls /x4/state (the bridge
// reads a community mod feed in push or poll mode). Edge-triggered: link, big credit
// swings, hull/shield drops. Auto-watch flips the connector on when X4 appears.
window.x4 = (() => {
    let timer = null, prev = null, started = false, lastWarn = 0;
    const toast = (t, m, type) => { try { window._toaster?.show({ title: t, msg: m, type: type || "system", duration: 4500 }); } catch {} };
    const speak = (t) => { try { window.pipAvatar?.speak?.({ Text: t }); } catch {} };
    function react(s) {
        if (!s || !s.ready || !s.data) { prev = s; return; }
        const d = s.data, pv = (prev && prev.ready) ? prev.data : null;
        if (!pv) { toast("\uD83D\uDEF0\uFE0F X4 linked", d.player ? ("Pilot " + d.player) : "telemetry online"); }
        else {
            if (d.money != null && pv.money != null && (d.money - pv.money) >= 100000) toast("\uD83D\uDCB0 Big payout", "+" + (d.money - pv.money).toLocaleString() + " Cr");
            if (d.shipHull != null && pv.shipHull != null && (pv.shipHull - d.shipHull) > 15 && Date.now() - lastWarn > 20000) { lastWarn = Date.now(); toast("\uD83D\uDCA5 Hull damage", Math.round(d.shipHull) + "%", "warn"); speak("Warning. Hull integrity dropping."); }
        }
        prev = s;
    }
    async function tick() { try { const r = await fetch("/x4/state", { cache: "no-store" }); if (r.ok) react(await r.json()); } catch {} }
    function startPolling() { if (started) return; started = true; tick(); timer = setInterval(tick, 3000); }
    function stopPolling() { started = false; if (timer) { clearInterval(timer); timer = null; } prev = null; }
    fetch("/x4/status", { cache: "no-store" }).then(r => r.json()).then(j => { if (j && j.enabled) startPolling(); }).catch(() => {});
    let _watchTimer = null, _wasRunning = false;
    async function _watchTick() {
        try {
            const j = await fetch("/x4/detect", { cache: "no-store" }).then(r => r.json());
            const running = !!(j && j.running);
            if (running && !_wasRunning && !started) { await api.setEnabled(true); toast("\uD83D\uDEF0\uFE0F X4 detected", "switching into X4 mode", "system"); }
            else if (!running && _wasRunning && localStorage.getItem("voxelengine.x4AutoOff") === "1" && started) { await api.setEnabled(false); toast("X4 closed", "left X4 mode", "system"); }
            _wasRunning = running;
        } catch {}
    }
    function setAutoWatch(on) {
        localStorage.setItem("voxelengine.x4AutoWatch", on ? "1" : "0");
        if (_watchTimer) { clearInterval(_watchTimer); _watchTimer = null; }
        if (on) { _watchTick(); _watchTimer = setInterval(_watchTick, 6000); }
    }
    const api = {
        startPolling, stopPolling, setAutoWatch,
        autoWatchOn: () => localStorage.getItem("voxelengine.x4AutoWatch") === "1",
        async detect() { try { return await (await fetch("/x4/detect", { cache: "no-store" })).json(); } catch (e) { return { ok: false, error: String(e) }; } },
        async setEnabled(on, opts) { const b = Object.assign({ enabled: !!on }, opts || {}); const j = await (await fetch("/x4/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) })).json(); if (on) startPolling(); else stopPolling(); return j; },
        async state() { try { return await (await fetch("/x4/state", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
        async status() { try { return await (await fetch("/x4/status", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
    };
    if (localStorage.getItem("voxelengine.x4AutoWatch") === "1") setAutoWatch(true);
    return api;
})();

// v1247 — EVE Online pilot link. Polls /eve/state (bridge talks to ESI via SSO).
// Cloud API + OAuth, so "enabled" + auth happen via /eve/config + /eve/login; here we
// just surface state + a link toast. window.eve.state()/status()/detect().
window.eve = (() => {
    let timer = null, prev = null, started = false;
    const toast = (t, m, type) => { try { window._toaster?.show({ title: t, msg: m, type: type || "system", duration: 4500 }); } catch {} };
    function react(s) {
        if (!s || !s.ready || !s.data) { prev = s; return; }
        const d = s.data, pv = (prev && prev.ready) ? prev.data : null;
        if (!pv) toast("\uD83D\uDEF0\uFE0F EVE linked", d.character ? ("Pilot " + d.character) : "pilot online");
        else if (d.system && pv.system && d.system !== pv.system) toast("\uD83C\uDF0C Jumped", d.system);
        prev = s;
    }
    async function tick() { try { const r = await fetch("/eve/state", { cache: "no-store" }); if (r.ok) react(await r.json()); } catch {} }
    function startPolling() { if (started) return; started = true; tick(); timer = setInterval(tick, 6000); }
    function stopPolling() { started = false; if (timer) { clearInterval(timer); timer = null; } prev = null; }
    fetch("/eve/status", { cache: "no-store" }).then(r => r.json()).then(j => { if (j && j.enabled) startPolling(); }).catch(() => {});
    return {
        startPolling, stopPolling,
        async detect() { try { return await (await fetch("/eve/detect", { cache: "no-store" })).json(); } catch (e) { return { ok: false, error: String(e) }; } },
        async state() { try { return await (await fetch("/eve/state", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
        async status() { try { return await (await fetch("/eve/status", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
        async setConfig(cfg) { return await (await fetch("/eve/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cfg || {}) })).json(); },
        loginUrl: () => "/eve/login",
    };
})();

// v1248 — Skyrim live state. Polls /skyrim/state (bridge reads a Papyrus-written JSON
// file). Edge-triggered: link, level-up, heavy health drop.
window.skyrim = (() => {
    let timer = null, prev = null, started = false, lastHurt = 0;
    const toast = (t, m, type) => { try { window._toaster?.show({ title: t, msg: m, type: type || "system", duration: 4500 }); } catch {} };
    function react(s) {
        if (!s || !s.ready || !s.data) { prev = s; return; }
        const d = s.data, pv = (prev && prev.ready) ? prev.data : null;
        if (!pv) toast("\uD83D\uDC09 Skyrim linked", d.name ? (d.name + " · Lv " + (d.level ?? "?")) : "Dragonborn online");
        else {
            if (d.level != null && pv.level != null && d.level > pv.level) toast("\u2B50 Level up", "Level " + d.level);
            if (d.health != null && pv.health != null && (pv.health - d.health) > 60 && Date.now() - lastHurt > 15000) { lastHurt = Date.now(); toast("\uD83D\uDEE1\uFE0F Taking damage", Math.round(d.health) + " HP", "warn"); }
        }
        prev = s;
    }
    async function tick() { try { const r = await fetch("/skyrim/state", { cache: "no-store" }); if (r.ok) react(await r.json()); } catch {} }
    function startPolling() { if (started) return; started = true; tick(); timer = setInterval(tick, 2500); }
    function stopPolling() { started = false; if (timer) { clearInterval(timer); timer = null; } prev = null; }
    fetch("/skyrim/status", { cache: "no-store" }).then(r => r.json()).then(j => { if (j && j.enabled) startPolling(); }).catch(() => {});
    return {
        startPolling, stopPolling,
        async detect() { try { return await (await fetch("/skyrim/detect", { cache: "no-store" })).json(); } catch (e) { return { ok: false, error: String(e) }; } },
        async state() { try { return await (await fetch("/skyrim/state", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
        async status() { try { return await (await fetch("/skyrim/status", { cache: "no-store" })).json(); } catch (e) { return { error: String(e) }; } },
        async setConfig(cfg) { return await (await fetch("/skyrim/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cfg || {}) })).json(); },
    };
})();

// v1065 — Game telemetry HUD on the avatar + Pip-Boy green display theme.
// When a game connector (Fallout 4 or Starfield) is delivering data, auto-show a
// compact HP/secondary HUD pinned to the avatar's demo-chrome (so it travels with
// the avatar wherever the chrome is shown), and optionally green-theme the in-engine
// view (CSS CRT filter on #glCanvas + scanlines). All client-side, localStorage cfg.
window.gameHud = (() => {
    const LS = "voxelengine.gamehud";
    const def = { hud: "auto", theme: "auto", avatar: "auto" };   // hud/theme/avatar: "auto" | "on" | "off"
    let cfg = (() => { try { return Object.assign({}, def, JSON.parse(localStorage.getItem(LS) || "{}")); } catch { return { ...def }; } })();
    const save = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch {} };
    let timer = null, el = null, scan = null, styled = false, lastActive = false;

    function injectStyle() {
        if (styled) return; styled = true;
        const st = document.createElement("style");
        st.textContent =
            "html.pipboy-theme #glCanvas{filter:brightness(.95) sepia(.55) hue-rotate(60deg) saturate(2.3) contrast(1.06);}" +
            "#pipboyScan{position:fixed;inset:0;pointer-events:none;z-index:3;display:none;" +
            "background:repeating-linear-gradient(0deg,rgba(0,0,0,0) 0 2px,rgba(0,45,18,.16) 3px,rgba(0,0,0,0) 4px);}" +
            "html.pipboy-theme #pipboyScan{display:block;}" +
            // v1074 — when the real GL phosphor pass is on, drop the CSS filter +
            // CSS scanline overlay so the look isn't applied twice.
            "html.gl-phosphor #glCanvas{filter:none!important;}" +
            "html.gl-phosphor #pipboyScan{display:none!important;}" +
            "#gameHud{font:11px/1.2 ui-monospace,Consolas,monospace;color:#2bff88;background:rgba(4,20,10,.82);" +
            "border:1px solid #1aa257;border-radius:8px;padding:6px 8px;margin:6px 0 0;min-width:150px;" +
            "text-shadow:0 0 5px rgba(43,255,136,.5);box-shadow:0 0 12px rgba(0,0,0,.4);}" +
            "#gameHud .ghL{font-size:10px;letter-spacing:1px;text-transform:uppercase;opacity:.85;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
            "#gameHud .ghBar{height:13px;border:1px solid currentColor;border-radius:3px;position:relative;margin-top:4px;overflow:hidden;background:rgba(0,0,0,.35);}" +
            "#gameHud .ghBar>i{position:absolute;left:0;top:0;bottom:0;background:currentColor;opacity:.55;transition:width .35s ease;}" +
            "#gameHud .ghBar>b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;}" +
            "#gameHud .ghVal{font-size:14px;font-weight:700;margin-top:2px;}" +
            // v1068 — Fallout 4 display mode: green-skin the avatar panel (#demoChrome).
            "html.pipboy-avatar #demoChrome{background:linear-gradient(180deg,rgba(4,22,12,.93),rgba(2,8,5,.93))!important;border:1px solid var(--game-color, #1aa257)!important;border-radius:10px!important;box-shadow:0 0 16px rgba(43,255,136,.22),inset 0 0 22px rgba(0,40,15,.45)!important;}" +
            "html.pipboy-avatar #demoChrome canvas{filter:brightness(.95) sepia(.55) hue-rotate(60deg) saturate(2.3) contrast(1.06);}" +
            "html.pipboy-avatar #demoChrome *{color:#2bff88!important;text-shadow:0 0 4px rgba(43,255,136,.4)!important;}" +
            "html.pipboy-avatar #demoChrome::after{content:\'\';position:absolute;inset:0;pointer-events:none;border-radius:10px;z-index:60;background:repeating-linear-gradient(0deg,rgba(0,0,0,0) 0 2px,rgba(0,45,18,.18) 3px,rgba(0,0,0,0) 4px);}" +
            // v1072 — Starfield display mode: blue-skin the avatar panel.
            "html.starfield-avatar #demoChrome{background:linear-gradient(180deg,rgba(6,18,34,.93),rgba(2,6,14,.93))!important;border:1px solid var(--game-color, #2b6e9e)!important;border-radius:10px!important;box-shadow:0 0 16px rgba(125,211,255,.22),inset 0 0 22px rgba(8,30,55,.5)!important;}" +
            "html.starfield-avatar #demoChrome canvas{filter:brightness(.95) sepia(.45) hue-rotate(165deg) saturate(2.2) contrast(1.05);}" +
            "html.starfield-avatar #demoChrome *{color:#8ff0ff!important;text-shadow:0 0 4px rgba(125,211,255,.4)!important;}" +
            "html.starfield-avatar #demoChrome::after{content:\'\';position:absolute;inset:0;pointer-events:none;border-radius:10px;z-index:60;background:repeating-linear-gradient(0deg,rgba(0,0,0,0) 0 2px,rgba(8,30,55,.18) 3px,rgba(0,0,0,0) 4px);}";
        document.head.appendChild(st);
        scan = document.createElement("div"); scan.id = "pipboyScan"; document.body.appendChild(scan);
    }

    // Normalize whichever connector is live into one shape.
    function normalize(fo, sf) {
        if (fo && fo.ready) {
            const p = fo.player || {}, st = fo.status || {};
            const lvl = p.XPLevel != null ? p.XPLevel : p.Level;
            let color = null;
            if (Array.isArray(st.EffectColor) && st.EffectColor.length >= 3) { const c = st.EffectColor.map(x => Math.round(Math.max(0, Math.min(1, x)) * 255)); color = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
            return { source: "fallout", icon: "\u2622", color: color || "#2bff88",
                label: (p.PlayerName || "Vault Dweller") + (lvl != null ? "  L" + lvl : ""),
                bars: [ { name: "HP", cur: p.CurrHP, max: p.MaxHP }, { name: "AP", cur: p.CurrAP, max: p.MaxAP } ] };
        }
        if (sf && sf.ready) {
            const p = sf.player || {};
            return { source: "starfield", icon: "\uD83D\uDE80", color: "#7dd3ff",
                label: "Starfield" + (p.level != null ? "  L" + p.level : ""),
                bars: [ { name: "HP", cur: p.health, max: null }, { name: "O2", cur: p.o2, max: 100 } ] };
        }
        return null;
    }

    function mount() {
        if (!el) {
            el = document.createElement("div"); el.id = "gameHud";
            const lab = document.createElement("div"); lab.className = "ghL"; el.appendChild(lab);
            el._lab = lab; el._bars = [];
        }
        const chrome = document.getElementById("demoChrome");
        const parent = chrome || document.body;
        if (el.parentElement !== parent) {
            if (!chrome) Object.assign(el.style, { position: "fixed", left: "12px", top: "12px", zIndex: 6, margin: "0" });
            else el.style.position = "";
            parent.appendChild(el);
        }
    }
    function paint(n) {
        mount();
        el.style.color = n.color; el.style.borderColor = n.color;
        el._lab.textContent = n.icon + "  " + n.label;
        // (re)build bars to match
        while (el._bars.length < n.bars.length) {
            const bar = document.createElement("div"); bar.className = "ghBar";
            const i = document.createElement("i"); const b = document.createElement("b");
            bar.appendChild(i); bar.appendChild(b); el.appendChild(bar); el._bars.push({ bar, i, b });
        }
        n.bars.forEach((m, idx) => {
            const w = el._bars[idx]; w.bar.style.display = (m.cur == null) ? "none" : "block";
            if (m.cur == null) { w.b.textContent = ""; return; }
            if (m.max && m.max > 0) { w.i.style.width = Math.max(0, Math.min(100, (m.cur / m.max) * 100)) + "%"; w.b.textContent = Math.round(m.cur) + " / " + Math.round(m.max) + " " + m.name; }
            else { w.i.style.width = "100%"; w.b.textContent = Math.round(m.cur) + " " + m.name; }
        });
        el.style.display = "block";
    }
    function applyTheme(active, n) {
        injectStyle();
        const want = cfg.theme === "on" || (cfg.theme === "auto" && active && n && n.source === "fallout");
        document.documentElement.classList.toggle("pipboy-theme", !!want);
    }
    function applyAvatar(active, n) {
        let mode = null;
        if (cfg.avatar === "on") mode = (n && n.source === "starfield") ? "starfield" : "fallout";
        else if (cfg.avatar === "auto" && active && n) mode = n.source === "starfield" ? "starfield" : (n.source === "fallout" ? "fallout" : null);
        const cl = document.documentElement.classList;
        cl.toggle("pipboy-avatar", mode === "fallout");
        cl.toggle("starfield-avatar", mode === "starfield");
    }

    async function tick() {
        if (typeof window !== "undefined" && window.__swekPollsPaused) return;   // v1870 — hold while Settings is open
        let fo = null, sf = null;
        try { fo = await (await fetch("/fallout/state", { cache: "no-store" })).json(); } catch {}
        try { sf = await (await fetch("/starfield/state", { cache: "no-store" })).json(); } catch {}
        const n = normalize(fo, sf);
        const active = !!n;
        const showHud = cfg.hud === "on" || (cfg.hud === "auto" && active);
        if (showHud && n) paint(n); else if (el) el.style.display = "none";
        applyTheme(active, n);
        applyAvatar(active, n);
        try { if (n && n.color) document.documentElement.style.setProperty("--game-color", n.color); else document.documentElement.style.removeProperty("--game-color"); } catch {}
        lastActive = active;
    }
    function start() { injectStyle(); if (timer) return; tick(); timer = setInterval(tick, 2000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } if (el) el.style.display = "none"; document.documentElement.classList.remove("pipboy-theme"); document.documentElement.classList.remove("pipboy-avatar"); document.documentElement.classList.remove("starfield-avatar"); }

    // Only run the poller if something might use it (hud or theme not fully off).
    if (cfg.hud !== "off" || cfg.theme !== "off" || cfg.avatar !== "off") start();

    return {
        config: () => ({ ...cfg }),
        set(c) { cfg = Object.assign(cfg, c || {}); save(); if (cfg.hud === "off" && cfg.theme === "off" && cfg.avatar === "off") stop(); else { start(); tick(); } return { ...cfg }; },
    };
})();
}

export function playing3({ demoManager, ollamaLevelGen, wadMap }) {
wadMap.start();
// v460 — sync minimap visibility to the boot demo (hidden unless it opts in).
try { wadMap.setVisible(demoManager.current?.minimap === true); } catch {}
// Round 270 — expose the wadMap instance so damage callsites can fire
// `window._wadMap?.addPulse(x, z)` for minimap impact rings without
// each caller threading the ref through constructors.
window._wadMap = wadMap;
window.wadmap = {
    startRecording: () => wadMap.startRecording(),
    stopRecording:  () => wadMap.stopRecording(),
    saveRecording:  () => wadMap.saveRecording(),
    loadRecording:  (obj) => wadMap.loadRecording(obj),
    play:    (opts) => wadMap.play(opts || {}),
    replay:  () => wadMap.replay(),
    stop:    () => wadMap.stop(),
    stats:   () => wadMap.getStats(),
    pulse:   (x, z, opts) => wadMap.addPulse(x, z, opts || {}),
    download: () => {
        const rec = wadMap.saveRecording();
        const blob = new Blob([JSON.stringify(rec, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `wadmap_replay_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    },
    // Round 273 — upload a saved replay JSON. Opens a file picker;
    // on selection, parses the JSON and calls loadRecording. Doesn't
    // auto-play — caller must wadmap.play() after.
    upload: () => {
        return new Promise((resolve) => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "application/json,.json";
            input.addEventListener("change", async () => {
                const file = input.files?.[0];
                if (!file) { resolve(null); return; }
                try {
                    const text = await file.text();
                    const obj = JSON.parse(text);
                    const ok = wadMap.loadRecording(obj);
                    console.log(ok ? `[wadmap] loaded replay (${obj.frames?.length ?? 0} frames). Call wadmap.play() to view.`
                                   : "[wadmap] loadRecording rejected the file");
                    resolve(ok ? obj : null);
                } catch (e) {
                    console.warn("[wadmap] upload parse failed:", e);
                    resolve(null);
                }
            });
            input.click();
        });
    },

    // Round 273 — seeded WAD generation. The level generator uses
    // Math.random() directly (no seed param plumbed through), so we
    // temporarily monkey-patch Math.random with a seeded LCG, call
    // the generator, then restore. Deterministic from the same seed.
    // Use case: portfolio reproducibility ("show me WAD #42 again").
    //
    // Usage: wadmap.seed(12345)  →  regenerates with that seed.
    //        wadmap.seed()       →  random seed (logs which one).
    seed: (seed) => {
        if (typeof ollamaLevelGen?.generate !== "function") {
            console.warn("[wadmap] no level generator available");
            return null;
        }
        if (seed === undefined || seed === null) {
            seed = Math.floor(Math.random() * 0xFFFFFFFF);
        }
        seed = (seed >>> 0) || 1;
        const original = Math.random;
        // Mulberry32 — small, fast, good enough for level layout
        let s = seed;
        Math.random = function () {
            s = (s + 0x6D2B79F5) >>> 0;
            let t = s;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
        try {
            console.log(`[wadmap] seeding generator with ${seed}`);
            ollamaLevelGen.generate();
        } catch (e) {
            console.warn("[wadmap] seeded generate failed:", e);
        } finally {
            Math.random = original;
        }
        return seed;
    },

    // Round 273 — auto-cycle tour. Generates a sequence of N WAD
    // levels with random seeds, switching between them every {dwell}
    // seconds. Each transition logs the seed so the user can pin a
    // favourite via wadmap.seed(seed). Stops automatically after N
    // levels, or call wadmap.stopTour() to cancel early.
    tour: ({ levels = 5, dwell = 25 } = {}) => {
        if (window._wadmapTourTimer) {
            console.warn("[wadmap] tour already running — wadmap.stopTour() to cancel");
            return;
        }
        let i = 0;
        const cycle = () => {
            if (i >= levels) {
                console.log(`[wadmap] tour complete — ${levels} levels shown`);
                window._wadmapTourTimer = null;
                return;
            }
            const seed = window.wadmap.seed();   // random + log
            console.log(`[wadmap] tour ${i + 1}/${levels} — seed ${seed}`);
            i++;
            window._wadmapTourTimer = setTimeout(cycle, dwell * 1000);
        };
        cycle();
    },
    stopTour: () => {
        if (window._wadmapTourTimer) {
            clearTimeout(window._wadmapTourTimer);
            window._wadmapTourTimer = null;
            console.log("[wadmap] tour cancelled");
        }
    },
};
console.log("[WADMAP] minimap top-right · open /wadmap.html in a second tab for the companion view");
console.log("[WADMAP] wadmap.startRecording() / wadmap.stopRecording() / wadmap.play() / wadmap.download()");
}

export function playing4({ assetLoader, CrewCallout, kpop, ogreCrewPanel, ogreScenario, ollama, palChat, palChatAvatar, tamagotchi }) {
// Round 106 — speech-bubble callouts for crew state transitions. Fires
// at top-center of the viewport on idle→concerned ("TAKING FIRE"),
// concerned→hurt ("CRITICAL"), and hurt→dead ("OFFLINE"). Designed to
// be readable from inside POV (F-key OGRE-camera mode) where the docked
// crew panel at bottom-right might be out of attention.
const crewCallout = new CrewCallout({ parent: document.body });
ogreCrewPanel.onStateChange = (def, oldState, newState) => {
    crewCallout.fireTransition(def, oldState, newState);
};
if (typeof window !== "undefined") {
    window.ogreCrewPanel = ogreCrewPanel;
    window.ogreScenario = ogreScenario;
    window.crewCallout = crewCallout;
}

// Visibility coordinator — polls 4Hz. Cheap enough; ogreScenario.ogre
// is a single null-check. When it transitions present↔absent, swap
// which avatar stack is showing.
(() => {
    let lastOgreActive = null;   // null = unknown, bool after first observation
    // Stash HeartbeatAvatar root by ID since it doesn't expose a setter.
    const hbEl = document.getElementById("ollama-heartbeat-avatar");
    let palChatWasEnabled = false;
    let hbWasVisible = true;
    setInterval(() => {
        const ogreActive = !!(ogreScenario?.ogre && ogreScenario.ogre.state !== "dying");
        if (lastOgreActive !== ogreActive) {
            if (ogreActive) {
                // Capture previous visibility states so we can restore later
                palChatWasEnabled = palChat.isEnabled();
                const hb = document.getElementById("ollama-heartbeat-avatar");
                hbWasVisible = hb ? (hb.style.display !== "none") : true;
                // Hide normal avatars, show crew
                if (hb) hb.style.display = "none";
                palChatAvatar.setEnabled(false);  // hides the panel
                // palChat itself stays enabled internally so it keeps
                // generating dialogue when OGRE crew panel takes over;
                // dialogue just won't render visually. That's fine —
                // crew panel doesn't need M1/M2 chatter on screen.
                ogreCrewPanel.setVisible(true);
                // Round 105 — Pip becomes "PIP the OGRE" while a
                // scenario runs (and reverts on end).
                if (tamagotchi?.setName) tamagotchi.setName("PIP the OGRE");
            } else {
                // Restore previous visibility
                ogreCrewPanel.setVisible(false);
                const hb = document.getElementById("ollama-heartbeat-avatar");
                if (hb && hbWasVisible) hb.style.display = "";
                if (palChatWasEnabled) palChatAvatar.setEnabled(true);
                if (tamagotchi?.setName) tamagotchi.setName("PIP the Listener");
            }
            lastOgreActive = ogreActive;
        }
        // Always update HP readouts while visible
        if (ogreActive) ogreCrewPanel.update();
    }, 250);
})();

// Round 101 — Ollama state-transition triggers for PalChat. Subscribes
// to the existing onActivity stream (which fires for every started/
// completed/failed/unreachable event) and debounces transitions so
// the dog and person only comment on big state shifts — not every
// completion. Specifically: when Ollama goes from "alive" to
// "unreachable", fire once. When it comes BACK after being unreachable,
// fire once. Skip everything in between.
(() => {
    if (!ollama?.onActivity) return;
    let lastOnlineState = null;  // null = unknown, true = alive, false = unreachable
    let lastTransitionMs = 0;
    const minTransitionGap = 30_000;  // 30s — survive a brief network hiccup without spamming
    ollama.onActivity((event) => {
        const now = performance.now();
        let nowOnline = null;
        if (event === "completed" || event === "started")  nowOnline = true;
        else if (event === "unreachable" || event === "failed") nowOnline = false;
        if (nowOnline === null) return;
        if (lastOnlineState === null) {
            // First observation — just remember; don't comment on it
            lastOnlineState = nowOnline;
            return;
        }
        if (lastOnlineState === nowOnline) return;
        if (now - lastTransitionMs < minTransitionGap) return;
        lastTransitionMs = now;
        lastOnlineState = nowOnline;
        if (!palChat?.isEnabled?.()) return;
        if (nowOnline) {
            palChat.generate("Ollama just came back online after being unreachable for a while.");
        } else {
            palChat.generate("Ollama just went offline — the LLM connection dropped.");
        }
    });
})();

// Round 93 — kick off the meta-loop on startup. Fire-and-forget:
//   1. Ask asset loader for the heartbeat_mascot. It's not on disk
//      yet, so the loader's _maybeRequestFromOllama path triggers a
//      generation request to Ollama (currently routed to C3D).
//   2. C3D produces an OBJ from the heartbeat_mascot_v1 description
//      we registered in assetVariants.
//   3. ai-bridge saves to GPU_Assets/.
//   4. Asset loader's onMeshReplaced fires; HeartbeatAvatar receives
//      the event, switches body from SVG cat to 3D mesh.
// If the bridge/Ollama is down at startup, all this fails silently;
// the SVG avatar continues working.
(async () => {
    try {
        // Small delay so the variant description registration completes first
        await new Promise(r => setTimeout(r, 500));
        if (assetLoader?.loadAsset) {
            assetLoader.loadAsset("heartbeat_mascot_v1");
        }
        // Round 101 — fire palchat_dog_v1 with extra stagger so the
        // heartbeat mascot request lands first (avoids competing C3D
        // jobs on resource-constrained Ollama setups). When the dog
        // OBJ arrives, PalChatAvatar's onMeshReplaced subscription
        // upgrades the M2 slot from SVG to 3D automatically.
        await new Promise(r => setTimeout(r, 800));
        if (assetLoader?.loadAsset) {
            assetLoader.loadAsset("palchat_dog_v1");
        }

        // Round 125 — try to load rigged GLBs for each kaiju kind. The
        // KaijuManager._tryAttachMesh path looks them up by name
        // `kaiju_<kind>` and attaches them as mesh entities. If the
        // file doesn't exist on disk the load fails silently and the
        // kaiju falls back to obelisk rendering. To enable a rigged
        // kaiju kind, drop e.g. `kaiju_tech.glb` into GPU_Assets/.
        //
        // These fire in parallel with a small stagger to avoid bursting
        // the asset loader. Each tries to load; failures are logged at
        // the loader level and don't block the engine.
        //
        // Round 165 (v660) — gated behind the same lean-boot check used
        // elsewhere. assetLoader.loadAsset triggers the full AI generation
        // pipeline (Ollama C3D → texture → Trellis → Hitem3D → Kaggle)
        // for any name not already on disk, which means firing it for 8
        // kaiju kinds on blank_sandbox boot kicks off ~80MB of GPU work
        // the user never asked for. Now only pre-warms when the demo is
        // actually a kaiju-using demo. Other demos that need the rigged
        // meshes will get them via the regular acquire path on first use.
        await new Promise(r => setTimeout(r, 800));
        const _kaijuDemos = new Set([
            "kaiju", "kaiju_roster", "ecosystem_enemies", "neural_enemies",
            "kaiju_city", "sandbox_gameplay", "satellite_strike_showcase",
            "hellgate", "snow_ogre",
        ]);
        const _currentDemo = (typeof want === "string" ? want : (window.__currentDemo || ""));
        if (assetLoader?.loadAsset && _kaijuDemos.has(_currentDemo)) {
            const kaijuKinds = ["sky", "hell", "space", "water", "frost", "underground", "cave", "tech"];
            for (const kind of kaijuKinds) {
                assetLoader.loadAsset(`kaiju_${kind}`).catch(() => {
                    // 404 / missing file is expected for kinds without a
                    // rigged GLB; the kaiju falls back to obelisk
                    // rendering automatically.
                });
            }
        } else {
            console.log(`[main] kaiju preload skipped — demo "${_currentDemo}" isn't kaiju-using. Kaiju kinds will acquire on first use.`);
        }
    } catch (e) {
        console.warn("[heartbeat] mascot kickoff failed:", e);
    }
})();

// Round 97 — sample KPop wire-up. When the heartbeat mascot finishes
// its C3D round-trip and the 3D mesh becomes available, fire a one-shot
// toast announcing it. Only sent when KPop Toasts toggle is on (the
// client's enabled flag gates this internally). Wired here rather than
// inside HeartbeatAvatar so each engine subsystem can keep its KPop
// hooks visible at the top-level integration layer.
//
// Round 100 — same trigger ALSO kicks a PalChat exchange. The M1↔M2
// pair comments on the new mascot — M1 thoughtfully, M2 doggily.
// PalChat internally checks its own enabled flag, so this is a no-op
// when PalChat is off.
(() => {
    let alreadyToasted = false;
    if (assetLoader?.onMeshReplaced) {
        assetLoader.onMeshReplaced((name) => {
            if (alreadyToasted) return;
            if (name === "heartbeat_mascot_v1" || name === "heartbeat_mascot_v2") {
                alreadyToasted = true;
                kpop.success("Mascot ready",
                    `C3D generated ${name} — heartbeat avatar now in 3D mode.`);
                // Round 100 — PalChat reacts in dialogue
                palChat.generate(`A new mascot named "${name}" just finished rendering in 3D for the first time.`);
            }
        });
    }
})();
}

export function playing5({ applyDemoMenus, assetMenu, bridge, camera, cameraPanel, canvas, CarrySpawn, civilizationPanel, demoManager, demoMenu, DeviceGravity, Dock, GlobalPicker, highlight, installBallConsoleHook, InstallPanel, kaijuPanel, mountAgentCookiePanel, mountAssetSpawnPanel, mountBooklorePanel, mountComicPanel, mountGithubPanel, mountHaInfoPanel, mountPrintingPressPanel, mountRokuRemotePanel, mountSandboxScenePanel, mountShieldDebugPanel, mountTerrainBrushPanel, ndcToWorldRay, PickerInput, renderBridge, router, selectionHighlight, setDemoMenuRefs, world }) {


// ----------------------------------------------------------------------
// DOCK — wraps the panels into edge-attached collapsing tabs.
// All start unpinned (collapsed); click a tab or its pin button to
// keep it open, or just hover for a peek. Order on each edge sets
// vertical stacking position via the slot index inside Dock.
// ----------------------------------------------------------------------
const dock = new Dock();
// Round 89 — restored after v2.88 over-hide. Label is "Prompt" (not the
// misnamed "Ollama" from the original code) since this panel is now
// just the Ollama-powered demo generator. Demo SELECTION lives in the
// LCARS DEMO: dropdown at the top.
if (demoMenu?.root) {
    dock.add({ id: "prompt",   root: demoMenu.root,           edge: "right", label: "Prompt" });
}
dock.add({ id: "cameras",  root: cameraPanel.root,        edge: "left", label: "Cameras" });   // v1583 — moved right -> left per request
dock.add({ id: "civs",     root: civilizationPanel.root,  edge: "right", label: "Civs" });
dock.add({ id: "kaiju",    root: kaijuPanel.root,         edge: "right", label: "Kaiju" });
// v1574 — relocate the "Run AI pipeline demo" trigger from the screen corner into the Kaiju panel.
try {
    const _pdb = window._pipelineDemoBtn;
    if (_pdb && kaijuPanel && kaijuPanel.root) {
        _pdb.style.cssText = "display:block;margin:8px 0 2px;width:100%;padding:6px 10px;background:rgba(10,10,30,0.85);color:#6db9ff;border:1px solid #355;border-radius:4px;cursor:pointer;font-family:monospace;font-size:12px;box-sizing:border-box;";
        kaijuPanel.root.appendChild(_pdb);
    }
} catch (e) { console.warn("[pipeline demo -> kaiju panel]", e?.message); }
dock.add({ id: "assets",   root: assetMenu.root,          edge: "right", label: "Assets" });

// v1459 — Applications launcher in the LEFT dock (pulled out of the Demos > Tools menu).
// Mac-dock-ish: each entry scales up on hover. Opens the standalone app pages.
try {
    const appsRoot = document.createElement("div");
    appsRoot.style.cssText = "display:flex;flex-direction:column;gap:6px;padding:10px;min-width:210px;max-height:70vh;overflow-y:auto;background:#0c0f14;color:#dde6f2;font:13px system-ui,sans-serif;";
    // v1558 — removed the inner "Applications" title; the dock chrome strip already
    // shows the panel label, so it was duplicated.
    const APPS = [
        { label: "Universal Viewer", icon: "\uD83E\uDDCA", hint: "glb / splat 3D", url: "/universal-viewer.html", w: 1100, h: 820 },
        { label: "Lineage", icon: "\u2726", hint: "a dedication", url: "/lineage.html", w: 620, h: 760 },
        { label: "Brain Fleet", icon: "\uD83E\uDDE0", hint: "the training pool, live", url: "/brain-fleet.html", w: 1100, h: 820 },
        { label: "Box3D", icon: "\uD83E\uDDF1", hint: "rigid-body destruction", url: "/box3d-info.html", w: 1000, h: 860 },
        { label: "ES on Box3D", icon: "\uD83D\uDE80", hint: "Endless Sky fight, ships collide", url: "/es-box3d.html", w: 940, h: 720 },
        { label: "Cell Tracking", icon: "\uD83E\uDDEB", hint: "follow living cells through time", url: "/celltrack.html", w: 1000, h: 900 },
        { label: "Fire Demo", icon: "\uD83D\uDD25", hint: "volumetric fire, recordable", url: "/fire-demo.html", w: 1000, h: 760 },
        { label: "Blobulator", icon: "\uD83E\uDDEA", hint: "lava-lamp metaballs, recordable", url: "/blobulator.html", w: 1000, h: 800 },
        { label: "Comic Reader",     icon: "\uD83D\uDCD6", hint: ".cbz / .cbr", url: "/comics.html", w: 1000, h: 900 },
        { label: "Asset Library",    icon: "\uD83D\uDDC2\uFE0F", hint: "browse / triage", url: "/asset-library.html", w: 1200, h: 860 },
        { label: "EV Loader",        icon: "\uD83D\uDE80", hint: "Stellar Atlas \u00b7 get EV data", url: "/ev-loader.html", w: 880, h: 820 },
        { label: "Battle Network",   icon: "\u2694", hint: "live distributed AI", action: () => { try { window.aiNetwork && window.aiNetwork(); } catch {} } },
        { label: "OGRE Command",     icon: "\uD83D\uDEF0", hint: "fused sensor view / crew", action: () => { try { window.ogreCommandPanel && window.ogreCommandPanel(); } catch {} } },
        { label: "Network Activity", icon: "\uD83D\uDEF0", hint: "queue / sync / ingest", action: () => { try { window.netActivity && window.netActivity(); } catch {} } },
        // v1514 — formerly standalone left-edge minitabs; now live in Applications.
        // Both are macOS-routed (the bridge gates them to darwin / runs the Mac CLI).
        { label: "CLI Press",   icon: "\uD83D\uDDA8\uFE0F", hint: "agent CLIs \u00b7 Mac", action: () => { try { window.cliPress && window.cliPress.open(); } catch {} } },
        { label: "Cookie Sync", icon: "\uD83C\uDF6A", hint: "Mac cookie/secret sync", action: () => { try { window.cookieSync && window.cookieSync.open(); } catch {} } },
        // v1558 — formerly standalone minitabs, now opened from Applications.
        { label: "Outlook Rules", icon: "\uD83D\uDCE7", hint: "email rules \u00b7 forward/reply", url: "/outlook-rules.html", w: 1140, h: 880 },
        { label: "GitHub", icon: "\uD83D\uDC19", hint: "repos / releases / issues", action: () => { try { const d = window._ghDock; if (d) { if (d.pinned) { d.unpin(); d.collapse(); } else d.pin(); } } catch {} } },
        { label: "Comics", icon: "\uD83D\uDCDA", hint: "in-engine LCARS reader", action: () => { try { window.comicPanel && window.comicPanel.open(); } catch {} } },
        { label: "Asset 2 Voxels", icon: "\uD83E\uDDCA", hint: "voxelize any model", url: "/asset2voxels.html", w: 1200, h: 920 },
        { label: "PS Log", icon: "\uD83D\uDCBB", hint: "PowerShell console", action: () => { try { window._psConsole && window._psConsole.toggle && window._psConsole.toggle(); } catch {} } },
        { label: "Toast Test", icon: "\uD83D\uDD14", hint: "fire test toasts", action: () => { try { window._toastTest && window._toastTest.toggle && window._toastTest.toggle(); } catch {} } },
        // v1560 — moved out of Settings -> Assets into their own apps.
        { label: "Markdown", icon: "\uD83D\uDCDD", hint: "doc / web \u2192 Markdown", url: "/markdown-tools.html", w: 980, h: 880 },
        { label: "Immich", icon: "\uD83D\uDDBC\uFE0F", hint: "self-hosted photos", url: "/immich.html", w: 1020, h: 840 },
        { label: "Home Control", icon: "\uD83C\uDFE0", hint: "Home Assistant control", url: "/home.html", w: 1100, h: 880 },
        { label: "Photo Cube", icon: "\uD83C\uDFA8", hint: "voxel photo cube", url: "/voxel-photo-cube.html", w: 1000, h: 860 },
        { label: "Raycast LLM", icon: "\uD83D\uDE80", hint: "Mac launcher \u00b7 free local AI", url: "/raycast.html", w: 920, h: 840 },   // v2194 — detect/install/launch Raycast + Ollama local models (macOS-routed like CLI Press)
        { label: "Test Me", icon: "\uD83E\uDDEA", hint: "verification queue", action: () => { try { window.testMe && window.testMe.toggle(); } catch {} } },
        { label: "Library", icon: "\uD83D\uDCDA", hint: "BookLore ebooks / comics", action: () => { try { window._booklore && window._booklore.toggle(); } catch {} } },
    ];
    for (const a of APPS) {
        const b = document.createElement("div");
        b.style.cssText = "display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;cursor:pointer;background:#121821;border:1px solid #1c2733;transition:transform .12s ease,background .12s ease;transform-origin:left center;";
        b.onmouseenter = () => { b.style.background = "#1a2330"; b.style.transform = "scale(1.06)"; };
        b.onmouseleave = () => { b.style.background = "#121821"; b.style.transform = "scale(1)"; };
        const ic = document.createElement("span"); ic.textContent = a.icon; ic.style.fontSize = "18px";
        const tx = document.createElement("div"); tx.style.cssText = "display:flex;flex-direction:column;line-height:1.2;";
        const l1 = document.createElement("span"); l1.textContent = a.label; l1.style.fontWeight = "600";
        const l2 = document.createElement("span"); l2.textContent = a.hint; l2.style.cssText = "font-size:10px;color:#8696a8;";
        tx.append(l1, l2); b.append(ic, tx);
        b.onclick = () => { if (a.action) { try { a.action(); } catch {} } else { try { window.open(a.url, "_blank", "width=" + a.w + ",height=" + a.h); } catch {} } };
        appsRoot.appendChild(b);
    }
    dock.add({ id: "apps", root: appsRoot, edge: "left", label: "Applications" });
} catch (e) { console.warn("[apps dock] mount failed:", e?.message); }

// v600 — persistent Home Assistant info panel, docked LEFT (starts minimized as
// a tab; opens on hover/click). Universal (not demo-gated): HA status/version/
// entities + bridge + phone-reachability. Safe even with no HA/bridge running.
try {
    const haInfo = mountHaInfoPanel();
    // v1558 — HA-info is no longer a left-edge minitab; it is merged INTO the
    // "Home Assistant / VMs" Settings section (a custom control appends this root).
    try { window._haInfoRoot = haInfo.root; } catch {}
} catch (e) { console.warn("[haInfoPanel] mount failed:", e?.message); }
// v608 — Kaggle bridge panel (paste creds once, pick a template, submit, watch jobs).
// v683 — left-edge "Kaggle" dock tab removed; user wants Kaggle Lab (the
// v696 — kaggleInfoPanel was the v608-era setup/submit panel. Replaced by
// Kaggle Lab (top-right 🧪) + Setup Wizard (⚙) + Cache panel (📦). The
// import + mount are gone; see ui/kaggleInfoPanel.js for the deprecation
// stub explaining where each feature moved to.
try {
    const sd = mountShieldDebugPanel();
    dock.add({ id: "shield-debug", root: sd.root, edge: "left", label: "Shield" });
    // v742 — Roku remote panel, also on left edge (mirror of phone TV Remote)
    const rk = mountRokuRemotePanel();
    dock.add({ id: "roku-remote", root: rk.root, edge: "left", label: "Roku" });
    // v1128 — GitHub manager (manage all your repos/releases/issues/files remotely)
    const gh = mountGithubPanel();
    try { mountBooklorePanel(); } catch (e) { console.warn("booklore panel:", e); }
    try { window.comicPanel = mountComicPanel({ tab: false }); } catch (e) { console.warn("comic panel:", e); }   // v1558 — no minitab; opened from Applications
    try { window.cliPress = mountPrintingPressPanel({ tab: false }); } catch (e) { console.warn("printing press panel:", e); }   // v1514 — no minitab; opened from Applications
    try { window.cookieSync = mountAgentCookiePanel({ tab: false }); } catch (e) { console.warn("agentcookie panel:", e); }      // v1514 — no minitab; opened from Applications
    const ghTab = dock.add({ id: "github", root: gh.root, edge: "left", label: "GitHub" });
    // v1558 — GitHub moved to the Applications launcher: keep the panel/drawer working but
    // hide its left-edge minitab and re-pack the rail. Applications opens it via _ghDock.pin().
    try { window._ghDock = ghTab; ghTab.tab.style.display = "none"; ghTab.visible = false; dock.reflow(); } catch (e) { console.warn("[gh tab hide]", e && e.message); }

    // v1953 — CLEAN mode: in single-app/clean boots (?clean=1) all dock chrome + minitabs are hidden.
    // Add a small floating 👁 so it's not a one-way trip — toggles the chrome back on/off. Pre-hidden.
    try {
        if (window.SWEK_CLEAN) {
            const eye = document.createElement("button");
            eye.id = "swekCleanEye";
            eye.title = "Show / hide the panels + minitabs (this is a clean single-app view)";
            eye.textContent = "\uD83D\uDC41"; // eye
            eye.style.cssText = "position:fixed;right:10px;bottom:10px;z-index:99999;width:38px;height:38px;border-radius:50%;border:1px solid #2a5a3a;background:#0c1712dd;color:#8effc4;font-size:17px;cursor:pointer;opacity:.55;";
            eye.onmouseenter = () => eye.style.opacity = "1";
            eye.onmouseleave = () => eye.style.opacity = ".55";
            let hidden = true;
            eye.onclick = () => { hidden = !hidden; document.documentElement.classList.toggle("swek-clean-hide", hidden); eye.style.color = hidden ? "#8effc4" : "#ffd27f"; };
            document.body.appendChild(eye);
            console.log("[clean] single-app view — dock chrome hidden. Click the bottom-right \uD83D\uDC41 to reveal panels.");
        }
    } catch (e) {}
} catch (e) { console.warn("[shieldDebugPanel] mount failed:", e?.message); }
// v614 — Asset spawn panel. Always docked; rows arm window._armedAsset; the
// SANDBOX demo's click handler reads that flag and spawns at the hover voxel.
// router exposed here so SandboxMode can dispatch entity:spawnMesh.
try { window.router = router; } catch (e) {}

// v615 — Picker input switch. Mouse + phone both feed a single cursor NDC and
// a click event bus. SandboxMode subscribes. Phone messages from phone.html
// route here via WSBridge type listeners.
const _phoneGravity = new DeviceGravity({ tau: 0.25 });
let _phoneGravityLast = 0;
try {
    const pickerInput = new PickerInput();
    window._pickerInput = pickerInput;
    // phone:picker:arm   — phone entered picker mode → next orient sample calibrates
    bridge.on("phone:picker:arm",    () => { pickerInput.phoneArm();    });
    bridge.on("phone:picker:disarm", () => { pickerInput.phoneDisarm(); });
    // phone:picker:orient — { alpha, beta, gamma } from deviceorientation event
    bridge.on("phone:picker:orient", (m) => {
        pickerInput.setPhoneOrient(m.alpha ?? 0, m.beta ?? 0, m.gamma ?? 0);
        // v4230 — THE SAME MESSAGE, READ AS A DIRECTION RATHER THAN AS A CURSOR. The relay has carried
        // alpha/beta/gamma at 30 Hz since v618 and every consumer treated the angles as a UI control:
        // thresholded steering on the phone, a cursor here. input/deviceGravity.mjs turns them into which way
        // is DOWN, in the screen frame, in m/s^2 -- so physics/sph's tilt work has a real tilt to read
        // instead of a `deg` the code hands itself. Nothing is forced to use it; it is published and idle.
        const now = performance.now();
        const dt = _phoneGravityLast ? (now - _phoneGravityLast) / 1000 : 0;
        _phoneGravityLast = now;
        const unit = _phoneGravity.orientation(m.alpha ?? 0, m.beta ?? 0, m.gamma ?? 0);
        window.phoneGravity = _phoneGravity.step(unit, dt);
    });
    // phone:picker:tap    — screen tap on phone → click
    bridge.on("phone:picker:tap",    () => { pickerInput.firePhoneTap(); });
    // v618 — long-press on the phone overlay = right-click (despawn entity).
    // phone.html sends this after a 500ms hold without release.
    bridge.on("phone:picker:longpress", () => { pickerInput.firePhoneRightClick(); });
    // phone:picker:recalibrate — phone explicitly asked to reset baseline
    bridge.on("phone:picker:recalibrate", () => { pickerInput.recalibrate(); });
    console.log("[picker] PickerInput ready — listening for phone:picker:* WS messages from phone.html");
} catch (e) { console.warn("[picker] PickerInput init failed:", e?.message); }

// v616 — Global Picker. Stays uninstalled by default; the Spawn panel's
// "Global picker: OFF / ON" toggle (also localStorage-persisted) flips it.
// When SandboxMode is active (the SANDBOX demo's own picker), GlobalPicker's
// click handler + tick bail via `window._sandboxInstalled` so spawn doesn't
// double-fire and highlights don't fight each other.
try {
    window._globalPicker = new GlobalPicker({
        world,
        camera,
        canvas,
        hoverHighlight: highlight,
        selectionHighlight: selectionHighlight,
        pickerInput: window._pickerInput,
        renderBridge,
    });
    console.log("[picker] GlobalPicker created — toggle via the Spawn panel checkbox to enable picker in any demo");
} catch (e) { console.warn("[picker] GlobalPicker init failed:", e?.message); }

try {
    // v4082 — Keith: "where is the 'Spawn' button... spawn to center of screen with the object hanging from
    // the cursor... sway when i move it". carrySpawn reuses pickerCore.js's own ndcToWorldRay() (the SAME
    // function SandboxMode's click-to-place raycast depends on) so the hang point tracks the cursor with the
    // camera's real FOV/aspect, not a second, possibly-disagreeing projection.
    const carrySpawn = new CarrySpawn({ router, camera, canvas, ndcToWorldRay });
    window._carrySpawn = carrySpawn;
    const sp = mountAssetSpawnPanel(carrySpawn);
    try { const _tb = mountTerrainBrushPanel(); dock.add({ id: "terrain-brush", root: _tb.root, edge: "bottom", label: "Brush" }); } catch (e) { console.warn("[terrainBrushPanel] mount failed:", e?.message); }   // v1353/1356; v1584 -> bottom
    try { const _ss = mountSandboxScenePanel(); dock.add({ id: "sandbox-scene", root: _ss.root, edge: "bottom", label: "Scene" }); } catch (e) { console.warn("[sandboxScenePanel] mount failed:", e?.message); }   // v1355/1356; v1584 -> bottom
    try { installBallConsoleHook(); } catch (e) { }   // v1357
    dock.add({ id: "asset-spawn", root: sp.root, edge: "right", label: "Spawn" });
} catch (e) { console.warn("[assetSpawnPanel] mount failed:", e?.message); }

// v598 — per-demo contextual rail: hand the dock to demoMenus and gate the
// world-building tabs for whatever demo is active right now (the blank sandbox
// at boot shows none of them). Every later switch re-gates in demoManager.setById.
setDemoMenuRefs({ dock });
try { applyDemoMenus(demoManager.current); } catch (e) { console.warn("[demoMenus] initial apply:", e?.message); }

// Round 338 — Install Panel. One-stop reference for local pipeline setup
// (ComfyUI / Trellis 2 / Ollama / bridge). Surfaces every dependency the
// user has to wire up, with copy-able PowerShell commands, code-patch
// snippets, and live ping verification for the servers.
const installPanel = new InstallPanel();
window.installPanel = installPanel;
// v682 — InstallPanel is now embedded INSIDE the AI MODELS panel as the
// "INSTALL AI" tab (per user request). We deliberately do NOT call
// document.body.appendChild here and do NOT register with the dock — both
// would conflict with the re-parent that attachInstallView does. The old
// standalone discovery path is dropped; the panel lives in one place only.
// v1531 — the floating "AI MODELS" panel is retired. We no longer re-parent
// installPanel.root into it via attachInstallView; Settings -> AI Models ->
// "Install AI" grabs installPanel.root directly (and "Install Status" grabs the
// OllamaPanel _statusView). installPanel.root stays unparented until Settings
// mounts it, so there is no double-parent. window.installPanel.show() still works.
console.log("[INSTALL] panel ready — open it from Settings → AI Models → Install AI, or window.installPanel.show()");
}
