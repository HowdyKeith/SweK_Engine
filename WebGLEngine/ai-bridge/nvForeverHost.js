// WebGLEngine/ai-bridge/nvForeverHost.js -- 2026-12-28 -- NEW VEGAS IN THE OPEN REBUILD: starts the NVForever on this computer with a player on his feet, for the fly to walk with. Keith: "1, 2, and 3, 5, and 6" (6: Fallout: New Vegas through NVForever).
//
// NVForever (github.com/LootJunkieAzza/NVForever, GPL) is an open reimplementation of the engine; it needs your own copy of the game with all its add-ons, and SweK holds neither. On Windows the town fetches a release of it (nvForeverSetup.js), or you put one in ~/.swek/nvforever (or say where in SWEK_NVFOREVER) and start it
// once by hand so that it asks where the game is, and then this starts it. It is given fixed words only: a place out of PLACES, and no message boxes in the way ("--cell <place> --play", its docs/development.md). It keeps its saves apart from the game's own.
// LOOKED AT 2026-12-28, before building: it has no way for another program to ask it where the player is or to steer him: its own mods get no files and no network. So the fly has what it has in every other game (ui/flyWalk.mjs): the picture of the window, and the keys.
// How fast it goes, its players say: from 14 pictures a second (a laptop) to 60. The town counts it (ui/flyWalk.mjs's pace). NOT TRIED: there is no copy of the game where this was written. Gate: tools/ship/nvForever-selfcheck.mjs.
"use strict";
const fs = require("node:fs"), path = require("node:path"), os = require("node:os"), { spawn } = require("node:child_process");
const PLACES = Object.freeze({ goodsprings: "Goodsprings" }), NAMES = process.platform === "win32" ? ["nvforever.exe"] : ["nvforever.sh", "nvforever"];

function createNvForever({ env = process.env, dir = env.SWEK_NVFOREVER || path.join(os.homedir(), ".swek", "nvforever"), names = NAMES, run = spawn, soon = 1500 } = {}) {
    let child = null, over = "", asked = false;
    const is = (f) => { try { return fs.statSync(f).isFile(); } catch (e) { return false; } }, folders = () => { try { return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(dir, e.name)).sort(); } catch (e) { return []; } };
    /** In the folder, or one deeper, as a release unpacks. */
    const program = () => { for (const d of [dir, ...folders()]) for (const n of names) if (is(path.join(d, n))) return path.join(d, n); return ""; };
    const status = () => ({ ok: true, dir, program: !!program(), running: !!child, over });
    /** Starts it, once. where: a name of PLACES, or nothing: its main menu, for a first time. */
    async function start(where = "") {
        if (child) return { ...status(), was: true }; const at = program(); if (!at) return { ok: false, dir, program: false, error: `put NVForever in ${dir} first` }; if (where && !Object.hasOwn(PLACES, where)) return { ok: false, error: "no such place" };
        const words = where ? ["--cell", PLACES[where], "--play", "--no-messages", "--no-music", "--size", "1280x720"] : []; over = ""; asked = false; let me; try { me = run(at, words, { cwd: path.dirname(at), stdio: "ignore", shell: false }); } catch (e) { return { ok: false, error: "NVForever did not start: " + e.message }; }
        child = me; const ends = new Promise((done) => { const gone = (why) => { if (child === me) { child = null; over = asked ? "" : why; } done(); }; me.on("error", (e) => gone("it did not start: " + e.message)); me.on("exit", (code) => gone(code ? `it ended by itself (${code})` : "")); });
        await Promise.race([ends, new Promise((r) => setTimeout(r, soon))]); if (!child && over) return { ok: false, error: "NVForever: " + over + ". Start it once by hand: it asks where your game is" }; return status();   // whoever has no graphics for it, or no game, hears so at once
    }
    const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };
    /** Ends the one that was started here, and no other; and looks whether it has ended: asked first, and after a while made to. */
    async function stop() {
        const me = child; if (!me) return status(); asked = true; for (const how of ["SIGTERM", "SIGKILL"]) { me.kill(how); for (let t = 0; t < soon + 1500 && child === me && alive(me.pid); t += 50) await new Promise((r) => setTimeout(r, 50)); if (child !== me || !alive(me.pid)) { if (child === me) child = null; return status(); } }
        return { ...status(), ok: false, error: "New Vegas did not close; close its window by hand" };
    }
    return { status, start, stop };
}
module.exports = { createNvForever, PLACES };
