// WebGLEngine/ai-bridge/routes/brain.js -- 2026-12-30 -- /brain ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, _announcePeers, _peerJSON, publishedBrains }) {
      // v2735 — fleet ops: the master check as a fleet-wide operation, and real work dispatched across the LAN.
      {
          const _impESM = (rel) => import(require("url").pathToFileURL(require("path").resolve(__dirname, rel)).href);
          const _fail = (e) => { try { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String((e && e.message) || e) })); } catch {} };
          const _readBody = (cb) => { let bd = ""; req.on("data", (c) => bd += c); req.on("end", () => { let j = {}; try { j = JSON.parse(bd || "{}"); } catch {} cb(j); }); };
          if (req.method === "GET" && req.url === "/fingerprint/master") {
              _impESM("../tools/fingerprint/fingerprint.mjs").then((fp) => {
                  const f = fp.computeFingerprint();
                  let baseline = null, match = null;
                  try { const bl = require("fs").readFileSync(require("path").resolve(__dirname, "../tools/fingerprint/BASELINE.md"), "utf8"); const m = bl.match(/MASTER[^`]*`([0-9a-f]+)`/); if (m) { baseline = m[1]; match = baseline === f.master; } } catch (e) {}
                  res.writeHead(200, { "Content-Type": "application/json" });
                  res.end(JSON.stringify({ ok: true, master: f.master, baseline, match, subsystems: f.subsystems.length }));
              }).catch(_fail);
              return;
          }
          if (req.method === "POST" && req.url === "/verify/gates") {
              const cp = require("child_process").spawn(process.execPath, ["tools/check.mjs"], { cwd: require("path").resolve(__dirname, "..") });
              let out = "";
              cp.stdout.on("data", (d) => { out += d; });
              cp.stderr.on("data", (d) => { out += d; });
              cp.on("close", (code) => {
                  const fail = (out.match(/FAIL/g) || []).length;
                  const pass = (out.match(/all checks pass/g) || []).length;
                  res.writeHead(200, { "Content-Type": "application/json" });
                  res.end(JSON.stringify({ ok: code === 0, code, pass, fail, tail: out.split("\n").filter(Boolean).slice(-14).join("\n") }));
              });
              cp.on("error", (e) => _fail(e));
              return;
          }
          if (req.method === "GET" && req.url.split("?")[0] === "/groundtruth/summary") {
              _impESM("../tools/groundtruth/traceField.js").then((tf) => {
                  const u = new URL(req.url, "http://x"); const seed = parseInt(u.searchParams.get("seed") || "12", 10) || 12;
                  const scene = tf.makeScene(seed), occ = tf.makeOccluders(seed), gt = tf.groundTruth(scene, tf.CAM, occ);
                  const allD = gt.depth.flat(), mid = allD.reduce((a, b) => a + b, 0) / allD.length, near = Math.min.apply(null, allD);
                  const est = (mode) => { const e = []; for (let p = 0; p < gt.nPoints; p++) { const tr = []; for (let f = 0; f < gt.nFrames; f++) { const o = gt.obs2d[p][f]; const d = mode === "truth" ? gt.depth[p][f] : (mode === "near" ? near : mid); tr.push(tf.unproject(o[0], o[1], d)); } e.push(tr); } return e; };
                  let vis = 0, tot = 0; for (const tr of gt.visible) for (const v of tr) { tot++; if (v) vis++; }
                  res.writeHead(200, { "Content-Type": "application/json" });
                  res.end(JSON.stringify({ nPoints: gt.nPoints, nFrames: gt.nFrames, visibleFrac: vis / tot, cheatEpe: tf.scoreEstimate(est("truth"), gt.tracks3d).epe, midEpe: tf.scoreEstimate(est("mid"), gt.tracks3d).epe, nearEpe: tf.scoreEstimate(est("near"), gt.tracks3d).epe }));
              }).catch(_fail);
              return;
          }
          if (req.method === "POST" && req.url === "/fleet/fingerprint-check") {
              Promise.all([_impESM("../tools/fingerprint/fingerprint.mjs"), _impESM("../brain/agent/fleetFingerprint.js")]).then(async ([fp, ff]) => {
                  const localMaster = fp.computeFingerprint().master;
                  const peers = _announcePeers().map((u) => ({ id: u, url: String(u).replace(/\/+$/, "") }));
                  const fetchMasterFn = async (peer) => { const r = await _peerJSON(peer.url, "/fingerprint/master", "GET", null, 8000); if (!r || r.ok === false || !r.master) throw new Error((r && r.error) || "no master"); return r.master; };
                  const report = await ff.collectFleetMasters(localMaster, peers, fetchMasterFn);
                  res.writeHead(200, { "Content-Type": "application/json" });
                  res.end(JSON.stringify({ ok: true, report, summary: ff.summarizeFleetCheck(report) }));
              }).catch(_fail);
              return;
          }
          if (req.method === "POST" && req.url === "/work/solve") {
              _readBody((j) => {
                  _impESM("../brain/agent/dispatch.js").then((d) => {
                      const t0 = Date.now(); const result = d.solveTaskWork(j.task || { size: 1, kind: 0 }); const solveMs = (Date.now() - t0) || 1;
                      res.writeHead(200, { "Content-Type": "application/json" });
                      res.end(JSON.stringify({ ok: true, result, solveMs }));
                  }).catch(_fail);
              });
              return;
          }
          if (req.method === "POST" && req.url === "/fleet/dispatch") {
              _readBody((j) => {
                  Promise.all([_impESM("../brain/agent/dispatch.js"), _impESM("../brain/agent/fleet.js")]).then(async ([d, fleet]) => {
                      const tasks = j.tasks || [], nKinds = j.nKinds || 4;
                      const peers = _announcePeers().map((u) => String(u).replace(/\/+$/, ""));
                      if (!peers.length) { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "no peers to dispatch to" })); return; }
                      const sendFn = async (idx, task) => { const r = await _peerJSON(peers[idx], "/work/solve", "POST", { task }, 30000); return { result: r && r.result, solveMs: (r && r.solveMs) || 1 }; };
                      const sched = fleet.schedLearned({ nBrains: peers.length, nKinds });
                      const out = await d.dispatchTasks(tasks, peers.length, sendFn, sched);
                      res.writeHead(200, { "Content-Type": "application/json" });
                      res.end(JSON.stringify({ ok: true, makespan: out.makespan, assign: out.assign, results: out.results, peers }));
                  }).catch(_fail);
              });
              return;
          }
          // v_epg — peer brain sharing ("fly peer vs fly peer"): a peer PUBLISHES its currently-trained
          // drivePolicy/gunnerPolicy weight vector in brain/peerBrain.mjs's portable format (the SAME format
          // race-brain.html's Export button already writes to a file, now POSTed instead of downloaded); other
          // peers ask what a given peer is offering (/brain/mine), and /brain/fleet aggregates that across every
          // known peer the same way /fleet/fingerprint-check above aggregates /fingerprint/master. Validated
          // server-side through peerBrain.mjs's own importBrain() against the real drivePolicy.mjs/gunnerPolicy.mjs
          // shape -- the SAME check the browser already runs before it ever gets here, not a second copy of the
          // rule that could drift from it.
          if (req.method === "POST" && req.url === "/brain/publish") {
              _readBody((j) => {
                  Promise.all([_impESM("../brain/peerBrain.mjs"), _impESM("../brain/drivePolicy.mjs"), _impESM("../brain/gunnerPolicy.mjs"), _impESM("../brain/pilotPolicy.mjs")]).then(([PB, D, GP, PP]) => {
                      const blob = j.blob, descriptors = { drivePolicy: PB.describePolicy("drivePolicy", D), gunnerPolicy: PB.describePolicy("gunnerPolicy", GP), pilotPolicy: PB.describePolicy("pilotPolicy", PP) };
                      const desc = blob && descriptors[blob.policy];
                      res.writeHead(200, { "Content-Type": "application/json" });
                      if (!desc) { res.end(JSON.stringify({ ok: false, error: "no such policy: " + JSON.stringify(blob && blob.policy) })); return; }
                      const r = PB.importBrain(desc, blob);
                      if (!r.ok) { res.end(JSON.stringify({ ok: false, error: r.reason })); return; }
                      publishedBrains.set(blob.policy, blob);
                      res.end(JSON.stringify({ ok: true, policy: blob.policy }));
                  }).catch(_fail);
              });
              return;
          }
          if (req.method === "GET" && req.url === "/brain/mine") {
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ ok: true, brains: [...publishedBrains.values()] }));
              return;
          }
          if (req.method === "GET" && req.url === "/brain/fleet") {
              (async () => {
                  const peers = _announcePeers().map((u) => String(u).replace(/\/+$/, ""));
                  const out = [];
                  await Promise.all(peers.map(async (peer) => {
                      try { const r = await _peerJSON(peer, "/brain/mine", "GET", null, 5000); if (r && r.ok && r.brains && r.brains.length) out.push({ peer, brains: r.brains }); } catch {}
                  }));
                  res.writeHead(200, { "Content-Type": "application/json" });
                  res.end(JSON.stringify({ ok: true, peers: out }));
              })().catch(_fail);
              return;
          }
      }
    return NEXT;
};

exports.part2 = function (req, res, { ENGINE_ROOT, path, sendJson }) {
    // v3968 -- THE BROWSER HALF OF THE BRAIN LESSON CORPUS.
    //
    // brain/rl/lessons.mjs writes straight to disk under Node, and a browser cannot. brain-lab.html is the ONE
    // place in this tree that runs createWatchdog today, so without this route the only surface that currently
    // produces stall/revert verdicts could not contribute a single record -- the corpus would accumulate only
    // from Node drivers, and the page that actually trains policies in front of a person would be silent.
    //
    // ONE FILE, ONE OWNER. The path comes from lessons.mjs rather than being re-spelled here, so the browser
    // and Node halves cannot drift into writing two corpora that each look complete.
    if (req.url.split("?")[0] === "/brain/lessons") {
        const lessons = () => import(require("url").pathToFileURL(path.join(ENGINE_ROOT, "brain", "rl", "lessons.mjs")).href);
        if (req.method === "GET") {
            lessons().then((L) => {
                const all = L.readLessons();
                const u = new URL(req.url, "http://x");
                const env = (u.searchParams.get("env") || "").trim().toLowerCase();
                const rows = env ? all.filter((r) => String(r.env || "").toLowerCase().includes(env)) : all;
                sendJson({ ok: true, path: L.lessonsPath(), total: all.length, count: rows.length,
                           lessons: rows.slice(-500) });
            }).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }));
            return;
        }
        if (req.method === "POST") {
            // The body is ONE JSON record, exactly what recordLesson() built browser-side. It is re-validated
            // through makeRecord rather than appended raw: a route that appends whatever arrives is a way to
            // write arbitrary lines into a file the engine later reads back and trusts.
            let body = ""; req.on("data", (c) => { body += c; if (body.length > 8192) req.destroy(); });
            req.on("end", () => {
                lessons().then((L) => {
                    let d = null; try { d = JSON.parse(body || "{}"); } catch { }
                    if (!d || typeof d !== "object") { sendJson({ ok: false, error: "not a JSON record" }); return; }
                    const wrote = L.recordLesson(d);
                    sendJson({ ok: !!wrote, written: !!wrote, health: L.health() });
                }).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }));
            });
            return;
        }
    }
    return NEXT;
};
