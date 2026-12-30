// WebGLEngine/tools/ship/peerJobsBundle.mjs -- UNNUMBERED (the version is chosen at ship time) (the command is tools/ship/peerJobsCmd.mjs: `watch --bundles` and `bundle`; the gate is tools/ship/peerJobsBundle-selfcheck.mjs)
//
// A BUNDLE FROM THE DOWNLOADS FOLDER, PUSHED BY A PERSON'S WORD (2026-12-28, Keith: "the rig-peer could also monitor a set directory, in this case my downloads folder for a "*.bundle" file and then a running
// rig-peer could ask to upload it into git for me?"). A chat that cannot reach GitHub hands over its commits as a git bundle; the rig, which can, shows them and pushes them on "y".
// A DOWNLOADED FILE IS NOT TRUSTED: only a branch under claude/ is ever pushed (never main, never the queue), only forward (nothing on GitHub is written over, there is no force here), only the commit that was
// shown. The objects go to a ref of their own, refs/swek-bundles/: no branch, file or index of the checkout changes, nothing in the bundle is run, and the file itself is never moved or removed.
"use strict";
import path from "node:path";
import * as P from "./peerJobs.mjs";

export const BRANCH = /^refs\/heads\/(claude\/[A-Za-z0-9][A-Za-z0-9._/-]*)$/, SHOWN = 20;
const line = (r) => String(r.stdout || "").trim();
/** Text from a bundle as it may be printed: no control characters (a commit's subject could otherwise move the cursor or recolour the question). */
export const plain = (s, n = 160) => String(s || "").replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "?").slice(0, n);
/** The bundles in a folder: [{ file, key }], the oldest first; `key` changes when the file does (a download that is still growing is looked at again). A folder that cannot be read has none. */
export function bundlesIn(io, dir) {
    let names = []; try { names = io.fs.readdirSync(dir); } catch (e) { return []; }
    return names.filter((n) => /\.bundle$/i.test(n)).map((n) => { const file = path.join(dir, n); try { const s = io.fs.statSync(file); return s.isFile() ? { file, key: `${file}|${s.size}|${s.mtimeMs}`, at: s.mtimeMs } : null; } catch (e) { return null; } }).filter(Boolean).sort((a, b) => a.at - b.at);
}
/**
 * What one bundle would do to `remote`, seen from the checkout `eng`: { state, why, branch, sha, tip, lines }. state "offer" (it can be pushed: `lines` is what a person is shown), "done" (the remote has it),
 * "no" (it cannot be pushed, and why), "wait" (the remote cannot be asked now).
 */
export function look(io, eng, file, remote = "origin") {
    const git = (...a) => io.git(a, { cwd: eng }), no = (why) => ({ state: "no", why }), said = (r) => P.gitWords(r.stderr || r.stdout, 200);
    const h = git("bundle", "list-heads", file); if (h.status !== 0) return no("it is not a git bundle, or not a whole one: " + plain(said(h), 200));
    const heads = line(h).split(/\r?\n/).map((l) => l.match(/^([0-9a-f]{40,64}) (\S+)$/)).filter(Boolean).filter((m) => m[2] !== "HEAD");
    if (heads.length !== 1) return no(`it holds ${heads.length} branches: one is wanted`);
    const sha = heads[0][1], m = heads[0][2].match(BRANCH), branch = m && m[1];
    if (!branch || git("check-ref-format", "refs/heads/" + branch).status !== 0) return no(`it holds ${plain(heads[0][2])}: only a branch under claude/ is pushed from a bundle`);
    const f = git("fetch", "-q", remote, `+refs/heads/*:refs/remotes/${remote}/*`), l = f.status === 0 ? git("ls-remote", remote, "refs/heads/" + branch) : f;
    if (l.status !== 0) return { state: "wait", why: plain(said(l), 200), trouble: P.queueTrouble(l.stderr || l.stdout) };
    const tip = line(l).split(/\s/)[0] || "";
    const v = git("bundle", "verify", file); if (v.status !== 0) return no("it does not fit this checkout: " + plain(said(v), 200));
    const ref = "refs/swek-bundles/" + branch, g = git("-c", "fetch.fsckObjects=true", "fetch", "-q", "--no-tags", file, `+refs/heads/${branch}:${ref}`);
    if (g.status !== 0 || line(git("rev-parse", ref)) !== sha) return no("its commits could not be read: " + plain(said(g), 200));
    if (tip && git("merge-base", "--is-ancestor", sha, tip).status === 0) return { state: "done", why: `${branch} on ${remote} has it already`, branch, sha, tip };
    if (tip && git("merge-base", "--is-ancestor", tip, sha).status !== 0) return no(`${branch} on ${remote} has commits this bundle does not know (${tip.slice(0, 10)}): it would write over them`);
    const base = tip || line(git("merge-base", sha, `refs/remotes/${remote}/main`)); if (!base) return no(`${branch} shares no history with ${remote}/main`);
    const n = Number(line(git("rev-list", "--count", `${base}..${sha}`))), log = line(git("log", `-${SHOWN}`, "--format=%h %an: %s", `${base}..${sha}`)).split(/\r?\n/).filter(Boolean), names = line(git("diff", "--name-only", base, sha)).split(/\r?\n/).filter(Boolean), flows = names.filter((x) => /^"?\.github\//.test(x));
    return { state: "offer", why: "", branch, sha, tip, lines: [`branch   ${branch}${tip ? "" : " (NEW on " + remote + ")"}`, `commits  ${n}, up to ${sha.slice(0, 10)}`, ...log.map((x) => "         " + plain(x)), ...(n > log.length ? [`         ... and ${n - log.length} more`] : []), `files    ${plain(line(git("diff", "--shortstat", base, sha))) || "none"}`, ...(flows.length ? [`CAREFUL  it changes what GitHub itself runs: ${plain(flows.join(", "))}`] : [])] };
}
/** Pushes the commit that was shown, forward only; { ok, why }. ok only when the remote says it has that commit. */
export function send(io, eng, offer, remote = "origin") {
    const git = (...a) => io.git(a, { cwd: eng }), p = git("push", "-q", remote, `${offer.sha}:refs/heads/${offer.branch}`);
    if (p.status !== 0) return { ok: false, why: plain(P.gitWords(p.stderr || p.stdout, 250), 250) };
    const now = line(git("ls-remote", remote, "refs/heads/" + offer.branch)).split(/\s/)[0]; if (now !== offer.sha) return { ok: false, why: `${remote} does not show the commit after the push` };
    git("update-ref", "-d", "refs/swek-bundles/" + offer.branch); return { ok: true, why: "" };
}
