// WebGLEngine/ai-bridge/routes/diorama.js -- 2026-12-30 -- /diorama ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, fs, path, readJson, sendJson }) {
    // v1352 — diorama composition (avatar/gauges/llama/room/scene/props) from the composer panel.
    // *** v3702 -- PRESETS, AND THE SERVER SHIPS NONE. *** readPresets returns [] when the file is absent, which
    // IS the shipped state: a preset is TASTE, and inventing six would be my guesses wearing this project's
    // clothes. They come from layouts Keith actually made. Save REFUSES a layout that is not buildable -- the
    // opposite of the autosave below, and deliberately: an autosave fires on every keystroke and refusing would
    // lose the edit, while A PRESET IS A DELIBERATE ACT and storing a broken one just moves the failure to
    // whoever applies it later.
    // *** v3703 -- THE MODEL PROPOSES AND THIS ROUTE WRITES NOTHING. *** It returns a proposal for a person to
    // look at; the composer fills its controls and THE PERSON STILL HAS TO SAVE. A route that applied the reply
    // would make the model the last word on a thing it cannot judge -- and would make the validator decorative,
    // which is the failure the three-round order existed to avoid.
    if (req.method === "POST" && req.url === "/diorama/propose") {
        readJson(async d => {
            try {
                const [C, O] = await Promise.all([
                    import("../../tools/ship/composePropose.mjs"),
                    import("../../tools/roundhouse/ollamaCaller.mjs"),
                ]);
                const model = (d && d.model) || null;
                const lists = { avatars: (d && d.avatars) || [], meshes: (d && d.meshes) || [], maxProps: 8 };
                // NO MODEL NAMED IS NOT AN EMPTY PROPOSAL -- proposeComposition reports "no-model" as its own
                // state, and the caller must be able to tell that from "the model suggested nothing".
                let callModel = null;
                if (model) {
                    const call = O.ollamaCaller(O.DEFAULT_OLLAMA);
                    callModel = (prompt) => call(model, prompt);
                }
                sendJson(await C.proposeComposition(callModel, lists));
            } catch (e) { sendJson({ state: "no-model", error: String((e && e.message) || e) }, 500); }
        });
        return;
    }
    if (req.method === "GET" && req.url.startsWith("/diorama/presets")) {
        (async () => {
            try {
                const P = await import("../../tools/ship/composePresets.mjs");
                const u = new URL(req.url, "http://x");
                const name = u.searchParams.get("name");
                if (!name) { sendJson({ ok: true, presets: P.readPresets(__dirname).map((x) => ({ name: x.name, savedAt: x.savedAt })) }); return; }
                // Applying re-validates AGAINST THIS BOX AS IT IS NOW: a preset saved last month can name a mesh
                // deleted since, and the symptom of applying it silently is something missing from a picture.
                const lists = { avatars: (u.searchParams.get("avatars") || "").split(",").filter(Boolean),
                                meshes: (u.searchParams.get("meshes") || "").split(",").filter(Boolean) };
                sendJson(P.getPreset(__dirname, name, lists));
            } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
        })();
        return;
    }
    if (req.method === "POST" && req.url === "/diorama/presets") {
        readJson(async d => {
            try {
                const P = await import("../../tools/ship/composePresets.mjs");
                if (d && d.remove) { sendJson(P.deletePreset(__dirname, d.remove)); return; }
                const r = P.savePreset(__dirname, d && d.name, (d && d.composition) || {},
                                       { avatars: (d && d.avatars) || [], meshes: (d && d.meshes) || [] });
                sendJson(r.ok ? { ok: true, presets: r.presets.map((x) => ({ name: x.name, savedAt: x.savedAt })) } : r);
            } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
        });
        return;
    }
    if (req.method === "GET" && req.url === "/diorama/composition") {
        let c = {}; try { c = JSON.parse(fs.readFileSync(path.join(__dirname, "diorama.json"), "utf8")); } catch {}
        sendJson({ ok: true, composition: c }); return;
    }
    // *** v3701 -- THE SAVE IS VALIDATED, AND IT STILL SAVES. *** Nothing had ever checked a composition: a
    // layout naming an avatar that was since renamed, a gauge style that does not exist, or a deleted prop mesh
    // was written happily and failed silently on the stage, where the only symptom is something missing from a
    // picture. THE PROBLEMS ARE REPORTED AND THE WRITE PROCEEDS, deliberately -- this is the composer's own
    // autosave on every keystroke, and REFUSING A HALF-EDITED LAYOUT WOULD LOSE THE EDIT. The producer that
    // must not proceed on a red result is the small model coming later; a person editing their own diorama gets
    // told, not blocked.
    // MEMBERSHIP IS ONLY CHECKED WHEN THE CALLER SUPPLIES THE LISTS. The allowed avatars and meshes live on the
    // box (/avatar/imported, /assets/list), not in the validator, so a caller that has not read them gets shape
    // and range only -- an ABSENT list must not read as "every name is wrong".
    if (req.method === "POST" && req.url === "/diorama/composition") {
        readJson(async d => {
            // *** v3706 -- A PARTIAL SAVE MERGES; IT DOES NOT REPLACE. *** ui/roundTrip.js's rule is OMIT
            // RATHER THAN SEND, and omitting is only protective if the receiver keeps what was not sent --
            // otherwise a missing field is deleted exactly as thoroughly as a blanked one, and the guard on the
            // page would be theatre. The composer sends a partial body only when its load FAILED, so the fields
            // it omits are precisely the ones it never learned; those are read back off disk unchanged.
            const incoming = (d && d.composition) || {};
            let onDisk = {};
            try { onDisk = JSON.parse(fs.readFileSync(path.join(__dirname, "diorama.json"), "utf8")) || {}; } catch { onDisk = {}; }
            // A FULL SAVE STILL REPLACES. `partial` is set by the page when it is saving without having loaded;
            // without it a normal save that legitimately REMOVES every prop would have the removal merged away.
            const comp = (d && d.partial) ? Object.assign({}, onDisk, incoming) : incoming;
            let report = null;
            try {
                const V = await import("../../tools/ship/composeValidate.mjs");
                const r = V.validateComposition(comp, { avatars: (d && d.avatars) || [], meshes: (d && d.meshes) || [] });
                report = { ok: r.ok, problems: r.problems };
            } catch { report = null; }   // the validator failing must not cost somebody their layout
            try {
                fs.writeFileSync(path.join(__dirname, "diorama.json"), JSON.stringify(comp, null, 2));
                sendJson({ ok: true, validation: report });
            } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e), validation: report }, 500); }
        });
        return;
    }
    return NEXT;
};
