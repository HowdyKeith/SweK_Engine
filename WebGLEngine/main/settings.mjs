// WebGLEngine/main/settings.mjs -- 2026-12-30 -- OUT OF main.js: the pages of the settings panel.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function settings1({ _schema, _setFloodFlow, _setRiver, _setWatershed, main, mountLocalMlxPanel, populateModels }) {
window.watershed = {
    on:  () => { _setWatershed(true);  console.log("[watershed] ON — snowmelt → streams → lakes → overflow → sea, with deltas"); },
    off: () => { _setWatershed(false); console.log("[watershed] OFF"); },
    status: () => ({ running: !!main._watershedTimer, sediment: window.flood?.sediment, carved: window.flood?.carved, activeFlow: window.flood?.flow?.size }),
};

_schema.push({ id: "terrain", label: "Terrain", icon: "⛰", controls: [
    { id: "eroRadius", label: "Erosion radius", hint: "Bake area around camera", type: "slider", min: 16, max: 96, step: 1,
      get: () => main.eroRadius, set: (v) => { main.eroRadius = v | 0; } },
    { id: "eroDrops", label: "Erosion droplets", hint: "More = stronger carve", type: "slider", min: 2000, max: 40000, step: 1000,
      get: () => main.eroDrops, set: (v) => { main.eroDrops = v | 0; } },
    { id: "eroRun", label: "Erode @ camera", hint: "Hydraulic erosion — persistent (Reset World undoes it)", type: "button",
      action: () => { if (!window.erosionHM) { console.warn("[erosion] not ready"); return; }
          const r = window.erosionHM.bakeHere({ radius: main.eroRadius, droplets: main.eroDrops });
          window.kpop?.info?.("Erosion", `cols ${r.cols} · +${r.added}/-${r.removed}`); console.log("[erosion]", r); } },
    { id: "flMode", label: "Flood mode", hint: "Puddle (local) / Lake (to level) / Dam (big release)", type: "select", options: ["Puddle", "Lake", "Dam"],
      get: () => main.flMode, set: (v) => { main.flMode = v; } },
    { id: "flLevel", label: "Lake level (y)", hint: "Waterline for Lake mode", type: "slider", min: 1, max: 40, step: 1,
      get: () => main.flLevel, set: (v) => { main.flLevel = v | 0; } },
    { id: "flVolume", label: "Flood volume", hint: "Water amount for Puddle / Dam", type: "slider", min: 100, max: 20000, step: 100,
      get: () => main.flVolume, set: (v) => { main.flVolume = v | 0; } },
    { id: "flRun", label: "Flood @ camera", hint: "Place water at the camera", type: "button",
      action: () => { if (!window.flood) { console.warn("[flood] not ready"); return; }
          let r; if (main.flMode === "Lake") r = window.flood.lakeHere(main.flLevel);
          else if (main.flMode === "Puddle") r = window.flood.puddleHere(Math.min(main.flVolume, 800));
          else r = window.flood.damBreakHere(main.flVolume);
          window.kpop?.info?.("Flood", `${main.flMode}: +${r.placed} @ y${r.level}`); console.log("[flood]", r); } },
    { id: "flDrainR", label: "Drain radius", hint: "Area to clear water", type: "slider", min: 8, max: 128, step: 1,
      get: () => main.flRadius, set: (v) => { main.flRadius = v | 0; } },
    { id: "flDrain", label: "Drain @ camera", hint: "Remove nearby water", type: "button",
      action: () => { if (!window.flood) return; const r = window.flood.drainHere(main.flRadius);
          window.kpop?.info?.("Drain", `removed ${r.removed}`); console.log("[drain]", r); } },
    { id: "flFlow", label: "Animated flow", hint: "Water rushes + settles over time while ON", type: "toggle",
      get: () => !!main._floodTimer, set: (v) => _setFloodFlow(v) },
    { id: "flFlowRate", label: "Flow rate", hint: "Higher = water moves faster", type: "slider", min: 1, max: 6, step: 1,
      get: () => main.floodFlowRate, set: (v) => { main.floodFlowRate = v | 0; } },
    { id: "flGush", label: "Gush @ camera", hint: "Pour a water source that flows + settles", type: "button",
      action: () => { const r = window.flood?.gushHere?.(); window.kpop?.info?.("Flood", `gush +${r?.placed ?? 0}`); if (!main._floodTimer) _setFloodFlow(true); } },
    { id: "flAnimate", label: "Animate existing water", hint: "Make water already in the level flow + settle", type: "button",
      action: () => { const r = window.flood?.adoptExisting?.(); window.kpop?.info?.("Flood", `animating ${r?.adopted ?? 0} existing`); if (!main._floodTimer) _setFloodFlow(true); } },
    { id: "flRiver", label: "River flow", hint: "Springs feed water that runs downhill + carves channels", type: "toggle",
      get: () => !!main._riverTimer, set: (v) => _setRiver(v) },
    { id: "flCarve", label: "Carve strength", hint: "How fast rivers cut their bed (0 = flow without carving)", type: "slider", min: 0, max: 1, step: 0.05,
      get: () => main.riverCarve, set: (v) => { main.riverCarve = v; } },
    { id: "flSpring", label: "Add spring @ camera", hint: "Place a river source where you're standing", type: "button",
      action: () => { const r = window.flood?.springHere?.(); window.kpop?.info?.("River", `${r?.springs ?? 0} spring(s)`); if (!main._riverTimer) _setRiver(true); } },
    { id: "flClearSprings", label: "Clear springs", hint: "Remove all river sources", type: "button",
      action: () => { window.flood?.clearSprings?.(); window.kpop?.info?.("River", "springs cleared"); } },
]});

// --- KPop Listener (PS listener controls) + Assets (Ollama variants) tabs ---
_schema.push({ id: "kpopListener", label: "KPop Listener", icon: "🔔", controls: [
    { id: "kpopToasts", label: "KPop toasts", hint: "WinRT toast notifications via the listener", type: "toggle",
      get: () => { try { return localStorage.getItem("voxelEngine.kpopToasts") === "1"; } catch { return false; } },
      set: (v) => { try { localStorage.setItem("voxelEngine.kpopToasts", v ? "1" : "0"); } catch {}
          try { window.kpop?.setEnabled?.(v); if (v) window.kpop?.success?.("KPop bridge connected", "Engine events will appear as toasts."); } catch {} } },
    { id: "listenerCtl", label: "Listener: start / stop", hint: "KPopListener.ps1 via the relay", type: "button",
      action: async () => { try {
          const st = await fetch("/kpop/spawn-state").then((r) => r.json()).catch(() => ({}));
          const url = st?.running ? "/kpop/stop" : "/kpop/launch";
          const j = await fetch(url, { method: "POST" }).then((r) => r.json()).catch(() => ({}));
          window.kpop?.info?.("Listener", j?.ok ? (st?.running ? "stopped" : "started") : ("error: " + (j?.error || "?"))); 
      } catch (e) { console.warn(e); } } },
    // v1117 — the former standalone LISTENER panel (bridge status, listener
    // control, Tama emotions, speak, toast tests, avatar windows, robot config,
    // client debug, recent events) merged in here. The left-edge LISTENER tab is
    // retired; this adopts the same live, already-wired panel.
    { id: "listenerPanel", type: "custom", label: "Listener panel",
      render(host) { try { window._listenerMenu?.adoptInto?.(host); } catch (e) { console.warn("[listener] adopt:", e?.message ?? e); } } },
]});

// v1108 — Outlook section: live unread count, manual launch, auto-start toggle.
_schema.push({ id: "outlook", label: "Outlook", icon: "\uD83D\uDCE7", controls: [
    { id: "olStatus", type: "custom", label: "Inbox unread",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div");
          hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = "Reads your Outlook desktop <b>Inbox</b> unread count (Gmail too, if it's added to Outlook). Windows + Outlook only.";
          host.appendChild(hint);
          // v1562 - explicit "what wont work under Bun" note; the live dots below are authoritative.
          const bunCaveat = document.createElement("div"); bunCaveat.style.cssText = "color:#caa05a; font-size:11px; line-height:1.5; margin-top:2px;";
          bunCaveat.innerHTML = "<b>What can be flaky under Bun:</b> Discord voice (@discordjs/voice + native opus/sodium), some native addons (openrgb-sdk, ffmpeg-static), and the embedded MQTT broker (aedes) on some builds. If any dot below is red under Bun, boot that machine under Node. Bun is fine where every dot stays green.";
          host.appendChild(bunCaveat);
          const row = document.createElement("div");
          row.style.cssText = "display:flex; gap:10px; align-items:center;";
          const big = document.createElement("div");
          big.style.cssText = "font-size:24px; font-weight:700; color:#ffcf6b; min-width:42px; text-align:center;";
          big.textContent = "\u2014";
          const refresh = document.createElement("button");
          refresh.textContent = "\u21BB Refresh";
          refresh.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span");
          msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1;";
          row.append(big, refresh, msg); host.appendChild(row);
          async function poll() {
              msg.textContent = "checking\u2026"; msg.style.color = "#8b97a8";
              try {
                  const j = await fetch("/outlook/unread", { cache: "no-store" }).then(r => r.json());
                  if (j && j.ok) { big.textContent = String(j.unread); msg.textContent = "unread"; msg.style.color = "#9fe88f"; }
                  else if (j && j.starting) { big.textContent = "\u2014"; msg.textContent = "launching Outlook\u2026 refresh in a few seconds"; msg.style.color = "#ffcf6b"; }
                  else { big.textContent = "\u2014"; msg.textContent = (j && j.error) || "Outlook not available"; msg.style.color = "#f88"; }
              } catch (e) { big.textContent = "\u2014"; msg.textContent = "bridge error"; msg.style.color = "#f88"; }
          }
          refresh.addEventListener("click", poll);
          poll();
      } },
    { id: "olStart", label: "Start Outlook now", hint: "Launches Outlook as a normal app so it stays open for polling.", type: "button",
      action: async () => { try { const j = await fetch("/outlook/start", { method: "POST" }).then(r => r.json()); window.kpop?.info?.("Outlook", j?.ok ? "launching\u2026" : ("error: " + (j?.error || "?"))); } catch (e) { window.kpop?.info?.("Outlook", "bridge error"); } } },
    { id: "olAuto", label: "Auto-start when closed", hint: "When a mail poll finds Outlook closed, launch it automatically (throttled).", type: "toggle",
      get: () => { try { return localStorage.getItem("voxelengine.outlookAutostart") !== "0"; } catch { return true; } },
      set: async (v) => { try { localStorage.setItem("voxelengine.outlookAutostart", v ? "1" : "0"); } catch {}
          try { await fetch("/outlook/autostart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ on: !!v }) }); } catch {}
          window.kpop?.info?.("Outlook", v ? "will auto-start when closed" : "auto-start off"); } },
    // v1121 — PetFBI auto-trigger: read inbox -> assemble -> route -> (email).
    { id: "petfbiAuto", type: "custom", label: "PetFBI auto-trigger (from inbox)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:7px;";
          const mkBtn = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = `padding:5px 12px;background:${bg};color:#cfe;border:1px solid ${bd};border-radius:5px;cursor:pointer;font-size:11px;`; return b; };
          const mkInput = (ph, w) => { const i = document.createElement("input"); i.type = "text"; i.autocomplete = "off"; i.placeholder = ph; i.style.cssText = `padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;width:${w || "120px"};`; return i; };
          const chkRow = (labelText) => { const w = document.createElement("label"); w.style.cssText = "display:flex;gap:7px;align-items:center;font-size:12px;color:#cde;"; const c = document.createElement("input"); c.type = "checkbox"; w.append(c, document.createTextNode(labelText)); return { w, c }; };

          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Reads new inbox emails and runs the PetFBI chain on each \u2014 assemble the report, route through the workbook (groups + Admins + Rules sheets), and, when <b>Send</b> is on, email the assigned admin. The Excel workbook drives all routing (point the bridge at it via PETFBI_XLS / PETFBI_ADMINS_XLS). Start in <b>dry run</b> to preview matches before it emails anyone.';
          host.appendChild(hint);

          const enable = chkRow("Auto-trigger on new inbox mail"); host.appendChild(enable.w);
          const send = chkRow("Send emails (off = dry assemble only)"); host.appendChild(send.w);
          const unread = chkRow("Only unread messages"); host.appendChild(unread.w);

          const filtRow = document.createElement("div"); filtRow.style.cssText = "display:flex; gap:8px; flex-wrap:wrap; align-items:center;";
          const subjIn = mkInput("subject contains\u2026", "150px"), fromIn = mkInput("sender contains\u2026", "150px");
          const everyIn = mkInput("120", "56px");
          filtRow.append(subjIn, fromIn, document.createTextNode("every"), everyIn, document.createTextNode("s")); host.appendChild(filtRow);

          const btnRow = document.createElement("div"); btnRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const runBtn = mkBtn("Run once", "#2a4d3a", "#4a7d5a"), dryBtn = mkBtn("Preview (dry run)", "#3a4a6a", "#5a6a8a"), forgetBtn = mkBtn("Forget processed", "#5a3a3a", "#8a5a5a");
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-width:120px;";
          btnRow.append(runBtn, dryBtn, forgetBtn, msg); host.appendChild(btnRow);

          const outBox = document.createElement("div"); outBox.style.cssText = "font-size:11px; font-family:ui-monospace,monospace; color:#bcd; max-height:160px; overflow:auto; background:#0c0f14; border:1px solid #1f2630; border-radius:6px; padding:6px 8px; white-space:pre-wrap; display:none;"; host.appendChild(outBox);

          const petfbi = (op, body) => fetch("/petfbi/" + op, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
          const cfgFromUI = () => ({ send: send.c.checked, onlyUnread: unread.c.checked, subjectMatch: subjIn.value.trim(), senderMatch: fromIn.value.trim(), intervalSec: parseInt(everyIn.value, 10) || 120 });
          const pushCfg = () => petfbi("autopoll", Object.assign({}, cfgFromUI(), enable.c.checked ? { on: true } : {}));
          const showResults = (j) => {
              outBox.style.display = "block";
              if (!j || !j.ok) { outBox.textContent = "\u2717 " + ((j && j.error) || "failed") + (j && j.step ? " (" + j.step + ")" : ""); return; }
              const lines = (j.results || []).map(r => (r.skipped ? "\u2014 " : r.dryRun ? "\u25CB " : r.ok ? "\u2713 " : "\u2717 ") + (r.subject || "(no subject)").slice(0, 50) + (r.from ? "  <" + r.from + ">" : "") + (r.emailed ? "  \uD83D\uDCE7" : "") + (r.error ? "  " + r.error : ""));
              outBox.textContent = `scanned ${j.scanned} \u00B7 matched ${j.matched}\n` + (lines.join("\n") || "(nothing matched the filter)");
          };

          (async () => { const s = await fetch("/petfbi/autostatus", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(r => r.json()).catch(() => null); if (s && s.ok) { enable.c.checked = s.on; const c = s.cfg || {}; send.c.checked = !!c.send; unread.c.checked = c.onlyUnread !== false; subjIn.value = c.subjectMatch || ""; fromIn.value = c.senderMatch || ""; everyIn.value = String(c.intervalSec || 120); if (s.seenCount) msg.textContent = s.seenCount + " processed so far"; } })();

          enable.c.addEventListener("change", async () => { msg.textContent = enable.c.checked ? "starting\u2026" : "stopping\u2026"; const j = await petfbi("autopoll", Object.assign({ on: enable.c.checked }, cfgFromUI())); msg.textContent = j && j.on ? "auto-trigger on" : "auto-trigger off"; msg.style.color = j && j.on ? "#9fe88f" : "#8b97a8"; });
          for (const el of [send.c, unread.c]) el.addEventListener("change", pushCfg);
          for (const el of [subjIn, fromIn, everyIn]) el.addEventListener("change", pushCfg);
          runBtn.addEventListener("click", async () => { msg.textContent = "processing\u2026"; msg.style.color = "#8b97a8"; showResults(await petfbi("process", cfgFromUI())); msg.textContent = "done"; });
          dryBtn.addEventListener("click", async () => { msg.textContent = "previewing\u2026"; msg.style.color = "#8b97a8"; showResults(await petfbi("process", Object.assign(cfgFromUI(), { dryRun: true }))); msg.textContent = "preview"; });
          forgetBtn.addEventListener("click", async () => { await petfbi("forgetseen"); msg.textContent = "cleared processed list"; msg.style.color = "#ffcf6b"; });
      } },
]});

// v1109 — Gmail (IMAP) section: direct unread without Outlook, app-password based.
_schema.push({ id: "gmail", label: "Gmail", icon: "\uD83D\uDCEC", controls: [
    { id: "gmailCfg", type: "custom", label: "Gmail unread (IMAP)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div");
          hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = "Direct Gmail unread via IMAP \u2014 no Outlook needed. Requires a Google <b>app password</b> (Account \u2192 Security \u2192 App passwords, 2-Step Verification on). Stored locally at ~/.voxelbridge/gmail.json, never in the project.";
          host.appendChild(hint);
          const mk = (labelText, type, ph) => { const w = document.createElement("label"); w.style.cssText = "display:flex;flex-direction:column;gap:2px;font-size:11px;color:#9bb0c8;"; const l = document.createElement("span"); l.textContent = labelText; const i = document.createElement("input"); i.type = type; i.placeholder = ph; i.autocomplete = "off"; i.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; w.append(l, i); host.appendChild(w); return i; };
          const userIn = mk("Gmail address", "text", "you@gmail.com");
          const passIn = mk("App password (16 chars)", "password", "xxxx xxxx xxxx xxxx");
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:8px; align-items:center; flex-wrap:wrap;";
          const saveBtn = document.createElement("button"); saveBtn.textContent = "Save"; saveBtn.style.cssText = "padding:5px 14px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:12px;";
          const checkBtn = document.createElement("button"); checkBtn.textContent = "\u21BB Check unread"; checkBtn.style.cssText = "padding:5px 14px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:12px;";
          const big = document.createElement("div"); big.style.cssText = "font-size:20px;font-weight:700;color:#ffcf6b;min-width:36px;text-align:center;"; big.textContent = "\u2014";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px;color:#8b97a8;flex:1;min-width:120px;";
          row.append(saveBtn, checkBtn, big, msg); host.appendChild(row);
          fetch("/gmail/config").then(r => r.json()).then(c => { if (c) { userIn.value = c.user || ""; if (c.hasPass) passIn.placeholder = "\u2022\u2022\u2022\u2022 saved (leave blank to keep)"; } }).catch(() => {});
          async function check() { msg.textContent = "checking\u2026"; msg.style.color = "#8b97a8"; try { const j = await fetch("/gmail/unread", { cache: "no-store" }).then(r => r.json()); if (j && j.ok) { big.textContent = String(j.unread); msg.textContent = "unread"; msg.style.color = "#9fe88f"; } else { big.textContent = "\u2014"; msg.textContent = (j && j.error) || "failed"; msg.style.color = "#f88"; } } catch (e) { msg.textContent = "bridge error"; msg.style.color = "#f88"; } }
          saveBtn.addEventListener("click", async () => {
              const body = { user: userIn.value.trim() }; const p = passIn.value; if (p) body.pass = p.replace(/\s+/g, "");
              msg.textContent = "saving\u2026"; msg.style.color = "#8b97a8";
              try { const j = await fetch("/gmail/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()); passIn.value = ""; if (j && j.hasPass) passIn.placeholder = "\u2022\u2022\u2022\u2022 saved (leave blank to keep)"; msg.textContent = "saved \u2014 checking\u2026"; msg.style.color = "#9fe88f"; check(); } catch (e) { msg.textContent = "save failed"; msg.style.color = "#f88"; }
          });
          checkBtn.addEventListener("click", check);
          // v1130 — store the Gmail app password in the Windows Credential Manager
          const vrow = document.createElement("div"); vrow.style.cssText = "display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-top:6px; border-top:1px solid #1d2736; padding-top:6px;";
          const vLbl = document.createElement("span"); vLbl.style.cssText = "font-size:11px;color:#9bb0c8;flex-basis:100%;"; vLbl.textContent = "Windows Credential Manager (keep the password out of gmail.json)";
          const vStore = document.createElement("button"); vStore.textContent = "Store in vault"; vStore.style.cssText = "padding:4px 11px;background:#3a2a5a;color:#e6cfff;border:1px solid #6a4a9a;border-radius:5px;cursor:pointer;font-size:11px;";
          const vForget = document.createElement("button"); vForget.textContent = "Forget"; vForget.style.cssText = "padding:4px 11px;background:#5a3a3a;color:#fbb;border:1px solid #8a5a5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const vMsg = document.createElement("span"); vMsg.style.cssText = "font-size:11px;color:#8b97a8;flex:1;min-width:100px;";
          vrow.append(vLbl, vStore, vForget, vMsg); host.appendChild(vrow);
          const credApi = (op, body) => fetch("/cred/" + op, { method: body ? "POST" : "GET", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
          credApi("status").then(s => { if (s && s.ok && s.available && s.items && s.items.gmailPass) vMsg.textContent = s.items.gmailPass.stored ? "vault: password stored" : "vault: none stored"; else if (s && !s.available) vMsg.textContent = "vault: " + (s.reason || "Windows only"); });
          vStore.addEventListener("click", async () => { const p = passIn.value.replace(/\s+/g, ""); if (!p) { vMsg.textContent = "type the app password above first"; vMsg.style.color = "#f88"; return; } vMsg.textContent = "storing\u2026"; const j = await credApi("set", { target: "gmailPass", secret: p }); if (j.ok) { await credApi("load"); vMsg.textContent = "\u2713 stored in Windows vault (and loaded)"; vMsg.style.color = "#9fe88f"; passIn.value = ""; } else { vMsg.textContent = "\u2717 " + j.error; vMsg.style.color = "#f88"; } });
          vForget.addEventListener("click", async () => { const j = await credApi("del", { target: "gmailPass" }); vMsg.textContent = j.ok ? "\u2713 removed from vault" : "\u2717 " + j.error; vMsg.style.color = "#ffcf6b"; });
      } },
]});

// v1122 — generic, Excel-driven email rule engine (any email purpose).
_schema.push({ id: "emailRules", label: "Email Rules", icon: "\uD83D\uDCEB", controls: [
    { id: "rulesCfg", type: "custom", label: "Excel-driven email rules",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:7px;";
          const mkBtn = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = `padding:5px 12px;background:${bg};color:#cfe;border:1px solid ${bd};border-radius:5px;cursor:pointer;font-size:11px;`; return b; };
          const mkIn = (ph, w) => { const i = document.createElement("input"); i.type = "text"; i.autocomplete = "off"; i.placeholder = ph; i.style.cssText = `padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;width:${w || "100%"};`; return i; };
          const lbl = (t) => Object.assign(document.createElement("span"), { textContent: t, style: "font-size:11px;color:#9bb0c8;" });
          const chk = (t) => { const w = document.createElement("label"); w.style.cssText = "display:flex;gap:7px;align-items:center;font-size:12px;color:#cde;"; const c = document.createElement("input"); c.type = "checkbox"; w.append(c, document.createTextNode(t)); return { w, c }; };

          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Purpose-neutral version of the PetFBI routing: an <b>EmailRules</b> sheet in a workbook drives everything. Columns (all optional): <code>Enabled, Name, MatchFrom, MatchSubject, MatchBody, MatchState, MatchTown, MatchAny, To, Subject, Body</code>. Match cells are case-insensitive substrings or <code>/regex/i</code>; <code>To/Subject/Body</code> are templates that expand <code>{from} {subject} {body} {state} {date}</code> etc. Each incoming email is matched and the templated mail is sent via your PetFBI mailer transport. The workbook is portable \u2014 edit locally, hand it to another machine, same behaviour.';
          host.appendChild(hint);

          const xlsWrap = document.createElement("label"); xlsWrap.style.cssText = "display:flex;flex-direction:column;gap:2px;";
          const xlsIn = mkIn("C:\\\\rules\\\\EmailRules.xlsx"); xlsWrap.append(lbl("Rules workbook (.xls/.xlsx)"), xlsIn); host.appendChild(xlsWrap);
          // v1576 - show whether the workbook is actually CREATED (file on disk) and ATTACHED
          // (configured so the bridge will use it). Refreshed on load + after create/save/path edit.
          const wbStatus = document.createElement("div"); wbStatus.style.cssText = "font-size:11px; line-height:1.5; margin:1px 0 2px;"; host.appendChild(wbStatus);
          // v1582 - Python runtime status + one-click install. Email Rules needs Python 3 + openpyxl
          // to create/list/run the workbook. Probe for both, then offer: install openpyxl (pip, one
          // click), install Python (winget on Windows / brew on macOS), and a direct python.org link.
          const pyStatus = document.createElement("div"); pyStatus.style.cssText = "font-size:11px; line-height:1.5; margin:1px 0 2px;"; host.appendChild(pyStatus);
          const pyRow = document.createElement("div"); pyRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin:0 0 2px;"; host.appendChild(pyRow);
          const instPyBtn = mkBtn("Install Python", "#243042", "#3a4a5e"); instPyBtn.style.display = "none";
          const instOpxBtn = mkBtn("Install pandas + openpyxl", "#243042", "#3a4a5e"); instOpxBtn.style.display = "none";
          const dlLink = document.createElement("a"); dlLink.textContent = "Download Python \u2197"; dlLink.target = "_blank"; dlLink.rel = "noopener"; dlLink.style.cssText = "font-size:11px;color:#7fd0ff;text-decoration:none;display:none;"; dlLink.href = "https://www.python.org/downloads/";
          pyRow.append(instPyBtn, instOpxBtn, dlLink);
          const refreshPyStatus = async () => {
              let p = null; try { p = await fetch("/rules/pyprobe", { cache: "no-store" }).then(r => r.json()); } catch {}
              if (!p || !p.ok) { pyStatus.textContent = ""; instPyBtn.style.display = instOpxBtn.style.display = dlLink.style.display = "none"; return; }
              if (p.downloadUrl) dlLink.href = p.downloadUrl;
              if (!p.python) { pyStatus.style.color = "#f08a8a"; pyStatus.textContent = "\u2717 Python 3 not found \u2014 needed to create/run the rules workbook."; instPyBtn.style.display = ""; dlLink.style.display = ""; instOpxBtn.style.display = "none"; }
              else if (!p.ready) { const miss = (p.missing && p.missing.length) ? p.missing.join(" + ") : "packages"; pyStatus.style.color = "#f0a85a"; pyStatus.textContent = "\u26A0 Python " + (p.pythonVer || "3") + " found, but " + miss + " missing \u2014 the rules engine needs pandas + openpyxl."; instOpxBtn.style.display = ""; instPyBtn.style.display = "none"; dlLink.style.display = "none"; }
              else { pyStatus.style.color = "#9fe88f"; pyStatus.textContent = "\u2713 Python " + (p.pythonVer || "3") + " + pandas " + (p.pandasVer || "") + " + openpyxl " + (p.openpyxlVer || "") + " ready."; instPyBtn.style.display = instOpxBtn.style.display = dlLink.style.display = "none"; }
          };
          instOpxBtn.addEventListener("click", async () => { instOpxBtn.disabled = true; pyStatus.style.color = "#9fb3cc"; pyStatus.textContent = "installing pandas + openpyxl\u2026 (can take a few minutes \u2014 pandas is a big wheel)"; const j = await fetch("/rules/install-deps", { method: "POST" }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); instOpxBtn.disabled = false; if (j && j.ok) { pyStatus.style.color = "#9fe88f"; pyStatus.textContent = "\u2713 pandas + openpyxl installed."; } else { pyStatus.style.color = "#f88"; pyStatus.textContent = "\u2717 " + ((j && j.error) || "install failed"); } refreshPyStatus(); });
          instPyBtn.addEventListener("click", async () => { instPyBtn.disabled = true; pyStatus.style.color = "#9fb3cc"; pyStatus.textContent = "installing Python\u2026 (several minutes \u2014 watch the bridge console)"; const j = await fetch("/rules/install-python", { method: "POST" }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); instPyBtn.disabled = false; if (j && j.ok) { pyStatus.style.color = "#9fe88f"; pyStatus.textContent = "\u2713 Python installed via " + (j.via || "installer") + " \u2014 restart the bridge, then Install openpyxl."; } else { pyStatus.style.color = "#f0a85a"; pyStatus.textContent = "\u26A0 " + ((j && j.error) || "couldn't auto-install"); dlLink.style.display = ""; if (j && j.downloadUrl) dlLink.href = j.downloadUrl; } });
          refreshPyStatus();
          const refreshWbStatus = async () => {
              let s = null; try { s = await fetch("/rules/config", { cache: "no-store" }).then(r => r.json()); } catch {}
              if (!s || !s.ok) { wbStatus.textContent = ""; return; }
              const name = (s.rulesXls || "").split(/[\\/]/).pop() || "(unnamed)";
              if (!s.configured) { wbStatus.style.color = "#caa05a"; wbStatus.textContent = "\u2717 No workbook attached \u2014 set a path or pick a folder, then Create."; }
              else if (s.exists) { wbStatus.style.color = "#9fe88f"; wbStatus.textContent = "\u2713 Workbook created & attached: " + name; }
              else { wbStatus.style.color = "#f0a85a"; wbStatus.textContent = "\u26A0 Attached but not created yet \u2014 file not found. Click \u201CCreate workbook\u201D."; }
          };
          // v1566 - browse for a FOLDER (creates "Email Rules.xlsx" there) or pick an EXISTING
          // workbook, and default the path to <external asset folder>\\Email Rules.xlsx with no
          // browsing. _assetsBase is filled by the hydration below; handlers run after that.
          const joinXls = (base) => { const b = String(base || "").replace(/[\\/]+$/, ""); const sep = b.includes("\\") ? "\\" : "/"; return b + sep + "Email Rules.xlsx"; };
          let _assetsBase = "";
          const brwRow = document.createElement("div"); brwRow.style.cssText = "display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin:2px 0 4px;";
          const folderBtn = mkBtn("\uD83D\uDCC1 Browse folder\u2026", "#2a3a5a", "#4a5a8a");
          const fileBtn = mkBtn("\uD83D\uDCC4 Pick existing\u2026", "#2a3a5a", "#4a5a8a");
          const createBtn = mkBtn("\u2728 Create workbook", "#2a4d3a", "#4a7d5a");
          brwRow.append(folderBtn, fileBtn, createBtn); host.appendChild(brwRow);
          folderBtn.addEventListener("click", async () => { try { const dir = await window.pickServerPath({ mode: "folder", title: "Pick a folder for Email Rules.xlsx", start: _assetsBase || "" }); if (dir) xlsIn.value = joinXls(dir); } catch (e) { msg.style.color = "#f88"; msg.textContent = "\u2717 " + ((e && e.message) || "picker unavailable"); } });
          fileBtn.addEventListener("click", async () => { try { const f = await window.pickServerPath({ mode: "file", ext: ["xlsx", "xls"], title: "Pick an existing rules workbook", start: _assetsBase || "" }); if (f) xlsIn.value = f; } catch (e) { msg.style.color = "#f88"; msg.textContent = "\u2717 " + ((e && e.message) || "picker unavailable"); } });
          createBtn.addEventListener("click", async () => { let pth = xlsIn.value.trim(); if (!pth && _assetsBase) { pth = joinXls(_assetsBase); xlsIn.value = pth; } if (!pth) { msg.style.color = "#f88"; msg.textContent = "set a path or pick a folder first"; return; } msg.style.color = "#9fb3cc"; msg.textContent = "creating workbook\u2026"; const j = await fetch("/rules/template", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: pth }) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); if (j && j.ok) { if (j.path) xlsIn.value = j.path; await api("config", cfg()); msg.style.color = "#9fe88f"; msg.textContent = "\u2713 created " + String(j.path || pth).split(/[\\/]/).pop(); refreshWbStatus(); } else { const why = (j && j.error) || ""; const se = (j && j.stderr) ? (" \u2014 " + j.stderr.slice(0, 140)) : ""; msg.style.color = "#f88"; msg.textContent = "\u2717 " + (why || "create failed") + se + (/openpyxl|module/i.test(why + se) ? "  (needs Python + openpyxl)" : ""); } });
          const shRow = document.createElement("div"); shRow.style.cssText = "display:flex; gap:6px; align-items:center; flex-wrap:wrap;";
          const shIn = mkIn("EmailRules", "130px");
          const saveBtn = mkBtn("Save", "#2a4d3a", "#4a7d5a"), reloadBtn = mkBtn("Reload rules", "#3a4a6a", "#5a6a8a");
          shRow.append(lbl("Sheet"), shIn, saveBtn, reloadBtn); host.appendChild(shRow);

          const send = chk("Send emails (off = preview only)"); host.appendChild(send.w);
          const unread = chk("Only unread messages"); host.appendChild(unread.w);
          const markread = chk("Mark processed mail as read in Outlook"); host.appendChild(markread.w);
          const approval = chk("Approval mode \u2014 review before sending"); host.appendChild(approval.w);
          const auto = chk("Auto-run on new inbox mail"); host.appendChild(auto.w);

          const runRow = document.createElement("div"); runRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const runBtn = mkBtn("Run once", "#2a4d3a", "#4a7d5a"), dryBtn = mkBtn("Preview (dry run)", "#3a4a6a", "#5a6a8a"), forgetBtn = mkBtn("Forget processed", "#5a3a3a", "#8a5a5a");
          const everyIn = mkIn("120", "56px");
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex-basis:100%;";
          runRow.append(runBtn, dryBtn, forgetBtn, document.createTextNode("every"), everyIn, document.createTextNode("s"), msg); host.appendChild(runRow);

          const outBox = document.createElement("div"); outBox.style.cssText = "font-size:11px; font-family:ui-monospace,monospace; color:#bcd; max-height:170px; overflow:auto; background:#0c0f14; border:1px solid #1f2630; border-radius:6px; padding:6px 8px; white-space:pre-wrap; display:none;"; host.appendChild(outBox);

          const api = (op, body) => fetch("/rules/" + op, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
          const cfg = () => ({ rulesXls: xlsIn.value.trim(), sheet: shIn.value.trim() || "EmailRules", send: send.c.checked, onlyUnread: unread.c.checked, markRead: markread.c.checked, approval: approval.c.checked, intervalSec: parseInt(everyIn.value, 10) || 120 });
          const showRun = (j) => { outBox.style.display = "block"; if (!j || !j.ok) { outBox.textContent = "\u2717 " + ((j && j.error) || "failed") + (j && j.step ? " (" + j.step + ")" : ""); return; } const lines = (j.results || []).map(r => { if (r.skipped) return "\u2014 " + (r.subject || "").slice(0, 46); const tag = r.dryRun ? "\u25CB" : (r.sent ? "\uD83D\uDCE7" : "\u00B7"); const acts = (r.actions || []).map(a => a.rule + "\u2192" + (a.to || []).join(",")).join("; "); return tag + " " + (r.subject || "(no subject)").slice(0, 40) + (acts ? "  [" + acts + "]" : "  (no match)") + (r.error ? "  " + r.error : ""); }); outBox.textContent = `scanned ${j.scanned} \u00B7 processed ${j.processed}\n` + (lines.join("\n") || "(nothing)"); };

          (async () => {
              const s = await fetch("/rules/config").then(r => r.json()).catch(() => null);
              if (s && s.ok) { xlsIn.value = s.rulesXls || ""; shIn.value = s.sheet || "EmailRules"; send.c.checked = !!s.send; unread.c.checked = s.onlyUnread !== false; markread.c.checked = !!s.markRead; approval.c.checked = !!s.approval; everyIn.value = String(s.intervalSec || 120); auto.c.checked = !!s.on; if (s.seenCount) msg.textContent = s.seenCount + " processed so far"; }
              // v1566 - learn the external asset folder (for the Browse start dir) and, if no workbook
              // is configured yet, default the path to <external asset folder>\\Email Rules.xlsx.
              try { const a = await fetch("/config/assets-dir").then(r => r.json()); _assetsBase = (a && (a.assetsDir || a.inTree)) || ""; if (!xlsIn.value.trim() && _assetsBase) xlsIn.value = joinXls(_assetsBase); } catch {}
              refreshWbStatus();
              refreshPyStatus();
          })();
          saveBtn.addEventListener("click", async () => { msg.textContent = "saving\u2026"; const j = await api("config", cfg()); msg.textContent = j && j.configured ? "\u2713 saved" : "saved (set the workbook path)"; msg.style.color = "#9fe88f"; refreshWbStatus(); });
          reloadBtn.addEventListener("click", async () => { await api("config", cfg()); msg.textContent = "reading rules\u2026"; const j = await fetch("/rules/list").then(r => r.json()).catch(() => ({})); outBox.style.display = "block"; outBox.textContent = j && j.ok ? ((j.rules || []).map(r => "\u2022 " + (r.name || "(unnamed)") + "  " + ["matchfrom", "matchsubject", "matchstate", "matchany"].map(k => r[k] ? k.replace("match", "") + ":" + r[k] : "").filter(Boolean).join(" ")).join("\n") || "(no rules)") : ("\u2717 " + ((j && j.error) || "failed")); msg.textContent = j && j.ok ? (j.rules || []).length + " rules" : "error"; });
          for (const el of [send.c, unread.c, markread.c, approval.c]) el.addEventListener("change", () => api("config", cfg()));
          for (const el of [shIn, everyIn]) el.addEventListener("change", () => api("config", cfg()));
          xlsIn.addEventListener("change", async () => { await api("config", cfg()); refreshWbStatus(); });
          auto.c.addEventListener("change", async () => { msg.textContent = auto.c.checked ? "starting\u2026" : "stopping\u2026"; const j = await api("autopoll", Object.assign({ on: auto.c.checked }, cfg())); msg.textContent = j && j.on ? "auto-run on" : "auto-run off"; msg.style.color = j && j.on ? "#9fe88f" : "#8b97a8"; });
          runBtn.addEventListener("click", async () => { await api("config", cfg()); msg.textContent = "processing\u2026"; showRun(await api("process", cfg())); msg.textContent = "done"; });
          dryBtn.addEventListener("click", async () => { await api("config", cfg()); msg.textContent = "previewing\u2026"; showRun(await api("process", Object.assign(cfg(), { dryRun: true }))); msg.textContent = "preview"; });
          forgetBtn.addEventListener("click", async () => { await api("forgetseen"); msg.textContent = "cleared processed list"; msg.style.color = "#ffcf6b"; });
      } },
    // v1558 - the rules EDITOR moved to a standalone app (Applications -> Outlook Rules).
    // Only the workbook path + create/browse config stays in this section.
    { id: "rulesEditLink", type: "custom", label: "Edit rules (opens the app)",
      render(host) {
          host.style.cssText = "display:flex;flex-direction:column;gap:6px;";
          const h = document.createElement("div"); h.style.cssText = "font-size:11px;color:#8b97a8;line-height:1.5;"; h.innerHTML = "The rules editor (view / add / edit / delete / run \u2014 forward, reply, etc.) is now a standalone app. The workbook path + create/browse stay in the section above.";
          const b = document.createElement("button"); b.textContent = "\uD83D\uDCE7 Open the Outlook Rules app"; b.style.cssText = "align-self:flex-start;padding:6px 12px;background:#2a3a5a;color:#cfe;border:1px solid #4a5a8a;border-radius:6px;cursor:pointer;font-size:12px;";
          b.addEventListener("click", () => { try { window.open("/outlook-rules.html", "_blank", "width=1140,height=880"); } catch {} });
          host.append(h, b);
      } },
]});

// v1124 — assemble VBA module folders into real workbooks (Excel COM).
_schema.push({ id: "vbaWorkbook", label: "VBA \u2192 Workbook", icon: "\uD83D\uDCD7", controls: [
    { id: "wbBuild", type: "custom", label: "Assemble a VBA folder into a workbook",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Pick a folder of VBA modules (<code>.bas/.cls/.frm</code>) and build a real workbook with them imported. Uses Excel directly, so it makes proper <b>.xlsm</b> (macro-enabled) or <b>.xlsb</b> (binary) \u2014 something openpyxl can\u2019t do. <b>One-time setup:</b> Excel \u203A Options \u203A Trust Center \u203A Trust Center Settings \u203A Macro Settings \u203A enable <i>\u201CTrust access to the VBA project object model.\u201D</i> Document modules (ThisWorkbook, Sheet*) are skipped; <b>.xlsx</b> drops macros.';
          host.appendChild(hint);

          const lbl = (t) => Object.assign(document.createElement("div"), { textContent: t, style: "font-size:11px;color:#9bb0c8;" });
          const mkIn = (ph) => { const i = document.createElement("input"); i.type = "text"; i.autocomplete = "off"; i.placeholder = ph; i.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;width:100%;"; return i; };

          host.appendChild(lbl("VBA source folder"));
          const sel = document.createElement("select"); sel.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;width:100%;";
          sel.innerHTML = '<option value="">\u2014 loading folders\u2026 \u2014</option>'; host.appendChild(sel);
          const manual = mkIn("\u2026or paste a folder path (overrides the dropdown)"); host.appendChild(manual);

          const fmtRow = document.createElement("div"); fmtRow.style.cssText = "display:flex; gap:10px; align-items:center; flex-wrap:wrap;";
          const fmt = document.createElement("select"); fmt.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          for (const o of [[".xlsm (macros)", "xlsm"], [".xlsb (binary)", "xlsb"], [".xlsx (no macros)", "xlsx"]]) { const op = document.createElement("option"); op.value = o[1]; op.textContent = o[0]; fmt.appendChild(op); }
          fmtRow.append(lbl("Format"), fmt); host.appendChild(fmtRow);

          host.appendChild(lbl("Output path (optional \u2014 defaults next to the folder)"));
          const outIn = mkIn("C:\\\\build\\\\MyModules.xlsm"); host.appendChild(outIn);

          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:8px; align-items:center; flex-wrap:wrap;";
          const go = document.createElement("button"); go.textContent = "Assemble workbook"; go.style.cssText = "padding:6px 14px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:12px;";
          const refresh = document.createElement("button"); refresh.textContent = "Rescan folders"; refresh.style.cssText = "padding:6px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:6px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex-basis:100%;";
          row.append(go, refresh, msg); host.appendChild(row);

          async function loadFolders() {
              sel.innerHTML = '<option value="">\u2014 loading\u2026 \u2014</option>';
              const j = await fetch("/workbook/folders").then(r => r.json()).catch(() => null);
              if (!j || !j.ok || !j.folders.length) { sel.innerHTML = '<option value="">\u2014 none found (paste a path) \u2014</option>'; return; }
              sel.innerHTML = "";
              for (const f of j.folders) { const op = document.createElement("option"); op.value = f.path; op.textContent = f.name + "  (" + f.count + " modules)"; sel.appendChild(op); }
          }
          loadFolders();
          refresh.addEventListener("click", loadFolders);

          go.addEventListener("click", async () => {
              const srcDir = manual.value.trim() || sel.value;
              if (!srcDir) { msg.textContent = "pick or paste a folder first"; msg.style.color = "#f88"; return; }
              go.disabled = true; msg.style.color = "#8b97a8"; msg.textContent = "assembling in Excel\u2026 (this can take a few seconds)";
              const j = await fetch("/workbook/assemble", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ srcDir, out: outIn.value.trim(), format: fmt.value }) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
              go.disabled = false;
              if (j && j.ok) { msg.innerHTML = "\u2713 imported " + j.imported + " modules" + (j.skipped ? " (" + j.skipped + " skipped)" : "") + " \u2192 " + j.path.split(/[\\/]/).pop() + (j.droppedMacros ? " \u26A0 .xlsx dropped the macros" : ""); msg.style.color = "#9fe88f"; }
              else { msg.textContent = "\u2717 " + ((j && j.error) || "failed"); msg.style.color = "#f88"; }
          });
      } },
]});

// v1126 — GitHub manager: your repos, new-version alert, publish releases.
_schema.push({ id: "githubManager", label: "GitHub Manager", icon: "\uD83D\uDC19", controls: [
    { id: "ghMgr", type: "custom", label: "Your repositories + releases",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:9px;";
          const sec = (t) => { const d = document.createElement("div"); d.style.cssText = "font-size:11px;color:#9bb0c8;font-weight:600;margin-top:2px;"; d.textContent = t; return d; };
          const mkIn = (ph, type) => { const i = document.createElement("input"); i.type = type || "text"; i.autocomplete = "off"; i.placeholder = ph; i.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;width:100%;"; return i; };
          const mkBtn = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = `padding:6px 12px;background:${bg};color:#cfe;border:1px solid ${bd};border-radius:6px;cursor:pointer;font-size:11px;`; return b; };
          const api = (op, body, method) => fetch("/github/" + op, { method: method || "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));

          // --- config ---
          host.appendChild(sec("Account"));
          const owner = mkIn("GitHub username (e.g. HowdyKeith)");
          const token = mkIn("personal access token (repo scope) \u2014 enables private repos + publishing", "password");
          const engRepo = mkIn("engine repo name (for the new-version alert)");
          host.append(owner, token, engRepo);
          const cfgRow = document.createElement("div"); cfgRow.style.cssText = "display:flex; gap:6px; align-items:center; flex-wrap:wrap;";
          const saveBtn = mkBtn("Save", "#2a4d3a", "#4a7d5a");
          const cfgMsg = document.createElement("span"); cfgMsg.style.cssText = "font-size:11px;color:#8b97a8;";
          cfgRow.append(saveBtn, cfgMsg); host.appendChild(cfgRow);
          const tokenHint = document.createElement("div"); tokenHint.style.cssText = "font-size:10.5px;color:#6a7280;line-height:1.5;";
          tokenHint.innerHTML = 'Token is stored in <code>~/.voxelbridge/github.json</code> (outside the engine, never shipped in a copy). Make one at github.com \u203A Settings \u203A Developer settings \u203A Personal access tokens, with <b>repo</b> scope.';
          host.appendChild(tokenHint);

          // --- version alert ---
          host.appendChild(sec("New-version alert"));
          const vcRow = document.createElement("div"); vcRow.style.cssText = "display:flex; gap:6px; align-items:center; flex-wrap:wrap;";
          const vcBtn = mkBtn("Check engine repo", "#3a4a6a", "#5a6a8a");
          const vcMsg = document.createElement("span"); vcMsg.style.cssText = "font-size:11px;color:#8b97a8;flex:1;min-width:120px;";
          vcRow.append(vcBtn, vcMsg); host.appendChild(vcRow);

          // --- repos ---
          host.appendChild(sec("Repositories"));
          const repoBtn = mkBtn("List my repos", "#3a4a6a", "#5a6a8a");
          const repoMsg = document.createElement("span"); repoMsg.style.cssText = "font-size:11px;color:#8b97a8;margin-left:8px;";
          const repoBar = document.createElement("div"); repoBar.append(repoBtn, repoMsg); host.appendChild(repoBar);
          const repoBox = document.createElement("div"); repoBox.style.cssText = "display:none;max-height:160px;overflow:auto;border:1px solid #1f2630;border-radius:6px;padding:4px 6px;font-size:11px;font-family:ui-monospace,monospace;"; host.appendChild(repoBox);

          // --- publish ---
          host.appendChild(sec("Publish a version"));
          const pRepo = mkIn("repo to publish to"); const pTag = mkIn("version tag (e.g. v1126)"); const pName = mkIn("release title (optional)");
          const pNotes = document.createElement("textarea"); pNotes.placeholder = "release notes (optional)"; pNotes.rows = 2; pNotes.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;width:100%;resize:vertical;";
          const pAsset = mkIn("asset file to upload (optional \u2014 e.g. the Gmail-safe zip)");
          host.append(pRepo, pTag, pName, pNotes, pAsset);
          const optRow = document.createElement("div"); optRow.style.cssText = "display:flex; gap:14px; align-items:center; flex-wrap:wrap; font-size:11px;color:#cde;";
          const draft = document.createElement("input"); draft.type = "checkbox"; const pre = document.createElement("input"); pre.type = "checkbox";
          const dl = document.createElement("label"); dl.style.cssText = "display:flex;gap:5px;align-items:center;"; dl.append(draft, document.createTextNode("draft"));
          const pl = document.createElement("label"); pl.style.cssText = "display:flex;gap:5px;align-items:center;"; pl.append(pre, document.createTextNode("pre-release"));
          optRow.append(dl, pl); host.appendChild(optRow);
          const pubRow = document.createElement("div"); pubRow.style.cssText = "display:flex; gap:6px; align-items:center; flex-wrap:wrap;";
          const pubBtn = mkBtn("Publish version", "#2a4d3a", "#4a7d5a");
          const pubMsg = document.createElement("span"); pubMsg.style.cssText = "font-size:11px;color:#8b97a8;flex-basis:100%;";
          pubRow.append(pubBtn, pubMsg); host.appendChild(pubRow);

          // init
          (async () => { const s = await fetch("/github/config").then(r => r.json()).catch(() => null); if (s && s.ok) { owner.value = s.owner || ""; engRepo.value = s.engineRepo || ""; if (s.hasToken) token.placeholder = "token saved (\u2026" + s.tokenTail + ") \u2014 type to replace"; if (s.engineVersion && !pTag.value) pTag.value = s.engineVersion; } })();
          const collectCfg = () => ({ owner: owner.value.trim(), engineRepo: engRepo.value.trim(), ...(token.value.trim() ? { token: token.value.trim() } : {}) });
          saveBtn.addEventListener("click", async () => { cfgMsg.textContent = "saving\u2026"; const j = await api("config", collectCfg()); cfgMsg.textContent = j && j.ok ? ("\u2713 saved" + (j.hasToken ? " (token set)" : "")) : "failed"; cfgMsg.style.color = "#9fe88f"; token.value = ""; if (j && j.hasToken) token.placeholder = "token saved \u2014 type to replace"; });
          vcBtn.addEventListener("click", async () => { await api("config", collectCfg()); vcMsg.textContent = "checking\u2026"; vcMsg.style.color = "#8b97a8"; const j = await fetch("/github/versioncheck").then(r => r.json()).catch(() => ({})); if (!j || !j.ok) { vcMsg.textContent = "\u2717 " + ((j && j.error) || "failed"); vcMsg.style.color = "#f88"; return; } if (j.none) { vcMsg.textContent = "no releases published yet on " + j.repo; } else if (j.behind) { vcMsg.innerHTML = "\u26A0 newer release available: <b>" + j.latest + "</b> (engine is " + j.current + ")"; vcMsg.style.color = "#ffcf6b"; } else { vcMsg.textContent = "\u2713 up to date (engine " + j.current + ", latest " + (j.latest || "\u2014") + ")"; vcMsg.style.color = "#9fe88f"; } });
          repoBtn.addEventListener("click", async () => { await api("config", collectCfg()); repoMsg.textContent = "loading\u2026"; const j = await fetch("/github/repos").then(r => r.json()).catch(() => ({})); if (!j || !j.ok) { repoMsg.textContent = "\u2717 " + ((j && j.error) || "failed"); return; } repoMsg.textContent = j.count + " repos"; repoBox.style.display = "block"; repoBox.innerHTML = ""; for (const r of j.repos) { const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;align-items:center;padding:2px 0;cursor:pointer;"; row.title = "click to set as publish target"; const star = r.private ? "\uD83D\uDD12" : "\u2606"; row.innerHTML = `<span style="color:#9fd">${star} ${r.name}</span> <span style="color:#667">\u00B7 ${(r.pushedAt||"").slice(0,10)}</span> ${r.desc ? '<span style="color:#789">\u2014 ' + r.desc.slice(0,42) + '</span>' : ''}`; row.addEventListener("click", () => { pRepo.value = r.name; pubMsg.textContent = "publish target: " + r.name; }); repoBox.appendChild(row); } });
          pubBtn.addEventListener("click", async () => { await api("config", collectCfg()); if (!pRepo.value.trim() || !pTag.value.trim()) { pubMsg.textContent = "need a repo and a version tag"; pubMsg.style.color = "#f88"; return; } pubBtn.disabled = true; pubMsg.style.color = "#8b97a8"; pubMsg.textContent = "publishing\u2026" + (pAsset.value.trim() ? " (uploading asset can take a bit)" : ""); const j = await api("publish", { repo: pRepo.value.trim(), tag: pTag.value.trim(), name: pName.value.trim(), body: pNotes.value, assetPath: pAsset.value.trim(), draft: draft.checked, prerelease: pre.checked }); pubBtn.disabled = false; if (j && j.ok) { const rel = j.release || {}; const as = j.asset; pubMsg.innerHTML = "\u2713 released <b>" + rel.tag + "</b>" + (as ? (as.ok ? " + asset uploaded" : " (asset failed: " + as.error + ")") : "") + "<br><a href='" + rel.url + "' target='_blank' style='color:#7fbfff'>" + rel.url + "</a>"; pubMsg.style.color = "#9fe88f"; } else { pubMsg.textContent = "\u2717 " + ((j && j.error) || "failed"); pubMsg.style.color = "#f88"; } });
      } },
]});

// v1132 — engine access password (gate remote/LAN access; host machine always allowed).
_schema.push({ id: "security", label: "Security / Access", icon: "\uD83D\uDD12", controls: [
    { id: "accessPw", type: "custom", label: "Password-protect remote access",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:7px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Require a password for access from <b>other devices</b>. Your own machine (localhost) is <b>never</b> gated \u2014 you can\u2019t lock yourself out, and you can always disable it here. The password is stored <b>scrypt-hashed</b> in <code>~/.voxelbridge/auth.json</code> (safer than a plaintext vault entry).';
          host.appendChild(hint);
          const stat = document.createElement("div"); stat.style.cssText = "font-size:11px;color:#9bd6ff;font-family:ui-monospace,monospace;"; host.appendChild(stat);
          const pw = document.createElement("input"); pw.type = "password"; pw.placeholder = "set a password (min 6 chars)"; pw.autocomplete = "new-password"; pw.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;width:100%;box-sizing:border-box;"; host.appendChild(pw);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const setBtn = document.createElement("button"); setBtn.textContent = "Set password & enable"; setBtn.style.cssText = "padding:6px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:11px;";
          const offBtn = document.createElement("button"); offBtn.textContent = "Disable"; offBtn.style.cssText = "padding:6px 12px;background:#5a3a3a;color:#fbb;border:1px solid #8a5a5a;border-radius:6px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px;color:#8b97a8;flex-basis:100%;";
          row.append(setBtn, offBtn, msg); host.appendChild(row);
          const lanRow = document.createElement("label"); lanRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const lan = document.createElement("input"); lan.type = "checkbox"; lanRow.append(lan, document.createTextNode("Also allow my local network without a password (gate only external access)")); host.appendChild(lanRow);
          const A = (op, b) => fetch("/auth/" + op, { method: b ? "POST" : "GET", headers: b ? { "Content-Type": "application/json" } : undefined, body: b ? JSON.stringify(b) : undefined }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
          const refresh = async () => { const s = await A("status"); stat.textContent = s.enabled ? ("\uD83D\uDD12 ON" + (s.lanExempt ? " (LAN exempt)" : "") + " \u2014 other devices need the password") : "\uD83D\uDD13 OFF \u2014 open on this machine / network"; lan.checked = !!s.lanExempt; offBtn.style.display = s.enabled ? "" : "none"; };
          refresh();
          setBtn.addEventListener("click", async () => { if (pw.value.length < 6) { msg.textContent = "min 6 characters"; msg.style.color = "#f88"; return; } const j = await A("setup", { password: pw.value }); msg.textContent = j.ok ? "\u2713 password set \u2014 remote access now requires it" : "\u2717 " + (j.error || "failed"); msg.style.color = j.ok ? "#9fe88f" : "#f88"; pw.value = ""; refresh(); });
          offBtn.addEventListener("click", async () => { const j = await A("disable", {}); msg.textContent = j.ok ? "\u2713 disabled" : "\u2717 " + (j.error || "failed"); msg.style.color = "#ffcf6b"; refresh(); });
          lan.addEventListener("change", async () => { const j = await A("lanexempt", { on: lan.checked }); msg.textContent = j.ok ? (lan.checked ? "LAN exempt on" : "LAN now requires the password") : "failed"; refresh(); });
      } },
]});

// v1134 — Power Automate flow hooks (outbound webhooks on engine events).
_schema.push({ id: "flowhooks", label: "Flow Hooks", icon: "\u26A1", controls: [
    { id: "flowHooks", type: "custom", label: "Power Automate / webhook events",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Fire engine events to a <b>Power Automate</b> flow (or any webhook). In Power Automate, create a flow with the <i>\u201cWhen an HTTP request is received\u201d</i> trigger, copy its POST URL, and paste it below. The engine POSTs <code>{event, ts, source, data}</code> outbound when the chosen events happen \u2014 no inbound exposure needed. (That trigger is a Power Automate <b>Premium</b> feature; the URL is a secret, stored mode-600.)';
          host.appendChild(hint);
          const listWrap = document.createElement("div"); listWrap.style.cssText = "display:flex; flex-direction:column; gap:6px;"; host.appendChild(listWrap);
          const msg = document.createElement("div"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;"; host.appendChild(msg);

          let EVENTS = [];
          const evLabel = { "petfbi.assembled": "PetFBI report assembled", "petfbi.emailed": "PetFBI emailed to admin", "report.posted": "Report marked posted", "rule.matched": "Email rule matched" };
          const post = (u, b) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b || {}) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));

          function hookCard(h, isNew) {
              const card = document.createElement("div"); card.style.cssText = "border:1px solid #232c38; border-radius:8px; padding:8px; display:flex; flex-direction:column; gap:6px; background:#0c0f14;";
              const url = document.createElement("input"); url.type = "text"; url.value = h.url || ""; url.placeholder = "https://prod-XX.westus.logic.azure.com/workflows/.../triggers/manual/paths/invoke?..."; url.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:10.5px ui-monospace,monospace;width:100%;box-sizing:border-box;";
              card.appendChild(url);
              const evRow = document.createElement("div"); evRow.style.cssText = "display:flex; flex-wrap:wrap; gap:8px 12px;";
              const checks = {};
              for (const e of EVENTS) { const l = document.createElement("label"); l.style.cssText = "display:flex; gap:5px; align-items:center; font-size:11px; color:#cde;"; const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = (h.events || []).includes(e); checks[e] = cb; l.append(cb, document.createTextNode(evLabel[e] || e)); evRow.appendChild(l); }
              card.appendChild(evRow);
              const btnRow = document.createElement("div"); btnRow.style.cssText = "display:flex; gap:6px; align-items:center;";
              const en = document.createElement("label"); en.style.cssText = "display:flex; gap:5px; align-items:center; font-size:11px; color:#9be;"; const enCb = document.createElement("input"); enCb.type = "checkbox"; enCb.checked = h.enabled !== false; en.append(enCb, document.createTextNode("enabled"));
              const mk = (t, bg, br) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = `padding:5px 10px;background:${bg};color:#dfe;border:1px solid ${br};border-radius:6px;cursor:pointer;font-size:11px;`; return b; };
              const saveB = mk(isNew ? "Add hook" : "Save", "#2a4d3a", "#4a7d5a"), testB = mk("Test", "#3a4a6a", "#5a6a8a"), delB = mk("Remove", "#5a3a3a", "#8a5a5a");
              const collect = () => ({ id: h.id, url: url.value.trim(), enabled: enCb.checked, events: EVENTS.filter(e => checks[e].checked) });
              saveB.addEventListener("click", async () => { const j = await post("/flowhooks/save", collect()); msg.textContent = j.ok ? "\u2713 saved" : "\u2717 " + (j.error || "failed"); msg.style.color = j.ok ? "#9fe88f" : "#f88"; if (j.ok) load(); });
              testB.addEventListener("click", async () => { if (isNew) { msg.textContent = "add the hook first"; return; } msg.textContent = "testing\u2026"; const j = await post("/flowhooks/test", { id: h.id }); msg.textContent = j.ok ? ("\u2713 flow responded " + (j.status || "OK")) : "\u2717 " + (j.error || ("status " + j.status)); msg.style.color = j.ok ? "#9fe88f" : "#f88"; });
              delB.addEventListener("click", async () => { if (isNew) { card.remove(); return; } const j = await post("/flowhooks/remove", { id: h.id }); if (j.ok) load(); });
              if (isNew) { btnRow.append(en, saveB); } else { btnRow.append(en, saveB, testB, delB); }
              card.appendChild(btnRow);
              return card;
          }

          async function load() {
              const j = await fetch("/flowhooks/list").then(r => r.json()).catch(() => null);
              listWrap.innerHTML = "";
              if (!j || !j.ok) { listWrap.textContent = "could not load hooks"; return; }
              EVENTS = j.events || [];
              for (const h of (j.hooks || [])) listWrap.appendChild(hookCard(h, false));
              const addHdr = document.createElement("div"); addHdr.textContent = (j.hooks || []).length ? "\u2795 Add another" : "\u2795 Add your first flow hook"; addHdr.style.cssText = "font-size:11px;color:#8b97a8;margin-top:4px;"; listWrap.appendChild(addHdr);
              listWrap.appendChild(hookCard({ events: [], enabled: true }, true));
          }
          load();
      } },
]});

// v1137 — image generator selector (Gemini / Ideogram 4.0) + Ideogram key.
_schema.push({ id: "imagegen", label: "Image Gen", icon: "\uD83C\uDFA8", controls: [
    { id: "imgProvider", type: "custom", label: "Image generator",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "Which model the engine uses for image generation (architecture-flip, voxel-creature gen, etc.). <b>Ideogram 4.0</b> is a frontier open-weight model with best-in-class in-image text \u2014 great for posters/labels. Needs an Ideogram API key (Api-Key from ideogram.ai/manage-api).";
          host.appendChild(hint);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:8px; align-items:center;";
          const sel = document.createElement("select"); sel.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font-size:11px;";
          for (const [v, t] of [["gemini", "Gemini (Nano Banana)"], ["ideogram", "Ideogram 4.0"]]) { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); }
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px;color:#8b97a8;";
          row.append(document.createTextNode("Model:"), sel, msg); host.appendChild(row);
          const keyRow = document.createElement("div"); keyRow.style.cssText = "display:flex; gap:6px;";
          const key = document.createElement("input"); key.type = "password"; key.placeholder = "Ideogram API key"; key.autocomplete = "new-password"; key.style.cssText = "flex:1;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const keyBtn = document.createElement("button"); keyBtn.textContent = "Save key"; keyBtn.style.cssText = "padding:6px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:11px;";
          keyRow.append(key, keyBtn); host.appendChild(keyRow);
          sel.addEventListener("change", async () => { const j = await fetch("/ai/image-provider", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider: sel.value }) }).then(r => r.json()).catch(() => null); msg.textContent = j && j.ok ? ("\u2713 using " + j.provider) : "failed"; msg.style.color = "#9fe88f"; });
          keyBtn.addEventListener("click", async () => { if (!key.value.trim()) return; const j = await (window.ai?.setKey?.("ideogram", key.value.trim()) || Promise.resolve({})); msg.textContent = j && j.ok ? "\u2713 Ideogram key saved" : "saved"; msg.style.color = "#9fe88f"; key.value = ""; });
          (async () => { const j = await fetch("/ai/image-provider").then(r => r.json()).catch(() => null); if (j && j.provider) sel.value = j.provider; const ks = await fetch("/ai/keys").then(r => r.json()).catch(() => null); if (ks && ks.ideogram) key.placeholder = "Ideogram key set \u2014 type to replace"; })();
      } },
]});

// v1150 — Comics library: set the folder root here, read on this PC / phone / Android TV.
_schema.push({ id: "comics", label: "Comics", icon: "\uD83D\uDCD6", controls: [
    { id: "comicsCfg", type: "custom", label: "Comic library",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:10px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "Point this at a folder of comics (<b>.cbz / .cbr / .zip / .rar</b>) \u2014 it scans up to two levels deep. Once set, read them right here, on your <b>phone</b>, or on the <b>Android TV / Shield</b>, all from the same library.";
          host.appendChild(hint);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px;";
          const dir = document.createElement("input"); dir.placeholder = "comics folder path (e.g. D:\\Comics)"; dir.autocomplete = "off"; dir.style.cssText = "flex:1;padding:7px 9px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const save = document.createElement("button"); save.textContent = "Save & scan"; save.style.cssText = "padding:7px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:11px;";
          row.append(dir, save); host.appendChild(row);
          const msg = document.createElement("div"); msg.style.cssText = "font-size:11px;color:#8b97a8;"; host.appendChild(msg);
          // v1201 — library view defaults applied in the reader: auto-crop, default fit, phone-optimize.
          const opts = document.createElement("div"); opts.style.cssText = "display:flex;flex-direction:column;gap:7px;margin-top:4px;padding-top:9px;border-top:1px solid #1c2531;";
          const mkChk = (label, hint) => { const w = document.createElement("label"); w.style.cssText = "display:flex;align-items:center;gap:7px;font-size:11.5px;color:#cfe;cursor:pointer;"; const cc = document.createElement("input"); cc.type = "checkbox"; const t = document.createElement("span"); t.innerHTML = "<b>" + label + "</b> <span style='color:#7a8290;font-weight:normal'>" + hint + "</span>"; w.append(cc, t); return { w, c: cc }; };
          const ac = mkChk("Auto-crop white border", "\u2014 trims scan margins (smart)"); opts.appendChild(ac.w);
          const fitRow = document.createElement("label"); fitRow.style.cssText = "display:flex;align-items:center;gap:7px;font-size:11.5px;color:#cfe;"; const fitSel = document.createElement("select"); fitSel.style.cssText = "background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:5px;padding:4px 6px;font-size:11px;"; [["width", "Fit width"], ["height", "Fit height"], ["full", "Full size (actual pixels)"]].forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; fitSel.appendChild(o); }); fitRow.append(document.createTextNode("Default view"), fitSel); opts.appendChild(fitRow);
          const po = mkChk("Optimize for phone", "\u2014 shrink pages to target (WebP, needs Pillow)"); opts.appendChild(po.w);
          const kbRow = document.createElement("label"); kbRow.style.cssText = "display:flex;align-items:center;gap:7px;font-size:11px;color:#9bb;"; const kbIn = document.createElement("input"); kbIn.type = "number"; kbIn.min = "150"; kbIn.max = "8000"; kbIn.value = "900"; kbIn.style.cssText = "width:72px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:5px;padding:4px 6px;font-size:11px;"; kbRow.append(document.createTextNode("Target page size (KB)"), kbIn); opts.appendChild(kbRow);
          host.appendChild(opts);
          const saveOpts = async () => { await fetch("/comics/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ autoCrop: ac.c.checked, defaultFit: fitSel.value, phoneOptimize: po.c.checked, targetKB: +kbIn.value || 900 }) }).catch(() => {}); };
          ac.c.onchange = saveOpts; fitSel.onchange = saveOpts; po.c.onchange = saveOpts; kbIn.onchange = saveOpts;
          const links = document.createElement("div"); links.style.cssText = "display:flex; flex-direction:column; gap:6px; margin-top:2px; padding-top:9px; border-top:1px solid #1c2531;";
          const open = document.createElement("a"); open.href = "/comics.html"; open.target = "_blank"; open.textContent = "\uD83D\uDCD6 Open the comic reader \u2192"; open.style.cssText = "color:#7fd1ff;font-size:12.5px;text-decoration:none;";
          const lan = document.createElement("div"); lan.style.cssText = "font-size:11px;color:#7a8290;line-height:1.6;";
          links.append(open, lan); host.appendChild(links);
          save.addEventListener("click", async () => {
              msg.textContent = "scanning\u2026"; msg.style.color = "#8b97a8";
              await fetch("/comics/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dir: dir.value.trim() }) }).catch(() => {});
              const l = await fetch("/comics/list").then(r => r.json()).catch(() => null);
              if (l && l.ok) { msg.textContent = "\u2713 " + l.count + " comic" + (l.count === 1 ? "" : "s") + " found"; msg.style.color = "#9fe88f"; }
              else { msg.textContent = "\u2717 " + ((l && l.error) || "couldn't read that folder"); msg.style.color = "#f88"; }
          });
          dir.addEventListener("keydown", e => { if (e.key === "Enter") save.click(); });
          (async () => {
              const c = await fetch("/comics/config").then(r => r.json()).catch(() => null); if (c && c.dir) dir.value = c.dir;
              if (c) { ac.c.checked = !!c.autoCrop; if (c.defaultFit) fitSel.value = c.defaultFit; po.c.checked = !!c.phoneOptimize; if (c.targetKB) kbIn.value = c.targetKB; }
              try { const ni = await fetch("/net/info").then(r => r.json()).catch(() => null); const ip = ni && ni.lanIps && ni.lanIps[0];
                  lan.innerHTML = ip
                    ? "On your <b>phone</b> or <b>Android TV</b>, open:<br><code style='color:#9fd;font-size:12px;'>http://" + ip + ":8787/comics.html</code><br>Swipe or tap the page edges to turn pages \u2014 the TV remote's arrow keys work too."
                    : "On your phone / TV, open <code style='color:#9fd;'>http://&lt;this-PC-IP&gt;:8787/comics.html</code> \u2014 arrow keys / swipe turn pages.";
              } catch {}
          })();
      } },
]});

// v1199/v1806 — Auto-Install: per-panel dependency installer + global auto toggle.
// window.autoInstall.ensure(id) is what panels call when they hit a missing dep:
// it installs silently if auto is on, else returns { need:id } so they can prompt.
// v1806 — list() now has an explicit AbortController timeout. A bare fetch() with
// no abort signal can hang indefinitely if the bridge is slow/restarting/busy with
// another blocking route, which left the "Auto-install dependencies" panel stuck
// showing "couldn't read the installer list" with no way to retry without reopening
// Settings. Timing out cleanly lets the panel's existing poll loop retry on schedule.
window.autoInstall = {
    list:      () => { const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 6000); return fetch("/autoinstall/list", { signal: ctrl.signal }).then(r => r.json()).catch(() => null).finally(() => clearTimeout(t)); },
    ensure:    (id) => fetch("/autoinstall/ensure", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).then(r => r.json()).catch(() => null),
    run:       async (id) => {
                   let r = await fetch("/autoinstall/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).then(x => x.json()).catch(() => null);
                   if (r && r.lowSpace) {
                       const pf = r.preflight || {}; const proceed = confirm("\u26a0\ufe0f Low disk space for " + (pf.label || id) + ".\n\nNeeds about " + (pf.approxMB || "?") + " MB but only " + (pf.freeMB != null ? pf.freeMB + " MB" : "an unknown amount") + " is free.\n\nInstall anyway?");
                       if (!proceed) return r;
                       r = await fetch("/autoinstall/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, force: true }) }).then(x => x.json()).catch(() => null);
                   }
                   return r;
               },
    setGlobal: (on) => fetch("/autoinstall/pref", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ global: !!on }) }).then(r => r.json()).catch(() => null),
    setPref:   (id, on) => fetch("/autoinstall/pref", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, on: !!on }) }).then(r => r.json()).catch(() => null),
};
// v1421 — global install watcher. We do NOT poll for things that are merely
// "not installed"; only once an install is INITIATED do we watch (every 3s)
// until each item is detected installed, announce it, then STOP. Works even
// with the Settings panel closed, and idles completely when nothing installs.
let _installWatch = null; const _installPrev = {};
function _watchInstalls() {
    if (_installWatch) return;   // already watching
    const step = async () => {
        const data = await window.autoInstall.list();
        let anyInstalling = false;
        if (data && data.ok) for (const it of (data.items || [])) {
            if (it.installing) anyInstalling = true;
            if (it.installed && _installPrev[it.id] === false) {
                try { window.demoChrome && window.demoChrome.tick && window.demoChrome.tick(`\u2713 ${it.label} installed`); } catch {}
                console.log(`[autoinstall] ${it.id} detected installed`);
            }
            if (it.lastErr && !it.installed && !it.installing && _installPrev[it.id] !== undefined) {
                try { window.demoChrome && window.demoChrome.tick && window.demoChrome.tick(`\u26a0 ${it.label} install failed`); } catch {}
            }
            _installPrev[it.id] = !!it.installed;
        }
        if (anyInstalling) { _installWatch = setTimeout(step, 3000); }   // keep watching
        else { _installWatch = null; }                                   // nothing installing -> STOP
    };
    step();
}
window.autoInstall.run    = (orig => (id) => { const p = orig(id); _watchInstalls(); return p; })(window.autoInstall.run);
window.autoInstall.ensure = (orig => (id) => { const p = orig(id); _watchInstalls(); return p; })(window.autoInstall.ensure);
window.autoInstall.watch  = _watchInstalls;

// v1808 — File Access: a dedicated, discoverable home for file/cloud storage services
// (Nextcloud today; structured to hold more later). These were previously only reachable
// buried inside the "Background servers & services" custom control under Auto-Install,
// which made Nextcloud hard to find. This section pulls the same /bgsvc data but presents
// the file/cloud services prominently with install command, live status, and controls.
_schema.push({ id: "fileaccess", label: "File Access", icon: "\uD83D\uDCC1", controls: [
    { id: "fileAccessSvcs", type: "custom", label: "Self-hosted file & cloud storage",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:10px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "Self-hosted file/cloud storage the engine can detect and launch. <b>Nextcloud</b> gives you a private Dropbox/Drive-style server on your own hardware (files, calendar, contacts). Install it, start it, and optionally have the engine relaunch it on boot.";
          host.appendChild(hint);

          // v1827 — Docker status banner, shown up front so you see whether Docker is ready
          // BEFORE clicking install. Distinguishes "ready" / "installed but not running"
          // (the post-`brew install` case — Docker Desktop installed but never launched) /
          // "not installed". When installed-stopped, offers a Launch button + polls until ready.
          const dockerBanner = document.createElement("div"); dockerBanner.style.cssText = "font-size:11px;border-radius:6px;padding:6px 10px;margin-bottom:4px;display:none;"; host.appendChild(dockerBanner);
          let _dockerPoll = null;
          async function loadDockerStatus() {
              let d; try { d = await fetch("/bgsvc/docker-status", { cache: "no-store" }).then(r => r.json()); } catch (e) { dockerBanner.style.display = "none"; return; }
              if (!d || !d.ok) { dockerBanner.style.display = "none"; return; }
              dockerBanner.style.display = "block"; dockerBanner.innerHTML = "";
              if (d.state === "ready") {
                  dockerBanner.style.cssText += "background:#0d2218;border:1px solid #1e4a30;color:#9fe88f;";
                  dockerBanner.textContent = "\u2713 Docker is ready (engine " + (d.version || "") + ") \u2014 you can install Nextcloud below.";
                  if (_dockerPoll) { clearInterval(_dockerPoll); _dockerPoll = null; }
              } else if (d.state === "installed-stopped") {
                  dockerBanner.style.cssText += "background:#2a2410;border:1px solid #5a4a20;color:#e8d8a0;";
                  const txt = document.createElement("span"); txt.textContent = "\u26a0 Docker is installed but not running. " + (d.hint || ""); dockerBanner.appendChild(txt);
                  const sb = document.createElement("button"); sb.textContent = "\u25b6 Launch Docker Desktop"; sb.style.cssText = "margin-left:8px;font-size:11px;padding:2px 10px;background:#102818;color:#9fe88f;border:1px solid #2a5a3a;border-radius:5px;cursor:pointer;";
                  sb.onclick = async () => {
                      sb.disabled = true; sb.textContent = "launching\u2026";
                      try { const r = await fetch("/bgsvc/docker-start", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json());
                          if (r && r.ok) { txt.textContent = "\u23f3 " + (r.note || "Docker starting\u2026 waiting for the engine to come up"); if (!_dockerPoll) _dockerPoll = setInterval(loadDockerStatus, 4000); }
                          else { txt.textContent = "\u2717 " + ((r && r.error) || "couldn't launch"); sb.disabled = false; sb.textContent = "\u25b6 Launch Docker Desktop"; }
                      } catch (e) { sb.disabled = false; sb.textContent = "\u25b6 Launch Docker Desktop"; }
                  };
                  dockerBanner.appendChild(sb);
              } else {
                  dockerBanner.style.cssText += "background:#241018;border:1px solid #5a2030;color:#f0a0b0;";
                  const t = document.createElement("span"); t.textContent = (d.incompatible && d.hint) ? ("\u2717 " + d.hint) : "\u2717 Docker isn't installed. Use the Install Docker button on the Nextcloud card below first."; dockerBanner.appendChild(t);
                  if (d.colimaSuggested) {
                      const cb = document.createElement("button"); cb.textContent = "\u2699 Install Colima (Docker for older macOS)"; cb.style.cssText = "margin-left:8px;font-size:11px;padding:2px 10px;background:#102818;color:#9fe88f;border:1px solid #2a5a3a;border-radius:5px;cursor:pointer;";
                      cb.onclick = async () => {
                          cb.disabled = true; t.textContent = "Installing Colima + docker" + ((d.os && d.os.major && d.os.major < 13) ? " + qemu" : "") + " via Homebrew, then starting the VM\u2026 (first start downloads a VM image, can take a couple minutes)";
                          try { const cr = await fetch("/bgsvc/colima-ensure", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json());
                              if (cr && cr.ok) { t.textContent = "\u2713 " + (cr.note || "Colima running"); setTimeout(loadDockerStatus, 3000); }
                              else if (cr && cr.needsBrew) { t.textContent = "\u2717 " + (cr.error || "Homebrew needed first"); }
                              else if (cr && cr.qemuFailed) { t.textContent = "\u2717 " + (cr.error || "QEMU couldn\u2019t be installed"); }
                              else { t.textContent = "\u2717 " + ((cr && cr.error) || "Colima setup failed"); }
                          } catch (e) { t.textContent = "\u2717 " + (e && e.message || e); }
                          cb.disabled = false;
                      };
                      dockerBanner.appendChild(cb);
                  }
              }
          }
          loadDockerStatus();

          const wrap = document.createElement("div"); wrap.style.cssText = "display:flex;flex-direction:column;gap:8px;"; host.appendChild(wrap);
          const installOut = document.createElement("div"); installOut.style.cssText = "display:none;font-size:10px;color:#a99bd0;font-family:ui-monospace,monospace;white-space:pre-wrap;background:#0a0c1a;border:1px solid #3a3056;border-radius:5px;padding:6px 8px;"; host.appendChild(installOut);

          // which services count as "file access" — extend this list as more are added.
          const FILE_SVCS = ["nextcloud", "owncloud", "seafile"];

          // v1810 — prefer the cached GET so reopening File Access (or other panels that
          // hit /bgsvc/status) reuses a recent probe instead of re-running all 9 service
          // probes every time. Falls back to settingsFetchJSON, then bare fetch.
          const _f = (window.settingsCachedGET) ? ((u, o, t) => window.settingsCachedGET(u, t || 8000)) : ((window.settingsFetchJSON) ? window.settingsFetchJSON : ((u, o, t) => fetch(u, o).then(r => r.json()).catch(e => ({ ok: false, error: String(e) }))));

          async function load() {
              wrap.innerHTML = "<div style='font-size:10px;color:#7a8290;'>loading\u2026</div>";
              const bsv = await _f("/bgsvc/status", {}, 8000);
              if (!bsv || bsv.ok === false || !bsv.services) {
                  // v1809 — even if live status can't be read, still show how to install Nextcloud
                  // (fetch meta directly; meta() is a synchronous local lookup that won't time out).
                  wrap.innerHTML = "<div style='color:#caa05a;font-size:11px;margin-bottom:8px;'>Couldn't read live service status" + (bsv && bsv.error ? (" (" + bsv.error + ")") : "") + " — showing install info anyway. Click ↻ Recheck once services are up.</div>";
                  for (const id of FILE_SVCS) {
                      const m = await _f("/bgsvc/meta?id=" + encodeURIComponent(id), {}, 5000);
                      if (!m || m.ok === false) continue;
                      const card = document.createElement("div"); card.style.cssText = "border:1px solid #1c2531;border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:7px;background:#0a1010;";
                      const name = document.createElement("b"); name.textContent = m.label || id; name.style.cssText = "font-size:12.5px;color:#cde;"; card.appendChild(name);
                      if (m.note) { const note = document.createElement("div"); note.style.cssText = "font-size:10.5px;color:#7a8290;line-height:1.5;"; note.textContent = m.note; card.appendChild(note); }
                      if (m.installCmd) { const ib = document.createElement("button"); ib.textContent = "\u2b07 Install command"; ib.style.cssText = "align-self:flex-start;font-size:11px;padding:4px 10px;background:#1a1426;color:#a99bd0;border:1px solid #3a3056;border-radius:5px;cursor:pointer;"; ib.onclick = () => { installOut.style.display = "block"; installOut.textContent = "Install " + (m.label || id) + ":\n\n  " + m.installCmd + "\n\nRun this in a terminal (Docker required for Nextcloud), then click Recheck."; }; card.appendChild(ib); }
                      wrap.appendChild(card);
                  }
                  return;
              }
              // fetch meta (installCmd / github / url) for each file service in parallel
              const metas = {};
              await Promise.all(FILE_SVCS.map(async (id) => { metas[id] = await _f("/bgsvc/meta?id=" + encodeURIComponent(id), {}, 5000); }));
              wrap.innerHTML = "";
              let any = false;
              for (const id of FILE_SVCS) {
                  const s = bsv.services[id]; if (!s) continue;
                  any = true;
                  const m = metas[id] || {};
                  const running = !!s.running, onPath = !!s.onPath;
                  const card = document.createElement("div"); card.style.cssText = "border:1px solid " + (running ? "#1e4a30" : "#1c2531") + ";border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:7px;background:#0a1010;";
                  const top = document.createElement("div"); top.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;";
                  const dot = document.createElement("span"); dot.textContent = running ? "\u25cf" : "\u25cb"; dot.style.cssText = "font-size:13px;color:" + (running ? "#9fe88f" : "#566") + ";";
                  const name = document.createElement("b"); name.textContent = s.label || id; name.style.cssText = "font-size:12.5px;color:#cde;";
                  const state = document.createElement("span"); state.style.cssText = "font-size:11px;margin-left:auto;"; state.innerHTML = running ? ("<span style='color:#9fe88f;'>running" + (s.port ? " on :" + s.port : "") + "</span>") : (onPath ? "<span style='color:#caa05a;'>installed, stopped</span>" : "<span style='color:#8b97a8;'>not detected locally</span>");
                  top.append(dot, name, state); card.appendChild(top);

                  if (m.note) { const note = document.createElement("div"); note.style.cssText = "font-size:10.5px;color:#7a8290;line-height:1.5;"; note.textContent = m.note; card.appendChild(note); }

                  const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:center;";
                  const mk = (t, bg, bd, col) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "font-size:11px;padding:4px 10px;background:" + bg + ";color:" + (col || "#cfe") + ";border:1px solid " + bd + ";border-radius:5px;cursor:pointer;"; return b; };

                  if (running && s.port) { const open = document.createElement("a"); open.href = "http://localhost:" + s.port; open.target = "_blank"; open.rel = "noopener"; open.textContent = "\u2197 Open"; open.style.cssText = "font-size:11px;padding:4px 10px;background:#0d2218;color:#9fe88f;border:1px solid #1e4a30;border-radius:5px;text-decoration:none;"; row.appendChild(open); }
                  if (!running && m.installCmd) { const ib = mk("\u2b07 Install command", "#1a1426", "#3a3056", "#a99bd0"); ib.onclick = () => { installOut.style.display = "block"; installOut.textContent = "Install " + (s.label || id) + ":\n\n  " + m.installCmd + "\n\nRun this in a terminal (Docker required for Nextcloud), then come back and click Recheck."; }; row.appendChild(ib); }
                  // v1831 — oCIS single-binary path (no Docker). Only for the owncloud service.
                  if (id === "owncloud") {
                      const obtn = mk("\u2b07 Install oCIS binary (no Docker)", "#10231a", "#2a6a4a", "#9fe8c0"); obtn.title = "Download + initialize the oCIS single binary (no Docker / Colima / QEMU needed). Best path on older macOS.";
                      obtn.onclick = async () => {
                          obtn.disabled = true; installOut.style.display = "block"; installOut.style.color = "#9fb3cc"; installOut.textContent = "Downloading the oCIS binary + initializing\u2026 (the download is ~80MB; first run can take a minute)";
                          try {
                              const r = await fetch("/ocis/install", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json());
                              if (r && r.ok) {
                                  installOut.style.color = "#9fe88f";
                                  installOut.textContent = "\u2713 " + (r.note || "oCIS installed");
                                  // offer Start
                                  if (!row.querySelector(".ocisStart")) {
                                      const sb = mk("\u25b6 Start oCIS", "#102818", "#2a5a3a", "#9fe88f"); sb.className = "ocisStart";
                                      sb.onclick = async () => { sb.disabled = true; try { const sr = await fetch("/ocis/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json()); installOut.style.color = (sr && sr.ok) ? "#9fe88f" : "#caa05a"; installOut.textContent = (sr && sr.ok) ? ("\u2713 oCIS running at https://localhost:9200 \u2014 open it, accept the self-signed cert, log in as admin. Rechecking\u2026") : ("\u2717 " + ((sr && sr.error) || "start failed")); setTimeout(load, 5000); } catch (e) { installOut.textContent = "\u2717 " + (e && e.message || e); } sb.disabled = false; };
                                      row.appendChild(sb);
                                  }
                              } else { installOut.style.color = "#caa05a"; installOut.textContent = "\u2717 " + ((r && r.error) || "oCIS install failed"); }
                          } catch (e) { installOut.style.color = "#f88"; installOut.textContent = "\u2717 " + (e && e.message || e); }
                          obtn.disabled = false;
                      };
                      row.appendChild(obtn);
                  }
                  // v1824 — actually run the install via Docker (if Docker is present on this box)
                  if (!running && (m.installCmd || "").match(/^docker\s+run/i)) {
                      const insB = mk("\u2699 Install now (Docker)", "#102818", "#2a5a3a", "#9fe88f"); insB.title = "Run the docker container on this box (Docker must be installed + running)";
                      insB.onclick = async () => {
                          insB.disabled = true; installOut.style.display = "block"; installOut.style.color = "#9fb3cc"; installOut.textContent = "Starting " + (s.label || id) + " via Docker\u2026 (first run pulls the image, can take a minute)";
                          try {
                              const r = await fetch("/bgsvc/docker-install", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).then(x => x.json());
                              if (r && r.ok) { installOut.style.color = "#9fe88f"; installOut.textContent = "\u2713 " + (r.note || "started") + (r.container ? " (" + r.container + ")" : "") + (r.port ? " \u2014 will appear on :" + r.port + " shortly. Rechecking\u2026" : ""); setTimeout(load, 4000); }
                              else if (r && r.needsDocker) {
                                  installOut.style.color = "#caa05a"; installOut.textContent = "\u2717 " + (r.error || "Docker not available");
                                  // offer to install Docker itself
                                  if (!row.querySelector(".instDocker")) {
                                      const dB = mk("\u2699 Install Docker", "#102030", "#2a557a", "#9ed5ff"); dB.className = "instDocker"; dB.title = "Install Docker itself (Mac: via Homebrew; Win: winget; Linux: official script)";
                                      dB.onclick = async () => {
                                          dB.disabled = true; installOut.style.color = "#9fb3cc"; installOut.textContent = "Installing Docker\u2026 this can take several minutes.";
                                          try { const dr = await fetch("/bgsvc/docker-ensure", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json());
                                              if (dr && dr.ok) { installOut.style.color = "#9fe88f"; installOut.textContent = "\u2713 " + (dr.note || "Docker installed"); }
                                              else if (dr && dr.needsBrew) {
                                                  installOut.style.color = "#caa05a"; installOut.textContent = "\u2717 " + (dr.error || "Homebrew needed for the Mac Docker install");
                                                  if (!row.querySelector(".instBrew")) {
                                                      const hB = mk("\u2699 Install Homebrew", "#2a2410", "#5a4a20", "#e8d8a0"); hB.className = "instBrew"; hB.title = "Install Homebrew (macOS). Needs your admin password \u2014 may have to finish in Terminal.";
                                                      hB.onclick = async () => {
                                                          hB.disabled = true; installOut.style.color = "#9fb3cc"; installOut.textContent = "Installing Homebrew\u2026 (if it needs your password it can\u2019t finish here \u2014 you\u2019ll get a Terminal command)";
                                                          try { const br = await fetch("/bgsvc/brew-ensure", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json());
                                                              if (br && br.ok) { installOut.style.color = "#9fe88f"; installOut.textContent = "\u2713 " + (br.note || "Homebrew installed") + "  \u2014 now click Install Docker again."; }
                                                              else { installOut.style.color = "#caa05a"; installOut.textContent = "\u2717 " + ((br && br.error) || "Homebrew install failed") + (br && br.manualCmd ? ("\n\nRun in Terminal:\n  " + br.manualCmd) : ""); }
                                                          } catch (e) { installOut.style.color = "#f88"; installOut.textContent = "\u2717 " + (e && e.message || e); }
                                                          hB.disabled = false;
                                                      };
                                                      row.appendChild(hB);
                                                  }
                                              }
                                              else { installOut.style.color = "#caa05a"; installOut.textContent = "\u2717 " + ((dr && dr.error) || "Docker install failed"); }
                                          } catch (e) { installOut.style.color = "#f88"; installOut.textContent = "\u2717 " + (e && e.message || e); }
                                          dB.disabled = false;
                                      };
                                      row.appendChild(dB);
                                  }
                              }
                              else { installOut.style.color = "#caa05a"; installOut.textContent = "\u2717 " + ((r && r.error) || "install failed"); }
                          } catch (e) { installOut.style.color = "#f88"; installOut.textContent = "\u2717 " + (e && e.message || e); }
                          insB.disabled = false;
                      };
                      row.appendChild(insB);
                  }
                  if (!running && onPath) { const sb = mk("\u25b6 Start", "#14241a", "#2a5a3a", "#9fe"); sb.onclick = async () => { await fetch("/bgsvc/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => {}); try { window.settingsCacheBust && window.settingsCacheBust("/bgsvc/status"); } catch {} setTimeout(load, 2000); }; row.appendChild(sb); }
                  if (running) { const xb = mk("\u25a0 Stop", "#1e0a0a", "#5a2020", "#f99"); xb.onclick = async () => { await fetch("/bgsvc/stop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => {}); try { window.settingsCacheBust && window.settingsCacheBust("/bgsvc/status"); } catch {} setTimeout(load, 1200); }; if (s.managedPid) row.appendChild(xb); }
                  if (m.github) { const gh = document.createElement("a"); gh.href = "https://github.com/" + m.github; gh.target = "_blank"; gh.rel = "noopener"; gh.textContent = "\uD83D\uDC19 " + m.github; gh.style.cssText = "font-size:10px;padding:4px 8px;color:#9bd6ff;text-decoration:none;"; row.appendChild(gh); }
                  card.appendChild(row);

                  // autostart toggle
                  const auto = document.createElement("label"); auto.style.cssText = "display:flex;gap:6px;align-items:center;font-size:11px;color:#cde;cursor:pointer;";
                  const autoChk = document.createElement("input"); autoChk.type = "checkbox"; autoChk.checked = !!s.autostart;
                  autoChk.onchange = async () => { await fetch("/bgsvc/autostart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, on: autoChk.checked }) }).catch(() => {}); };
                  auto.append(autoChk, document.createTextNode("Relaunch on engine boot")); card.appendChild(auto);

                  wrap.appendChild(card);
              }
              if (!any) wrap.innerHTML = "<div style='font-size:11px;color:#8b97a8;'>no file/cloud services registered</div>";
          }

          const recheck = document.createElement("button"); recheck.textContent = "\u21bb Recheck"; recheck.style.cssText = "align-self:flex-start;font-size:10px;padding:3px 9px;background:#0c1410;color:#8b97a8;border:1px solid #1c2531;border-radius:4px;cursor:pointer;"; recheck.onclick = () => { try { window.settingsCacheBust && window.settingsCacheBust("/bgsvc/status"); } catch {} loadDockerStatus(); load(); }; host.appendChild(recheck);
          load();
      } },
]});

_schema.push({ id: "autoinstall", label: "Auto-Install", icon: "\u2699", controls: [
    { id: "autoCapMB", type: "custom", label: "Auto-install size limit",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "Max download the engine will <b>auto-install</b> without asking. Bigger = more tools (e.g. <b>ffmpeg</b> \u2248 80 MB) install themselves; <b>Unlimited</b> removes the guard. Larger installs still show a disk-space check first.";
          host.appendChild(hint);
          const STEPS = [50, 100, 200, 0]; const LABELS = ["50 MB", "100 MB", "200 MB", "Unlimited"];
          const row = document.createElement("div"); row.style.cssText = "display:flex; align-items:center; gap:10px;";
          const slider = document.createElement("input"); slider.type = "range"; slider.min = "0"; slider.max = "3"; slider.step = "1"; slider.style.cssText = "flex:1;";
          const val = document.createElement("span"); val.style.cssText = "font:12px ui-monospace,monospace; color:#cde; min-width:74px; text-align:right;";
          const disk = document.createElement("div"); disk.style.cssText = "font-size:11px; color:#8b97a8;";
          row.append(slider, val); host.append(row, disk);
          const idxFor = (mb) => { const i = STEPS.indexOf(mb); return i >= 0 ? i : 1; };
          const apply = (i) => { val.textContent = LABELS[i]; };
          (async () => {
              try { const j = await fetch("/autoinstall/cap").then(r => r.json()); const i = idxFor(j && j.unlimited ? 0 : ((j && j.autoCapMB) || 100)); slider.value = String(i); apply(i); } catch { slider.value = "1"; apply(1); }
              try { const p = await fetch("/autoinstall/preflight?id=ffmpeg").then(r => r.json()); if (p && p.freeMB != null) disk.textContent = "Free disk on this machine: " + (p.freeMB >= 1024 ? (p.freeMB / 1024).toFixed(1) + " GB" : p.freeMB + " MB"); } catch {} })();
          slider.oninput = () => apply(Number(slider.value));
          slider.onchange = async () => { const mb = STEPS[Number(slider.value)]; try { await fetch("/autoinstall/cap", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mb }) }); } catch {} };
      } },
    { id: "autoInstallCfg", type: "custom", label: "Auto-install dependencies",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:10px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "Some demos and panels need a small dependency to work. Turn on <b>Auto-install</b> and the small ones (<span style='color:#7fc89a'>deps</span> and <span style='color:#6fb0e0'>apps</span>) install themselves the first time you use them \u2014 or flip on just the ones you want. <b>Dev tools</b> (Bun, OpenRGB\u2026) are never installed silently; they show a <b>Get it</b> link so you stay in control. Nothing over ~30 MB auto-installs. Sizes/times are rough.";
          host.appendChild(hint);
          const gRow = document.createElement("label"); gRow.style.cssText = "display:flex;align-items:center;gap:8px;padding:8px 10px;background:#0c1510;border:1px solid #1f3a28;border-radius:7px;cursor:pointer;";
          const gChk = document.createElement("input"); gChk.type = "checkbox";
          const gTxt = document.createElement("span"); gTxt.style.cssText = "font-size:12.5px;color:#cfe;"; gTxt.innerHTML = "<b>Auto-install everything as needed</b>";
          gRow.append(gChk, gTxt); host.appendChild(gRow);
          const listEl = document.createElement("div"); listEl.style.cssText = "display:flex;flex-direction:column;gap:7px;"; host.appendChild(listEl);
          let pollTimer = null;
          const dot = (state) => { const s = document.createElement("span"); const c = state === "installing" ? "#e8c45a" : (state ? "#3fb86b" : "#5a4a4a"); s.style.cssText = "width:9px;height:9px;border-radius:50%;flex:0 0 auto;background:" + c + ";box-shadow:0 0 6px " + (state ? c : "transparent") + ";"; return s; };
          const estLine = (e) => { if (!e) return ""; const p = []; if (e.downloadMB != null) p.push("\u2b07 ~" + e.downloadMB + " MB"); if (e.installMB != null) p.push("\uD83D\uDCBE ~" + e.installMB + " MB"); if (e.timeSec != null) p.push("\u23f1 ~" + (e.timeSec >= 60 ? Math.round(e.timeSec / 60) + " min" : e.timeSec + "s")); return p.join("   \u00b7   "); };
          function render(data) {
              if (!data || !data.ok) { listEl.innerHTML = "<div style='color:#f88;font-size:11px;'>couldn't read the installer list (is the bridge running?)</div>"; return; }
              gChk.checked = !!data.enabled; listEl.innerHTML = ""; let anyInstalling = false;
              for (const it of (data.items || [])) {
                  if (it.installing) anyInstalling = true;
                  const card = document.createElement("div"); card.style.cssText = "display:flex;flex-direction:column;gap:5px;padding:9px 10px;background:#0c0f14;border:1px solid #232c38;border-radius:7px;";
                  const top = document.createElement("div"); top.style.cssText = "display:flex;align-items:center;gap:8px;";
                  top.appendChild(dot(it.installing ? "installing" : it.installed));
                  const name = document.createElement("div"); name.style.cssText = "flex:1;font-size:12.5px;color:#e8eef8;font-weight:600;"; name.textContent = it.label; top.appendChild(name);
                  // tier badge
                  const tlabel = it.tier === "devtool" ? "dev tool" : (it.tier === "app" ? "app" : "dep");
                  const tcol = it.tier === "devtool" ? "#caa05a" : (it.tier === "app" ? "#6fb0e0" : "#7fc89a");
                  const badge = document.createElement("span"); badge.textContent = tlabel; badge.style.cssText = "font-size:9px;letter-spacing:.4px;text-transform:uppercase;padding:2px 6px;border-radius:99px;border:1px solid " + tcol + "55;color:" + tcol + ";background:" + tcol + "14;"; top.appendChild(badge);
                  if (it.manual) {
                      // dev tools / link-only: never auto; offer a Get-it link, never a silent install.
                      const get = document.createElement("a"); get.href = it.link || "#"; get.target = "_blank"; get.rel = "noopener";
                      get.textContent = it.installed ? "\u2713 Installed" : "Get it \u2197";
                      get.style.cssText = "padding:5px 10px;border-radius:6px;border:1px solid " + (it.installed ? "#2a5a3a" : "#4a4030") + ";background:" + (it.installed ? "#15281c" : "#221d10") + ";color:" + (it.installed ? "#7fe0a0" : "#e8c45a") + ";font-size:11px;text-decoration:none;";
                      top.appendChild(get); card.appendChild(top);
                  } else {
                      const al = document.createElement("label"); al.style.cssText = "display:flex;align-items:center;gap:4px;font-size:10.5px;color:#9bb;cursor:pointer;";
                      const ac = document.createElement("input"); ac.type = "checkbox"; ac.checked = !!it.auto; ac.disabled = !!data.enabled; al.append(ac, document.createTextNode("auto")); top.appendChild(al);
                      const btn = document.createElement("button");
                      if (it.installed) { btn.textContent = "\u2713 Installed"; btn.disabled = true; btn.style.cssText = "padding:5px 10px;border-radius:6px;border:1px solid #2a5a3a;background:#15281c;color:#7fe0a0;font-size:11px;"; }
                      else if (it.installing) { btn.textContent = "\u2026 installing"; btn.disabled = true; btn.style.cssText = "padding:5px 10px;border-radius:6px;border:1px solid #5a4d2a;background:#221d10;color:#e8c45a;font-size:11px;"; }
                      else { btn.textContent = "Install now"; btn.style.cssText = "padding:5px 10px;border-radius:6px;border:1px solid #2a4d6a;background:#10202e;color:#8fd1ff;font-size:11px;cursor:pointer;"; btn.onclick = async () => { btn.textContent = "\u2026"; btn.disabled = true; await window.autoInstall.run(it.id); poll(); }; }
                      top.appendChild(btn); card.appendChild(top);
                      ac.onchange = async () => { await window.autoInstall.setPref(it.id, ac.checked); poll(); };
                  }
                  const powers = document.createElement("div"); powers.style.cssText = "font-size:11px;color:#7a8290;"; powers.textContent = it.powers || ""; card.appendChild(powers);
                  // v2082 -- AutoRemesher: a "Get --help" button that probes the
                  // installed binary and shows its CLI syntax + raw --help output in
                  // a copyable box, so the exact flags can be reported back (we do
                  // NOT hardcode guessed flags; this is how they get verified).
                  if (it.id === "autoremesher") {
                      const hrow = document.createElement("div"); hrow.style.cssText = "display:flex;gap:6px;align-items:center;flex-wrap:wrap;";
                      const hbtn = document.createElement("button"); hbtn.textContent = "\u2699 Get --help";
                      hbtn.style.cssText = "padding:4px 10px;border-radius:6px;border:1px solid #3a5a7a;background:#10202e;color:#8fd1ff;font-size:11px;cursor:pointer;";
                      hrow.appendChild(hbtn); card.appendChild(hrow);
                      const out = document.createElement("textarea"); out.readOnly = true; out.style.cssText = "display:none;width:100%;min-height:120px;margin-top:5px;background:#06090c;color:#cfe;border:1px solid #232c38;border-radius:6px;font:10.5px ui-monospace,monospace;padding:7px;white-space:pre;overflow:auto;"; card.appendChild(out);
                      const copyRow = document.createElement("div"); copyRow.style.cssText = "display:none;gap:6px;margin-top:4px;";
                      const copyBtn = document.createElement("button"); copyBtn.textContent = "\u29c9 Copy"; copyBtn.style.cssText = "padding:3px 10px;border-radius:6px;border:1px solid #2a5a3a;background:#15281c;color:#7fe0a0;font-size:11px;cursor:pointer;";
                      copyRow.appendChild(copyBtn); card.appendChild(copyRow);
                      copyBtn.onclick = () => { out.select(); try { document.execCommand("copy"); copyBtn.textContent = "\u2713 Copied"; setTimeout(() => copyBtn.textContent = "\u29c9 Copy", 1500); } catch (e) {} };
                      hbtn.onclick = async () => {
                          hbtn.disabled = true; hbtn.textContent = "\u2026 probing";
                          let s = null; try { s = await fetch("/remesh/status").then(r => r.json()); } catch (e) { s = { ok: false, error: String(e) }; }
                          hbtn.disabled = false; hbtn.textContent = "\u2699 Get --help";
                          out.style.display = "block"; copyRow.style.display = "flex";
                          if (!s || !s.installed) {
                              out.value = "AutoRemesher not detected on this box.\n\n" + ((s && s.note) || "Install the prebuilt release from https://github.com/huxingyi/autoremesher/releases, then click Get --help again.");
                              return;
                          }
                          const lines = [];
                          lines.push("binary: " + s.bin);
                          lines.push("CLI auto-verified: " + (s.verified ? "yes" : "no") + (s.positional ? " (positional usage)" : ""));
                          lines.push("discovered flags: " + JSON.stringify(s.flags || {}));
                          lines.push("");
                          lines.push("----- raw --help output (copy all of this and report it back) -----");
                          lines.push(s.help || "(no --help text captured -- the binary may not print help to stdout/stderr)");
                          out.value = lines.join("\n");
                      };
                      // v2084 -- Build from source (the "build as fallback" path).
                      // Mirrors the box3d build UI: prereq line, a build button that
                      // streams the log, and a status poll. The built binary lands in
                      // vendor/autoremesher/ where detection picks it up.
                      const bbtn = document.createElement("button"); bbtn.textContent = "\u{1F528} Build from source";
                      bbtn.style.cssText = "padding:4px 10px;border-radius:6px;border:1px solid #4a4030;background:#221d10;color:#e8c45a;font-size:11px;cursor:pointer;";
                      hrow.appendChild(bbtn);
                      const blog = document.createElement("textarea"); blog.readOnly = true; blog.style.cssText = "display:none;width:100%;min-height:120px;margin-top:5px;background:#06090c;color:#dc9;border:1px solid #232c38;border-radius:6px;font:10.5px ui-monospace,monospace;padding:7px;white-space:pre;overflow:auto;"; card.appendChild(blog);
                      let _rbPoll = null;
                      async function rbBuildStatus() {
                          let d = null; try { d = await fetch("/remesh/build-status").then(r => r.json()); } catch (e) {}
                          if (!d || !d.ok) return null;
                          return d;
                      }
                      function rbTailLoop() {
                          if (_rbPoll) return;
                          const step = async () => {
                              let txt = ""; try { txt = await fetch("/remesh/build-log", { cache: "no-store" }).then(r => r.text()); } catch (e) {}
                              if (txt) { blog.value = txt; blog.scrollTop = blog.scrollHeight; }
                              const d = await rbBuildStatus();
                              if (d && d.build && d.build.running) { _rbPoll = setTimeout(step, 2000); }
                              else {
                                  _rbPoll = null; bbtn.disabled = false;
                                  bbtn.textContent = (d && d.installed) ? "\u2713 Built \u2014 rebuild" : "\u{1F528} Build from source";
                                  if (d && d.installed) poll();   // refresh the row -> now shows Installed
                              }
                          };
                          step();
                      }
                      bbtn.onclick = async () => {
                          blog.style.display = "block";
                          const d0 = await rbBuildStatus();
                          if (d0 && d0.prereqs) {
                              const miss = [];
                              if (!d0.prereqs.git) miss.push("git");
                              if (!d0.prereqs.cmake) miss.push("cmake");
                              if (!d0.prereqs.gpp) miss.push("a C++ compiler");
                              if (miss.length) {
                                  blog.value = "Missing build prerequisites: " + miss.join(", ") + "\n\n" + (d0.hints || "");
                                  return;
                              }
                          }
                          bbtn.disabled = true; bbtn.textContent = "\u2026 building";
                          blog.value = "starting build\u2026\n";
                          let r = null; try { r = await fetch("/remesh/build", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json()); } catch (e) { r = { ok: false, error: String(e) }; }
                          if (!r || !r.ok) { bbtn.disabled = false; bbtn.textContent = "\u{1F528} Build from source"; blog.value = "could not start build: " + ((r && r.error) || "unknown"); return; }
                          rbTailLoop();
                      };
                  }
                  // v2085 -- Mojo experiment row: Detect / Install / Run benchmark.
                  // Nothing depends on Mojo; this proves (or disproves) its value on
                  // the sub-voxel loop from real numbers before any commitment.
                  if (it.id === "mojo") {
                      const mrow = document.createElement("div"); mrow.style.cssText = "display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:2px;";
                      const dbtn = document.createElement("button"); dbtn.textContent = "\u{1F50D} Detect";
                      dbtn.style.cssText = "padding:4px 10px;border-radius:6px;border:1px solid #3a5a7a;background:#10202e;color:#8fd1ff;font-size:11px;cursor:pointer;";
                      const ibtn = document.createElement("button"); ibtn.textContent = "\u2b07 Install (uv)";
                      ibtn.style.cssText = "padding:4px 10px;border-radius:6px;border:1px solid #4a4030;background:#221d10;color:#e8c45a;font-size:11px;cursor:pointer;";
                      const rbtn = document.createElement("button"); rbtn.textContent = "\u23f1 Run benchmark";
                      rbtn.style.cssText = "padding:4px 10px;border-radius:6px;border:1px solid #2a5a3a;background:#15281c;color:#7fe0a0;font-size:11px;cursor:pointer;";
                      mrow.appendChild(dbtn); mrow.appendChild(ibtn); mrow.appendChild(rbtn); card.appendChild(mrow);
                      const mout = document.createElement("textarea"); mout.readOnly = true; mout.style.cssText = "display:none;width:100%;min-height:150px;margin-top:5px;background:#06090c;color:#bfe;border:1px solid #232c38;border-radius:6px;font:10.5px ui-monospace,monospace;padding:7px;white-space:pre;overflow:auto;"; card.appendChild(mout);
                      const showOut = (txt) => { mout.style.display = "block"; mout.value = txt; mout.scrollTop = mout.scrollHeight; };
                      dbtn.onclick = async () => {
                          dbtn.disabled = true; dbtn.textContent = "\u2026";
                          let s = null; try { s = await fetch("/mojo/status").then(r => r.json()); } catch (e) { s = { ok: false, error: String(e) }; }
                          dbtn.disabled = false; dbtn.textContent = "\u{1F50D} Detect";
                          if (!s || !s.ok) { showOut("detect failed: " + ((s && s.error) || "unknown")); return; }
                          const L = [];
                          L.push("platform: " + s.platform + (s.windowsNote ? ("  \u26a0 " + s.windowsNote) : ""));
                          L.push("mojo installed: " + (s.installed ? ("yes -- " + (s.mojo && s.mojo.version || s.mojo && s.mojo.path)) : "no"));
                          L.push("installers present: uv=" + (s.installers && s.installers.uv) + "  pixi=" + (s.installers && s.installers.pixi));
                          L.push("");
                          L.push(s.note || "");
                          showOut(L.join("\n"));
                          if (s.installed) poll();
                      };
                      ibtn.onclick = async () => {
                          ibtn.disabled = true; ibtn.textContent = "\u2026 installing";
                          showOut("starting Mojo install (uv)\u2026 this downloads a few hundred MB.\n");
                          let r = null; try { r = await fetch("/mojo/install", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json()); } catch (e) { r = { ok: false, error: String(e) }; }
                          if (!r || !r.ok) { ibtn.disabled = false; ibtn.textContent = "\u2b07 Install (uv)"; showOut("could not start install: " + ((r && r.error) || "unknown") + "\n\n(Mojo is Linux/macOS only \u2014 on Windows run the engine inside WSL2.)"); return; }
                          const tick = async () => {
                              let d = null; try { d = await fetch("/mojo/install-log").then(x => x.json()); } catch (e) {}
                              if (d && d.log) showOut(d.log);
                              if (d && d.running) { setTimeout(tick, 2000); }
                              else { ibtn.disabled = false; ibtn.textContent = "\u2b07 Install (uv)"; setTimeout(() => dbtn.onclick(), 500); }
                          };
                          tick();
                      };
                      rbtn.onclick = async () => {
                          rbtn.disabled = true; rbtn.textContent = "\u2026 running";
                          showOut("running the sub-voxel benchmark (Mojo vs NumPy)\u2026\n");
                          let r = null; try { r = await fetch("/mojo/benchmark", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(x => x.json()); } catch (e) { r = { ok: false, error: String(e) }; }
                          rbtn.disabled = false; rbtn.textContent = "\u23f1 Run benchmark";
                          if (!r) { showOut("benchmark failed (no response)"); return; }
                          showOut((r.output || r.error || "(no output)") + "\n\n[ran with: " + (r.ranWith || "?") + "]");
                      };
                  }
                  const est = estLine(it.est); if (est) { const ee = document.createElement("div"); ee.style.cssText = "font-size:10.5px;color:#5f8fb0;"; ee.textContent = est; card.appendChild(ee); }
                  if (it.lastErr && !it.installed && !it.installing) { const er = document.createElement("div"); er.style.cssText = "font-size:10.5px;color:#e08a6e;"; er.textContent = "\u26a0 " + it.lastErr; card.appendChild(er); }
                  listEl.appendChild(card);
              }
              clearTimeout(pollTimer); if (anyInstalling) pollTimer = setTimeout(poll, 1500);
          }
          async function poll() { render(await window.autoInstall.list()); }
          gChk.onchange = async () => { render(await window.autoInstall.setGlobal(gChk.checked)); };
          poll();
      } },
]});

// v1152 — live camera feed into the world (go2rtc / MJPEG / RTSP onto a screen wall).
_schema.push({ id: "cameras", label: "Cameras", icon: "\uD83D\uDCF7", controls: [
    { id: "camFeed", type: "custom", label: "Live camera feed in the world",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:9px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "Stream a real camera onto a screen wall inside the world. Point it at a <b>go2rtc</b> feed (your eufy HomeKit cam, a rooted Merkury, etc.) or any <b>MJPEG</b> / <b>rtsp://</b> URL. The bridge proxies it same-origin (RTSP is transcoded with ffmpeg), so there's no CORS or mixed-content hassle.";
          host.appendChild(hint);
          const g2Row = document.createElement("div"); g2Row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const g2 = document.createElement("input"); g2.placeholder = "go2rtc URL"; g2.value = "http://localhost:1984"; g2.style.cssText = "flex:1;min-width:150px;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const g2btn = document.createElement("button"); g2btn.textContent = "List cameras"; g2btn.style.cssText = "padding:6px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:6px;cursor:pointer;font-size:11px;";
          g2Row.append(g2, g2btn); host.appendChild(g2Row);
          const camSel = document.createElement("select"); camSel.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font-size:11px;display:none;"; host.appendChild(camSel);
          const urlRow = document.createElement("div"); urlRow.style.cssText = "display:flex; gap:6px; align-items:center;";
          const url = document.createElement("input"); url.placeholder = "\u2026or a direct MJPEG / rtsp:// URL"; url.style.cssText = "flex:1;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const typeSel = document.createElement("select"); for (const t of ["auto", "mjpeg", "rtsp"]) { const o = document.createElement("option"); o.value = t; o.textContent = t; typeSel.appendChild(o); } typeSel.style.cssText = "padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font-size:11px;";
          urlRow.append(url, typeSel); host.appendChild(urlRow);
          const msg = document.createElement("div"); msg.style.cssText = "font-size:11px;color:#8b97a8;"; host.appendChild(msg);
          const prev = document.createElement("img"); prev.style.cssText = "width:100%;max-height:150px;object-fit:contain;background:#04060a;border:1px solid #1c2531;border-radius:6px;display:none;"; host.appendChild(prev);
          const act = document.createElement("div"); act.style.cssText = "display:flex; gap:6px; flex-wrap:wrap;";
          const prevBtn = document.createElement("button"); prevBtn.textContent = "Preview"; prevBtn.style.cssText = "padding:6px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:6px;cursor:pointer;font-size:11px;";
          const showBtn = document.createElement("button"); showBtn.textContent = "\uD83D\uDCFA Show on a wall in the world"; showBtn.style.cssText = "padding:6px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:11px;";
          const stopBtn = document.createElement("button"); stopBtn.textContent = "Stop"; stopBtn.style.cssText = "padding:6px 12px;background:#4a2a2a;color:#fcc;border:1px solid #7d4a4a;border-radius:6px;cursor:pointer;font-size:11px;";
          act.append(prevBtn, showBtn, stopBtn); host.appendChild(act);
          const effectiveUrl = () => {
              if (camSel.style.display !== "none" && camSel.value) return g2.value.trim().replace(/\/+$/, "") + "/api/stream.mjpeg?src=" + encodeURIComponent(camSel.value);
              return url.value.trim();
          };
          const proxied = (u) => "/camera/mjpeg?url=" + encodeURIComponent(u) + "&type=" + typeSel.value + "&t=" + Date.now();
          g2btn.addEventListener("click", async () => {
              msg.textContent = "asking go2rtc\u2026"; msg.style.color = "#8b97a8";
              const j = await fetch("/camera/streams?base=" + encodeURIComponent(g2.value.trim())).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
              if (!j.ok) { msg.textContent = "\u2717 " + (j.error || "couldn't reach go2rtc"); msg.style.color = "#f88"; return; }
              camSel.innerHTML = ""; (j.cameras || []).forEach(n => { const o = document.createElement("option"); o.value = n; o.textContent = n; camSel.appendChild(o); });
              if ((j.cameras || []).length) { camSel.style.display = "block"; msg.textContent = "\u2713 " + j.cameras.length + " camera(s) \u2014 pick one, then Preview or Show"; msg.style.color = "#9fe88f"; }
              else { msg.textContent = "go2rtc reachable but no streams configured there yet"; msg.style.color = "#f0a868"; }
          });
          prevBtn.addEventListener("click", () => { const u = effectiveUrl(); if (!u) { msg.textContent = "pick a go2rtc camera or enter a URL"; msg.style.color = "#f0a868"; return; } prev.style.display = "block"; prev.src = proxied(u); msg.textContent = "previewing\u2026 (rtsp can take a few seconds)"; msg.style.color = "#8b97a8"; prev.onload = () => { msg.textContent = "\u2713 live"; msg.style.color = "#9fe88f"; }; prev.onerror = () => { msg.textContent = "\u2717 no frames \u2014 check the URL (and that ffmpeg is installed, for rtsp)"; msg.style.color = "#f88"; }; });
          showBtn.addEventListener("click", async () => { const u = effectiveUrl(); if (!u) { msg.textContent = "pick a go2rtc camera or enter a URL"; msg.style.color = "#f0a868"; return; } await fetch("/camera/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: u, type: typeSel.value }) }).catch(() => {}); try { window.ipCamera.start(u); msg.textContent = "\u2713 streaming onto a wall in front of you"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "\u2717 " + e.message; msg.style.color = "#f88"; } });
          stopBtn.addEventListener("click", () => { try { window.ipCamera.stop(); } catch {} prev.style.display = "none"; msg.textContent = "stopped"; msg.style.color = "#8b97a8"; });
          (async () => { const c = await fetch("/camera/config").then(r => r.json()).catch(() => null); if (c && c.url) { url.value = c.url; if (c.type) typeSel.value = c.type; } })();
      } },
    { id: "go2rtcMgr", type: "custom", label: "go2rtc server (install / autostart)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "<b>go2rtc</b> is the camera server the feeds above (and the pip-boy camera screen) talk to at :1984. The engine can install it, write a starter config, run it, and relaunch it on startup \u2014 no manual setup.";
          host.appendChild(hint);
          const stat = document.createElement("div"); stat.style.cssText = "font-size:11px;color:#8b97a8;"; stat.textContent = "checking\u2026"; host.appendChild(stat);
          const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:center;";
          const mk = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "padding:6px 12px;background:" + bg + ";color:#cfe;border:1px solid " + bd + ";border-radius:6px;cursor:pointer;font-size:11px;"; return b; };
          const inst = mk("Install", "#2a4d3a", "#4a7d5a"), startB = mk("Start", "#3a4a6a", "#5a6a8a"), stopB = mk("Stop", "#4a2a2a", "#7d4a4a");
          const fwB = mk("Allow through firewall (once)", "#3a3a5a", "#5a5a8a");
          row.append(inst, startB, stopB, fwB); host.appendChild(row);
          const fwMsg = document.createElement("div"); fwMsg.style.cssText = "font-size:10.5px;color:#8b97a8;line-height:1.5;"; host.appendChild(fwMsg);
          const auto = document.createElement("label"); auto.style.cssText = "display:flex;gap:8px;align-items:center;font-size:12px;color:#cde;cursor:pointer;"; const autoChk = document.createElement("input"); autoChk.type = "checkbox"; auto.append(autoChk, document.createTextNode("Launch go2rtc on engine startup")); host.appendChild(auto);
          const refresh = (s) => {
              if (!s) { stat.textContent = "status unknown"; return; }
              const bits = [s.running ? "<span style='color:#9fe88f;'>running \u2713</span>" : "<span style='color:#caa05a;'>not running</span>", s.onPath ? "on PATH" : (s.vendored ? "installed (engine)" : "<span style='color:#caa05a;'>not installed</span>")];
              stat.innerHTML = "go2rtc: " + bits.join(" \u00b7 ") + (s.binPath ? ("<br><span style='color:#5a6675;font-size:10px;'>" + s.binPath + "</span>") : "");
              inst.style.display = (s.onPath || s.vendored) ? "none" : "";
              startB.style.display = (!s.running && (s.onPath || s.vendored)) ? "" : "none";
              stopB.style.display = (s.running && s.managedPid) ? "" : "none";
              autoChk.checked = !!s.autostart;
          };
          const load = async () => { const s = await fetch("/go2rtc/status").then(r => r.json()).catch(() => null); refresh(s); };
          const fwLoad = async () => { const s = await fetch("/go2rtc/firewall/status").then(r => r.json()).catch(() => null); if (!s || !s.win) { fwB.style.display = "none"; fwMsg.style.display = "none"; return; } fwMsg.innerHTML = s.present ? "<span style='color:#9fe88f;'>firewall: rule present \u2713 \u2014 Windows won't re-prompt on updates</span>" : "<span style='color:#caa05a;'>firewall: no rule \u2014 Windows asks each new version; click above to approve once (survives updates)</span>"; };
          fwB.addEventListener("click", async () => { fwMsg.textContent = "approve the UAC prompt\u2026"; const j = await fetch("/go2rtc/firewall/allow", { method: "POST" }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); fwMsg.innerHTML = (j && j.ok) ? "<span style='color:#9fe88f;'>\u2713 go2rtc ports opened \u2014 path-independent, so it survives engine updates</span>" : "<span style='color:#f88;'>\u2717 " + ((j && j.error) || "failed") + "</span>"; setTimeout(fwLoad, 1500); });
          inst.addEventListener("click", async () => { stat.textContent = "downloading go2rtc\u2026"; inst.disabled = true; const j = await fetch("/go2rtc/install", { method: "POST" }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); inst.disabled = false; if (j && j.ok) load(); else { stat.innerHTML = "<span style='color:#f88;'>\u2717 " + ((j && j.error) || "install failed") + "</span>"; } });
          startB.addEventListener("click", async () => { stat.textContent = "starting\u2026"; await fetch("/go2rtc/start", { method: "POST" }).catch(() => {}); setTimeout(load, 1200); });
          stopB.addEventListener("click", async () => { await fetch("/go2rtc/stop", { method: "POST" }).catch(() => {}); setTimeout(load, 400); });
          autoChk.addEventListener("change", async () => { try { const j = await fetch("/go2rtc/autostart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ on: autoChk.checked }) }).then(r => r.json()); if (j && j.ok) autoChk.checked = !!j.autostart; else { autoChk.checked = !autoChk.checked; setTimeout(load, 200); } } catch { autoChk.checked = !autoChk.checked; setTimeout(load, 200); } });
          const camForm = document.createElement("div"); camForm.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding-top:6px;border-top:1px solid #1c2531;";
          const cn = document.createElement("input"); cn.placeholder = "camera name"; cn.style.cssText = "width:110px;padding:5px 7px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const cu = document.createElement("input"); cu.placeholder = "rtsp:// or http url"; cu.style.cssText = "flex:1;min-width:140px;padding:5px 7px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const cadd = mk("Add camera", "#3a4a6a", "#5a6a8a"); const cmsg = document.createElement("span"); cmsg.style.cssText = "font-size:10.5px;color:#8b97a8;flex-basis:100%;";
          camForm.append(cn, cu, cadd, cmsg); host.appendChild(camForm);
          const scanRow = document.createElement("div"); scanRow.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;";
          const scanBtn = mk("Scan LAN for cameras", "#2a3a5a", "#4a5a8a"); const scanMsg = document.createElement("span"); scanMsg.style.cssText = "font-size:10.5px;color:#8b97a8;";
          scanRow.append(scanBtn, scanMsg); host.appendChild(scanRow);
          const scanRes = document.createElement("div"); scanRes.style.cssText = "display:flex;flex-direction:column;gap:4px;"; host.appendChild(scanRes);
          scanBtn.addEventListener("click", async () => { scanBtn.disabled = true; scanMsg.textContent = "scanning the network (a few seconds)\u2026"; scanRes.innerHTML = ""; const j = await fetch("/camera/discover").then(r => r.json()).catch(e => ({ ok: false, error: e.message })); scanBtn.disabled = false;
            if (!j || !j.ok) { scanMsg.textContent = "\u2717 " + ((j && j.error) || "scan failed"); return; }
            scanMsg.textContent = j.count + " found on " + (j.subnets || []).map(s => s + ".x").join(", ") + (j.note ? (" \u00b7 " + j.note) : "");
            (j.cameras || []).forEach(c => { const r = document.createElement("div"); r.style.cssText = "display:flex;gap:8px;align-items:center;font-size:11px;color:#cde;border:1px solid #1c2531;border-radius:6px;padding:5px 8px;cursor:pointer;"; const tags = []; if (c.onvif) tags.push("ONVIF"); if (c.rtsp) tags.push("RTSP:554"); r.innerHTML = "<b>" + c.ip + "</b> <span style='color:#7a8290;'>" + tags.join(" \u00b7 ") + "</span>"; r.title = "click to fill the camera form above"; r.onclick = () => { cn.value = "cam_" + c.ip.split(".").pop(); cu.value = c.suggest || ("rtsp://USER:PASS@" + c.ip + ":554/"); cu.focus(); }; scanRes.appendChild(r); }); });
          cadd.addEventListener("click", async () => { if (!cn.value.trim() || !cu.value.trim()) { cmsg.textContent = "name + url needed"; return; } const j = await fetch("/go2rtc/add-stream", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: cn.value, url: cu.value }) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); if (j && j.ok) { cmsg.textContent = "\u2713 added: " + (j.streams || []).join(", ") + " (restart go2rtc to apply)"; cn.value = ""; cu.value = ""; } else cmsg.textContent = "\u2717 " + ((j && j.error) || "failed"); });
          load(); fwLoad();
      } },
]});

// v1153 — Diagnostics: system-dependency health-check + one-click mDNS troubleshooter.
_schema.push({ id: "diagnostics", label: "Diagnostics", icon: "\uD83E\uDE7A", controls: [
    { id: "swekNetTest", type: "custom", label: "🛰️ SweK ↔ SweK network test",
      render(host) { try { window.swekNetDiag && window.swekNetDiag.renderPanel(host); } catch (e) { host.textContent = "net diagnostic unavailable"; } } },
    { id: "depsCheck", type: "custom", label: "System dependencies",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "Tools the engine leans on for certain features. \u2713 = ready, \u2717 = missing. On Windows hit <b>Install</b> (winget, idempotent); on Mac/Linux copy the one-liner.";
          host.appendChild(hint);
          const listEl = document.createElement("div"); listEl.style.cssText = "display:flex;flex-direction:column;gap:6px;"; host.appendChild(listEl);
          const rescan = document.createElement("button"); rescan.textContent = "Re-check"; rescan.style.cssText = "align-self:flex-start;padding:5px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:6px;cursor:pointer;font-size:11px;"; host.appendChild(rescan);
          const row = (d, platform) => {
              const r = document.createElement("div"); r.style.cssText = "display:flex;flex-direction:column;gap:3px;padding:7px 9px;background:#0c0f14;border:1px solid #1c2531;border-radius:6px;";
              const top = document.createElement("div"); top.style.cssText = "display:flex;gap:8px;align-items:center;";
              const badge = document.createElement("span"); badge.textContent = d.present ? "\u2713" : "\u2717"; badge.style.cssText = "font-weight:700;color:" + (d.present ? "#9fe88f" : "#f88") + ";";
              const nm = document.createElement("b"); nm.textContent = d.name; nm.style.color = "#cde";
              const ver = document.createElement("span"); ver.style.cssText = "font-size:10.5px;color:#7a8290;"; ver.textContent = d.present ? (d.version || "installed") : "missing";
              top.append(badge, nm, ver); r.appendChild(top);
              const why = document.createElement("div"); why.style.cssText = "font-size:10.5px;color:#7a8290;"; why.textContent = d.why; r.appendChild(why);
              if (!d.present) {
                  const act = document.createElement("div"); act.style.cssText = "display:flex;gap:6px;align-items:center;margin-top:2px;flex-wrap:wrap;";
                  if (platform === "win32" && d.installId) {
                      const btn = document.createElement("button"); btn.textContent = "Install"; btn.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
                      const st = document.createElement("span"); st.style.cssText = "font-size:10.5px;color:#8b97a8;";
                      btn.addEventListener("click", async () => {
                          btn.disabled = true; st.textContent = "installing\u2026 (can take a minute)"; st.style.color = "#8b97a8";
                          const j = await fetch("/install/exec", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: d.installId }) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
                          const last = j && j.ran && j.ran[j.ran.length - 1];
                          st.textContent = (j && j.ok) ? "\u2713 done \u2014 open a new terminal, then Re-check" : ("\u2717 " + ((j && j.error) || (last && last.stderr) || "install failed").toString().slice(0, 90));
                          st.style.color = (j && j.ok) ? "#9fe88f" : "#f88"; btn.disabled = false;
                      });
                      act.append(btn, st);
                  } else {
                      const cmd = platform === "darwin" ? d.mac : d.linux;
                      if (cmd) {
                          const code = document.createElement("code"); code.textContent = cmd; code.style.cssText = "font-size:10.5px;color:#9fd;background:#06080c;padding:3px 6px;border-radius:4px;flex:1;min-width:140px;overflow:auto;";
                          const copy = document.createElement("button"); copy.textContent = "Copy"; copy.style.cssText = "padding:4px 10px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
                          copy.addEventListener("click", () => { try { navigator.clipboard.writeText(cmd); copy.textContent = "Copied"; setTimeout(() => copy.textContent = "Copy", 1200); } catch {} });
                          act.append(code, copy);
                      }
                  }
                  r.appendChild(act);
              }
              return r;
          };
          const load = async () => {
              listEl.innerHTML = "<div style='font-size:11px;color:#8b97a8;'>checking\u2026</div>";
              const j = await fetch("/deps/check").then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
              listEl.innerHTML = "";
              if (!j || !j.ok) { listEl.innerHTML = "<div style='font-size:11px;color:#f88;'>" + ((j && j.error) || "check failed") + "</div>"; return; }
              (j.deps || []).forEach(d => listEl.appendChild(row(d, j.platform)));
          };
          rescan.addEventListener("click", load); load();
      } },
    { id: "serviceHealth", type: "custom", label: "Service status",
      render(host) {
          host.style.cssText = "display:flex;flex-direction:column;gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;"; hint.textContent = "Optional background services. Down ones are skipped (so they stop spamming the console) until you recheck. Shows last-known across reloads \u2014 hit Recheck for live state.";
          host.appendChild(hint);
          const list = document.createElement("div"); list.style.cssText = "display:flex;flex-direction:column;gap:5px;"; host.appendChild(list);
          const KNOWN = { kpop: "KPop listener", assetServer: "Asset server", ollamadiffuser: "OllamaDiffuser", comfyui: "ComfyUI", ha: "Home Assistant", go2rtc: "go2rtc", ollama: "Ollama", mosquitto: "Mosquitto (MQTT)" };
          const ageStr = (ts) => { if (!ts) return ""; let s = Math.max(0, Math.round((Date.now() - ts) / 1000)); if (s < 60) return " \u00b7 " + s + "s ago"; if (s < 3600) return " \u00b7 " + Math.round(s / 60) + "m ago"; if (s < 86400) return " \u00b7 " + Math.round(s / 3600) + "h ago"; return " \u00b7 " + Math.round(s / 86400) + "d ago"; };
          function paint() {
              const all = (window.serviceStatus && window.serviceStatus.all()) || {};
              const keys = Object.keys(Object.assign({}, KNOWN, all));
              list.innerHTML = "";
              keys.forEach(k => {
                  const s = all[k] || {}; const known = s.ok !== undefined; const dot = !known ? "#5b6677" : (s.ok ? "#3ad17a" : "#f4685f");
                  const label = s.label || KNOWN[k] || k;
                  const age = ageStr(s.ts);
                  const state = known ? ((s.ok ? "up" : "down") + (s.reason ? (" \u2014 " + s.reason) : "")) : "unknown";
                  const row = document.createElement("div"); row.style.cssText = "display:flex;align-items:center;gap:9px;font-size:12px;border:1px solid #1c2531;border-radius:7px;padding:7px 9px;";
                  const d = document.createElement("span"); d.style.cssText = "width:9px;height:9px;border-radius:50%;flex:0 0 auto;background:" + dot + ";";
                  const b = document.createElement("b"); b.style.color = "#dde6f2"; b.textContent = label;
                  const t = document.createElement("span"); t.style.color = "#8b97a8"; t.textContent = state + age;
                  row.append(d, b, t);
                  if (s.hint && !s.ok) { const h = document.createElement("span"); h.style.cssText = "margin-left:auto;color:#7fb0c8;font-size:10.5px;"; h.textContent = s.hint; row.appendChild(h); }
                  list.appendChild(row);
              });
          }
          const recheck = document.createElement("button"); recheck.textContent = "Recheck all"; recheck.style.cssText = "align-self:flex-start;padding:6px 12px;background:#1c2733;color:#dde6f2;border:1px solid #2a3a4a;border-radius:8px;cursor:pointer;font-size:12px;";
          recheck.onclick = async () => {
              recheck.disabled = true; recheck.textContent = "rechecking\u2026";
              try { if (window.kpop && window.kpop.recheck) window.kpop.recheck(); } catch (e) {}
              try { const k = await fetch("/kpop/status").then(r => r.json()).catch(() => null); if (window.serviceStatus) window.serviceStatus.set("kpop", { label: "KPop listener", ok: !!(k && k.running), reason: (k && k.running) ? "running" : "not running", hint: (k && k.running) ? "" : "start KPopListener.ps1" }); } catch (e) {}
              try { const h = await fetch("/ha/states?domain=person").then(r => r.json()).catch(() => null); if (window.serviceStatus && h) window.serviceStatus.set("ha", { label: "Home Assistant", ok: h.configured !== false, reason: h.configured === false ? "not configured" : "connected", hint: h.configured === false ? "set HA_URL + HA_TOKEN" : "" }); } catch (e) {}
              // v1191 — background services (ollama / mosquitto / openrgb) via /bgsvc/status
              try {
                  const b = await fetch("/bgsvc/status").then(r => r.json()).catch(() => null);
                  if (b && b.ok && b.services && window.serviceStatus) {
                      const map = { ollama: "Ollama", mosquitto: "Mosquitto (MQTT)", openrgb: "OpenRGB" };
                      for (const id in map) { const s = b.services[id]; if (!s) continue; window.serviceStatus.set(id, { label: map[id], ok: !!s.running, reason: s.running ? "running" : (s.onPath ? "installed, not running" : "not installed"), hint: s.running ? "" : (s.onPath ? "start in Background servers" : "install in Background servers") }); }
                  }
              } catch (e) {}
              // go2rtc via the camera-streams probe
              try {
                  const g = await fetch("/camera/streams?base=" + encodeURIComponent("http://localhost:1984")).then(r => r.json()).catch(() => null);
                  if (window.serviceStatus) window.serviceStatus.set("go2rtc", { label: "go2rtc", ok: !!(g && g.ok), reason: (g && g.ok) ? ((g.cameras || []).length + " stream(s)") : "not reachable", hint: (g && g.ok) ? "" : "start go2rtc (:1984)" });
              } catch (e) {}
              paint(); recheck.disabled = false; recheck.textContent = "Recheck all";
          };
          host.appendChild(recheck);
          if (window.serviceStatus) window.serviceStatus.onChange(() => paint());
          paint();
      } },
    { id: "assetsFolder", type: "custom", label: "Assets folder (external)",
      render(host) {
          host.style.cssText = "display:flex;flex-direction:column;gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;"; hint.innerHTML = "Point the engine at a folder of your models / photos / videos (served as <code>/GPU_Assets/*</code>; in-tree is the fallback, and your files win over defaults). On a phone, tap <b>Browse</b> to pick the folder on the PC \u2014 no typing Windows paths.";
          host.appendChild(hint);
          const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:center;";
          const inp = document.createElement("input"); inp.placeholder = "C:\\VoxelBAK\\GPU_Assets"; inp.style.cssText = "flex:1;min-width:160px;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:12px ui-monospace,monospace;";
          const browse = document.createElement("button"); browse.textContent = "Browse\u2026"; browse.style.cssText = "padding:6px 12px;background:#2a3a5a;color:#cfe;border:1px solid #4a5a8a;border-radius:6px;cursor:pointer;font-size:12px;";
          const save = document.createElement("button"); save.textContent = "Save"; save.style.cssText = "padding:6px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:12px;";
          row.append(inp, browse, save); host.appendChild(row);
          const msg = document.createElement("div"); msg.style.cssText = "font-size:11px;color:#8b97a8;"; host.appendChild(msg);
          fetch("/config/assets-dir").then(r => r.json()).then(j => { if (j && j.assetsDir) inp.value = j.assetsDir; }).catch(() => {});
          browse.addEventListener("click", async () => { const p = await window.pickServerPath({ mode: "folder", title: "Pick the assets folder", start: inp.value.trim() }); if (p) inp.value = p; });
          save.addEventListener("click", async () => { msg.textContent = "saving\u2026"; const j = await fetch("/config/assets-dir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dir: inp.value.trim() }) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); if (j && j.ok) { msg.innerHTML = "<span style='color:#9fe88f;'>\u2713 saved</span>" + (j.created && j.created.length ? (" \u00b7 created: " + j.created.join(", ")) : "") + (j.note ? (" \u00b7 " + j.note) : ""); } else msg.innerHTML = "<span style='color:#f88;'>\u2717 " + ((j && j.error) || "failed") + "</span>"; });
      } },
    { id: "bgServers", type: "custom", label: "Background servers & services (incl. Nextcloud)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:10px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "All locally-detectable services: <b>Ollama</b>, <b>OpenRGB</b>, <b>Nextcloud</b>, <b>Open WebUI</b>, <b>vLLM</b>, <b>QDrant</b>, <b>Crawl4AI</b>, <b>FluidVoice</b>, and more. Install, start/stop, and set autostart. <span style=\"color:#caa05a\">This section lives under \u2699 Auto-Install in the left rail.</span> (v1807)";
          host.appendChild(hint);
          const wrap = document.createElement("div"); wrap.style.cssText = "display:flex;flex-direction:column;gap:8px;"; host.appendChild(wrap);
          const mk = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "padding:5px 10px;background:" + bg + ";color:#cfe;border:1px solid " + bd + ";border-radius:6px;cursor:pointer;font-size:11px;"; return b; };
          async function load() {
              const j = await fetch("/bgsvc/status").then(r => r.json()).catch(() => null);
              wrap.innerHTML = "";
              if (!j || !j.services) { wrap.textContent = "status unavailable"; return; }
              for (const id of Object.keys(j.services)) {
                  const s = j.services[id];
                  const card = document.createElement("div"); card.style.cssText = "border:1px solid #1c2531;border-radius:8px;padding:9px 11px;display:flex;flex-direction:column;gap:6px;";
                  const top = document.createElement("div"); top.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;";
                  const name = document.createElement("b"); name.textContent = s.label; name.style.cssText = "font-size:12px;color:#cde;";
                  const state = document.createElement("span"); state.style.cssText = "font-size:11px;"; state.innerHTML = s.running ? "<span style='color:#9fe88f;'>running \u2713</span>" : (s.onPath ? "<span style='color:#caa05a;'>installed, stopped</span>" : "<span style='color:#caa05a;'>not installed</span>");
                  top.append(name, state); card.appendChild(top);
                  const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:center;";
                  const inst = mk("Install", "#2a4d3a", "#4a7d5a"), startB = mk("Start", "#3a4a6a", "#5a6a8a"), stopB = mk("Stop", "#4a2a2a", "#7d4a4a");
                  const auto = document.createElement("label"); auto.style.cssText = "display:flex;gap:6px;align-items:center;font-size:11px;color:#cde;cursor:pointer;margin-left:auto;"; const autoChk = document.createElement("input"); autoChk.type = "checkbox"; autoChk.checked = !!s.autostart; auto.append(autoChk, document.createTextNode("on startup"));
                  inst.style.display = s.onPath ? "none" : ""; startB.style.display = (!s.running && s.onPath) ? "" : "none"; stopB.style.display = (s.running && s.managedPid) ? "" : "none";
                  row.append(inst, startB, stopB, auto); card.appendChild(row);
                  const msg = document.createElement("div"); msg.style.cssText = "font-size:10.5px;color:#5a6675;"; msg.textContent = s.note || ""; card.appendChild(msg);
                  inst.onclick = async () => { msg.textContent = "installing via winget\u2026 (accept any UAC prompt)"; inst.disabled = true; const r = await fetch("/bgsvc/install", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).then(x => x.json()).catch(e => ({ ok: false, error: e.message })); inst.disabled = false; msg.textContent = r && r.ok ? "\u2713 installed" : ("\u2717 " + ((r && r.error) || "failed")); load(); };
                  startB.onclick = async () => { await fetch("/bgsvc/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => {}); setTimeout(load, 1200); };
                  stopB.onclick = async () => { await fetch("/bgsvc/stop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => {}); setTimeout(load, 400); };
                  autoChk.onchange = async () => { await fetch("/bgsvc/autostart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, on: autoChk.checked }) }).catch(() => {}); };
                  wrap.appendChild(card);
              }
          }
          load();
      } },
    { id: "terminalCfg", type: "custom", label: "Terminal (GPU shell)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:9px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "A real shell in the browser \u2014 xterm.js with the <b>WebGL renderer</b> (GPU). It runs commands on this PC, so it's <b>off by default</b> and <b>localhost-only</b> unless you opt into LAN access below.";
          host.appendChild(hint);
          const mkChk = (text) => { const l = document.createElement("label"); l.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde; cursor:pointer;"; const c = document.createElement("input"); c.type = "checkbox"; l.append(c, document.createTextNode(text)); return { el: l, chk: c }; };
          const en = mkChk("Enable the terminal"); host.appendChild(en.el);
          const lan = mkChk("Allow LAN access (phone / Android TV)"); host.appendChild(lan.el);
          const lanWarn = document.createElement("div"); lanWarn.style.cssText = "font-size:10.5px;color:#caa05a;line-height:1.5;padding-left:24px;";
          lanWarn.innerHTML = "\u26A0 This exposes a shell to your local network. It only works if you've set an <b>access password</b> (Settings \u2192 Security) and logged in on that device \u2014 otherwise LAN connections are refused.";
          host.appendChild(lanWarn);
          const phoneUrl = document.createElement("div"); phoneUrl.style.cssText = "font-size:11px;color:#7a8290;padding-left:24px;line-height:1.5;"; host.appendChild(phoneUrl);
          const links = document.createElement("div"); links.style.cssText = "display:flex; gap:14px; align-items:center; flex-wrap:wrap;";
          const open = document.createElement("a"); open.href = "/terminal.html"; open.target = "_blank"; open.textContent = "\u2328 Open the terminal \u2192"; open.style.cssText = "font-size:12.5px;color:#7fd1ff;text-decoration:none;";
          const wall = document.createElement("button"); wall.textContent = "\uD83D\uDCFA Put it on a wall in the world"; wall.style.cssText = "padding:5px 11px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:6px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px;color:#8b97a8;";
          links.append(open, wall, msg); host.appendChild(links);
          const assets = document.createElement("div"); assets.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding-top:8px;margin-top:2px;border-top:1px solid #1c2531;";
          const aStat = document.createElement("span"); aStat.style.cssText = "font-size:11px;color:#8b97a8;flex:1;min-width:170px;";
          const dl = document.createElement("button"); dl.textContent = "Download for offline use"; dl.style.cssText = "padding:5px 11px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:11px;";
          const rm = document.createElement("button"); rm.textContent = "Remove"; rm.style.cssText = "padding:5px 11px;background:#4a2a2a;color:#fcc;border:1px solid #7d4a4a;border-radius:6px;cursor:pointer;font-size:11px;display:none;";
          assets.append(aStat, dl, rm); host.appendChild(assets);

          // v1166 — Microsoft Coreutils for Windows (winget Microsoft.Coreutils)
          const cu = document.createElement("div"); cu.style.cssText = "display:flex;flex-direction:column;gap:6px;padding-top:8px;margin-top:2px;border-top:1px solid #1c2531;";
          const cuHint = document.createElement("div"); cuHint.style.cssText = "font-size:11px;color:#7a8290;line-height:1.5;";
          cuHint.innerHTML = "<b>Microsoft Coreutils</b> \u2014 native Linux-style commands (<code>ls cat cp grep find sed xargs</code>\u2026) in PowerShell/CMD via the Rust uutils build, no WSL. <span style='color:#caa05a;'>Preview; needs PowerShell 7.4+.</span>";
          const cuRow = document.createElement("div"); cuRow.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;";
          const cuStat = document.createElement("span"); cuStat.style.cssText = "font-size:11px;color:#8b97a8;flex:1;min-width:170px;"; cuStat.textContent = "checking\u2026";
          const cuInstall = document.createElement("button"); cuInstall.textContent = "Install (winget)"; cuInstall.style.cssText = "padding:5px 11px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:11px;display:none;";
          cuRow.append(cuStat, cuInstall); cu.append(cuHint, cuRow); host.appendChild(cu);
          const refreshCore = (c) => {
              if (!c) { cuStat.textContent = "status unknown"; return; }
              if (!c.supported) { cuStat.innerHTML = "Windows-only \u2014 on your PC: <code>winget install --id=Microsoft.Coreutils -e</code>"; cuInstall.style.display = "none"; return; }
              if (c.installed) { cuStat.innerHTML = "<span style='color:#9fe88f;'>installed \u2713</span>" + (c.version ? (" \u00b7 " + c.version) : ""); cuInstall.style.display = "none"; }
              else { cuStat.innerHTML = "<span style='color:#caa05a;'>not installed</span>"; cuInstall.style.display = ""; }
          };
          cuInstall.addEventListener("click", async () => { cuStat.textContent = "installing via winget\u2026 (accept any UAC prompt)"; cuInstall.disabled = true; const j = await fetch("/terminal/coreutils/install", { method: "POST" }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); cuInstall.disabled = false; if (j && j.ok) { cuStat.innerHTML = "<span style='color:#9fe88f;'>installed \u2713 \u2014 reopen the terminal</span>"; cuInstall.style.display = "none"; } else { cuStat.innerHTML = "<span style='color:#f88;'>\u2717 " + ((j && j.error) || ("winget exit " + (j && j.code))) + "</span>"; } });

          let lanIp = null;
          const refreshAssets = (a) => { const v = a && a.vendored; aStat.innerHTML = v ? "Offline assets: <span style='color:#9fe88f'>bundled locally \u2713</span>" : "Offline assets: <span style='color:#caa05a'>using CDN (needs internet on first load)</span>"; dl.style.display = v ? "none" : ""; rm.style.display = v ? "" : "none"; };
          const refreshPhone = () => { phoneUrl.innerHTML = (lan.chk.checked && lanIp) ? ("On your phone / Android TV (after logging in): <code style='color:#9fd;'>http://" + lanIp + ":8787/terminal.html</code>") : ""; };
          en.chk.addEventListener("change", async () => { const j = await fetch("/terminal/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: en.chk.checked }) }).then(r => r.json()).catch(() => null); msg.textContent = (j && j.enabled) ? "\u2713 enabled \u2014 open or reload the terminal" : "terminal off"; msg.style.color = (j && j.enabled) ? "#9fe88f" : "#8b97a8"; });
          lan.chk.addEventListener("change", async () => { await fetch("/terminal/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ allowLan: lan.chk.checked }) }).catch(() => {}); refreshPhone(); });
          wall.addEventListener("click", () => { if (typeof window.terminalWall === "function") { try { window.terminalWall(); msg.textContent = "\u2713 terminal on a wall in front of you"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "\u2717 " + e.message; msg.style.color = "#f88"; } } else { msg.textContent = "reload the engine first to get the in-world wall"; msg.style.color = "#f0a868"; } });
          dl.addEventListener("click", async () => { aStat.textContent = "downloading xterm.js\u2026"; const j = await fetch("/terminal/assets/install", { method: "POST" }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); if (j && j.ok) refreshAssets({ vendored: true }); else { aStat.textContent = "\u2717 " + ((j && j.error) || "download failed"); aStat.style.color = "#f88"; } });
          rm.addEventListener("click", async () => { await fetch("/terminal/assets/uninstall", { method: "POST" }).catch(() => {}); refreshAssets({ vendored: false }); });
          (async () => {
              const s = await fetch("/terminal/status").then(r => r.json()).catch(() => null);
              if (s) { en.chk.checked = !!s.enabled; lan.chk.checked = !!s.allowLan; refreshAssets(s.assets); }
              try { const c = await fetch("/terminal/coreutils").then(r => r.json()).catch(() => null); refreshCore(c); } catch {}
              try { const ni = await fetch("/net/info").then(r => r.json()).catch(() => null); lanIp = ni && ni.lanIps && ni.lanIps[0]; } catch {}
              refreshPhone();
          })();
      } },
    { id: "mdnsDiag", type: "custom", label: "Diagnose mDNS (voxelengine.local)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "If <code style='color:#9fd;'>http://voxelengine.local:8787/</code> won't load, run this \u2014 it checks the runtime, the advertiser, and your network adapters, then tells you the exact fix.";
          host.appendChild(hint);
          const btn = document.createElement("button"); btn.textContent = "\uD83E\uDE7A Diagnose mDNS"; btn.style.cssText = "align-self:flex-start;padding:7px 14px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:12px;"; host.appendChild(btn);
          const out = document.createElement("div"); out.style.cssText = "display:flex;flex-direction:column;gap:5px;"; host.appendChild(out);
          const COLOR = { ok: "#9fe88f", warn: "#ffcf6b", error: "#f88", info: "#8fbfe0" };
          const ICON = { ok: "\u2713", warn: "\u26A0", error: "\u2717", info: "\u2139" };
          btn.addEventListener("click", async () => {
              out.innerHTML = "<div style='font-size:11px;color:#8b97a8;'>diagnosing\u2026</div>";
              const j = await fetch("/net/mdns/diagnose").then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
              out.innerHTML = "";
              if (!j || !j.ok) { out.innerHTML = "<div style='font-size:11px;color:#f88;'>" + ((j && j.error) || "diagnose failed") + "</div>"; return; }
              const head = document.createElement("div"); head.style.cssText = "font-size:11px;color:#9bb;"; head.textContent = "runtime: " + j.runtime + (j.recommendedInterface ? ("  \u00b7  LAN IP: " + j.recommendedInterface) : ""); out.appendChild(head);
              (j.findings || []).forEach(f => {
                  const r = document.createElement("div"); r.style.cssText = "display:flex;flex-direction:column;gap:2px;padding:6px 8px;background:#0c0f14;border:1px solid #1c2531;border-left:3px solid " + (COLOR[f.level] || "#567") + ";border-radius:5px;";
                  const m = document.createElement("div"); m.style.cssText = "font-size:11px;color:#cde;line-height:1.45;"; m.textContent = (ICON[f.level] || "\u00b7") + "  " + f.msg; r.appendChild(m);
                  if (f.fix) { const fx = document.createElement("div"); fx.style.cssText = "font-size:10.5px;color:#9fd;line-height:1.4;"; fx.textContent = "\u2192 " + f.fix; r.appendChild(fx); }
                  out.appendChild(r);
              });
          });
      } },
]});

// v1138 — local MLX / OpenAI-compatible brain server config (Apple Silicon).
_schema.push({ id: "smarthome_extras", label: "Smart Home +", icon: "\uD83C\uDFE0", controls: [
    { id: "shExtras", type: "custom", label: "HACS integrations",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:16px;";
          const mkH = (t, s) => { const w = document.createElement("div"); const h = document.createElement("div"); h.textContent = t; h.style.cssText = "font-size:12px;font-weight:600;color:#9cf;margin-bottom:2px;"; w.appendChild(h); if (s) { const d = document.createElement("div"); d.innerHTML = s; d.style.cssText = "font-size:10px;color:#7a8290;line-height:1.45;margin-bottom:6px;"; w.appendChild(d); } w.style.cssText = "border-top:1px solid #1c2531;padding-top:9px;"; return w; };
          const btn = (t) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "padding:4px 9px;background:#26384f;color:#cde;border:1px solid #3a557a;border-radius:5px;cursor:pointer;font-size:11px;"; return b; };
          const inp = (ph, val) => { const i = document.createElement("input"); i.type = "text"; i.placeholder = ph || ""; if (val) i.value = val; i.style.cssText = "flex:1;min-width:90px;padding:3px 6px;background:#0b1422;border:1px solid #356;color:#cde;font-size:11px;border-radius:4px;"; return i; };
          const hostIp = (location.hostname || "127.0.0.1");

          // ---------- Google Home auth (ha-google-home master token) ----------
          const gh = mkH("\uD83D\uDD11 Google Home auth", "ha-google-home needs a <b>master token</b> minted from your Google email + an <a href='https://myaccount.google.com/apppasswords' target='_blank' style='color:#7fd1ff'>app password</a>. This mints it and vaults all three. <a href='https://github.com/leikoilja/ha-google-home' target='_blank' style='color:#7fd1ff'>setup guide</a>.");
          gh.style.borderTop = "none"; gh.style.paddingTop = "0";
          const ghEmail = inp("you@gmail.com"); ghEmail.style.marginBottom = "4px";
          const ghPw = inp("app password (16 chars)"); ghPw.type = "password"; ghPw.style.marginBottom = "4px";
          const ghRow = document.createElement("div"); ghRow.style.cssText = "display:flex;gap:5px;"; const ghGo = btn("Get master token"); const ghForget = btn("Forget"); ghForget.style.background = "#4a2a2a"; ghForget.style.borderColor = "#7d4a4a"; ghRow.append(ghGo, ghForget);
          const ghTokWrap = document.createElement("div"); ghTokWrap.style.cssText = "display:none;gap:5px;margin-top:5px;align-items:center;"; const ghTok = inp("master token"); ghTok.readOnly = true; ghTok.style.fontSize = "9px"; const ghCopy = btn("Copy"); ghTokWrap.append(ghTok, ghCopy);
          const ghMsg = document.createElement("div"); ghMsg.style.cssText = "font-size:10px;color:#8b97a8;margin-top:4px;";
          gh.append(ghEmail, ghPw, ghRow, ghTokWrap, ghMsg); host.appendChild(gh);
          (async () => { const s = await fetch("/google/status").then(r => r.json()).catch(() => null); if (s && s.email) { ghMsg.textContent = "vaulted: " + s.email + (s.hasToken ? " \u00b7 token " + s.tokenTail : " \u00b7 no token yet"); if (!ghEmail.value) ghEmail.value = s.email; } })();
          ghGo.addEventListener("click", async () => {
              const email = ghEmail.value.trim(), pw = ghPw.value;
              if (!email || !pw) { ghMsg.textContent = "enter email + app password"; ghMsg.style.color = "#fa8"; return; }
              ghMsg.textContent = "minting (can take a few seconds)\u2026"; ghMsg.style.color = "#9cf"; ghGo.style.opacity = "0.5";
              const j = await fetch("/google/master-token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) }).then(r => r.json()).catch(() => null);
              ghGo.style.opacity = "1";
              if (j && j.ok && j.masterToken) { ghTok.value = j.masterToken; ghTokWrap.style.display = "flex"; ghMsg.textContent = "\u2713 got it" + (j.stored ? " \u00b7 stored in the vault" : " \u00b7 (vault is Windows-only)"); ghMsg.style.color = "#9fe88f"; ghPw.value = ""; }
              else { ghMsg.textContent = "failed: " + ((j && j.error) || "?"); ghMsg.style.color = "#f88"; }
          });
          ghCopy.addEventListener("click", () => { try { navigator.clipboard.writeText(ghTok.value); ghMsg.textContent = "copied"; } catch {} });
          ghForget.addEventListener("click", async () => { await fetch("/google/forget", { method: "POST" }).catch(() => {}); ghTokWrap.style.display = "none"; ghTok.value = ""; ghMsg.textContent = "forgotten"; ghMsg.style.color = "#8b97a8"; });

          // ---------- Frigate ----------
          const fz = mkH("\uD83D\uDC41 Frigate", "Live person/object counts from Frigate's HA entities (sensor.<cam>_person). Tap a camera to throw it on a wall; auto-show on detection.");
          const fzMsg = document.createElement("div"); fzMsg.style.cssText = "font-size:10px;color:#8b97a8;margin:3px 0;";
          const fzGrid = document.createElement("div"); fzGrid.style.cssText = "display:flex;flex-direction:column;gap:3px;";
          const fzAuto = document.createElement("label"); fzAuto.style.cssText = "display:flex;gap:6px;align-items:center;font-size:11px;color:#cde;margin-top:5px;cursor:pointer;"; const fzChk = document.createElement("input"); fzChk.type = "checkbox"; fzAuto.append(fzChk, document.createTextNode("Auto-show a camera on its wall when a person is detected"));
          const fzRow = document.createElement("div"); fzRow.style.cssText = "display:flex;gap:5px;margin-top:4px;"; const fzScan = btn("Scan Frigate"); const g2b = inp("go2rtc base (for walls)", "http://" + hostIp + ":1984"); fzRow.append(fzScan, g2b);
          fz.append(fzMsg, fzGrid, fzAuto, fzRow); host.appendChild(fz);
          let fzCams = [];
          const showOnWall = (cam) => { const base = g2b.value.trim().replace(/\/+$/, ""); const url = base + "/api/stream.m3u8?src=" + encodeURIComponent(cam); try { window.ipCamera && window.ipCamera.start(url); fzMsg.textContent = "\u25b6 " + cam + " on a wall"; } catch (e) { fzMsg.textContent = "wall failed: " + e.message; } };
          const scanFrigate = async () => {
              fzMsg.textContent = "scanning…";
              const r = await fetch("/ha/states?domain=sensor", { cache: "no-store" }).then(r => r.json()).catch(() => null);
              const list = (r && (r.states || r)) || [];
              fzCams = (Array.isArray(list) ? list : []).filter(e => /_person$|_all$|_(person|car|dog|cat)$/i.test(e.entity_id || "")).map(e => ({ id: e.entity_id, cam: (e.entity_id.split(".")[1] || "").replace(/_(person|all|car|dog|cat)$/i, ""), obj: (e.entity_id.match(/_(person|all|car|dog|cat)$/i) || [, "?"])[1], n: Number(e.state) || 0 }));
              fzGrid.innerHTML = "";
              if (!fzCams.length) { fzMsg.textContent = "no Frigate count sensors found yet (install + add the Frigate integration in HA)"; return; }
              const byCam = {}; fzCams.forEach(c => { (byCam[c.cam] = byCam[c.cam] || []).push(c); });
              for (const cam of Object.keys(byCam)) {
                  const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;align-items:center;font-size:11px;";
                  const counts = byCam[cam].map(c => c.obj + ":" + c.n).join("  ");
                  const live = byCam[cam].some(c => c.n > 0);
                  const nm = document.createElement("span"); nm.textContent = (live ? "\uD83D\uDFE2 " : "\u26AA ") + cam; nm.style.cssText = "color:" + (live ? "#9fe88f" : "#cde") + ";min-width:90px;";
                  const ct = document.createElement("span"); ct.textContent = counts; ct.style.cssText = "color:#8b97a8;flex:1;";
                  const wall = btn("wall"); wall.style.padding = "2px 7px"; wall.addEventListener("click", () => showOnWall(cam));
                  row.append(nm, ct, wall); fzGrid.appendChild(row);
              }
              fzMsg.textContent = Object.keys(byCam).length + " camera(s)";
          };
          fzScan.addEventListener("click", scanFrigate);
          let fzTimer = null, fzSeen = {};
          fzChk.addEventListener("change", () => {
              if (fzTimer) { clearInterval(fzTimer); fzTimer = null; }
              localStorage.setItem("voxelengine.frigateAutoWall", fzChk.checked ? "1" : "0");
              if (!fzChk.checked) return;
              fzTimer = setInterval(async () => {
                  const r = await fetch("/ha/states?domain=sensor", { cache: "no-store" }).then(r => r.json()).catch(() => null);
                  const list = (r && (r.states || r)) || [];
                  (Array.isArray(list) ? list : []).filter(e => /_person$/i.test(e.entity_id || "")).forEach(e => { const cam = (e.entity_id.split(".")[1] || "").replace(/_person$/i, ""); const n = Number(e.state) || 0; if (n > 0 && !fzSeen[cam]) { fzSeen[cam] = true; showOnWall(cam); } else if (n === 0) { fzSeen[cam] = false; } });
              }, 4000);
          });
          fzChk.checked = localStorage.getItem("voxelengine.frigateAutoWall") === "1"; if (fzChk.checked) fzChk.dispatchEvent(new Event("change"));

          // ---------- LedFx ----------
          const lf = mkH("\uD83C\uDF08 LedFx", "Audio-reactive lighting scenes. Point at your LedFx server and activate scenes from here.");
          const lfRow = document.createElement("div"); lfRow.style.cssText = "display:flex;gap:5px;"; const lfBase = inp("http://host:8888", "http://" + hostIp + ":8888"); const lfList = btn("List scenes"); lfRow.append(lfBase, lfList);
          const lfMsg = document.createElement("div"); lfMsg.style.cssText = "font-size:10px;color:#8b97a8;margin:3px 0;"; const lfGrid = document.createElement("div"); lfGrid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:3px;";
          lf.append(lfRow, lfMsg, lfGrid); host.appendChild(lf);
          lfList.addEventListener("click", async () => {
              const base = lfBase.value.trim(); lfMsg.textContent = "listing…"; lfGrid.innerHTML = "";
              const r = await fetch("/ledfx/scenes?base=" + encodeURIComponent(base)).then(r => r.json()).catch(() => null);
              if (!r || !r.ok) { lfMsg.textContent = "LedFx unreachable (" + ((r && r.error) || "?") + ")"; return; }
              let scenes = {}; try { scenes = (JSON.parse(r.raw).scenes) || {}; } catch {}
              const ids = Object.keys(scenes); if (!ids.length) { lfMsg.textContent = "no scenes saved in LedFx"; return; }
              for (const id of ids) { const b = btn(scenes[id].name || id); b.style.fontSize = "10px"; b.addEventListener("click", async () => { const j = await fetch("/ledfx/scene", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ base, id }) }).then(r => r.json()).catch(() => null); lfMsg.textContent = (j && j.ok) ? "\u2713 " + (scenes[id].name || id) : "activate failed"; }); lfGrid.appendChild(b); }
              lfMsg.textContent = ids.length + " scene(s)";
          });

          // ---------- Browser Mod ----------
          const bm = mkH("\uD83D\uDDA5 Browser Mod", "Pop a URL (a camera, a dashboard, the engine) onto any HA-connected display via browser_mod.");
          const bmUrl = inp("https://… or http://" + hostIp + ":8787/comics.html"); const bmTarget = inp("browser_id (blank = all)"); bmUrl.style.marginBottom = "4px";
          const bmRow = document.createElement("div"); bmRow.style.cssText = "display:flex;gap:5px;margin-top:4px;"; const bmPop = btn("Popup"); const bmClose = btn("Close"); bmRow.append(bmPop, bmClose);
          const bmMsg = document.createElement("div"); bmMsg.style.cssText = "font-size:10px;color:#8b97a8;margin-top:3px;";
          bm.append(bmUrl, bmTarget, bmRow, bmMsg); host.appendChild(bm);
          const haCall = (domain, service, data) => fetch("/ha/call", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain, service, data: data || {} }) }).then(r => r.json()).catch(() => null);
          bmPop.addEventListener("click", async () => { const u = bmUrl.value.trim(); if (!u) { bmMsg.textContent = "enter a URL"; return; } const data = { content: { type: "iframe", url: u }, size: "wide" }; if (bmTarget.value.trim()) data.browser_id = bmTarget.value.trim(); const j = await haCall("browser_mod", "popup", data); bmMsg.textContent = j && j.ok !== false ? "\u2713 popped" : "failed — is Browser Mod installed?"; });
          bmClose.addEventListener("click", async () => { const data = bmTarget.value.trim() ? { browser_id: bmTarget.value.trim() } : {}; await haCall("browser_mod", "close_popup", data); bmMsg.textContent = "closed"; });

          // ---------- Music Assistant ----------
          const ma = mkH("\uD83C\uDFB5 Music Assistant", "Play a URL or control any media player MA exposes.");
          const maRow = document.createElement("div"); maRow.style.cssText = "display:flex;gap:5px;"; const maSel = document.createElement("select"); maSel.style.cssText = "flex:1;padding:3px 5px;background:#0b1422;border:1px solid #356;color:#cde;font-size:11px;border-radius:4px;"; const maScan = btn("Players"); maRow.append(maSel, maScan);
          const maUrl = inp("media URL (mp3/stream)"); maUrl.style.margin = "4px 0";
          const maCtl = document.createElement("div"); maCtl.style.cssText = "display:flex;gap:4px;"; const maPlayUrl = btn("Play URL"); const maPause = btn("\u23f8"); const maPrev = btn("\u23ee"); const maNext = btn("\u23ed"); maCtl.append(maPlayUrl, maPrev, maPause, maNext);
          const maMsg = document.createElement("div"); maMsg.style.cssText = "font-size:10px;color:#8b97a8;margin-top:3px;";
          ma.append(maRow, maUrl, maCtl, maMsg); host.appendChild(ma);
          maScan.addEventListener("click", async () => { const r = await fetch("/ha/states?domain=media_player", { cache: "no-store" }).then(r => r.json()).catch(() => null); const list = (r && (r.states || r)) || []; maSel.innerHTML = ""; (Array.isArray(list) ? list : []).forEach(e => { const o = document.createElement("option"); o.value = e.entity_id; o.textContent = (e.attributes && e.attributes.friendly_name) || e.entity_id; maSel.appendChild(o); }); maMsg.textContent = (maSel.options.length || 0) + " player(s)"; });
          const maSvc = (service, extra) => { const ent = maSel.value; if (!ent) { maMsg.textContent = "scan + pick a player"; return; } return haCall("media_player", service, Object.assign({ entity_id: ent }, extra || {})); };
          maPlayUrl.addEventListener("click", async () => { const u = maUrl.value.trim(); if (!u) { maMsg.textContent = "enter a URL"; return; } await maSvc("play_media", { media_content_id: u, media_content_type: "music" }); maMsg.textContent = "\u25b6 playing"; });
          maPause.addEventListener("click", () => { maSvc("media_play_pause"); });
          maPrev.addEventListener("click", () => { maSvc("media_previous_track"); });
          maNext.addEventListener("click", () => { maSvc("media_next_track"); });
      } },
]});

_schema.push({ id: "mlx", label: "Local MLX", icon: "\uD83C\uDF4E", controls: [
    // v4036 -- render() now delegates to ui/localMlxPanel.js so server.html's Mac System panel can mount the
    // identical control (see that module's header for why this is the same move v3908 made for githubPanel.js).
    { id: "mlxCfg", type: "custom", label: "Local MLX / OpenAI-compatible server",
      render(host) { mountLocalMlxPanel(host); } },
]});


_schema.push({ id: "assets", label: "Assets", icon: "📦", controls: [
    // v1122 — external assets folder. Lives in ~/.voxelbridge/config.json (OUTSIDE
    // the engine), so it survives re-extracting a new engine zip. Files here win
    // over the in-tree GPU_Assets, overriding bundled default models.
    { id: "extAssets", type: "custom", label: "External assets folder (override library)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Point the engine at a folder <b>outside</b> the engine for models/assets. Anything here is served as <code>/GPU_Assets/*</code> and <b>overrides</b> the bundled defaults (drop a Pip-Boy <code>.glb</code> here and it joins the avatar pickers). It\u2019s saved in <code>~/.voxelbridge/config.json</code>, so it sticks across every new engine zip \u2014 set it once. (The <code>VOXEL_ASSETS_DIR</code> env var, if set, overrides this.)';
          host.appendChild(hint);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const inp = document.createElement("input"); inp.type = "text"; inp.placeholder = "D:\\\\MyVoxelAssets"; inp.autocomplete = "off"; inp.style.cssText = "flex:1; min-width:180px; padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const save = document.createElement("button"); save.textContent = "Save"; save.style.cssText = "padding:5px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const clr = document.createElement("button"); clr.textContent = "Use bundled"; clr.style.cssText = "padding:5px 12px;background:#3a3a4a;color:#cde;border:1px solid #5a5a6a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex-basis:100%;";
          row.append(inp, save, clr); host.append(row, msg);
          (async () => { try { const j = await window.assetsDir.get(); if (j) { inp.value = j.assetsDir || ""; msg.textContent = "source: " + (j.source || "default") + (j.assetsDir ? "" : " (in-tree GPU_Assets)"); } } catch { msg.textContent = "bridge offline"; } })();
          save.addEventListener("click", async () => { msg.textContent = "saving\u2026"; const j = await window.assetsDir.set(inp.value.trim()); msg.textContent = j && j.ok !== false ? ("\u2713 saved \u2014 " + (j.assetsDir || "(empty)") + (j.note ? " \u00B7 " + j.note : "")) : "save failed"; msg.style.color = "#9fe88f"; });
          clr.addEventListener("click", async () => { await window.assetsDir.clear(); inp.value = ""; msg.textContent = "\u2713 using bundled GPU_Assets"; msg.style.color = "#ffcf6b"; });
      } },
    // v1125 — make a Gmail-safe copy of the whole engine to email out.
    { id: "gmailSafe", type: "custom", label: "Email-safe copy (for Gmail)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Builds a Gmail-friendly <code>.zip</code> of the whole engine \u2014 renames blocked extensions (<code>.js/.bat/.ps1/.vbs\u2026</code>) to <code>.\u2026.txt</code> and strips in-tree config/secret files (e.g. <code>gmail.json</code>) so nothing private rides along. Recipients run <code>_SETUP.bat</code> to flip names back. Defaults to your external assets folder.';
          host.appendChild(hint);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const out = document.createElement("input"); out.type = "text"; out.autocomplete = "off"; out.placeholder = "output folder (blank = external assets folder)"; out.style.cssText = "flex:1; min-width:170px; padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const go = document.createElement("button"); go.textContent = "Make Gmail-safe zip"; go.style.cssText = "padding:6px 14px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:12px;";
          // v1567 — second path: convert an EXISTING engine .zip into a Gmail-safe zip in My Documents.
          const fromZip = document.createElement("button"); fromZip.textContent = "\uD83D\uDCE6 From a .zip \u2192 My Documents"; fromZip.title = "Pick an existing engine .zip; it's extracted, converted to a Gmail-safe zip in your Documents folder, and the temp files are cleaned up."; fromZip.style.cssText = "padding:6px 14px;background:#2a3a5a;color:#cfe;border:1px solid #4a5a8a;border-radius:6px;cursor:pointer;font-size:12px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex-basis:100%;";
          row.append(out, go, fromZip); host.append(row, msg);
          (async () => { try { const j = await fetch("/package/info").then(r => r.json()); if (j && j.ok && j.externalAssetsDir) out.placeholder = "blank \u2192 " + j.externalAssetsDir; } catch {} })();
          // v1568 — progress dialog: live steps polled from /package/progress while the POST runs.
          const fmtDone = (j, toDocs) => "\u2713 " + j.path.split(/[\\/]/).pop() + (toDocs ? " \u2192 My Documents" : "") + " \u00B7 " + j.mb + " MB \u00B7 " + j.copied + " files, " + j.renamed + " renamed" + (j.mb > 24 ? " \u26A0 over Gmail\u2019s 25 MB limit" : "") + "<br><span style='color:#7a8290'>" + j.path + "</span>";
          const runWithGmailProgress = async (postUrl, body, toDocs) => {
              const STEPS = [["prepare", "Preparing zip for Gmail"], ["safe", "Making Gmail Safe"], ["zip", "Zipping up the Gmail Archive"], ["clean", "Cleaning House"]];
              const order = STEPS.map(s => s[0]);
              const ov = document.createElement("div"); ov.style.cssText = "position:fixed;inset:0;background:rgba(2,5,10,0.72);z-index:2147482000;display:flex;align-items:center;justify-content:center;";
              const box = document.createElement("div"); box.style.cssText = "min-width:300px;max-width:90vw;background:#10151d;border:1px solid #2a3a52;border-radius:12px;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.6);font-family:system-ui,sans-serif;";
              const ttl = document.createElement("div"); ttl.textContent = "Gmail-safe packaging"; ttl.style.cssText = "font-size:14px;font-weight:700;color:#cfe;margin-bottom:12px;"; box.appendChild(ttl);
              const rows = STEPS.map(([k, label]) => { const r = document.createElement("div"); r.style.cssText = "display:flex;gap:9px;align-items:center;font-size:12px;color:#7a8698;padding:4px 0;"; const ic = document.createElement("span"); ic.textContent = "\u25CB"; ic.style.cssText = "width:16px;text-align:center;"; const tx = document.createElement("span"); tx.textContent = label; r.append(ic, tx); box.appendChild(r); return { k, ic, tx }; });
              const resLine = document.createElement("div"); resLine.style.cssText = "font-size:11px;color:#8b97a8;margin-top:10px;line-height:1.5;word-break:break-all;"; box.appendChild(resLine);
              const closeBtn = document.createElement("button"); closeBtn.textContent = "Close"; closeBtn.style.cssText = "display:none;margin-top:12px;padding:6px 16px;background:#2a3a5a;color:#cfe;border:1px solid #4a5a8a;border-radius:6px;cursor:pointer;font-size:12px;"; closeBtn.onclick = () => ov.remove(); box.appendChild(closeBtn);
              ov.appendChild(box); document.body.appendChild(ov);
              const setActive = (stepKey) => { const idx = order.indexOf(stepKey); rows.forEach((row, i) => { if (stepKey === "done" || (idx >= 0 && i < idx)) { row.ic.textContent = "\u2713"; row.ic.style.color = "#9fe88f"; row.tx.style.color = "#cde"; } else if (i === idx) { row.ic.textContent = "\u25D0"; row.ic.style.color = "#ffd884"; row.tx.style.color = "#fff"; } else { row.ic.textContent = "\u25CB"; row.ic.style.color = "#5a6577"; row.tx.style.color = "#7a8698"; } }); };
              setActive("prepare");
              let polling = true;
              (async () => { while (polling) { try { const pr = await fetch("/package/progress").then(r => r.json()); if (pr && pr.step) setActive(pr.step); } catch {} await new Promise(r => setTimeout(r, 300)); } })();
              let j; try { j = await fetch(postUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }).then(r => r.json()); } catch (e) { j = { ok: false, error: e.message }; }
              polling = false;
              if (j && j.ok) { setActive("done"); resLine.style.color = "#9fe88f"; resLine.innerHTML = fmtDone(j, toDocs); msg.innerHTML = fmtDone(j, toDocs); msg.style.color = "#9fe88f"; }
              else { resLine.style.color = "#f88"; resLine.textContent = "\u2717 " + ((j && j.error) || "failed"); msg.textContent = "\u2717 " + ((j && j.error) || "failed"); msg.style.color = "#f88"; }
              closeBtn.style.display = "inline-block";
              return j;
          };
          go.addEventListener("click", async () => { go.disabled = true; fromZip.disabled = true; await runWithGmailProgress("/package/gmailsafe", { outDir: out.value.trim() }, false); go.disabled = false; fromZip.disabled = false; });
          fromZip.addEventListener("click", async () => {
              let src;
              try { src = await window.pickServerPath({ mode: "file", ext: ["zip"], title: "Pick an engine .zip to make Gmail-safe", start: out.value.trim() || "" }); }
              catch (e) { msg.style.color = "#f88"; msg.textContent = "\u2717 " + ((e && e.message) || "picker unavailable"); return; }
              if (!src) return;
              go.disabled = true; fromZip.disabled = true;
              await runWithGmailProgress("/package/gmailsafe-from-zip", { srcZip: src }, true);
              go.disabled = false; fromZip.disabled = false;
          });
      } },
    { id: "palChat", label: "PalChat (M1↔M2)", hint: "Ollama dialogue + second avatar", type: "toggle",
      get: () => { try { return !!window.palChat?.isEnabled?.(); } catch { return false; } },
      set: (v) => { try { window.palChat?.setEnabled?.(v); window.palChatAvatar?.setEnabled?.(v); } catch {} } },
    { id: "autoGrow", label: "Auto-grow variants", hint: "Ollama expands asset variants at boot", type: "toggle",
      get: () => { try { return localStorage.getItem("voxelEngine.autoGrowVariants") === "1"; } catch { return false; } },
      set: (v) => { try { localStorage.setItem("voxelEngine.autoGrowVariants", v ? "1" : "0"); } catch {} } },
    { id: "repop", label: "Re-populate models", hint: "Regenerate procedural models (Ollama)", type: "button",
      action: async () => { try { const r = await populateModels(true); window.kpop?.info?.("Models", r?.ok ? "re-populated" : "see console"); } catch (e) { console.warn(e); } } },
    { id: "expand", label: "Expand asset variant", hint: "Ollama: generate variants of a base kind", type: "button",
      action: async () => { const k = prompt("Base kind to expand (e.g. tree_oak, kaiju_tech):"); if (!k) return;
          try { await window.variantExpander?.expand?.(k.trim()); } catch (e) { console.warn(e); } } },
]});
}

export function settings2({ _applyLavaParams, _clientKind, _DEMO_PLAY_PC_ONLY, _schema, _setCurrentViz, _setLavaEnabled, _setRainHydro, _setWaterfalls, _setWatershed, camera, DEMO_MODES, DEMO_PLATFORMS, demoManager, lavaParams, lightningStrike, main, pickStrike, renderer, underwaterFx, waterRenderer, weatherSystem, world }) {
_schema.push({ id: "lava", label: "Lava", icon: "🌋", controls: [
    { id: "lavaEnabled", label: "Lava simulation", hint: "Tick flow + cooling while ON", type: "toggle",
      get: () => !!main._lavaTimer, set: (v) => _setLavaEnabled(v) },
    { id: "lavaFlow", label: "Flow rate", hint: "Higher = creeps faster / further", type: "slider", min: 1, max: 5, step: 1,
      get: () => lavaParams.flowRate, set: (v) => { lavaParams.flowRate = v | 0; _applyLavaParams(); } },
    { id: "lavaVisc", label: "Viscosity", hint: "Higher = thicker, spreads less", type: "slider", min: 0, max: 0.95, step: 0.05,
      get: () => lavaParams.viscosity, set: (v) => { lavaParams.viscosity = v; _applyLavaParams(); } },
    { id: "lavaCool", label: "Cool time (s)", hint: "Seconds before lava freezes", type: "slider", min: 1, max: 30, step: 1,
      get: () => lavaParams.coolSeconds, set: (v) => { lavaParams.coolSeconds = v | 0; _applyLavaParams(); } },
    { id: "lavaTarget", label: "Cools into", hint: "What frozen lava becomes", type: "select", options: ["RUBBLE", "STONE"],
      get: () => lavaParams.coolTarget === 1 ? "STONE" : "RUBBLE",
      set: (v) => { lavaParams.coolTarget = v === "STONE" ? 1 : 7; _applyLavaParams(); } },
    { id: "lavaWater", label: "Freeze on water", hint: "Instant chill + steam at water contact", type: "toggle",
      get: () => lavaParams.waterCool, set: (v) => { lavaParams.waterCool = !!v; _applyLavaParams(); } },
    // v4481 -- THE HINT SAID "(and memory blocks)" AND MEMORY BLOCKS GET NONE OF IT. The voxel shader gates the
    // boost on smoothstep(0.85, 0.95, MAX CHANNEL), and MEMORY is [0.85, 0.35, 0.85] -- max channel exactly 0.85,
    // exactly the smoothstep's lower edge, so its multiplier is 1.0. The gate is a SATURATION test wearing the
    // word "emissive" (#144's family), which is why it boosts SNOW, FLOWING_WATER, ICE and SCREEN instead. (SAND was
    // the fifth until 2026-12-24, when the owner had its glow turned off.)
    { id: "lavaGlow", label: "Glow brightness", hint: "Emissive boost for lava and other fully saturated blocks (NOT memory: its max channel is 0.85, the gate's lower edge)", type: "slider", min: 1, max: 6, step: 0.1,
      get: () => { try { return renderer.emissiveBoost ?? 2.5; } catch { return 2.5; } },
      set: (v) => { try { renderer.emissiveBoost = v; } catch {} } },
    // v4481 -- the first reader bloomPass.hdrEnabled has ever had. On the 8-bit fallback every highlight above
    // 1.0 collapses to one halo; render/hdrCost.mjs measured 25.4 output levels for a 2x source and for a 16x one.
    { id: "bloomHdrPath", label: "Which bloom path?", hint: "Half-float or the 8-bit fallback, and what the fallback costs", type: "button",
      action: () => { const on = main.bloomPass ? main.bloomPass.hdrEnabled : null;
        window.kpop?.info?.("Bloom", on == null ? "no bloom pass yet"
            : on ? "RGBA16F: highlights above 1.0 survive to the tone map"
                 : "8-bit fallback: every highlight above 1.0 clips at the scene target and shares one halo"); } },
    { id: "lavaDmg", label: "Player burns in lava", hint: "Take damage while standing in lava", type: "toggle",
      get: () => main.lavaDmgOn, set: (v) => { main.lavaDmgOn = !!v; } },
    { id: "lavaDmgAmt", label: "Burn damage", hint: "Damage per ~0.5s in lava", type: "slider", min: 1, max: 30, step: 1,
      get: () => main.lavaDmgAmt, set: (v) => { main.lavaDmgAmt = v | 0; } },
    { id: "lavaErupt", label: "Erupt @ camera", hint: "Seed a lava column under the camera", type: "button",
      action: () => { const r = window.lava?.eruptHere?.(6); window.kpop?.info?.("Lava", `erupted (+${r?.placed ?? 0})`); if (!main._lavaTimer) _setLavaEnabled(true); } },
    { id: "lavaAdopt", label: "Animate existing lava", hint: "Make lava already in the level (WAD/Lego/schematic) flow + cool", type: "button",
      action: () => { const r = window.lava?.adoptExisting?.(); window.kpop?.info?.("Lava", `animating ${r?.adopted ?? 0} existing`); if (!main._lavaTimer) _setLavaEnabled(true); } },
    { id: "lavaCoolAll", label: "Freeze all lava", hint: "Solidify active lava now", type: "button",
      action: () => { const r = window.lava?.coolAll?.(); window.kpop?.info?.("Lava", `froze ${r?.cooled ?? 0}`); } },
    { id: "lavaClear", label: "Clear all lava", hint: "Remove active lava (→ air)", type: "button",
      action: () => { const r = window.lava?.clearAll?.(); window.kpop?.info?.("Lava", `cleared ${r?.cleared ?? 0}`); } },
    { id: "volcanoErupt", label: "Erupt a volcano", hint: "Seed lava at a random volcano crater (built into the volcano biome) and let it flow down", type: "button",
      action: () => { const r = window.volcano?.eruptRandom?.(7); window.kpop?.info?.("Volcano", r ? `erupted (+${r?.placed ?? 0})` : "no volcanoes found"); } },
    { id: "volcanoAuto", label: "Auto-erupt volcanoes", hint: "Periodically erupt a random volcano on its own", type: "toggle",
      get: () => !!window.volcano?.autoOn, set: (v) => { try { window.volcano?.auto?.(!!v); if (v && !main._lavaTimer) _setLavaEnabled(true); } catch {} } },
]});

// --- NEW Lahar tab (volcanic mudflow: flood + erosion + lava quench) ---
let laharParams = { flowRate: 3, erodePower: 1, maxSediment: 5, quenchLava: true };
let _laharTimer = null;
const _applyLaharParams = () => { try { window.lahar?.setParams?.(laharParams); } catch {} };
const _laharTick = () => { try { window.lahar?.update?.(0.1); } catch {} };
const _setLaharFlow = (on) => {
    _applyLaharParams();
    if (on && !_laharTimer) _laharTimer = setInterval(_laharTick, 120);
    else if (!on && _laharTimer) { clearInterval(_laharTimer); _laharTimer = null; }
};
_schema.push({ id: "lahar", label: "Lahar", icon: "🟫", controls: [
    { id: "lhFlow", label: "Lahar flow", hint: "Tick the mudflow while ON", type: "toggle",
      get: () => !!_laharTimer, set: (v) => _setLaharFlow(v) },
    { id: "lhRate", label: "Flow rate", hint: "Higher = mud rushes faster", type: "slider", min: 1, max: 6, step: 1,
      get: () => laharParams.flowRate, set: (v) => { laharParams.flowRate = v | 0; _applyLaharParams(); } },
    { id: "lhErode", label: "Erode power", hint: "How hard it scours dirt/sand/ash banks", type: "slider", min: 0, max: 3, step: 1,
      get: () => laharParams.erodePower, set: (v) => { laharParams.erodePower = v | 0; _applyLaharParams(); } },
    { id: "lhSed", label: "Sediment capacity", hint: "Mud it can carry before depositing", type: "slider", min: 1, max: 10, step: 1,
      get: () => laharParams.maxSediment, set: (v) => { laharParams.maxSediment = v | 0; _applyLaharParams(); } },
    { id: "lhQuench", label: "Quench lava", hint: "Cool lava to stone (+steam) on contact", type: "toggle",
      get: () => laharParams.quenchLava, set: (v) => { laharParams.quenchLava = !!v; _applyLaharParams(); } },
    { id: "lhTrigger", label: "Trigger lahar @ camera", hint: "Release a muddy flow under the camera", type: "button",
      action: () => { const r = window.lahar?.triggerHere?.(); window.kpop?.info?.("Lahar", `released +${r?.placed ?? 0}`); if (!_laharTimer) _setLaharFlow(true); } },
    { id: "lhClear", label: "Clear flowing mud", hint: "Remove still-moving mud (deposits stay)", type: "button",
      action: () => { const r = window.lahar?.clearActive?.(); window.kpop?.info?.("Lahar", `cleared ${r?.cleared ?? 0}`); } },
]});

// --- NEW Water tab (retrofit caustics / reflections / refraction / foam) ---
_schema.push({ id: "water", label: "Water", icon: "💧", controls: [
    { id: "wUnderwaterFx", label: "Underwater caustics (auto)", hint: "Caustic shimmer + cool depth tint + free-fly drag when the camera dips below a water surface", type: "toggle",
      get: () => { try { return window.underwater?.auto !== false && underwaterFx.enabled; } catch { return true; } },
      set: (v) => { try { window.underwater.auto = !!v; underwaterFx.setEnabled(!!v); } catch {} } },
    { id: "wCaustics", label: "Caustic sparkle", hint: "Surface light shimmer (0 = off)", type: "slider", min: 0, max: 2, step: 0.1,
      get: () => { try { return waterRenderer._causticStrength ?? 1; } catch { return 1; } },
      set: (v) => { try { waterRenderer.setCaustics(v); } catch {} } },
    { id: "wSSR", label: "Reflections (SSR)", hint: "Screen-space mirror strength", type: "slider", min: 0, max: 1, step: 0.05,
      get: () => { try { return waterRenderer._ssrStrength ?? 0; } catch { return 0; } },
      set: (v) => { try { waterRenderer._ssrStrength = v; } catch {} } },
    { id: "wRefract", label: "Refraction", hint: "Underwater wave distortion", type: "slider", min: 0, max: 2, step: 0.1,
      get: () => { try { return waterRenderer._refractStrength ?? 0; } catch { return 0; } },
      set: (v) => { try { waterRenderer._refractStrength = v; } catch {} } },
    { id: "wFoam", label: "Shoreline foam", hint: "Foam band width at water edges", type: "slider", min: 0, max: 4, step: 0.1,
      get: () => { try { return waterRenderer._foamRange ?? 0; } catch { return 0; } },
      set: (v) => { try { waterRenderer._foamRange = v; } catch {} } },
    { id: "wDepth", label: "Opacity (depth fade)", hint: "Higher = water goes opaque sooner", type: "slider", min: 0.01, max: 0.5, step: 0.01,
      get: () => { try { return waterRenderer._depthFade ?? 0.12; } catch { return 0.12; } },
      set: (v) => { try { waterRenderer.setDepthFade(v); } catch {} } },
    { id: "wWaterfalls", label: "Waterfalls", hint: "Draw falling-water sheets + mist where water spills over edges near you", type: "toggle",
      get: () => !!main._waterfallTimer, set: (v) => _setWaterfalls(v) },
    { id: "wWaterfallR", label: "Waterfall range", hint: "How far around you to look for falls (bigger = costlier)", type: "slider", min: 12, max: 64, step: 4,
      get: () => main.waterfallR, set: (v) => { main.waterfallR = v | 0; } },
    { id: "wRainRunoff", label: "Rain feeds rivers (runoff)", hint: "While it rains, water collects → swells rivers + floods lowlands near you; recedes when it clears", type: "toggle",
      get: () => !!main._rainHydroTimer, set: (v) => _setRainHydro(v) },
    { id: "wRainDrops", label: "Rain intensity", hint: "Water dropped per tick while raining", type: "slider", min: 6, max: 60, step: 2,
      get: () => main.rainDrops, set: (v) => { main.rainDrops = v | 0; } },
    { id: "wCurrentViz", label: "Show current (foam)", hint: "Foam flecks drift downstream on moving water to show flow direction — needs active flow (river / gush / rain)", type: "toggle",
      get: () => !!main._currentVizTimer, set: (v) => _setCurrentViz(v) },
    { id: "wWatershed", label: "Watershed (snowmelt → deltas)", hint: "Snowcaps melt into streams that run downhill, pool into lakes, overflow toward the sea, and lay down deltas/silt where they slow. Carves terrain over time + costs CPU", type: "toggle",
      get: () => !!main._watershedTimer, set: (v) => _setWatershed(v) },
    { id: "wBuoyDrop", label: "Drop floating debris @ camera", hint: "A chunk that floats on the surface + drifts with the current (stand near water)", type: "button",
      action: () => { const o = window.buoy?.dropHere?.("log"); window.kpop?.info?.("Buoyancy", o ? `floating (${window.buoy.count()} afloat)` : "dropped"); } },
    { id: "wBuoyRaft", label: "Drop a raft of debris", hint: "Several floaters at once to watch them drift", type: "button",
      action: () => { const n = window.buoy?.raftHere?.(8, "log"); window.kpop?.info?.("Buoyancy", `${n ?? 0} afloat`); } },
    { id: "wBuoyDrift", label: "Debris drift strength", hint: "How hard the current pushes floating debris", type: "slider", min: 0, max: 16, step: 1,
      get: () => { try { return window.floatingDebris?.params?.currentPush ?? 7; } catch { return 7; } },
      set: (v) => { try { window.floatingDebris?.setParams?.({ currentPush: v }); } catch {} } },
    { id: "wBuoyClear", label: "Clear floating debris", hint: "Remove all floaters", type: "button",
      action: () => { window.buoy?.clear?.(); window.kpop?.info?.("Buoyancy", "cleared"); } },
]});

_schema.push({ id: "storms", label: "Storms", icon: "🌀", controls: [
    { id: "stFlash", label: "Flash flood @ camera", hint: "Dump a water surge that rushes downhill (best on a slope / canyon)", type: "button",
      action: () => { const r = window.flashFlood?.(); if (!r) window.kpop?.info?.("Storms", "no flood system yet"); } },
    { id: "stTornado", label: "Tornado @ camera", hint: "Spinning dust funnel that wanders + lifts loose debris", type: "button",
      action: () => { window.vortex?.tornado?.(); window.kpop?.info?.("Storms", "tornado"); } },
    { id: "stWhirl", label: "Whirlpool @ camera", hint: "Surface vortex that sucks floating debris to its center (stand on/near water)", type: "button",
      action: () => { window.vortex?.whirlpool?.(); window.kpop?.info?.("Storms", "whirlpool"); } },
    { id: "stSpout", label: "Waterspout @ camera", hint: "Tornado over water — spins + lifts floaters and spray", type: "button",
      action: () => { window.vortex?.waterspout?.(); window.kpop?.info?.("Storms", "waterspout"); } },
    { id: "stCyclone", label: "Cyclone @ camera", hint: "Big, slow, wide rotating storm column", type: "button",
      action: () => { window.vortex?.cyclone?.(); window.kpop?.info?.("Storms", "cyclone"); } },
    { id: "stClear", label: "Clear all vortices", hint: "Remove every tornado / whirlpool / spout / cyclone", type: "button",
      action: () => { window.vortex?.clear?.(); window.kpop?.info?.("Storms", "cleared"); } },
]});

// --- NEW Auto-start tab (boot demo + session demo rotation / kiosk mode) ---
// Wires the ready boot hook: localStorage "voxelengine.autostart" = a demo id,
// or "dealer_choice" for the random rotation. Boot reads it on the next load.
let rotateSecs = 45, _rotateTimer = null;
const _asGet = () => { try { return localStorage.getItem("voxelengine.autostart") || ""; } catch { return ""; } };
const _asSet = (v) => { try { if (v) localStorage.setItem("voxelengine.autostart", v); else localStorage.removeItem("voxelengine.autostart"); } catch {} };
const _setRotate = (on) => {
    if (on && !_rotateTimer) _rotateTimer = setInterval(() => { try { demoManager.setById("dealer_choice"); } catch {} }, Math.max(5, rotateSecs) * 1000);
    else if (!on && _rotateTimer) { clearInterval(_rotateTimer); _rotateTimer = null; }
};
_schema.push({ id: "autostart", label: "Auto-start", icon: "▶", controls: [
    { id: "asMode", label: "On load, start", hint: "Applies on the next page load", type: "select", options: ["Off (blank room)", "Random demo", "Pin current demo"],
      get: () => { const a = _asGet(); return a === "dealer_choice" ? "Random demo" : (a ? "Pin current demo" : "Off (blank room)"); },
      set: (v) => {
          if (v === "Random demo") { _asSet("dealer_choice"); window.kpop?.info?.("Auto-start", "random demo on next load"); }
          else if (v === "Pin current demo") { const id = demoManager.current?.id || "blank_sandbox"; _asSet(id); window.kpop?.info?.("Auto-start", `pinned '${id}'`); }
          else { _asSet(""); window.kpop?.info?.("Auto-start", "off (blank room)"); }
      } },
    { id: "asPlayNow", label: "Play random demo now", hint: "Roll Dealer's Choice immediately", type: "button",
      action: () => { try { demoManager.setById("dealer_choice"); } catch { window.kpop?.info?.("Auto-start", "no demo manager"); } } },
    { id: "asRotate", label: "Auto-rotate (kiosk)", hint: "Switch to a new random demo on a timer", type: "toggle",
      get: () => !!_rotateTimer, set: (v) => _setRotate(v) },
    { id: "asRotateSecs", label: "Rotate every (s)", hint: "Seconds between random demos", type: "slider", min: 10, max: 180, step: 5,
      get: () => rotateSecs, set: (v) => { rotateSecs = v | 0; if (_rotateTimer) { _setRotate(false); _setRotate(true); } } },
    { id: "asRotationList", type: "custom", label: "Rotation demos",
      render: (box) => {
          const dr = window.demoRotation;
          const playable = (d) => d.id !== "dealer_choice" && d.autoplay !== false && typeof d.start === "function";
          const draw = () => {
              box.innerHTML = "";
              const title = document.createElement("div");
              title.textContent = "Demos in the auto-rotation — uncheck to exclude";
              Object.assign(title.style, { fontSize: "13px", fontWeight: "600", marginBottom: "2px" });
              const sub = document.createElement("div");
              sub.textContent = "Built-in, added .js, and Home Assistant panels. Greyed = no auto-play demo mode.";
              Object.assign(sub.style, { fontSize: "11px", color: "#9aa", marginBottom: "8px" });
              box.appendChild(title); box.appendChild(sub);
              const legend = document.createElement("div");
              try {
                  const k = _clientKind();
                  legend.innerHTML = "Badges = where each runs: <b style='color:#9fe0a8'>PC</b> / <b style='color:#9fe0a8'>Phone</b> / <b style='color:#9fe0a8'>TV</b> (green=usable, <b style='color:#d8d08a'>\u00b7watch</b>=visual only, grey=not here). You're on: <b style='color:#7fd1ff'>" + (k === "tv" ? "Android TV / Shield" : k === "phone" ? "Phone" : "PC") + "</b> \u2014 demos this device can't drive are dimmed.";
              } catch {}
              Object.assign(legend.style, { fontSize: "10.5px", color: "#8b97a8", marginBottom: "9px", lineHeight: "1.5", paddingBottom: "7px", borderBottom: "1px solid #1c2531" });
              box.appendChild(legend);
              if (!dr || typeof DEMO_MODES === "undefined") { const e = document.createElement("div"); e.textContent = "(demo list not ready)"; e.style.color = "#9aa"; box.appendChild(e); return; }
              const section = (heading, arr) => {
                  if (!arr.length) return;
                  const gh = document.createElement("div");
                  gh.textContent = heading;
                  Object.assign(gh.style, { fontSize: "11px", color: "#7af", textTransform: "uppercase", letterSpacing: "0.05em", margin: "8px 0 3px" });
                  box.appendChild(gh);
                  for (const d of arr) {
                      const ok = playable(d);
                      const row = document.createElement("label");
                      Object.assign(row.style, { display: "flex", alignItems: "center", gap: "8px", padding: "3px 0", fontSize: "12.5px", cursor: ok ? "pointer" : "default", opacity: ok ? "1" : "0.45" });
                      const chk = document.createElement("input");
                      chk.type = "checkbox";
                      chk.checked = ok ? dr.isEnabled(d.id) : false;
                      chk.disabled = !ok;
                      chk.style.accentColor = "#4af"; chk.style.cursor = ok ? "pointer" : "default";
                      if (ok) chk.addEventListener("change", () => dr.setEnabled(d.id, chk.checked));
                      const name = document.createElement("span");
                      name.textContent = (d.label || d.id) + (ok ? "" : "  · no demo mode");
                      row.appendChild(chk); row.appendChild(name);
                      // v1157 — platform badges (PC / Phone / TV) + dim if THIS client can't really use it
                      const pinfo = DEMO_PLATFORMS[d.id];
                      if (pinfo) {
                          const kind = _clientKind();
                          const badges = document.createElement("span");
                          badges.style.cssText = "margin-left:auto; display:flex; gap:4px; align-items:center; flex-shrink:0;";
                          for (const p of [["pc", "PC"], ["phone", "Phone"], ["tv", "TV"]]) {
                              const onP = pinfo.plat.includes(p[0]);
                              const playOnly = onP && p[0] !== "pc" && _DEMO_PLAY_PC_ONLY.has(d.id);   // renders here but play=PC
                              const b = document.createElement("span");
                              b.textContent = p[1] + (playOnly ? "\u00b7watch" : "");
                              b.title = playOnly ? (p[1] + " \u2014 self-runs as a visual; play on PC") : (onP ? (p[1] + " \u2014 supported") : (p[1] + " \u2014 not usable here"));
                              b.style.cssText = "font-size:9.5px; padding:1px 5px; border-radius:4px; white-space:nowrap; " + (onP ? (playOnly ? "background:#2a2f1a;color:#d8d08a;border:1px solid #5a5a2f;" : "background:#1f3a2a;color:#9fe0a8;border:1px solid #2f6a45;") : "background:#1a1d22;color:#566;border:1px solid #2a2f36;");
                              badges.appendChild(b);
                          }
                          row.appendChild(badges);
                          if (!pinfo.plat.includes(kind)) { row.style.opacity = String(Math.min(Number(row.style.opacity || 1), 0.6)); }
                          if (pinfo.note) name.title = pinfo.note;
                      }
                      box.appendChild(row);
                  }
              };
              const _isHA = (m) => m.category === "Home Assistant";
              section("Tour order", DEMO_MODES.filter((m) => !m._discovered && !_isHA(m) && m.setPos != null).sort((a, b) => a.setPos - b.setPos));
              section("Built-in demos", DEMO_MODES.filter((m) => !m._discovered && !_isHA(m) && m.setPos == null));
              section("Home Assistant panels", DEMO_MODES.filter((m) => _isHA(m)));
              section("Added demos / panels", DEMO_MODES.filter((m) => m._discovered && !_isHA(m)));
              const bar = document.createElement("div");
              Object.assign(bar.style, { marginTop: "10px", display: "flex", gap: "8px" });
              const mk = (txt, on) => { const b = document.createElement("button"); b.textContent = txt; Object.assign(b.style, { background: "#234", color: "#cde", border: "1px solid #456", borderRadius: "5px", padding: "4px 10px", cursor: "pointer", fontSize: "12px" });
                  b.addEventListener("click", () => { for (const d of DEMO_MODES) if (playable(d)) dr.setEnabled(d.id, on); draw(); }); return b; };
              bar.appendChild(mk("All on", true)); bar.appendChild(mk("All off", false));
              box.appendChild(bar);
          };
          draw();
      } },
]});

// --- NEW Ice & Snow tab (water→ice freezing + snow accumulation + thaw) ---
let freezeParams = { radius: 40, maxSnowDepth: 3, iceThickness: 2, freezeWater: true, snow: true };
let _freezeTimer = null;
const _applyFreezeParams = () => { try { window.freeze?.setParams?.(freezeParams); } catch {} };
const _freezeTick = () => { try { window.freeze?.tick?.(Math.round(camera.position.x), Math.round(camera.position.z)); } catch {} };
const _setFreeze = (on) => {
    _applyFreezeParams();
    if (on && !_freezeTimer) _freezeTimer = setInterval(_freezeTick, 500);
    else if (!on && _freezeTimer) { clearInterval(_freezeTimer); _freezeTimer = null; }
};
// v502 — blizzard: forces the weather to a white-out snowstorm AND ticks the
// freeze system (snow accumulation + water→ice) near the camera, so the storm
// actually builds up winter on the ground. Re-asserts state each tick so the
// auto weather machine doesn't transition it away; releasing returns to auto.
let _blizzardTimer = null;
const _setBlizzard = (on) => {
    if (on && !_blizzardTimer) {
        _blizzardTimer = setInterval(() => {
            try { weatherSystem.state = "blizzard"; weatherSystem._stateAge = 0; } catch {}
            try { window.freeze?.tick?.(Math.round(camera.position.x), Math.round(camera.position.z)); } catch {}
        }, 500);
    } else if (!on && _blizzardTimer) {
        clearInterval(_blizzardTimer); _blizzardTimer = null;
        try { weatherSystem.state = "snow"; weatherSystem._stateAge = 0; } catch {}   // ease out → auto machine resumes
    }
};
window.blizzard = (on = true) => _setBlizzard(!!on);

_schema.push({ id: "freeze", label: "Ice & Snow", icon: "❄", controls: [
    { id: "fzBlizzard", label: "Blizzard", hint: "White-out snowstorm that piles up snow + freezes water around you", type: "toggle",
      get: () => !!_blizzardTimer, set: (v) => _setBlizzard(v) },
    { id: "fzAccum", label: "Accumulate (snow + ice)", hint: "Build snow + freeze water near you over time", type: "toggle",
      get: () => !!_freezeTimer, set: (v) => _setFreeze(v) },
    { id: "fzSnow", label: "Snowfall", hint: "Lay snow on exposed ground", type: "toggle",
      get: () => freezeParams.snow, set: (v) => { freezeParams.snow = !!v; _applyFreezeParams(); } },
    { id: "fzFreeze", label: "Freeze water", hint: "Turn water surfaces to ice", type: "toggle",
      get: () => freezeParams.freezeWater, set: (v) => { freezeParams.freezeWater = !!v; _applyFreezeParams(); } },
    { id: "fzRadius", label: "Range", hint: "Radius around the camera affected", type: "slider", min: 8, max: 64, step: 4,
      get: () => freezeParams.radius, set: (v) => { freezeParams.radius = v | 0; _applyFreezeParams(); } },
    { id: "fzDepth", label: "Max snow depth", hint: "Layers of snow that can stack", type: "slider", min: 1, max: 8, step: 1,
      get: () => freezeParams.maxSnowDepth, set: (v) => { freezeParams.maxSnowDepth = v | 0; _applyFreezeParams(); } },
    { id: "fzIce", label: "Ice thickness", hint: "How deep water freezes", type: "slider", min: 1, max: 6, step: 1,
      get: () => freezeParams.iceThickness, set: (v) => { freezeParams.iceThickness = v | 0; _applyFreezeParams(); } },
    { id: "fzSnowNow", label: "Snow now @ camera", hint: "Lay one snow layer nearby", type: "button",
      action: () => { const r = window.freeze?.snowHere?.(); window.kpop?.info?.("Snow", `+${r?.placed ?? 0}`); } },
    { id: "fzIceNow", label: "Freeze water @ camera", hint: "Freeze nearby water to ice", type: "button",
      action: () => { const r = window.freeze?.iceHere?.(); window.kpop?.info?.("Ice", `froze ${r?.frozen ?? 0}`); } },
    { id: "fzThaw", label: "Thaw / melt @ camera", hint: "Melt nearby ice + snow", type: "button",
      action: () => { const r = window.freeze?.thawHere?.(); window.kpop?.info?.("Thaw", `melted ${r?.melted ?? 0}`); } },
]});

// --- NEW Slope failure tab (avalanche + mudslide via angle of repose) ---
let slideParams = { reposeSnow: 1, reposeLoose: 2, flowRate: 3, radius: 40 };
let _slideTimer = null;
const _applySlideParams = () => { try { window.slide?.setParams?.(slideParams); } catch {} };
const _slideTick = () => { try { window.slide?.tick?.(Math.round(camera.position.x), Math.round(camera.position.z)); } catch {} };
const _setSlide = (on) => {
    _applySlideParams();
    if (on && !_slideTimer) _slideTimer = setInterval(_slideTick, 400);
    else if (!on && _slideTimer) { clearInterval(_slideTimer); _slideTimer = null; }
};
_schema.push({ id: "slide", label: "Slope failure", icon: "🏔", controls: [
    { id: "slEnable", label: "Live slope failure", hint: "Continuously collapse over-steep loose slopes near you", type: "toggle",
      get: () => !!_slideTimer, set: (v) => _setSlide(v) },
    { id: "slSnow", label: "Snow stability", hint: "Max stable drop for snow (lower = avalanches easier)", type: "slider", min: 1, max: 5, step: 1,
      get: () => slideParams.reposeSnow, set: (v) => { slideParams.reposeSnow = v | 0; _applySlideParams(); } },
    { id: "slLoose", label: "Dirt/rubble stability", hint: "Max stable drop for dirt/sand/rubble/ash", type: "slider", min: 1, max: 6, step: 1,
      get: () => slideParams.reposeLoose, set: (v) => { slideParams.reposeLoose = v | 0; _applySlideParams(); } },
    { id: "slSaturate", label: "Wet-soil mudslides", hint: "Water-soaked dirt/sand slides on gentler slopes", type: "toggle",
      get: () => slideParams.saturationOn, set: (v) => { slideParams.saturationOn = !!v; _applySlideParams(); } },
    { id: "slSatRepose", label: "Wet stability", hint: "Max stable drop for saturated soil (lower = slides when wet)", type: "slider", min: 0, max: 4, step: 1,
      get: () => slideParams.reposeSaturated, set: (v) => { slideParams.reposeSaturated = v | 0; _applySlideParams(); } },
    { id: "slRate", label: "Flow rate", hint: "How fast the slide cascades", type: "slider", min: 1, max: 6, step: 1,
      get: () => slideParams.flowRate, set: (v) => { slideParams.flowRate = v | 0; _applySlideParams(); } },
    { id: "slRange", label: "Range", hint: "Radius around the camera scanned", type: "slider", min: 8, max: 64, step: 4,
      get: () => slideParams.radius, set: (v) => { slideParams.radius = v | 0; _applySlideParams(); } },
    { id: "slTrigger", label: "Trigger slide @ camera", hint: "Collapse over-steep loose ground nearby now", type: "button",
      action: () => { const r = window.slide?.triggerHere?.(); window.kpop?.info?.("Slide", `${r?.started ?? 0} broke loose`); } },
    { id: "slClear", label: "Stop active slide", hint: "Halt material still in motion", type: "button",
      action: () => { window.slide?.clear?.(); window.kpop?.info?.("Slide", "stopped"); } },
]});

// v504 — thunderstorm: forces the storm weather (which already screen-flashes)
// and periodically strikes the ground — charring the hit voxel to ASH + a bolt/
// spark burst. Lightning favours high ground.
let _thunderTimer = null;
const _thunderBolt = (x, y, z) => {
    const g = window.gpuParticles; if (!g?.spawn) return;
    try { window._sfx?.("ogre_internal_explosion", 0.5); } catch {}   // v531 — thunder clap
    for (let i = 0; i < 10; i++) g.spawn({ x: x + 0.5, y: y + 1 + i * 1.6, z: z + 0.5, vx: 0, vy: 0, vz: 0, life: 0.22, size: 0.5, r: 0.92, g: 0.96, b: 1.0, shape: 0 });
    for (let i = 0; i < 14; i++) g.spawn({ x: x + 0.5, y: y + 0.8, z: z + 0.5, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 3, vz: (Math.random() - 0.5) * 4, life: 0.5, size: 0.3, r: 1, g: 0.9, b: 0.55, shape: 0 });
};
const _thunderTick = () => {
    try { weatherSystem.state = "storm"; weatherSystem._stateAge = 0; } catch {}
    if (Math.random() < 0.45) {
        try {
            const p = pickStrike(world, Math.round(camera.position.x), Math.round(camera.position.z), 42);
            if (p) {
                const fireOn = window._wildfireOn?.();
                const hit = lightningStrike(world, p.x, p.z, { char: !fireOn });   // don't char if we're igniting
                if (fireOn && hit) { try { if (!window.fire?.ignite?.(hit.x, hit.y, hit.z)) window.fire?.igniteArea?.({ centerX: p.x, centerZ: p.z, radius: 1 }); } catch {} }
                _thunderBolt(p.x, hit?.y ?? 20, p.z);
            }
        } catch {}
    }
};
const _setThunder = (on) => {
    if (on && !_thunderTimer) _thunderTimer = setInterval(_thunderTick, 600);
    else if (!on && _thunderTimer) { clearInterval(_thunderTimer); _thunderTimer = null; try { weatherSystem.state = "rain"; weatherSystem._stateAge = 0; } catch {} }
};
window.thunderstorm = (on = true) => _setThunder(!!on);
{ const _wt = _schema.find((t) => t.id === "world");
  if (_wt) _wt.controls.push({ id: "thunder", label: "Thunderstorm", hint: "Storm sky + lightning strikes that scorch the ground", type: "toggle",
      get: () => !!_thunderTimer, set: (v) => _setThunder(v) }); }

// v532 — real-world sky: match time-of-day to your device clock + weather to
// your actual location (Open-Meteo). Weather needs a one-time location prompt.
{ const _wt = _schema.find((t) => t.id === "world");
  if (_wt) _wt.controls.push({ id: "irlSky", label: "🌍 Match my real location", hint: "Sets the engine's time-of-day from your clock and pulls live weather for where you are (asks for location once; daylight works without it)", type: "button",
      action: () => { try { window.irl?.sync?.(); } catch {} } }); }

// v1096 — Real Terrain demo controls (Stage 2). Lives next to "Match my real location".
{ const _wt = _schema.find((t) => t.id === "world");
  if (_wt) {
    _wt.controls.push({ id: "rtHere", label: "\uD83C\uDF0D Load real terrain (my location)", hint: "Fetches real elevation (Open-Meteo) + streets (OpenStreetMap) for where you are and builds it as voxel terrain, your spot at the center. Asks for location once. Best on Blank World or a terrain demo.", type: "button",
        action: () => { try { window.realTerrain?.here?.(); } catch {} } });
    _wt.controls.push({ id: "rtGoTo", label: "\uD83D\uDD0D Go to address / city", hint: "Type a place (e.g. \"Boston, MA\" or \"Eiffel Tower, Paris\") and press Enter \u2014 geocodes it, loads that spot's real terrain, and matches the sky clouds to its live weather. No location prompt.", type: "input",
        get: () => "", set: (v) => { const q = (v || "").trim(); if (q) { try { window.realTerrain?.goTo?.(q); } catch {} } } });
    _wt.controls.push({ id: "rtSource", label: "Elevation source", hint: "open-meteo = global, no key. usgs = US-only high-res (3DEP getSamples), no key. mapbox = sharpest per-pixel DEM via Terrain-RGB tiles (needs the token below). Takes effect on the next load.", type: "select",
        options: ["open-meteo", "usgs", "mapbox"],
        get: () => window.realTerrain?.opts?.source || "open-meteo", set: (v) => window.realTerrain?.setOpt?.("source", v) });
    _wt.controls.push({ id: "rtMapboxToken", label: "Mapbox token", hint: "Your Mapbox access token (pk\u2026) \u2014 only used by the 'mapbox' elevation source. Stored locally in this browser.", type: "input",
        get: () => window.realTerrain?.opts?.mapboxToken || "", set: (v) => window.realTerrain?.setOpt?.("mapboxToken", (v || "").trim()) });
    _wt.controls.push({ id: "rtRaised", label: "Raised roads (curbs)", hint: "Lift roads one voxel proud of the ground so they read in 3D from kaiju eye-level. Takes effect on the next load.", type: "toggle",
        get: () => !!window.realTerrain?.opts?.raisedRoads, set: (v) => window.realTerrain?.setOpt?.("raisedRoads", !!v) });
    _wt.controls.push({ id: "rtBuildings", label: "3D buildings (OSM)", hint: "Fetch OpenStreetMap building footprints + heights and extrude them as voxel buildings. Takes effect on the next load.", type: "toggle",
        get: () => !!window.realTerrain?.opts?.buildings, set: (v) => window.realTerrain?.setOpt?.("buildings", !!v) });
    _wt.controls.push({ id: "rtWater", label: "OSM water (rivers/lakes)", hint: "Fetch OpenStreetMap water areas + waterways and paint them as water voxels. Big open bays are skipped for safety. Takes effect on the next load.", type: "toggle",
        get: () => !!window.realTerrain?.opts?.water, set: (v) => window.realTerrain?.setOpt?.("water", !!v) });
    _wt.controls.push({ id: "rtKaiju", label: "\uD83E\uDD96 Spawn kaiju on the house", hint: "Drops a kaiju on the center tile (your house = epicenter).", type: "button",
        action: () => { try { window.realTerrain?.spawnKaiju?.(); } catch {} } });
    _wt.controls.push({ id: "rtPreview", label: "\uD83D\uDDFA Real terrain preview\u2026", hint: "Opens the 2D preview page (pick a point, see elevation + streets) before voxelizing.", type: "button",
        action: () => { try { window.realTerrain?.preview?.(); } catch {} } });
    _wt.controls.push({ id: "rtClear", label: "\u21A9 Restore procedural terrain", hint: "Removes the real-terrain heightmap and regenerates the normal procedural world.", type: "button",
        action: () => { try { window.realTerrain?.clear?.(); } catch {} } });
    _wt.controls.push({ id: "rtSave", label: "\uD83D\uDCBE Save this location", hint: "Saves the currently loaded spot to your presets (window.realTerrain.loadPreset(name) to recall).", type: "button",
        action: () => { try { const n = window.realTerrain?.savePreset?.(); if (n) window._toaster?.show?.({ title: "\uD83D\uDCBE Saved", msg: n, type: "system", duration: 2500 }); } catch {} } });
    _wt.controls.push({ id: "rtShare", label: "\uD83D\uDD17 Copy share link", hint: "Copies a URL that re-loads this exact spot in the Real Terrain demo when opened.", type: "button",
        action: () => { try { const u = window.realTerrain?.shareLink?.(); if (u) window._toaster?.show?.({ title: "\uD83D\uDD17 Link copied", msg: "share URL on clipboard", type: "system", duration: 2500 }); } catch {} } });
    _wt.controls.push({ id: "rtFromPreview", label: "\uD83D\uDCE5 Load from preview", hint: "Loads the spot you sent from the 2D preview page (or a share link's location).", type: "button",
        action: () => { try { if (!window.realTerrain?.loadPending?.()) window._toaster?.show?.({ title: "Nothing pending", msg: "send a spot from the preview first", type: "system", duration: 2500 }); } catch {} } });
  } }

// v533 — summon a kaiju matched to current real-world conditions
{ const _wt = _schema.find((t) => t.id === "world");
  if (_wt) _wt.controls.push({ id: "kaijuWeather", label: "🌩 Summon weather kaiju + strike", hint: "Spawns a kaiju matched to current weather + time (storm→sky/lightning, rain/cold→water, overcast→space/plasma, night/heat→hell/fireball) and fires its signature attack. Run 'Match my real location' first for live conditions", type: "button",
      action: () => { try { window.kaijuWeather?.strike?.(); } catch {} } }); }

// v534 — procedural caves: drop into one to explore, or populate with dwellers
{ const _wt = _schema.find((t) => t.id === "world");
  if (_wt) { _wt.controls.push({ id: "caveGoto", label: "🕳 Drop into nearest cave", hint: "Caves are carved underground by 3D noise at world-gen but hidden — this teleports you into the nearest cavern to explore", type: "button",
      action: () => { try { window.caves?.goto?.(); } catch {} } });
    _wt.controls.push({ id: "cavePopulate", label: "🦇 Populate caves (dwellers)", hint: "Spawns cave & underground kaiju in nearby caverns", type: "button",
      action: () => { try { window.caves?.populate?.(4); } catch {} } }); } }

// Discoverability — surface the five kaiju "set piece" systems as one-tap
// buttons (previously console-only via window.kaijuShowcase / window.hellgate).
{ const _wt = _schema.find((t) => t.id === "world");
  if (_wt) {
    _wt.controls.push({ id: "showTechInvasion", label: "🛸 Tech alien invasion", hint: "Drops a cluster of tech-race kaiju — metallic ion-lance attackers that shed 'metal tree' MEMORY pillars as they roam", type: "button",
        action: () => { try { window.kaijuShowcase?.techInvasion?.(4); } catch {} } });
    _wt.controls.push({ id: "showCrownKing", label: "👑 Crown a kaiju king", hint: "Promotes a live kaiju to a cross-kind king: bigger, faster minion spawns, a buff aura for nearby kaiju of ANY kind, and king-tier attack rotations", type: "button",
        action: () => { try { window.kaijuShowcase?.crownKing?.(); } catch {} } });
    _wt.controls.push({ id: "showDuel", label: "⚔ Kaiju-vs-kaiju duel", hint: "Summons two rival-faction kaiju (sky vs hell) side by side — KaijuRivalry makes them open fire on each other", type: "button",
        action: () => { try { window.kaijuShowcase?.duel?.("sky", "hell"); } catch {} } });
    _wt.controls.push({ id: "showHellgate", label: "🔥 Open a hellgate", hint: "Opens a lava portal next to a civilization — it besieges them and a hell queen rises to lead the minion wave", type: "button",
        action: () => { try { window.kaijuShowcase?.hellgate?.(); } catch {} } });
    _wt.controls.push({ id: "showThrowCinematic", label: "🌲 Tree-hurl cinematic", hint: "A kaiju uproots and hurls a tree while the camera follows the projectile through its arc", type: "button",
        action: () => { try { window.kaijuShowcase?.throwCinematic?.(); } catch {} } }); } }

// v540 — CS defuse kit toggle (Gameplay tab)
{ const _gt = _schema.find((t) => t.id === "gameplay");
  if (_gt) _gt.controls.push({ id: "csKit", label: "CS defuse kit (force)", hint: "Normally you grab a kit pickup near CT spawn each round (5s defuse vs 10s without). This forces it on/off for testing — resets at round start. Bots come equipped.", type: "toggle",
      get: () => main._csPlayerHasKit, set: (v) => { main._csPlayerHasKit = !!v; } }); }

// v505 — wildfire driver + tab. Gated OFF; fire only spreads while enabled.
let fireParams = { spreadRate: 2, burnSeconds: 4, igniteChance: 0.5, waterStops: true };
let _fireTimer = null;
const _applyFireParams = () => { try { window.fire?.setParams?.(fireParams); } catch {} };
const _fireTick = () => { try { window.fire?.update?.(0.2); } catch {} };
const _setFire = (on) => { _applyFireParams(); if (on && !_fireTimer) _fireTimer = setInterval(_fireTick, 200); else if (!on && _fireTimer) { clearInterval(_fireTimer); _fireTimer = null; } };
window._wildfireOn = () => !!_fireTimer;
_schema.push({ id: "fire", label: "Wildfire", icon: "🔥", controls: [
    { id: "fEnable", label: "Wildfire sim", hint: "Fire spreads through grass + chars to ash while ON", type: "toggle",
      get: () => !!_fireTimer, set: (v) => _setFire(v) },
    { id: "fSpread", label: "Spread rate", hint: "How aggressively fire jumps to nearby fuel", type: "slider", min: 1, max: 5, step: 1,
      get: () => fireParams.spreadRate, set: (v) => { fireParams.spreadRate = v | 0; _applyFireParams(); } },
    { id: "fBurn", label: "Burn time (s)", hint: "Seconds a voxel burns before charring to ash", type: "slider", min: 1, max: 15, step: 1,
      get: () => fireParams.burnSeconds, set: (v) => { fireParams.burnSeconds = v | 0; _applyFireParams(); } },
    { id: "fChance", label: "Ignite chance", hint: "Likelihood fire catches each step", type: "slider", min: 0.1, max: 1, step: 0.1,
      get: () => fireParams.igniteChance, set: (v) => { fireParams.igniteChance = v; _applyFireParams(); } },
    { id: "fWater", label: "Water stops fire", hint: "Wet fuel won't catch; fire beside water goes out", type: "toggle",
      get: () => fireParams.waterStops, set: (v) => { fireParams.waterStops = !!v; _applyFireParams(); } },
    { id: "fIgnite", label: "Ignite @ camera", hint: "Set the grass near you alight", type: "button",
      action: () => { const r = window.fire?.igniteHere?.(); window.kpop?.info?.("Wildfire", `lit ${r?.lit ?? 0}`); if (!_fireTimer) _setFire(true); } },
    { id: "fOut", label: "Extinguish all", hint: "Put fire out (unburned fuel stays)", type: "button",
      action: () => { window.fire?.extinguishAll?.(); window.kpop?.info?.("Wildfire", "out"); } },
]});
}

export function settings3({ _schema, applySettingsValue, bridge, camera, createMiniTab, DEMO_MODES, demoManager, describeSettingsSchema, fpsAutopilot, fpsShooter, gfxSettings, main, renderer, SettingsHub, spectatorCast, weatherSystem }) {
let quakeMag = 3, quakeLava = false;
_schema.push({ id: "quake", label: "Earthquake", icon: "🫨", controls: [
    { id: "qMag", label: "Magnitude", hint: "1 = tremor, 5 = ground-ripping rift", type: "slider", min: 1, max: 5, step: 1,
      get: () => quakeMag, set: (v) => { quakeMag = v | 0; } },
    { id: "qLava", label: "Volcanic (lava rifts)", hint: "Fissure floors glow with lava", type: "toggle",
      get: () => quakeLava, set: (v) => { quakeLava = !!v; } },
    { id: "qNow", label: "Quake @ camera", hint: "Split the earth open here — fissures + shake + landslides", type: "button",
      action: () => { const r = window.quake?.here?.(quakeMag, quakeLava); window.kpop?.info?.("Earthquake", `${r?.fissures ?? 0} fissures, ${r?.removed ?? 0} voxels`); } },
    { id: "qFissure", label: "Single fissure", hint: "One crack in the direction you're facing", type: "button",
      action: () => { const r = window.quake?.fissureHere?.(28, 7, quakeLava); window.kpop?.info?.("Fissure", `${r?.removed ?? 0} voxels`); } },
]});

// v506 — weather drives slope failure: rain soaks the ground (mudslides), snow
// piles avalanche. Gated OFF; only runs while precipitation is falling.
let _wxSlideTimer = null;
const _wxSlideTick = () => {
    try {
        const st = weatherSystem?.state;
        const wet = (st === "rain" || st === "storm"), snowy = (st === "snow" || st === "blizzard");
        if (!wet && !snowy) return;
        const mw = window.slide; if (!mw?.destabilize) return;
        mw.setParams?.({ forceSaturated: wet });   // rain soaks; snow avalanches on its own low repose
        mw.destabilize({ centerX: Math.round(camera.position.x), centerZ: Math.round(camera.position.z), radius: 48 });
        for (let i = 0; i < 120 && mw.flow?.size; i++) mw.updateFlow(0.1);
    } catch {}
};
const _setWxSlide = (on) => { if (on && !_wxSlideTimer) _wxSlideTimer = setInterval(_wxSlideTick, 2500); else if (!on && _wxSlideTimer) { clearInterval(_wxSlideTimer); _wxSlideTimer = null; try { window.slide?.setParams?.({ forceSaturated: false }); } catch {} } };
{ const _st = _schema.find((t) => t.id === "slide");
  if (_st) _st.controls.push({ id: "wxSlide", label: "Weather triggers slides", hint: "Rain → mudslides, snow → avalanches on unstable slopes near you", type: "toggle",
      get: () => !!_wxSlideTimer, set: (v) => _setWxSlide(v) }); }

// v883 — "Avatar Settings" tab. Configures the demo-chrome status panel
// (ui/demoChrome.js) injected into every demo: which favorite shows as the
// postage-stamp, what each of the 3 gauges reads, gauge ring colors, percent
// overlays, and the ticker speed + source. Values persist to localStorage
// "voxelEngine.demoChrome"; demoChrome.js reads them on each page load.
// NOTE (R1): gauge readings are static placeholders — providers (battery /
// CPU / RAM / email via VBA) land in R2 (v884). This tab is the place future
// avatar-wide settings consolidate into.
(function registerAvatarSettingsTab() {
    const DC_KEY = "voxelEngine.demoChrome";
    const FAV_KEY = "voxelEngine.kpopFavorites";
    const GAUGE_SOURCES = ["battery", "cpu", "ram", "gpu", "swekpeers", "swekremotepeers", "email", "claude5h", "claudeweek", "codex5h", "codexweek", "custom", "none"];
    const RING_COLORS   = ["cyan", "amber", "green", "red", "violet", "white"];
    const TICKER_SOURCES = ["local", "global", "both"];

    // v1666 — packaged 6-gauge default order: CPU, RAM, GPU, SweK Peers, SweK Remote Peers, BATTERY.
    const DEFAULT_GAUGES_6 = [
        { source: "cpu",             color: "amber",  showPct: true,  stageStyle: "ring"   },
        { source: "ram",             color: "green",  showPct: false, stageStyle: "gyro"   },
        { source: "gpu",             color: "violet", showPct: true,  stageStyle: "barrel" },
        { source: "swekpeers",       color: "cyan",   showPct: true,  stageStyle: "ring"   },
        { source: "swekremotepeers", color: "white",  showPct: true,  stageStyle: "gyro"   },
        { source: "battery",         color: "cyan",   showPct: true,  stageStyle: "barrel" },
    ];
    // Fresh box, or one still on the legacy 3-gauge battery/cpu/ram default -> the new 6-gauge default; any
    // other saved config keeps its slots and is padded up to 6.
    function _migrateGauges(arr) {
        if (!Array.isArray(arr) || !arr.length) return DEFAULT_GAUGES_6.map((g) => Object.assign({}, g));
        const isLegacy = arr.length === 3 && arr[0] && arr[0].source === "battery" && arr[1] && arr[1].source === "cpu" && arr[2] && arr[2].source === "ram";
        if (isLegacy) return DEFAULT_GAUGES_6.map((g) => Object.assign({}, g));
        const out = arr.slice(0, 6);
        for (let i = out.length; i < 6; i++) out.push(Object.assign({}, DEFAULT_GAUGES_6[i]));
        return out;
    }
    function load() {
        let s = { enabled: true, avatar: null,
                  gauges: DEFAULT_GAUGES_6.map((g) => Object.assign({}, g)),
                  tickerSpeed: 40, tickerSource: "global" };
        try { const raw = JSON.parse(localStorage.getItem(DC_KEY) || "null"); if (raw && typeof raw === "object") s = Object.assign(s, raw); } catch {}
        s.gauges = _migrateGauges(s.gauges);
        return s;
    }
    function save(s) { try { localStorage.setItem(DC_KEY, JSON.stringify(s)); } catch {} }
    function patch(fn) { const s = load(); fn(s); save(s); }

    // Avatar options: built-ins + favorite labels. The select stores the
    // label but we map label→url on set so demoChrome can resolve it.
    function avatarOptions() {
        const opts = ["(first favorite)", "RobotExpressive", "RobotWoman", "test_rig"];
        try {
            const favs = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
            if (Array.isArray(favs)) for (const f of favs) { const lbl = f.label || f.url; if (lbl && !opts.includes(lbl)) opts.push(lbl); }
        } catch {}
        return opts;
    }
    function labelToUrl(label) {
        if (label === "(first favorite)") return null;
        if (["RobotExpressive", "RobotWoman", "test_rig"].includes(label)) return label;
        try { const favs = JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); const f = (favs || []).find(x => (x.label || x.url) === label); if (f) return f.url; } catch {}
        return label;
    }
    function urlToLabel(url) {
        if (!url) return "(first favorite)";
        if (["RobotExpressive", "RobotWoman", "test_rig"].includes(url)) return url;
        try { const favs = JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); const f = (favs || []).find(x => x.url === url); if (f) return f.label || f.url; } catch {}
        return url;
    }

    const controls = [
        { id: "dcEnabled", label: "Show demo chrome", hint: "Master switch for the status panel injected into every demo (pill + avatar stamp + gauges + ticker). Reload demos to apply.", type: "toggle",
          get: () => load().enabled, set: (v) => patch(s => s.enabled = !!v) },
        { id: "dcLiveStamp", label: "Live avatar stamp", hint: "Render a small live 3D avatar in the stamp (front-facing, costume-tinted) instead of a flat tile. Costs a small WebGL context per demo; turn off for a static tile. Reload demos to apply.", type: "toggle",
          get: () => load().liveStamp !== false, set: (v) => patch(s => s.liveStamp = !!v) },
        { id: "dcStage", label: "Live 3D stage", hint: "Replace the flat stamp with a single-canvas 3D stage: the avatar standing beside real 3D gauge objects (R1: a 3D ring dial bound to gauge 1). Reload demos to apply.", type: "toggle",
          get: () => load().stage !== false, set: (v) => patch(s => s.stage = !!v) },
        { id: "dcStageHeight", label: "Stage height", hint: "Height of the 3D stage in pixels. Tune so the stage + gauges + ticker all fit on your device/orientation. Reload demos to apply.", type: "slider", min: 48, max: 560, step: 4,
          get: () => load().stageHeight || 84, set: (v) => patch(s => s.stageHeight = v) },
        { id: "dcStageScene", label: "Stage scene", hint: "What the 3D stage shows: diorama = avatar wandering among the 3D gauges; studio = the same gauges + pet llama but with TWO avatars on screen at once (yours wanders, the second one stands by; set the second avatar below); wave = a solo sloshing tank; cradle = Newton's cradle; bird = a drinking bird (speed = gauge 1); screen = a 3D panel showing the live demo with the avatar watching; carrier = an OGRE ship on the sea; sinkingship = a ship foundering through transparent water (sea state = gauge 1); duo = two rigged avatars that face off and dance/spar/hug/high-five (set the second avatar below; bigger stage = better); guest = a VISITOR avatar (the second avatar) walks in, greets your avatar, then leaves — your main avatar stays put and is left alone between visits; boids = a 3D flock of darts; pendulum = a pendulum wave; gears = an interactive gear train (click to spin); asteroids = a self-playing UFO hunting rocks (fire rate = gauge 1). Reload demos to apply.", type: "select",
          options: ["diorama", "studio", "wave", "cradle", "bird", "screen", "carrier", "sinkingship", "duo", "guest", "boids", "pendulum", "gears", "asteroids"], get: () => load().stageScene || "diorama", set: (v) => patch(s => s.stageScene = v) },
        { id: "dcStageCarrier", label: "Stage carrier", hint: "Which OGRE vessel appears in the carrier scene: boat floats on the surface, sub surfaces and dives, flyer hovers above the water. Reload demos to apply.", type: "select",
          options: ["boat", "sub", "flying"], get: () => load().stageCarrier || "boat", set: (v) => patch(s => s.stageCarrier = v) },
        { id: "dcStageAvatar2", label: "Second avatar (duo)", hint: "The other character in the 'duo' scene — a built-in name (e.g. BrainStem, RobotExpressive) or a GLB path/asset name. The first avatar is your current view avatar. Reload demos to apply.", type: "custom",
          render(host) {
              host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
              const input = document.createElement("input");
              input.type = "text"; input.value = load().stageAvatar2 || "RobotWoman";
              input.placeholder = "RobotWoman  or  /GPU_Assets/Foo.glb";
              input.style.cssText = "padding:5px 8px;background:#0a0e14;color:#cde;border:1px solid #456;border-radius:5px;font:12px ui-monospace,monospace;";
              const sel = document.createElement("select");
              sel.style.cssText = "background:#0a0e14;color:#cde;border:1px solid #456;border-radius:5px;padding:4px;";
              const ph = document.createElement("option"); ph.value = ""; ph.textContent = "\u2014 pick a duo avatar (built-in or duo-tagged) \u2014"; sel.appendChild(ph);
              const addOpt = (value, label, group) => { const o = document.createElement("option"); o.value = value; o.textContent = (group ? group + ": " : "") + label; sel.appendChild(o); };
              for (const b of ["RobotWoman", "RobotExpressive", "RobotMan", "RobotManHF", "RobotWomanHF"]) addOpt(b, b, "built-in");
              (async () => {   // v1526 — duo role read: library assets tagged "duo" (Roles matrix), loaded via /assets/glb?id=
                  try {
                      const r = await Promise.resolve(window.assetLibrary && window.assetLibrary.list && window.assetLibrary.list({ type: "mesh" }));
                      const arr = Array.isArray(r) ? r : (r && (r.items || r.assets)) || [];
                      for (const a of arr) { const id = a && (a.id || a.assetId); if (id && Array.isArray(a.tags) && a.tags.includes("duo")) addOpt("/assets/glb?id=" + encodeURIComponent(id), a.name || ("asset " + String(id).slice(0, 6)), "tagged"); }
                  } catch {}
              })();
              const commit = (v) => patch(s => s.stageAvatar2 = (v || "").trim() || "RobotWoman");
              sel.onchange = () => { if (sel.value) { input.value = sel.value; commit(sel.value); sel.value = ""; } };
              input.onchange = () => commit(input.value);
              input.onblur = () => commit(input.value);
              host.append(input, sel);
          } },
        { id: "dcAccessories", label: "Accessories (worn/held GLB)", hint: "Attach a library GLB to a bone on your main avatar. First tag a GLB \"accessory\" in the Asset Library Roles matrix, then enable a slot here and pick it. HEAD = hats / glasses / halos; HAND = rackets, bowling balls, wands, tools; FOOT = a ball or hacky-sack resting at the foot. scale multiplies an auto-fit size (start at 1, tune); lift raises it along the bone; fwd pushes it forward. Hand/foot: choose which side. Reload demos to apply.", type: "custom",
          render(host) {
              host.style.cssText = "display:flex; flex-direction:column; gap:10px;";
              const ACC_DEF = { head: { on:false, url:"", scale:1, lift:0, fwd:0 }, hand: { on:false, url:"", scale:1, lift:0, fwd:0, side:"right" }, foot: { on:false, url:"", scale:1, lift:0.02, fwd:0, side:"right" } };
              const loadAcc = () => { const a = load().accessories || {}; const out = {}; for (const s of ["head","hand","foot"]) out[s] = Object.assign({}, ACC_DEF[s], a[s] || {}); return out; };
              const setAcc = (slot, key, val) => patch(s => { if (!s.accessories) s.accessories = JSON.parse(JSON.stringify(ACC_DEF)); if (!s.accessories[slot]) s.accessories[slot] = Object.assign({}, ACC_DEF[slot]); s.accessories[slot][key] = val; });
              const taggedOpts = [];   // accessory-tagged library GLBs, shared across the 3 selects
              const _fills = [];
              (async () => {   // v1529 — accessory role read: library assets tagged "accessory" (Roles matrix)
                  try {
                      const r = await Promise.resolve(window.assetLibrary && window.assetLibrary.list && window.assetLibrary.list({ type: "mesh" }));
                      const arr = Array.isArray(r) ? r : (r && (r.items || r.assets)) || [];
                      for (const a of arr) { const id = a && (a.id || a.assetId); if (id && Array.isArray(a.tags) && a.tags.includes("accessory")) taggedOpts.push({ value: "/assets/glb?id=" + encodeURIComponent(id), label: a.name || ("asset " + String(id).slice(0, 6)) }); }
                  } catch {}
                  for (const f of _fills) f();
              })();
              const LBL = { head: "\uD83C\uDFA9 Head", hand: "\uD83C\uDFBE Hand", foot: "\u26BD Foot" };
              for (const slot of ["head", "hand", "foot"]) {
                  const cur = loadAcc()[slot];
                  const card = document.createElement("div"); card.style.cssText = "border:1px solid #2a3340;border-radius:7px;padding:7px 8px;background:#0a0e14;display:flex;flex-direction:column;gap:5px;";
                  const top = document.createElement("div"); top.style.cssText = "display:flex;align-items:center;gap:8px;";
                  const on = document.createElement("input"); on.type = "checkbox"; on.checked = !!cur.on; on.onchange = () => setAcc(slot, "on", on.checked);
                  const title = document.createElement("span"); title.textContent = LBL[slot]; title.style.cssText = "font:600 12px ui-monospace,monospace;color:#cde;flex:1;";
                  top.append(on, title); card.appendChild(top);
                  const sel = document.createElement("select"); sel.style.cssText = "background:#0c0f14;color:#cde;border:1px solid #2a3340;border-radius:5px;padding:4px;";
                  const txt = document.createElement("input"); txt.type = "text"; txt.value = cur.url || ""; txt.placeholder = "/assets/glb?id=...  or  /GPU_Assets/Hat.glb"; txt.style.cssText = "padding:5px 8px;background:#0c0f14;color:#cde;border:1px solid #2a3340;border-radius:5px;font:11px ui-monospace,monospace;";
                  const fill = () => { sel.innerHTML = ""; const ph = document.createElement("option"); ph.value = ""; ph.textContent = "\u2014 pick an accessory-tagged GLB \u2014"; sel.appendChild(ph); for (const o of taggedOpts) { const op = document.createElement("option"); op.value = o.value; op.textContent = o.label; if (o.value === txt.value) op.selected = true; sel.appendChild(op); } };
                  _fills.push(fill); fill();
                  sel.onchange = () => { if (sel.value) { txt.value = sel.value; setAcc(slot, "url", sel.value); } };
                  txt.onchange = () => setAcc(slot, "url", txt.value.trim());
                  card.append(sel, txt);
                  const knobs = document.createElement("div"); knobs.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;";
                  const mkNum = (key, label, step) => { const w = document.createElement("label"); w.style.cssText = "display:flex;flex-direction:column;gap:2px;font:10px ui-monospace,monospace;color:#8b97a8;flex:1;min-width:60px;"; const sp = document.createElement("span"); sp.textContent = label; const n = document.createElement("input"); n.type = "number"; n.step = String(step); n.value = String(cur[key]); n.style.cssText = "padding:4px 6px;background:#0c0f14;color:#cde;border:1px solid #2a3340;border-radius:5px;font:11px ui-monospace,monospace;"; n.onchange = () => { const v = parseFloat(n.value); if (Number.isFinite(v)) setAcc(slot, key, v); }; w.append(sp, n); return w; };
                  knobs.append(mkNum("scale", "scale", 0.05), mkNum("lift", "lift", 0.01), mkNum("fwd", "fwd", 0.01));
                  if (slot !== "head") { const w = document.createElement("label"); w.style.cssText = "display:flex;flex-direction:column;gap:2px;font:10px ui-monospace,monospace;color:#8b97a8;flex:1;min-width:60px;"; const sp = document.createElement("span"); sp.textContent = "side"; const sd = document.createElement("select"); sd.style.cssText = "padding:4px 6px;background:#0c0f14;color:#cde;border:1px solid #2a3340;border-radius:5px;"; for (const v of ["right","left"]) { const o = document.createElement("option"); o.value = v; o.textContent = v; if (v === (cur.side || "right")) o.selected = true; sd.appendChild(o); } sd.onchange = () => setAcc(slot, "side", sd.value); w.append(sp, sd); knobs.appendChild(w); }
                  card.appendChild(knobs);
                  host.appendChild(card);
              }
          } },
        { id: "dcGaugeColor", label: "Gauge → avatar color", hint: "Use the avatar as a status light: amber when CPU/GPU/RAM load is elevated, red when pegged; rests at its set indicator color otherwise. Reads /system/stats. Reload demos to apply.", type: "toggle",
          get: () => { try { return localStorage.getItem("voxelEngine.gaugeColor") !== "off"; } catch { return true; } },
          set: (v) => { try { localStorage.setItem("voxelEngine.gaugeColor", v ? "on" : "off"); } catch {} } },
        { id: "dcAvatar", label: "Stamp avatar", hint: "Which avatar shows as the postage-stamp. (R1: placeholder tile; live GLB lands in a later round.)", type: "select",
          options: avatarOptions(),
          get: () => urlToLabel(load().avatar), set: (v) => patch(s => s.avatar = labelToUrl(v)) },
    ];
    const AUTO_SRC = ["cpu", "ram", "gpu", "swekpeers", "swekremotepeers", "battery"];
    const AUTO_STYLE = ["ring", "gyro", "barrel", "ring", "gyro", "barrel"];
    for (let i = 0; i < 6; i++) {
        const n = i;
        controls.push(
            { id: `dcG${n}on`, label: `Gauge ${n + 1} on`, hint: n === 0 ? "Show this gauge slot. Off hides it; On restores the auto-default source (CPU / RAM / GPU / SweK Peers / SweK Remote Peers / Battery for slots 1-6) — then pick a specific source below. The SVG dials on server.html and the docked sandbox show all 6; the 3D avatar stage shows only the first 3." : undefined, type: "toggle",
              get: () => load().gauges[n].source !== "none",
              set: (v) => patch(s => s.gauges[n].source = v ? (s.gauges[n].source !== "none" ? s.gauges[n].source : AUTO_SRC[n]) : "none") },
            { id: `dcG${n}src`, label: `Gauge ${n + 1} source`, hint: n === 0 ? "battery = this device (shows / if no battery) · cpu/ram/gpu = PC bridge (/system/stats) · swekpeers = LAN SweK peer count · swekremotepeers = cloud/remote peer count · claude5h/claudeweek/codex5h/codexweek = how much of the Claude Code / Codex subscription's five-hour session or week is used (GET /ai/usage; the tooltip says why one is empty) · email/custom = pushed to the bridge (POST /gauge/set)." : undefined, type: "select",
              options: GAUGE_SOURCES, get: () => load().gauges[n].source, set: (v) => patch(s => s.gauges[n].source = v) },
            { id: `dcG${n}col`, label: `Gauge ${n + 1} ring color`, type: "select",
              options: RING_COLORS, get: () => load().gauges[n].color, set: (v) => patch(s => s.gauges[n].color = v) },
            { id: `dcG${n}style`, label: `Gauge ${n + 1} 3D style`, hint: n === 0 ? "Shape on the 3D stage (first 3 gauges only): ring dial, spinning gyro, filling barrel, stacked voxels, or sloshing wave tank." : undefined, type: "select",
              options: ["ring", "gyro", "barrel", "voxel", "wave"], get: () => load().gauges[n].stageStyle || AUTO_STYLE[n], set: (v) => patch(s => s.gauges[n].stageStyle = v) },
            { id: `dcG${n}pct`, label: `Gauge ${n + 1} show percent`, type: "toggle",
              get: () => !!load().gauges[n].showPct, set: (v) => patch(s => s.gauges[n].showPct = !!v) },
        );
    }
    controls.push(
        { id: "dcTickerSpeed", label: "Ticker scroll speed", hint: "px/sec", type: "slider", min: 10, max: 120, step: 5,
          get: () => load().tickerSpeed, set: (v) => patch(s => s.tickerSpeed = v) },
        { id: "dcTickerSource", label: "Ticker source", hint: "global = engine debug stream (incl. Shield/AndroidTV returns); local = this demo only; both = merged.", type: "select",
          options: TICKER_SOURCES, get: () => load().tickerSource, set: (v) => patch(s => s.tickerSource = v) },
    );

    _schema.push({ id: "avatar", label: "Avatar Settings", icon: "🎭", controls });
})();

// v1051 — Solar / Battery: pick which HA entities feed the engine's solar +
// which battery entity colors "the ball" lights. Detect (pulldown) or paste;
// persisted on the bridge (ha-solar.json) so it's wired by default next boot.
_schema.push({ id: "solarBattery", label: "Solar / Battery", icon: "🔋", controls: [
    { id: "solarCfg", type: "custom", label: "Home Assistant solar + battery",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Wire the engine to your real Home Assistant solar + battery (no more mock). Hit Detect, then pick entities from the pulldowns. If Detect shows nothing or says 401, your HA token is missing/expired \u2014 create a <b>long-lived access token</b> at <a href="http://homeassistant.local:8123/profile/security" target="_blank" rel="noopener" style="color:#9bd6ff;">Home Assistant \u2192 Profile \u2192 Security</a> (scroll to the bottom \u2192 \u201cCreate Token\u201d), then paste your HA URL + token below. The battery level also colors the \u201cball\u201d lights below.';
          host.appendChild(hint);
          const stat = document.createElement("div"); stat.style.cssText = "font-size:11px; color:#8b97a8;"; stat.textContent = "checking HA\u2026"; host.appendChild(stat);

          // v1151 — paste the HA URL + long-lived token here (no file editing).
          const haRow = document.createElement("div"); haRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin:2px 0 4px;";
          const haUrl = document.createElement("input"); haUrl.placeholder = "http://homeassistant.local:8123"; haUrl.style.cssText = "flex:2; min-width:150px; padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const haTok = document.createElement("input"); haTok.type = "password"; haTok.placeholder = "long-lived token"; haTok.autocomplete = "new-password"; haTok.style.cssText = "flex:2; min-width:150px; padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const haSave = document.createElement("button"); haSave.textContent = "Connect"; haSave.style.cssText = "padding:6px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:11px;";
          const tokLink = document.createElement("a"); tokLink.href = "http://homeassistant.local:8123/profile/security"; tokLink.target = "_blank"; tokLink.rel = "noopener"; tokLink.textContent = "get a token \u25B8"; tokLink.style.cssText = "font-size:11px;color:#9bd6ff;text-decoration:none;white-space:nowrap;";
          haRow.append(haUrl, haTok, haSave, tokLink); host.appendChild(haRow);
          haSave.addEventListener("click", async () => {
              const url = haUrl.value.trim(), token = haTok.value.trim();
              if (!url || !token) { stat.textContent = "enter both the HA URL and a token"; stat.style.color = "#f0a868"; return; }
              stat.textContent = "connecting\u2026"; stat.style.color = "#8b97a8";
              try {
                  const j = await (await fetch("/ha/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, token }) })).json();
                  const okk = j && j.ok && j.status && j.status.available;
                  stat.textContent = okk ? "\u2713 connected" : (j && j.ok ? "saved, but HA still not reachable \u2014 check the URL" : ("\u2717 " + ((j && j.error) || "save failed")));
                  stat.style.color = okk ? "#9fe88f" : "#f0a868"; haTok.value = "";
                  if (j && j.ok) loadCfg();
              } catch (e) { stat.textContent = "\u2717 " + e.message; stat.style.color = "#f88"; }
          });

          const sensorList = document.createElement("datalist"); sensorList.id = "solSensorList";
          const lightList  = document.createElement("datalist"); lightList.id  = "solLightList";
          host.append(sensorList, lightList);

          const mkRow = (labelText, ph, listId) => {
              const wrap = document.createElement("label"); wrap.style.cssText = "display:flex; flex-direction:column; gap:2px; font-size:11px; color:#cde;";
              const lab = document.createElement("span"); lab.textContent = labelText; lab.style.cssText = "color:#9bb0c8;";
              const inp = document.createElement("input"); inp.placeholder = ph; if (listId) inp.setAttribute("list", listId);
              inp.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
              wrap.append(lab, inp); host.appendChild(wrap); return inp;
          };
          const battIn = mkRow("Battery level (%)",        "sensor.envoy_..._battery", "solSensorList");
          const powIn  = mkRow("Solar power (now)",         "sensor.envoy_..._current_power_production", "solSensorList");
          const enIn   = mkRow("Energy today",              "sensor.envoy_..._today_s_energy_production", "solSensorList");
          const gridIn = mkRow("Grid power (optional)",     "sensor.grid_power", "solSensorList");
          const ballIn = mkRow("\u201cBall\u201d lights to color (comma-separated)", "light.ball, light.desktop_atmosphere_light", "solLightList");

          const ballRow = document.createElement("label"); ballRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde; margin-top:2px;";
          const ballChk = document.createElement("input"); ballChk.type = "checkbox"; ballChk.checked = true;
          ballRow.append(ballChk, document.createTextNode("Color those lights from the battery level (\u226580% green \u00b7 50\u201379 lime \u00b7 20\u201349 amber \u00b7 <20 red)"));
          host.appendChild(ballRow);

          // v1054 — also drive the PC's OpenRGB by battery band ("the real ball",
          // since HA currently has no light.* entities). Hits /rgb/solar.
          const rgbRow = document.createElement("label"); rgbRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde; margin-top:2px;";
          const rgbChk = document.createElement("input"); rgbChk.type = "checkbox";
          rgbRow.append(rgbChk, document.createTextNode("Also mirror the battery level to PC RGB (OpenRGB) \u2014 the real \u201cball\u201d"));
          host.appendChild(rgbRow);
          const rgbStat = document.createElement("div"); rgbStat.style.cssText = "font-size:11px; color:#8b97a8;"; host.appendChild(rgbStat);
          const dashLink = document.createElement("a"); dashLink.href = "/solar.html"; dashLink.target = "_blank"; dashLink.rel = "noopener"; dashLink.textContent = "\u2600 Open the solar dashboard \u25B8"; dashLink.style.cssText = "font-size:11px; color:#9bd6ff; text-decoration:none;"; host.appendChild(dashLink);
          fetch("/rgb/status").then(r => r.json()).then(j => { if (!j) return; const cfg = j.config || {}; rgbChk.checked = !!cfg.solarFollow; rgbStat.textContent = j.active ? ("OpenRGB backend: " + j.active) : "OpenRGB not detected yet (start OpenRGB + enable its SDK server)"; }).catch(() => {});
          rgbChk.addEventListener("change", async () => {
              try { const j = await (await fetch("/rgb/solar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ follow: rgbChk.checked }) })).json(); rgbStat.textContent = (j && j.follow) ? "\u2713 PC RGB now follows the battery" : "PC RGB follow off"; rgbStat.style.color = "#9fe88f"; } catch (e) { rgbStat.textContent = "error"; rgbStat.style.color = "#f88"; }
          });

          const readout = document.createElement("div"); readout.style.cssText = "font-size:11px; color:#9fe88f; min-height:14px;"; host.appendChild(readout);

          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const detect = document.createElement("button"); detect.textContent = "\uD83D\uDD0D Detect entities"; detect.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const save   = document.createElement("button"); save.textContent = "\uD83D\uDCBE Save"; save.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const test   = document.createElement("button"); test.textContent = "\uD83C\uDFA8 Test ball now"; test.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1;";
          row.append(detect, save, test, msg); host.appendChild(row);

          const showReadout = (j) => {
              if (!j) return;
              const r = j.roles || {}; const v = (x) => x && x.state != null ? (x.state + (x.unit ? (" " + x.unit) : "")) : "\u2014";
              readout.textContent = "now: \u2600 " + v(r.power) + "  \u00b7  today " + v(r.energyToday) + "  \u00b7  \uD83D\uDD0B " + v(r.battery) + "  \u00b7  grid " + v(r.grid);
              stat.textContent = j.available ? ("\u2713 HA connected" + (j.stale ? " (stale)" : "")) : "HA not reachable / not authorized \u2014 check the token in ha.config.json";
              stat.style.color = j.available ? "#9fe88f" : "#f0a868";
          };
          const loadCfg = () => {
              fetch("/ha/solar/config").then(r => r.json()).then(c => { if (!c) return; battIn.value = c.battery || ""; powIn.value = c.power || ""; enIn.value = c.energyToday || ""; gridIn.value = c.grid || ""; ballIn.value = (c.ballTargets || []).join(", "); ballChk.checked = c.ballEnabled !== false; }).catch(() => {});
              fetch("/ha/solar", { cache: "no-store" }).then(r => r.json()).then(showReadout).catch(() => { stat.textContent = "(bridge offline)"; stat.style.color = "#f0a868"; });
          };
          loadCfg();

          detect.addEventListener("click", async () => {
              msg.textContent = "detecting\u2026"; msg.style.color = "#8b97a8";
              try {
                  const [sR, lR] = await Promise.all([ fetch("/ha/states?domain=sensor", { cache: "no-store" }), fetch("/ha/states?domain=light", { cache: "no-store" }) ]);
                  if (!sR.ok || !lR.ok) { msg.textContent = (sR.status === 401 || lR.status === 401) ? "401 \u2014 fix the HA token" : ("detect failed (" + sR.status + ")"); msg.style.color = "#f88"; return; }
                  const sArr = await sR.json(), lArr = await lR.json();
                  const fill = (dl, arr) => { dl.innerHTML = ""; (arr || []).slice().sort((a, b) => (a.entity_id || "").localeCompare(b.entity_id || "")).forEach(e => { const o = document.createElement("option"); o.value = e.entity_id; o.label = (e.attributes && e.attributes.friendly_name) || ""; dl.appendChild(o); }); };
                  fill(sensorList, sArr); fill(lightList, lArr);
                  if (!battIn.value) { const b = (sArr || []).find(e => /^sensor\.envoy_.*_battery$/i.test(e.entity_id || "")) || (sArr || []).find(e => /battery/i.test(e.entity_id || "")); if (b) battIn.value = b.entity_id; }
                  msg.textContent = "\u2713 " + sArr.length + " sensors \u00b7 " + lArr.length + " lights \u2014 use the pulldowns";
                  msg.style.color = "#9fe88f";
              } catch (e) { msg.textContent = "error: " + e.message; msg.style.color = "#f88"; }
          });
          const saveCfg = () => fetch("/ha/solar/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ battery: battIn.value.trim(), power: powIn.value.trim(), energyToday: enIn.value.trim(), grid: gridIn.value.trim(), ballTargets: ballIn.value.split(",").map(s => s.trim()).filter(Boolean), ballEnabled: ballChk.checked }) });
          save.addEventListener("click", async () => {
              msg.textContent = "saving\u2026"; msg.style.color = "#8b97a8";
              try { const j = await (await saveCfg()).json(); if (j.ok) { msg.textContent = "\u2713 saved"; msg.style.color = "#9fe88f"; setTimeout(() => fetch("/ha/solar", { cache: "no-store" }).then(r => r.json()).then(showReadout).catch(() => {}), 1500); } else { msg.textContent = "save failed"; msg.style.color = "#f88"; } } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
          test.addEventListener("click", async () => {
              msg.textContent = "pushing color\u2026"; msg.style.color = "#8b97a8";
              try { await saveCfg(); if (window.solarLights) { window.solarLights.enable && window.solarLights.enable(); window.solarLights.now && await window.solarLights.now(); } msg.textContent = "\u2713 sent \u2014 watch the lights"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
      },
    },
] });

// v1052 — Runtime: shows whether the ai-bridge is running under Bun or Node,
// plus a "Use Bun on boot" preference. The bridge can't switch its own runtime
// mid-flight, so the toggle writes use_bun.flag, which Start_Everything.bat
// reads at the NEXT launch (falls back to Node if Bun isn't on PATH).
_schema.push({ id: "runtime", label: "Runtime", icon: "🟢", controls: [
    { id: "engineUpdate", type: "custom", label: "🔄 Engine updates",
      render(host) { try { window.swekEngineUpdate && window.swekEngineUpdate.renderPanel(host); } catch (e) { host.textContent = "update panel unavailable"; } } },
    { id: "loginAutostart", type: "custom", label: "\uD83D\uDE80 Launch on login",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = "Start the SweK Engine automatically when you log into Windows \u2014 a per-user startup entry (no admin needed). It points at this build\u2019s launcher and re-points itself after each update so it never goes stale.";
          host.appendChild(hint);
          const row = document.createElement("label"); row.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const chk = document.createElement("input"); chk.type = "checkbox";
          row.append(chk, document.createTextNode("Launch SweK Engine when I log in")); host.appendChild(row);
          const msg = document.createElement("div"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px; word-break:break-all;"; host.appendChild(msg);
          (async () => { const s = await fetch("/sys/autostart").then(r => r.json()).catch(() => null); if (!s || !s.win) { row.style.display = "none"; hint.innerHTML += "<br><i>(Windows only.)</i>"; return; } chk.checked = !!s.enabled; if (s.enabled && s.path) msg.textContent = "on \u2014 " + s.path; })();
          chk.addEventListener("change", async () => { msg.textContent = "saving\u2026"; const j = await fetch("/sys/autostart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ on: chk.checked }) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message })); msg.innerHTML = (j && j.ok) ? "<span style='color:#9fe88f'>\u2713 " + (j.note || (j.enabled ? "on" : "off")) + "</span>" : "<span style='color:#f88'>\u2717 " + ((j && j.error) || "failed") + "</span>"; });
      } },
    { id: "bootMode", type: "custom", label: "\uD83D\uDDA5\uFE0F Default boot page",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = "Which page a launcher (Open-Engine.bat / Start_Everything.bat) opens by default. <b>Server</b> keeps a lean, render-free page (bridge + live debug) \u2014 launch the full render on demand from its <i>Open render</i> button. Stored on the bridge so it survives updates.";
          host.appendChild(hint);
          const sel = document.createElement("select"); sel.style.cssText = "padding:6px 9px; background:#0c0f14; color:#e8eef8; border:1px solid #2a3340; border-radius:6px; font-size:12px; max-width:240px;";
          [["server","Server (lean, render-free)"],["full","Render (full engine)"],["avatar","Avatar server"],["comics","Comics"],["pipboy","Pip-Boy"],["fallout","Fallout"]].forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); });
          host.appendChild(sel);
          const msg = document.createElement("div"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;"; host.appendChild(msg);
          fetch("/boot/mode").then(r => r.json()).then(j => { if (j && j.mode) { sel.value = j.mode; msg.textContent = "next launch \u2192 " + (j.url || j.mode); } }).catch(() => {});
          sel.addEventListener("change", () => { const m = sel.value; fetch("/boot/mode", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: m }) }).then(r => r.json()).then(j => { msg.innerHTML = "<span style='color:#9fe88f'>\u2713 next launch \u2192 " + ((j && j.url) || m) + "</span>"; }).catch(() => { msg.innerHTML = "<span style='color:#f88'>save failed</span>"; }); });
      } },
    { id: "runtimeInfo", type: "custom", label: "Bridge runtime (Node / Bun)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const now = document.createElement("div"); now.style.cssText = "font-size:12px; color:#cde;"; now.textContent = "checking\u2026"; host.appendChild(now);
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Bun is a faster, mostly Node-compatible runtime for the ai-bridge backend (the WebGL frontend is unaffected). The bridge can\u2019t switch its own runtime while it\u2019s running \u2014 saves a per-machine preference that drives <b>every</b> boot \\u2014 the manual launcher, the <b>\\u27F3 Restart</b> button, and the auto-update relaunch. <b>Checked</b> boots under Bun via <code>START_BUN_Full.bat</code>; <b>unchecked</b> boots under Node via <code>START_NODE_Engine.bat</code>. Stored in <code>~/.voxelbridge</code> so it survives updates. Needs Bun installed (<a href="https://bun.sh" target="_blank" rel="noopener" style="color:#9bd6ff">bun.sh</a>) and on PATH; if it\u2019s not found at boot, the launcher falls back to Node. (START_BUN.bat always uses Bun.)';
          host.appendChild(hint);
          const row = document.createElement("label"); row.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde; margin-top:2px;";
          const chk = document.createElement("input"); chk.type = "checkbox";
          row.append(chk, document.createTextNode("Use Bun on boot")); host.appendChild(row);
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;"; host.appendChild(msg);
          // v1089 — one-click Bun install (runs the vendored official installer via
          // the install catalog's tool-bun entry). Idempotent on the rig.
          const bunStat = document.createElement("div"); bunStat.style.cssText = "font-size:11px; font-family:ui-monospace,monospace; margin-top:2px;"; bunStat.textContent = "Bun: checking\u2026"; host.appendChild(bunStat);
          const biRow = document.createElement("div"); biRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;"; host.appendChild(biRow);
          const biBtn = document.createElement("button"); biBtn.textContent = "Install Bun"; biBtn.style.cssText = "padding:5px 12px;background:#3a2f1d;color:#ffd884;border:1px solid #6d5a2a;border-radius:6px;cursor:pointer;font-size:11px;"; biRow.appendChild(biBtn);
          const buBtn = document.createElement("button"); buBtn.textContent = "Uninstall Bun"; buBtn.style.cssText = "padding:5px 12px;background:#3a1d1d;color:#ffb4b4;border:1px solid #6d2a2a;border-radius:6px;cursor:pointer;font-size:11px;"; biRow.appendChild(buBtn);
          const biOut = document.createElement("div"); biOut.style.cssText = "font-size:11px;color:#8b97a8;white-space:pre-wrap;font-family:ui-monospace,monospace;margin-top:4px;"; host.appendChild(biOut);
          buBtn.addEventListener("click", async () => {
              if (!confirm("Remove Bun from %USERPROFILE%\\.bun?")) return;
              buBtn.disabled = true; biOut.textContent = "uninstalling Bun\u2026";
              try {
                  const j = await (await fetch("/install/exec", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: "tool-bun-uninstall" }) })).json();
                  const ran = (j && j.ran) || [];
                  const out = ran.map(r => (r.stdout || "") + (r.stderr ? ("\n" + r.stderr) : "")).join("\n").trim();
                  biOut.innerHTML = '<span style="color:#9fe88f">\u2713 done</span>' + (out ? ('<br>' + out.replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c])).slice(-1200)) : "");
                  setTimeout(refresh, 600);
              } catch (e) { biOut.innerHTML = '<span style="color:#f88">uninstall failed: ' + e.message + '</span>'; }
              buBtn.disabled = false;
          });
          biBtn.addEventListener("click", async () => {
              biBtn.disabled = true; biOut.textContent = "installing Bun\u2026 (downloads ~35MB; first run can take a minute)";
              try {
                  const j = await (await fetch("/install/exec", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: "tool-bun" }) })).json();
                  const ran = (j && j.ran) || [];
                  const out = ran.map(r => (r.stdout || "") + (r.stderr ? ("\n" + r.stderr) : "")).join("\n").trim();
                  const ok = j && j.ok && ran.every(r => r.exitCode === 0);
                  biOut.innerHTML = '<span style="color:' + (ok ? "#9fe88f" : "#ffd884") + '">' + (ok ? "\u2713 done \u2014 restart the bridge so PATH is picked up, then enable the toggle" : "finished with warnings") + '</span>' + (out ? ('<br>' + out.replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c])).slice(-1500)) : "");
                  setTimeout(refresh, 600);
              } catch (e) { biOut.innerHTML = '<span style="color:#f88">install failed: ' + e.message + '</span>'; }
              biBtn.disabled = false;
          });
          const feat = document.createElement("div"); feat.style.cssText = "font-size:11px; color:#8b97a8; margin-top:4px; line-height:1.5;"; host.appendChild(feat);
          const vbtn = document.createElement("button"); vbtn.textContent = "Test Discord voice under this runtime"; vbtn.style.cssText = "margin-top:6px;padding:5px 12px;background:#2a2f4d;color:#cde;border:1px solid #44496d;border-radius:6px;cursor:pointer;font-size:11px;align-self:flex-start;"; host.appendChild(vbtn);
          const vout = document.createElement("div"); vout.style.cssText = "font-size:11px;color:#8b97a8;white-space:pre-wrap;font-family:ui-monospace,monospace;margin-top:4px;"; host.appendChild(vout);
          vbtn.addEventListener("click", async () => {
              vbtn.disabled = true; vout.textContent = "testing\u2026";
              try {
                  const j = await (await fetch("/discord/voice/selftest", { cache: "no-store" })).json();
                  if (!j.loaded) { vout.innerHTML = '<span style="color:#f88">' + (j.error || "voice deps not installed") + '</span>' + (j.hint ? ('<br><span style="color:#7a8290">' + j.hint + '</span>') : ""); }
                  else {
                      const okSpan = (v) => v ? ('<span style="color:#9fe88f">\u2713 ' + v + '</span>') : '<span style="color:#f88">\u2717 missing</span>';
                      vout.innerHTML = '<b style="color:' + (j.ready ? "#9fe88f" : "#ffd884") + '">' + j.verdict + '</b>'
                          + '<br>opus: ' + okSpan(j.opus)
                          + '<br>encryption: ' + okSpan(j.encryption)
                          + '<br>ffmpeg: ' + (j.ffmpeg ? ('<span style="color:#9fe88f">\u2713 ' + j.ffmpeg + '</span>') : '<span style="color:#ffd884">not found (needed for WAV/TTS playback)</span>')
                          + '<br>audio player: ' + (j.playerOk ? '<span style="color:#9fe88f">\u2713 created ok</span>' : ('<span style="color:#f88">\u2717 ' + (j.playerErr || "failed") + '</span>'));
                  }
              } catch (e) { vout.textContent = "failed: " + e.message; }
              vbtn.disabled = false;
          });
          const refresh = () => {
              fetch("/runtime", { cache: "no-store", signal: (AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined) }).then(r => r.json()).then(j => {
                  if (!j) return;
                  const isBun = j.runtime === "bun";
                  const badge = isBun ? "\uD83E\uDD56 Bun" : "\u2B22 Node";
                  const col = isBun ? "#ffd884" : "#9fe88f";
                  now.innerHTML = 'Running under: <b style="color:' + col + '">' + badge + ' v' + (j.version || "?") + '</b>' + (j.bunAvailable ? "" : "  \u00b7  (Bun not detected on PATH)");
                  chk.checked = !!j.useBun;
                  bunStat.innerHTML = j.bunAvailable ? '<span style="color:#9fe88f">\u25CF Bun detected on PATH</span>' : '<span style="color:#7a8290">\u25CB Bun not installed \u2014 use Install Bun below</span>';
                  if (j.features) {
                      const deg = j.degraded || [];
                      const head = deg.length ? ('<b style="color:#ffd884">⚠ ' + deg.length + ' feature' + (deg.length>1?"s":"") + ' degraded under this runtime</b>') : '<b style="color:#9fe88f">✓ all optional features loaded</b>';
                      const rows = Object.keys(j.features).map(k => { const ok = j.features[k].ok; return '<span style="color:' + (ok?"#9fe88f":"#f88") + '">' + (ok?"●":"○") + ' ' + k + '</span>'; }).join("  ");
                      feat.innerHTML = head + "<br>" + rows + (j.voiceReady ? "" : '<br><span style="color:#ffd884">Discord voice needs discord.js + @discordjs/voice — if degraded under Bun, run the bridge under Node for voice.</span>');
                  }
              }).catch(() => { now.textContent = "(bridge offline)"; bunStat.innerHTML = '<span style="color:#7a8290">\u25CB couldn\u2019t check Bun (bridge busy or offline) \u2014 re-open settings to retry</span>'; });
          };
          refresh();
          chk.addEventListener("change", async () => {
              msg.textContent = "saving\u2026"; msg.style.color = "#8b97a8";
              try {
                  const j = await (await fetch("/runtime/prefer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ useBun: chk.checked }) })).json();
                  msg.textContent = j.useBun ? "\u2713 every boot will use Bun (START_BUN_Full.bat)" : "\u2713 every boot will use Node (START_NODE_Engine.bat)";
                  msg.style.color = "#9fe88f";
              } catch (e) { msg.textContent = "save failed"; msg.style.color = "#f88"; }
          });
      },
    },
] });

// v1054 — House Speakers: mirror the avatar's / engine's TTS to an HA
// media_player (Google / Roku / home group). Reuses /ha/call -> tts.speak (or
// play_media). Detect lists your real media_player + tts entities.
_schema.push({ id: "houseSpeakers", label: "House Speakers", icon: "🔊", controls: [
    { id: "haSpeaker", type: "custom", label: "Speak through Home Assistant speakers",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Play the avatar\u2019s speech on a real HA speaker (Google/Roku) or all at once via a home group. <b>HA TTS</b> mode lets HA synthesize with its own voice (tts.piper) \u2014 most reliable. <b>Bridge WAV</b> mode plays the avatar\u2019s exact voice from the bridge (HA must be able to reach this PC on the LAN). Hit Detect to list your speakers.';
          host.appendChild(hint);
          const mpList = document.createElement("datalist"); mpList.id = "haMpList";
          const ttsList = document.createElement("datalist"); ttsList.id = "haTtsList";
          host.append(mpList, ttsList);
          const mk = (labelText, ph, listId) => {
              const wrap = document.createElement("label"); wrap.style.cssText = "display:flex; flex-direction:column; gap:2px; font-size:11px; color:#cde;";
              const lab = document.createElement("span"); lab.textContent = labelText; lab.style.cssText = "color:#9bb0c8;";
              const inp = document.createElement("input"); inp.placeholder = ph; if (listId) inp.setAttribute("list", listId);
              inp.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
              wrap.append(lab, inp); host.appendChild(wrap); return inp;
          };
          const tgt = mk("Target speaker (media_player)", "media_player.home_group", "haMpList");
          const modeWrap = document.createElement("label"); modeWrap.style.cssText = "display:flex; flex-direction:column; gap:2px; font-size:11px; color:#cde;";
          const modeLab = document.createElement("span"); modeLab.textContent = "Mode"; modeLab.style.cssText = "color:#9bb0c8;";
          const mode = document.createElement("select"); mode.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          [["ha-tts","HA TTS (tts.piper, reliable)"],["bridge-wav","Bridge WAV (avatar\u2019s exact voice)"]].forEach(([v,t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; mode.appendChild(o); });
          modeWrap.append(modeLab, mode); host.appendChild(modeWrap);
          const ttsEnt = mk("HA TTS entity (for HA TTS mode)", "tts.piper", "haTtsList");
          const enRow = document.createElement("label"); enRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde; margin-top:2px;";
          const enChk = document.createElement("input"); enChk.type = "checkbox";
          enRow.append(enChk, document.createTextNode("Mirror the avatar\u2019s TTS to this speaker")); host.appendChild(enRow);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const detect = document.createElement("button"); detect.textContent = "\uD83D\uDD0D Detect"; detect.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const save = document.createElement("button"); save.textContent = "\uD83D\uDCBE Save"; save.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const test = document.createElement("button"); test.textContent = "\uD83D\uDD08 Test"; test.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          row.append(detect, save, test, msg); host.appendChild(row);
          fetch("/ha/speaker/config").then(r => r.json()).then(c => { if (!c) return; tgt.value = c.target || ""; mode.value = c.mode || "ha-tts"; ttsEnt.value = c.ttsEntity || "tts.piper"; enChk.checked = !!c.enabled; }).catch(() => {});
          detect.addEventListener("click", async () => {
              msg.textContent = "detecting\u2026"; msg.style.color = "#8b97a8";
              try {
                  const [mR, tR] = await Promise.all([ fetch("/ha/states?domain=media_player", { cache: "no-store" }), fetch("/ha/states?domain=tts", { cache: "no-store" }) ]);
                  if (!mR.ok) { msg.textContent = mR.status === 401 ? "401 \u2014 fix the HA token" : "detect failed (" + mR.status + ")"; msg.style.color = "#f88"; return; }
                  const mArr = await mR.json(); const tArr = tR.ok ? await tR.json() : [];
                  const fill = (dl, arr) => { dl.innerHTML = ""; (arr || []).slice().sort((a, b) => (a.entity_id || "").localeCompare(b.entity_id || "")).forEach(e => { const o = document.createElement("option"); o.value = e.entity_id; o.label = (e.attributes && e.attributes.friendly_name) || ""; dl.appendChild(o); }); };
                  fill(mpList, mArr); fill(ttsList, tArr);
                  msg.textContent = "\u2713 " + mArr.length + " speakers \u00b7 " + tArr.length + " tts \u2014 use the pulldowns";
                  msg.style.color = "#9fe88f";
              } catch (e) { msg.textContent = "error: " + e.message; msg.style.color = "#f88"; }
          });
          const saveCfg = () => fetch("/ha/speaker/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: enChk.checked, target: tgt.value.trim(), mode: mode.value, ttsEntity: ttsEnt.value.trim() || "tts.piper" }) });
          save.addEventListener("click", async () => { msg.textContent = "saving\u2026"; msg.style.color = "#8b97a8"; try { const j = await (await saveCfg()).json(); msg.textContent = j.ok ? "\u2713 saved" : "save failed"; msg.style.color = j.ok ? "#9fe88f" : "#f88"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
          test.addEventListener("click", async () => {
              msg.textContent = "speaking\u2026"; msg.style.color = "#8b97a8";
              try { await saveCfg(); const j = await (await fetch("/ha/speaker/say", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: "Engine online. Speaking through " + (tgt.value.trim() || "the house") + ".", target: tgt.value.trim() }) })).json(); msg.textContent = j.ok ? "\u2713 sent \u2014 listen" : ("failed: " + (j.error || "?")); msg.style.color = j.ok ? "#9fe88f" : "#f88"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
      },
    },
] });

// v1055 — Presence section: greet on arrival / note departures (HA person).
_schema.push({ id: "presence", label: "Presence", icon: "🏠", controls: [
    { id: "presenceCfg", type: "custom", label: "Arrival / departure (Home Assistant)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'When your HA person entity comes home, the engine greets you (toast + the avatar speaks \u2014 which also goes to the Discord/house-speaker mirror if those are on). Only acts while the engine is open.';
          host.appendChild(hint);
          const sList = document.createElement("datalist"); sList.id = "presPersonList"; host.appendChild(sList);
          const enRow = document.createElement("label"); enRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const enChk = document.createElement("input"); enChk.type = "checkbox";
          enRow.append(enChk, document.createTextNode("Enable presence reactions")); host.appendChild(enRow);
          const mk = (labelText, ph, listId) => { const w = document.createElement("label"); w.style.cssText = "display:flex; flex-direction:column; gap:2px; font-size:11px; color:#cde;"; const l = document.createElement("span"); l.textContent = labelText; l.style.cssText = "color:#9bb0c8;"; const i = document.createElement("input"); i.placeholder = ph; if (listId) i.setAttribute("list", listId); i.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; w.append(l, i); host.appendChild(w); return i; };
          const person = mk("Person entity", "person.keith_swerling", "presPersonList");
          const greetText = mk("Arrival greeting", "Welcome home, Keith.", null);
          const greetRow = document.createElement("label"); greetRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const greetChk = document.createElement("input"); greetChk.type = "checkbox"; greetChk.checked = true;
          greetRow.append(greetChk, document.createTextNode("Speak the greeting on arrival")); host.appendChild(greetRow);
          const leaveRow = document.createElement("label"); leaveRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const leaveChk = document.createElement("input"); leaveChk.type = "checkbox";
          leaveRow.append(leaveChk, document.createTextNode("Toast when you leave")); host.appendChild(leaveRow);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const detect = document.createElement("button"); detect.textContent = "\uD83D\uDD0D Detect"; detect.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const save = document.createElement("button"); save.textContent = "\uD83D\uDCBE Save"; save.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const test = document.createElement("button"); test.textContent = "\uD83C\uDFAC Test arrival"; test.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          row.append(detect, save, test, msg); host.appendChild(row);
          try { const c = window.presence.config(); enChk.checked = !!c.enabled; person.value = c.person || ""; greetText.value = c.greetText || ""; greetChk.checked = c.greet !== false; leaveChk.checked = !!c.announceLeave; } catch {}
          detect.addEventListener("click", async () => {
              msg.textContent = "detecting\u2026"; msg.style.color = "#8b97a8";
              try { const [pR, dR] = await Promise.all([fetch("/ha/states?domain=person", { cache: "no-store" }), fetch("/ha/states?domain=device_tracker", { cache: "no-store" })]);
                  if (!pR.ok) { msg.textContent = pR.status === 401 ? "401 \u2014 fix the HA token" : "detect failed"; msg.style.color = "#f88"; return; }
                  const arr = (await pR.json()).concat(dR.ok ? await dR.json() : []);
                  sList.innerHTML = ""; arr.sort((a, b) => (a.entity_id || "").localeCompare(b.entity_id || "")).forEach(e => { const o = document.createElement("option"); o.value = e.entity_id; o.label = (e.attributes && e.attributes.friendly_name) || ""; sList.appendChild(o); });
                  msg.textContent = "\u2713 " + arr.length + " people/trackers"; msg.style.color = "#9fe88f";
              } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
          const doSave = () => window.presence.set({ enabled: enChk.checked, person: person.value.trim(), greetText: greetText.value, greet: greetChk.checked, announceLeave: leaveChk.checked });
          save.addEventListener("click", () => { try { doSave(); msg.textContent = "\u2713 saved"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
          test.addEventListener("click", () => { try { doSave(); window.presence.testArrive(); msg.textContent = "\u2713 fired arrival"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
      },
    },
] });

// v1055 — HA Weather -> Sky section: GATED. Off by default; pick what it drives;
// follow vs manual; one-click disable. Only affects the main-world sky.
_schema.push({ id: "haSky", label: "HA Weather \u2192 Sky", icon: "⛅", controls: [
    { id: "haSkyCfg", type: "custom", label: "Drive the world sky from Home Assistant",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Make the in-world sky match your real weather (<b>weather.forecast_home</b>) and optionally day/night. <b>Off by default</b> \u2014 it only changes the main world sky when enabled, and never touches the weather.html panel (that always shows the real forecast on its own). Use Manual mode to sync only when you press the button.';
          host.appendChild(hint);
          const wList = document.createElement("datalist"); wList.id = "haSkyWList"; const sunList = document.createElement("datalist"); sunList.id = "haSkySunList"; host.append(wList, sunList);
          const enRow = document.createElement("label"); enRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const enChk = document.createElement("input"); enChk.type = "checkbox";
          enRow.append(enChk, document.createTextNode("Enable HA \u2192 sky")); host.appendChild(enRow);
          const wRow = document.createElement("label"); wRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const wChk = document.createElement("input"); wChk.type = "checkbox"; wChk.checked = true;
          wRow.append(wChk, document.createTextNode("Drive weather (clear / cloudy / rain / snow / storm)")); host.appendChild(wRow);
          const dRow = document.createElement("label"); dRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const dChk = document.createElement("input"); dChk.type = "checkbox";
          dRow.append(dChk, document.createTextNode("Drive day / night from local time + sun")); host.appendChild(dRow);
          const modeWrap = document.createElement("label"); modeWrap.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const mode = document.createElement("select"); mode.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          [["follow", "Follow continuously"], ["manual", "Manual sync only"]].forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; mode.appendChild(o); });
          const ivl = document.createElement("input"); ivl.type = "number"; ivl.min = "2"; ivl.value = "10"; ivl.style.cssText = "width:64px;padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          modeWrap.append(document.createTextNode("Mode"), mode, document.createTextNode("every"), ivl, document.createTextNode("min")); host.appendChild(modeWrap);
          const mk = (labelText, ph, listId) => { const w = document.createElement("label"); w.style.cssText = "display:flex; flex-direction:column; gap:2px; font-size:11px; color:#cde;"; const l = document.createElement("span"); l.textContent = labelText; l.style.cssText = "color:#9bb0c8;"; const i = document.createElement("input"); i.placeholder = ph; if (listId) i.setAttribute("list", listId); i.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; w.append(l, i); host.appendChild(w); return i; };
          const wEnt = mk("Weather entity", "weather.forecast_home", "haSkyWList");
          const sunEnt = mk("Sun entity", "sun.sun", "haSkySunList");
          const readout = document.createElement("div"); readout.style.cssText = "font-size:11px; color:#9fe88f; min-height:14px;"; host.appendChild(readout);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const detect = document.createElement("button"); detect.textContent = "\uD83D\uDD0D Detect"; detect.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const save = document.createElement("button"); save.textContent = "\uD83D\uDCBE Save"; save.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const sync = document.createElement("button"); sync.textContent = "\u21BB Sync now"; sync.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          row.append(detect, save, sync, msg); host.appendChild(row);
          try { const c = window.haSky.config(); enChk.checked = !!c.enabled; wChk.checked = c.driveWeather !== false; dChk.checked = !!c.driveDayNight; mode.value = c.mode || "follow"; ivl.value = c.intervalMin || 10; wEnt.value = c.weatherEntity || ""; sunEnt.value = c.sunEntity || ""; } catch {}
          detect.addEventListener("click", async () => {
              msg.textContent = "detecting\u2026"; msg.style.color = "#8b97a8";
              try { const [wR, sR] = await Promise.all([fetch("/ha/states?domain=weather", { cache: "no-store" }), fetch("/ha/states?domain=sun", { cache: "no-store" })]);
                  if (!wR.ok) { msg.textContent = wR.status === 401 ? "401 \u2014 fix the HA token" : "detect failed"; msg.style.color = "#f88"; return; }
                  const fill = (dl, arr) => { dl.innerHTML = ""; (arr || []).forEach(e => { const o = document.createElement("option"); o.value = e.entity_id; o.label = (e.attributes && e.attributes.friendly_name) || ""; dl.appendChild(o); }); };
                  fill(wList, await wR.json()); fill(sunList, sR.ok ? await sR.json() : []);
                  msg.textContent = "\u2713 detected \u2014 use the pulldowns"; msg.style.color = "#9fe88f";
              } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
          const doSave = () => window.haSky.set({ enabled: enChk.checked, driveWeather: wChk.checked, driveDayNight: dChk.checked, mode: mode.value, intervalMin: parseInt(ivl.value, 10) || 10, weatherEntity: wEnt.value.trim() || "weather.forecast_home", sunEntity: sunEnt.value.trim() || "sun.sun" });
          save.addEventListener("click", () => { try { doSave(); msg.textContent = enChk.checked ? "\u2713 saved \u00b7 " + (mode.value === "follow" ? "following" : "manual") : "\u2713 saved \u00b7 disabled"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
          sync.addEventListener("click", async () => { msg.textContent = "syncing\u2026"; msg.style.color = "#8b97a8"; try { doSave(); const r = await window.haSky.syncNow(); if (r && r.ok) { readout.textContent = "HA: " + (r.condition || "?") + (r.weather ? (" \u2192 " + r.weather) : "") + (r.dayNight ? (" \u00b7 " + r.dayNight) : ""); msg.textContent = "\u2713 synced"; msg.style.color = "#9fe88f"; } else { msg.textContent = "sync failed: " + ((r && r.error) || "?"); msg.style.color = "#f88"; } } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
      },
    },
] });

// v1056 — Cast to Display: push a picture/video to an HA display (Google TV /
// Nest Hub / Roku) via media_player.play_media, OR onto the in-world screen wall.
_schema.push({ id: "castDisplay", label: "Cast to Display", icon: "📺", controls: [
    { id: "castCfg", type: "custom", label: "Send a picture or video to a display",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Cast an image or video to a real HA display (Google TV / Nest Hub work best; Roku is limited), or paint it onto the in-world screen wall. URLs must be reachable by the device \u2014 a public URL, or a path starting with <b>/</b> for a file in the engine folder (the bridge serves it over your LAN).';
          host.appendChild(hint);
          const mpList = document.createElement("datalist"); mpList.id = "castMpList"; host.appendChild(mpList);
          const mk = (labelText, ph, listId, tag) => { const w = document.createElement("label"); w.style.cssText = "display:flex; flex-direction:column; gap:2px; font-size:11px; color:#cde;"; const l = document.createElement("span"); l.textContent = labelText; l.style.cssText = "color:#9bb0c8;"; const el = document.createElement(tag || "input"); if (tag !== "select") { el.placeholder = ph; if (listId) el.setAttribute("list", listId); } el.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; w.append(l, el); host.appendChild(w); return el; };
          const where = mk("Where", "", null, "select");
          [["ha", "HA display (cast)"], ["wall", "In-world screen wall"]].forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; where.appendChild(o); });
          const tgt = mk("Target display (media_player)", "media_player.living_room_tv_3", "castMpList");
          const url = mk("Image / video URL or /enginepath", "https://\u2026/pic.jpg  or  /spectator/latest.jpg", null);
          const type = mk("Type", "", null, "select");
          [["image", "Picture"], ["video", "Video"], ["audio", "Audio"]].forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; type.appendChild(o); });
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const detect = document.createElement("button"); detect.textContent = "\uD83D\uDD0D Detect"; detect.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const cast = document.createElement("button"); cast.textContent = "\uD83D\uDCFA Cast"; cast.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const stop = document.createElement("button"); stop.textContent = "\u23F9 Stop"; stop.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          row.append(detect, cast, stop, msg); host.appendChild(row);
          // v1061 — quick-cast a dashboard page (or the live engine view).
          const dashRow = document.createElement("div"); dashRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-top:2px;";
          const dashSel = document.createElement("select"); dashSel.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          [["/solar.html","\u2600 Solar dashboard"],["/agenda.html","\uD83D\uDDD3 Agenda"],["/health.html","\uD83E\uDE7A Bridge health"],["/weather.html","\uD83C\uDF24 Weather"],["/spectator/mjpeg","\uD83D\uDDA5 Live engine view"]].forEach(([v,t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; dashSel.appendChild(o); });
          const dashCast = document.createElement("button"); dashCast.textContent = "\uD83D\uDCFA Cast dashboard"; dashCast.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const dashMsg = document.createElement("span"); dashMsg.style.cssText = "font-size:11px; color:#8b97a8; flex:1;";
          dashRow.append(document.createTextNode("Dashboards:"), dashSel, dashCast, dashMsg); host.appendChild(dashRow);
          dashCast.addEventListener("click", async () => {
              const isLive = dashSel.value.includes("mjpeg");
              if (where.value === "wall") { if (isLive) { window.screenWall.showVideo(dashSel.value); dashMsg.textContent = "\u2713 live view on the wall"; dashMsg.style.color = "#9fe88f"; } else { dashMsg.textContent = "dashboards need a display (not the wall)"; dashMsg.style.color = "#f88"; } return; }
              if (!tgt.value.trim()) { dashMsg.textContent = "pick a display"; dashMsg.style.color = "#f88"; return; }
              dashMsg.textContent = "casting\u2026"; dashMsg.style.color = "#8b97a8";
              try { await fetch("/ha/cast/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: tgt.value.trim() }) });
                  const j = await (await fetch("/ha/cast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: tgt.value.trim(), url: dashSel.value, type: isLive ? "image" : "url" }) })).json();
                  dashMsg.textContent = j.ok ? "\u2713 sent (if blank, open the URL on the TV browser)" : ("failed: " + (j.error || "?")); dashMsg.style.color = j.ok ? "#9fe88f" : "#f88";
              } catch (e) { dashMsg.textContent = "error"; dashMsg.style.color = "#f88"; }
          });
          const syncWhere = () => { const ha = where.value === "ha"; tgt.parentElement.style.display = ha ? "" : "none"; detect.style.display = ha ? "" : "none"; };
          where.addEventListener("change", syncWhere);
          fetch("/ha/cast/config").then(r => r.json()).then(c => { if (c && c.target) tgt.value = c.target; }).catch(() => {}); syncWhere();
          detect.addEventListener("click", async () => {
              msg.textContent = "detecting\u2026"; msg.style.color = "#8b97a8";
              try { const r = await fetch("/ha/states?domain=media_player", { cache: "no-store" }); if (!r.ok) { msg.textContent = r.status === 401 ? "401 \u2014 fix the HA token" : "detect failed"; msg.style.color = "#f88"; return; } const arr = await r.json(); mpList.innerHTML = ""; arr.sort((a, b) => (a.entity_id || "").localeCompare(b.entity_id || "")).forEach(e => { const o = document.createElement("option"); o.value = e.entity_id; o.label = (e.attributes && e.attributes.friendly_name) || ""; mpList.appendChild(o); }); msg.textContent = "\u2713 " + arr.length + " players \u2014 TVs/Nest cast best"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
          cast.addEventListener("click", async () => {
              const u = url.value.trim(); if (!u) { msg.textContent = "enter a URL or /path"; msg.style.color = "#f88"; return; }
              msg.textContent = "sending\u2026"; msg.style.color = "#8b97a8";
              try {
                  if (where.value === "wall") {
                      if (type.value === "video") window.screenWall.showVideo(u); else window.screenWall.showImage(u);
                      msg.textContent = "\u2713 on the screen wall"; msg.style.color = "#9fe88f";
                  } else {
                      await fetch("/ha/cast/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: tgt.value.trim() }) });
                      const j = await (await fetch("/ha/cast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: tgt.value.trim(), url: u, type: type.value }) })).json();
                      msg.textContent = j.ok ? "\u2713 cast to " + tgt.value.trim() : ("failed: " + (j.error || "?")); msg.style.color = j.ok ? "#9fe88f" : "#f88";
                  }
              } catch (e) { msg.textContent = "error: " + e.message; msg.style.color = "#f88"; }
          });
          stop.addEventListener("click", async () => {
              try { if (where.value === "wall") { window.screenWall.stopVideo(); window.screenWall.clear && window.screenWall.clear(); msg.textContent = "stopped"; } else { await fetch("/ha/cast/stop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: tgt.value.trim() }) }); msg.textContent = "stopped"; } msg.style.color = "#8b97a8"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
      },
    },
] });

// v1118 — Speech-to-Text: local Whisper voice loop (mic -> text -> AI -> Piper).
_schema.push({ id: "sttVoice", label: "Speech (STT)", icon: "\uD83C\uDF99", controls: [
    { id: "sttCfg", type: "custom", label: "Talk to the engine (local Whisper)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const mkBtn = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = `padding:6px 12px;background:${bg};color:#cfe;border:1px solid ${bd};border-radius:5px;cursor:pointer;font-size:11px;`; return b; };
          const lbl = (t) => Object.assign(document.createElement("span"), { textContent: t, style: "font-size:11px;color:#9bb0c8;" });
          const mkInput = (ph) => { const i = document.createElement("input"); i.type = "text"; i.autocomplete = "off"; i.placeholder = ph; i.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; return i; };

          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Fully-local speech: mic \u2192 Whisper \u2192 text \u2192 AI \u2192 Piper voice. Run a Whisper server and point this at it. <b>whisper.cpp</b> (no Python): <code>whisper-server.exe -m ggml-large-v3-turbo.bin --port 8080 --convert</code> \u2192 endpoint <code>/inference</code>. Or a <b>faster-whisper</b> / OpenAI-compatible server \u2192 endpoint <code>/v1/audio/transcriptions</code>. Mic capture needs localhost (you\u2019re fine).';
          host.appendChild(hint);

          const urlWrap = document.createElement("label"); urlWrap.style.cssText = "display:flex;flex-direction:column;gap:2px;";
          const urlIn = mkInput("http://127.0.0.1:8080"); urlWrap.append(lbl("Whisper server URL"), urlIn); host.appendChild(urlWrap);
          const epWrap = document.createElement("label"); epWrap.style.cssText = "display:flex;flex-direction:column;gap:2px;";
          const epIn = mkInput("/inference"); epWrap.append(lbl("Transcription endpoint"), epIn); host.appendChild(epWrap);

          const cfgRow = document.createElement("div"); cfgRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const saveBtn = mkBtn("Save", "#2a4d3a", "#4a7d5a"), detectBtn = mkBtn("Detect", "#3a4a6a", "#5a6a8a");
          const cfgMsg = document.createElement("span"); cfgMsg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-width:130px;";
          cfgRow.append(saveBtn, detectBtn, cfgMsg); host.appendChild(cfgRow);

          const provRow = document.createElement("div"); provRow.style.cssText = "display:flex; gap:8px; align-items:center; flex-wrap:wrap;";
          const provSel = document.createElement("select"); provSel.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font-size:11px;";
          for (const [v, t] of [["ollama", "Ollama (local, offline)"], ["hermes", "Hermes Agent (local \u2014 memory+skills+tools)"], ["mlx", "Local MLX server (Apple Silicon)"], ["dory", "NVIDIA Dory (local, offline)"], ["gemini", "Gemini"], ["openai", "OpenAI"], ["claude", "Claude"]]) { const o = document.createElement("option"); o.value = v; o.textContent = t; provSel.appendChild(o); }
          const modelIn = mkInput("llama3.2"); modelIn.style.maxWidth = "150px";
          const provNote = document.createElement("span"); provNote.style.cssText = "font-size:10.5px;color:#7a8290;flex-basis:100%;";
          provRow.append(lbl("AI brain"), provSel, modelIn, provNote); host.appendChild(provRow);
          const syncProv = () => { const p = provSel.value; const local = (p === "ollama" || p === "hermes" || p === "mlx"); if (p === "hermes" && (modelIn.value.trim() === "llama3.2" || !modelIn.value.trim())) modelIn.value = "hermes-agent";
              if (p === "mlx" && (modelIn.value.trim() === "llama3.2" || modelIn.value.trim() === "hermes-agent" || !modelIn.value.trim())) modelIn.value = "default"; modelIn.style.display = local ? "" : "none"; provNote.textContent = p === "ollama" ? "Local LLM \u2014 the whole loop stays offline. Pull a model first: ollama pull llama3.2" : p === "hermes" ? "Local Hermes Agent brain (its memory + skills + tools). Start its gateway with API_SERVER_ENABLED=true; uses the default local key, or set HERMES_API_KEY to match your API_SERVER_KEY." : p === "mlx" ? "Any local OpenAI-compatible server \u2014 great on Apple Silicon (Rapid-MLX / Osaurus / vMLX). Set its base URL in the \u201cLocal MLX\u201d settings tab." : p === "dory" ? "Dory on this machine, nothing leaves it. Start it with Root Utils\\START_DORY.bat (Windows, through WSL2) or tools/dory-serve.sh (Linux)." : "Cloud provider \u2014 uses the API key from the AI settings; the mic + voice stay local."; };
          provSel.addEventListener("change", () => { window.stt?.setProvider?.(provSel.value, modelIn.value.trim() || "llama3.2"); syncProv(); });
          modelIn.addEventListener("change", () => window.stt?.setProvider?.(provSel.value, modelIn.value.trim() || "llama3.2"));
          try { const st = window.stt?.status?.(); if (st) { provSel.value = st.provider || "gemini"; if (st.model) modelIn.value = st.model; } } catch {}
          syncProv();

          const talkRow = document.createElement("div"); talkRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-top:2px;";
          const pttBtn = mkBtn("\uD83C\uDF99 Hold to transcribe", "#3a4a6a", "#5a6a8a");
          const convBtn = mkBtn("\uD83D\uDDE3 Hold to talk to avatar", "#4a2a5a", "#7a4a9a");
          talkRow.append(pttBtn, convBtn); host.appendChild(talkRow);

          const out = document.createElement("div"); out.style.cssText = "font-size:12px; color:#cde; min-height:18px; padding:6px 8px; background:#0c0f14; border:1px solid #1f2630; border-radius:6px; white-space:pre-wrap;"; out.textContent = "\u2014"; host.appendChild(out);

          (async () => { const s = await fetch("/stt/config", { cache: "no-store" }).then(r => r.json()).catch(() => null); if (s && s.ok) { urlIn.value = s.baseUrl || ""; epIn.value = s.endpoint || ""; } })();
          saveBtn.addEventListener("click", async () => { cfgMsg.textContent = "saving\u2026"; cfgMsg.style.color = "#8b97a8"; const j = await (window.stt?.config?.({ baseUrl: urlIn.value.trim(), endpoint: epIn.value.trim() }) || Promise.resolve({})); cfgMsg.textContent = j && j.ok ? "\u2713 saved" : "saved"; cfgMsg.style.color = "#9fe88f"; });
          detectBtn.addEventListener("click", async () => { cfgMsg.textContent = "pinging\u2026"; cfgMsg.style.color = "#8b97a8"; const j = await (window.stt?.detect?.() || Promise.resolve({})); if (j && j.reachable) { cfgMsg.textContent = "\u2713 server reachable"; cfgMsg.style.color = "#9fe88f"; } else { cfgMsg.textContent = "\u2717 " + ((j && j.error) || "not reachable"); cfgMsg.style.color = "#f88"; } });

          const hold = (btn, onUp) => {
              let active = false;
              const down = async (e) => { e.preventDefault(); if (active) return; active = true; btn.style.filter = "brightness(1.4)"; out.textContent = "\uD83C\uDF99 listening\u2026"; await window.stt?.start?.(); };
              const up = async (e) => { if (!active) return; e.preventDefault(); active = false; btn.style.filter = ""; out.textContent = "\u2026transcribing"; const r = await onUp(); out.textContent = (r && (r.reply ? ("you: " + r.transcript + "\navatar: " + r.reply) : (r.ok ? (r.text || "(silence)") : ("\u2717 " + (r.error || "failed"))))) || "\u2014"; };
              btn.addEventListener("mousedown", down); btn.addEventListener("mouseup", up); btn.addEventListener("mouseleave", up);
              btn.addEventListener("touchstart", down, { passive: false }); btn.addEventListener("touchend", up, { passive: false });
          };
          hold(pttBtn, () => window.stt?.stop?.());
          hold(convBtn, () => window.stt?.converseStop?.());

          // v1120 — hands-free wake word
          const wkSep = document.createElement("div"); wkSep.style.cssText = "border-top:1px solid #1f2630; margin-top:6px; padding-top:8px; display:flex; flex-direction:column; gap:7px;";
          const wkHead = document.createElement("div"); wkHead.style.cssText = "font-size:11px; color:#9bb0c8; font-weight:700;"; wkHead.textContent = "Hands-free (wake word)";
          wkSep.appendChild(wkHead);
          const wkHint = document.createElement("div"); wkHint.style.cssText = "color:#7a8290; font-size:10.5px; line-height:1.5;"; wkHint.innerHTML = 'Always-on mic. Say the phrase to trigger \u2014 e.g. \u201C<b>hey engine, what\u2019s the weather</b>\u201D, or just \u201Chey engine\u201D then ask. Suppressed while the avatar replies. Uses the same Whisper server + AI brain above.'; wkSep.appendChild(wkHint);

          const wkRow = document.createElement("label"); wkRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const wkChk = document.createElement("input"); wkChk.type = "checkbox";
          const wkState = document.createElement("span"); wkState.style.cssText = "font-size:11px; color:#8b97a8; margin-left:auto;"; wkState.textContent = "off";
          wkRow.append(wkChk, document.createTextNode("Listen for wake word"), wkState); wkSep.appendChild(wkRow);

          const phWrap = document.createElement("label"); phWrap.style.cssText = "display:flex; flex-direction:column; gap:2px;";
          const phIn = mkInput("hey engine"); phWrap.append(lbl("Wake phrase"), phIn); wkSep.appendChild(phWrap);

          const sensRow = document.createElement("div"); sensRow.style.cssText = "display:flex; gap:8px; align-items:center;";
          const sensIn = document.createElement("input"); sensIn.type = "range"; sensIn.min = "0.004"; sensIn.max = "0.05"; sensIn.step = "0.002"; sensIn.value = "0.014"; sensIn.style.cssText = "width:130px;accent-color:#ffcf6b;";
          sensRow.append(lbl("Mic sensitivity"), sensIn, Object.assign(document.createElement("span"), { textContent: "(lower = more sensitive)", style: "font-size:10px;color:#7a8290;" })); wkSep.appendChild(sensRow);
          host.appendChild(wkSep);

          try { const ws = window.wake?.status?.(); if (ws) { wkChk.checked = ws.on; phIn.value = ws.cfg.phrase; sensIn.value = String(ws.cfg.threshold); wkState.textContent = ws.on ? ws.state : "off"; } } catch {}
          wkChk.addEventListener("change", () => { const r = wkChk.checked ? window.wake?.start?.() : window.wake?.stop?.(); Promise.resolve(r).then(s => { if (s && s.ok === false) { wkChk.checked = false; wkState.textContent = "mic blocked"; } }); });
          phIn.addEventListener("change", () => window.wake?.config?.({ phrase: phIn.value.trim() || "hey engine" }));
          sensIn.addEventListener("input", () => window.wake?.config?.({ threshold: +sensIn.value }));
          window.addEventListener("engine:wakeState", (e) => { const s = e.detail || {}; wkState.textContent = !window.wake?.status?.().on ? "off" : (s.armed ? "armed \u2014 ask now" : s.state); });
      } },
]});

// v1116 — Voice (TTS): surfaces the existing ttsBridge config (SAPI / Piper).
// The Piper backend was built back in v1026 (piper --model voice.onnx -> WAV,
// wired to avatar route D / Discord / HA) but had no UI — this exposes it.
_schema.push({ id: "ttsVoice", label: "Voice (TTS)", icon: "\uD83D\uDDE3", controls: [
    { id: "ttsCfg", type: "custom", label: "Avatar voice engine",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const mkBtn = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = `padding:5px 12px;background:${bg};color:#cfe;border:1px solid ${bd};border-radius:5px;cursor:pointer;font-size:11px;`; return b; };
          const lbl = (t) => Object.assign(document.createElement("span"), { textContent: t, style: "font-size:11px;color:#9bb0c8;" });
          const mkInput = (ph) => { const i = document.createElement("input"); i.type = "text"; i.placeholder = ph; i.autocomplete = "off"; i.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; return i; };

          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'The avatar\u2019s local voice (route D). <b>SAPI</b> is Windows\u2019 built-in voice \u2014 zero install. <b>Piper</b> is rhasspy/piper neural TTS \u2014 much nicer, needs the piper binary + a <code>.onnx</code> voice model. Grab a Windows build from <code>github.com/rhasspy/piper/releases</code> and a voice from <code>github.com/rhasspy/piper-voices</code> (e.g. en_US-lessac-medium), then point the two paths below at them.';
          host.appendChild(hint);

          const engRow = document.createElement("div"); engRow.style.cssText = "display:flex; gap:8px; align-items:center;";
          const engSel = document.createElement("select"); engSel.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font-size:11px;";
          for (const [v, t] of [["sapi", "SAPI (Windows, built-in)"], ["piper", "Piper (neural, local)"]]) { const o = document.createElement("option"); o.value = v; o.textContent = t; engSel.appendChild(o); }
          engRow.append(lbl("Engine"), engSel); host.appendChild(engRow);

          const binWrap = document.createElement("label"); binWrap.style.cssText = "display:flex;flex-direction:column;gap:2px;";
          const binIn = mkInput("piper  (or C:\\\\tools\\\\piper\\\\piper.exe)"); binWrap.append(lbl("Piper binary"), binIn); host.appendChild(binWrap);
          const modWrap = document.createElement("label"); modWrap.style.cssText = "display:flex;flex-direction:column;gap:2px;";
          const modIn = mkInput("C:\\\\voices\\\\en_US-lessac-medium.onnx"); modWrap.append(lbl("Voice model (.onnx)"), modIn); host.appendChild(modWrap);

          const rateRow = document.createElement("div"); rateRow.style.cssText = "display:flex; gap:8px; align-items:center;";
          const rateIn = document.createElement("input"); rateIn.type = "range"; rateIn.min = "-10"; rateIn.max = "10"; rateIn.value = "0"; rateIn.style.cssText = "width:130px;accent-color:#ffcf6b;";
          const rateVal = lbl("0"); rateIn.addEventListener("input", () => rateVal.textContent = rateIn.value);
          rateRow.append(lbl("Rate (SAPI)"), rateIn, rateVal); host.appendChild(rateRow);

          const btnRow = document.createElement("div"); btnRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const saveBtn = mkBtn("Save", "#2a4d3a", "#4a7d5a"), detectBtn = mkBtn("Detect", "#3a4a6a", "#5a6a8a"), testBtn = mkBtn("\uD83D\uDD0A Test", "#3a4a6a", "#5a6a8a");
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-width:130px;";
          btnRow.append(saveBtn, detectBtn, testBtn, msg); host.appendChild(btnRow);

          const getJSON = (p) => fetch(p, { cache: "no-store" }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
          const postJSON = (p, b) => fetch(p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b || {}) }).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));

          (async () => { const s = await getJSON("/tts/status"); if (s && s.ok) { engSel.value = s.engine || "sapi"; binIn.value = s.piperBin || ""; modIn.value = s.piperModel || ""; rateIn.value = String(s.rate || 0); rateVal.textContent = String(s.rate || 0); } })();

          saveBtn.addEventListener("click", async () => { msg.textContent = "saving\u2026"; msg.style.color = "#8b97a8"; const j = await postJSON("/tts/config", { engine: engSel.value, piperBin: binIn.value.trim(), piperModel: modIn.value.trim(), rate: +rateIn.value }); msg.textContent = j && j.ok ? "\u2713 saved (" + j.engine + ")" : "\u2717 " + ((j && j.error) || "failed"); msg.style.color = j && j.ok ? "#9fe88f" : "#f88"; });
          detectBtn.addEventListener("click", async () => { msg.textContent = "detecting\u2026"; msg.style.color = "#8b97a8"; const j = await getJSON("/tts/detect"); if (j && j.ok) { msg.textContent = `SAPI ${j.sapi ? "\u2713" : "\u2717"} \u00B7 Piper ${j.piper ? "\u2713" : "\u2717"}`; msg.style.color = "#cfe"; } else { msg.textContent = "\u2717 " + ((j && j.error) || "no bridge"); msg.style.color = "#f88"; } });
          testBtn.addEventListener("click", async () => {
              msg.textContent = "speaking\u2026"; msg.style.color = "#8b97a8";
              const j = await postJSON("/tts/speak", { text: "Engine voice check. Piper is online.", engine: engSel.value, wav: true });
              if (j && j.ok && (j.wav || j.url)) { try { const a = new Audio(j.wav || j.url); a.play(); msg.textContent = "\u2713 playing"; msg.style.color = "#9fe88f"; } catch { msg.textContent = "rendered (autoplay blocked)"; msg.style.color = "#cfe"; } }
              else if (j && j.ok) { msg.textContent = "\u2713 spoke"; msg.style.color = "#9fe88f"; }
              else { msg.textContent = "\u2717 " + ((j && j.error) || "failed"); msg.style.color = "#f88"; }
          });
      } },
]});

// v1059 — Voice Control: HA Assist -> POST /voice/command -> engine action.
_schema.push({ id: "voiceControl", label: "Voice Control", icon: "🎙", controls: [
    { id: "voiceCtl", type: "custom", label: "Drive the engine by voice (Home Assistant)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Speak to your HA Assist (the Kitchen \u201cDoggy\u201d pipeline) and it drives the engine \u2014 same vocabulary as the Twitch chat commands. HA posts to the bridge endpoint below; setup steps (rest_command + custom sentences) are in <b>HomeAssistant/VOICE_CONTROL.md</b>.';
          host.appendChild(hint);
          const ep = document.createElement("div"); ep.style.cssText = "font-size:11px; color:#9bd6ff; font-family:ui-monospace,monospace;"; ep.textContent = "POST \u2026:8787/voice/command"; host.appendChild(ep);
          fetch("/net/info").then(r => r.json()).then(j => { const ip = (j && j.lanIps && j.lanIps[0]) || (j && j.urls && j.urls[0]); if (ip) ep.textContent = "POST http://" + String(ip).replace(/^https?:\/\//, "").replace(/\/$/, "") + (String(ip).includes(":") ? "" : ":8787") + "/voice/command"; }).catch(() => {});
          const cmds = document.createElement("div"); cmds.style.cssText = "font-size:11px; color:#8b97a8;";
          cmds.innerHTML = 'Commands: <b>rain storm snow mist cloudy blizzard clear</b> \u00b7 <b>clouds</b> [type/off] \u00b7 <b>day night dawn dusk noon morning evening</b> \u00b7 <b>kaiju</b> [off]';
          host.appendChild(cmds);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const sel = document.createElement("select"); sel.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          ["storm","rain","snow","clear","cloudy","night","day","dawn","dusk","noon","kaiju","kaiju off","clouds cumulus","clouds off"].forEach(c => { const o = document.createElement("option"); o.value = c; o.textContent = c; sel.appendChild(o); });
          const send = document.createElement("button"); send.textContent = "\uD83C\uDF99 Test command"; send.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1;";
          row.append(document.createTextNode("Simulate:"), sel, send, msg); host.appendChild(row);
          send.addEventListener("click", async () => {
              const parts = sel.value.split(/\s+/); const command = parts[0]; const args = parts.slice(1).join(" ");
              msg.textContent = "sending\u2026"; msg.style.color = "#8b97a8";
              try { const j = await (await fetch("/voice/command", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command, args }) })).json(); msg.textContent = j.ok ? ("\u2713 sent" + (j.clients != null ? (" \u00b7 " + j.clients + " client(s)") : "")) : ("failed: " + (j.error || "?")); msg.style.color = j.ok ? "#9fe88f" : "#f88"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
      },
    },
] });

// v1060 — Motion & Doorbells: react to HA motion/doorbell events (toast / speak
// the location / spawn a kaiju). The bridge feeds motion over SSE /ha/stream.
_schema.push({ id: "motionEvents", label: "Motion & Doorbells", icon: "🚨", controls: [
    { id: "motionCfg", type: "custom", label: "React to motion / doorbell events",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'When an HA motion or doorbell sensor fires, the engine reacts. (Your Blink/Merkury motions read <i>unavailable</i> until the cameras are online/rooted \u2014 once they report, this lights up automatically.)';
          host.appendChild(hint);
          const enRow = document.createElement("label"); enRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const enChk = document.createElement("input"); enChk.type = "checkbox";
          enRow.append(enChk, document.createTextNode("Enable motion reactions")); host.appendChild(enRow);
          const reactWrap = document.createElement("label"); reactWrap.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const react = document.createElement("select"); react.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          [["toast","Toast only"],["announce","Announce the location (speak)"],["wall","Show the camera on the screen wall"],["kaiju","Spawn a kaiju"],["all","All of the above"]].forEach(([v,t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; react.appendChild(o); });
          reactWrap.append(document.createTextNode("Reaction"), react); host.appendChild(reactWrap);
          const dbRow = document.createElement("label"); dbRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const dbChk = document.createElement("input"); dbChk.type = "checkbox";
          dbRow.append(dbChk, document.createTextNode("Only doorbells (ignore other motion)")); host.appendChild(dbRow);
          const cdWrap = document.createElement("label"); cdWrap.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const cd = document.createElement("input"); cd.type = "number"; cd.min = "2"; cd.value = "20"; cd.style.cssText = "width:64px;padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          cdWrap.append(document.createTextNode("Per-sensor cooldown"), cd, document.createTextNode("sec")); host.appendChild(cdWrap);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const save = document.createElement("button"); save.textContent = "\uD83D\uDCBE Save"; save.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const test = document.createElement("button"); test.textContent = "\uD83C\uDFAC Test"; test.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          row.append(save, test, msg); host.appendChild(row);
          try { const c = window.haMotion.config(); enChk.checked = !!c.enabled; react.value = c.react || "announce"; dbChk.checked = !!c.onlyDoorbell; cd.value = Math.round((c.cooldownMs||20000)/1000); } catch {}
          const doSave = () => window.haMotion.set({ enabled: enChk.checked, react: react.value, onlyDoorbell: dbChk.checked, cooldownMs: (parseInt(cd.value,10)||20)*1000 });
          save.addEventListener("click", () => { try { doSave(); const st = window.haMotion.status(); msg.textContent = "\u2713 saved" + (enChk.checked ? (st.connected ? " \u00b7 listening" : " \u00b7 connecting\u2026") : " \u00b7 disabled"); msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
          test.addEventListener("click", () => { try { doSave(); window.haMotion.test(); msg.textContent = "\u2713 fired test motion"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
      },
    },
] });

// v1060 — Live View: cast the live engine view to a TV. Turns the spectator
// frames into an MJPEG stream (/spectator/mjpeg) any browser/TV can show.
_schema.push({ id: "liveView", label: "Live View", icon: "🖥", controls: [
    { id: "liveViewCfg", type: "custom", label: "Cast the live engine view to a TV",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Start casting frames, then open the stream URL on a TV\u2019s browser (most reliable) or cast it to a Google TV / Nest Hub. The engine must be casting for the stream to have frames.';
          host.appendChild(hint);
          const urlLine = document.createElement("div"); urlLine.style.cssText = "font-size:11px; color:#9bd6ff; font-family:ui-monospace,monospace;"; urlLine.textContent = "\u2026:8787/spectator/mjpeg"; host.appendChild(urlLine);
          let base = "";
          fetch("/net/info").then(r => r.json()).then(j => { const ip = (j && j.lanIps && j.lanIps[0]); if (ip) { base = "http://" + String(ip).replace(/^https?:\/\//,"").replace(/\/$/,"") + (String(ip).includes(":") ? "" : ":8787"); urlLine.textContent = base + "/spectator/mjpeg"; } }).catch(() => {});
          const castRow = document.createElement("div"); castRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const startBtn = document.createElement("button"); startBtn.textContent = "\uD83D\uDCE1 Start casting"; startBtn.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const stopBtn = document.createElement("button"); stopBtn.textContent = "\u23F9 Stop"; stopBtn.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const open = document.createElement("a"); open.textContent = "open stream \u25B8"; open.target = "_blank"; open.rel = "noopener"; open.href = "/spectator/mjpeg"; open.style.cssText = "font-size:11px;color:#9bd6ff;text-decoration:none;";
          const cst = document.createElement("span"); cst.style.cssText = "font-size:11px; color:#8b97a8;";
          castRow.append(startBtn, stopBtn, open, cst); host.appendChild(castRow);
          const tgt = document.createElement("input"); tgt.placeholder = "media_player.living_room_tv_3"; tgt.setAttribute("list", "liveMpList"); tgt.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; host.appendChild(tgt);
          const mpList = document.createElement("datalist"); mpList.id = "liveMpList"; host.appendChild(mpList);
          const row2 = document.createElement("div"); row2.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const detect = document.createElement("button"); detect.textContent = "\uD83D\uDD0D Detect"; detect.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const castTv = document.createElement("button"); castTv.textContent = "\uD83D\uDCFA Cast to TV"; castTv.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          row2.append(detect, castTv, msg); host.appendChild(row2);
          const refresh = () => { try { cst.textContent = spectatorCast && spectatorCast.isRunning && spectatorCast.isRunning() ? "casting" : "idle"; cst.style.color = spectatorCast && spectatorCast.isRunning && spectatorCast.isRunning() ? "#9fe88f" : "#8b97a8"; } catch {} };
          refresh();
          startBtn.addEventListener("click", () => { try { spectatorCast.start({ fps: 6, quality: 0.5 }); cst.textContent = "casting"; cst.style.color = "#9fe88f"; } catch (e) { cst.textContent = "error"; } });
          stopBtn.addEventListener("click", () => { try { spectatorCast.stop(); cst.textContent = "idle"; cst.style.color = "#8b97a8"; } catch {} });
          detect.addEventListener("click", async () => { msg.textContent = "detecting\u2026"; try { const r = await fetch("/ha/states?domain=media_player", { cache: "no-store" }); if (!r.ok) { msg.textContent = r.status === 401 ? "401" : "failed"; msg.style.color = "#f88"; return; } const arr = await r.json(); mpList.innerHTML = ""; arr.sort((a,b)=>(a.entity_id||"").localeCompare(b.entity_id||"")).forEach(e => { const o = document.createElement("option"); o.value = e.entity_id; o.label = (e.attributes&&e.attributes.friendly_name)||""; mpList.appendChild(o); }); msg.textContent = "\u2713 " + arr.length + " players"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
          castTv.addEventListener("click", async () => {
              if (!tgt.value.trim()) { msg.textContent = "pick a display"; msg.style.color = "#f88"; return; }
              msg.textContent = "casting\u2026"; msg.style.color = "#8b97a8";
              try { spectatorCast.start({ fps: 6, quality: 0.5 }); } catch {}
              try { const j = await (await fetch("/ha/cast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: tgt.value.trim(), url: (base || "") + "/spectator/mjpeg", type: "image" }) })).json(); msg.textContent = j.ok ? "\u2713 sent (if blank, open the URL on the TV browser)" : ("failed: " + (j.error || "?")); msg.style.color = j.ok ? "#9fe88f" : "#f88"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; }
          });
      },
    },
] });

// v1062 — Fallout 4 connector (Pip-Boy Companion App protocol). Single-player,
// local, read-only. Enable in-game first: Settings -> Gameplay -> Pip-Boy App
// Enabled = On, then restart the game.
_schema.push({ id: "fallout4", label: "Fallout 4", icon: "☢", controls: [
    { id: "falloutCfg", type: "custom", label: "Live game state from Fallout 4",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Taps the Pip-Boy Companion App protocol on your LAN. <b>First enable it in-game:</b> Settings \u2192 Gameplay \u2192 \u201CPip-Boy App Enabled\u201D \u2192 On, then restart Fallout 4. Host \u201Cauto\u201D auto-discovers; or enter <code>127.0.0.1</code> (game on this PC) or its LAN IP.';
          host.appendChild(hint);
          const enRow = document.createElement("label"); enRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const enChk = document.createElement("input"); enChk.type = "checkbox";
          enRow.append(enChk, document.createTextNode("Enable Fallout 4 connector")); host.appendChild(enRow);
          const adRow = document.createElement("label"); adRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const adChk = document.createElement("input"); adChk.type = "checkbox";
          adRow.append(adChk, document.createTextNode("Auto-detect & connect when Fallout 4 appears on the network")); host.appendChild(adRow);
          const hostWrap = document.createElement("label"); hostWrap.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const hostIn = document.createElement("input"); hostIn.placeholder = "auto"; hostIn.style.cssText = "flex:1;padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          hostWrap.append(document.createTextNode("Host"), hostIn); host.appendChild(hostWrap);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const save = document.createElement("button"); save.textContent = "\uD83D\uDD0C Connect / Save"; save.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const refresh = document.createElement("button"); refresh.textContent = "\u21BB Refresh"; refresh.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          row.append(save, refresh, msg); host.appendChild(row);
          const stat = document.createElement("div"); stat.style.cssText = "font-size:11px; color:#9bd6ff; font-family:ui-monospace,monospace; white-space:pre-wrap; min-height:14px;"; host.appendChild(stat);
          const swatch = document.createElement("div"); swatch.style.cssText = "width:100%; height:6px; border-radius:3px; background:#1a1f28; margin-top:2px;"; host.appendChild(swatch);
          const dash = document.createElement("a"); dash.textContent = "\u2622 Open the Pip-Boy dashboard \u25B8"; dash.href = "/fallout.html"; dash.target = "_blank"; dash.rel = "noopener"; dash.style.cssText = "font-size:11px; color:#2bff88; text-decoration:none; margin-top:2px;"; host.appendChild(dash);
          const rgbRow = document.createElement("label"); rgbRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde; margin-top:4px;";
          const rgbChk = document.createElement("input"); rgbChk.type = "checkbox";
          rgbRow.append(rgbChk, document.createTextNode("Mirror the Pip-Boy effect color to PC RGB (OpenRGB)")); host.appendChild(rgbRow);
          const rgbMsg = document.createElement("span"); rgbMsg.style.cssText = "font-size:10px; color:#7a8290;"; host.appendChild(rgbMsg);
          // v3112 -- same shape, lower stakes: an unreachable /rgb/status left this checkbox reading OFF,
          // which a user reads as "mirroring is disabled" rather than "we could not ask". rgbMsg was already
          // sitting here unused for exactly this.
          (async () => {
              const { loadKnownState } = await import("../ui/knownState.js");
              await loadKnownState("/rgb/status", (st) => {
                  rgbChk.checked = !!(st && st.config && st.config.gameFollow);
              }, { controls: [rgbChk], message: rgbMsg, label: "OpenRGB state" });
          })();
          rgbChk.addEventListener("change", async () => { try { const j = await (await fetch("/rgb/game", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ follow: rgbChk.checked }) })).json(); rgbMsg.textContent = j && j.follow ? "✓ following (preempts solar while linked)" : "✓ off (solar resumes)"; rgbMsg.style.color = "#9fe88f"; } catch (e) { rgbMsg.textContent = "failed"; rgbMsg.style.color = "#f88"; } });
          const paint = (s) => {
              if (!s || s.error) { stat.textContent = "(bridge unreachable)"; return; }
              if (!s.connected) { stat.textContent = s.busy ? "connected to game, but busy (another app is using the Pip-Boy)" : "not connected \u2014 is the game running with the Pip-Boy app enabled?"; return; }
              if (!s.ready) { stat.textContent = "connected to " + (s.host || "?") + " \u2014 waiting for data\u2026"; return; }
              const p = s.player || {}, st = s.status || {};
              const lvl = p.XPLevel != null ? p.XPLevel : p.Level;
              const hp = (p.CurrHP != null && p.MaxHP != null) ? (Math.round(p.CurrHP) + "/" + Math.round(p.MaxHP)) : "?";
              const ap = (p.CurrAP != null && p.MaxAP != null) ? (Math.round(p.CurrAP) + "/" + Math.round(p.MaxAP)) : "?";
              const radio = s.radio && s.radio.active ? (" \u00b7 \uD83D\uDCFB " + s.radio.active) : "";
              const loc = s.locations ? (" \u00b7 " + s.locations.discovered + "/" + s.locations.total + " locs") : "";
              stat.textContent = (p.PlayerName || "Vault Dweller") + "  L" + (lvl != null ? lvl : "?") + "  HP " + hp + "  AP " + ap + radio + loc;
              if (Array.isArray(st.EffectColor) && st.EffectColor.length >= 3) { const c = st.EffectColor.map(x => Math.round(Math.max(0, Math.min(1, x)) * 255)); swatch.style.background = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
          };
          const loadStatus = async () => { try { const st = await window.fallout.status(); enChk.checked = !!st.enabled; adChk.checked = !!st.autoDetect; if (st.host) hostIn.value = (st.host === "auto" ? "" : st.host); } catch {} paint(await window.fallout.state()); };
          loadStatus();
          save.addEventListener("click", async () => { msg.textContent = "saving\u2026"; msg.style.color = "#8b97a8"; try { const j = await window.fallout.setEnabled(enChk.checked, hostIn.value.trim() || "auto", adChk.checked); msg.textContent = j.ok ? (enChk.checked ? "\u2713 enabled" : "\u2713 disabled") : "failed"; msg.style.color = j.ok ? "#9fe88f" : "#f88"; setTimeout(async () => paint(await window.fallout.state()), 1200); } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
          refresh.addEventListener("click", async () => { paint(await window.fallout.state()); });
      },
    },
] });

// v1063 — Starfield connector (SFSE Console API plugin). Read-only polling of
// localhost console commands. Setup on the rig: install SFSE + the "Console API
// and Web Application" plugin, then launch via sfse_loader.exe.
_schema.push({ id: "starfield", label: "Starfield", icon: "🚀", controls: [
    { id: "starfieldCfg", type: "custom", label: "Live game state from Starfield",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Talks to the SFSE <b>Console API</b> plugin (POST /console). <b>Setup on the rig:</b> install SFSE + the \u201CConsole API and Web Application\u201D plugin into <code>Data\\SFSE\\plugins\\</code>, then launch Starfield via <code>sfse_loader.exe</code>. Default endpoint <code>127.0.0.1:55555</code>.';
          host.appendChild(hint);
          const enRow = document.createElement("label"); enRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const enChk = document.createElement("input"); enChk.type = "checkbox";
          enRow.append(enChk, document.createTextNode("Enable Starfield connector")); host.appendChild(enRow);
          // v1129 — auto-detect the game and switch into Starfield mode on its own
          const awRow = document.createElement("label"); awRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const awChk = document.createElement("input"); awChk.type = "checkbox";
          try { awChk.checked = window.starfield?.autoWatchOn?.() || false; } catch {}
          awChk.addEventListener("change", () => { try { window.starfield?.setAutoWatch?.(awChk.checked); } catch {} });
          awRow.append(awChk, document.createTextNode("Auto-switch into Starfield mode when the game launches")); host.appendChild(awRow);
          const hpRow = document.createElement("div"); hpRow.style.cssText = "display:flex; gap:6px; align-items:center; font-size:11px; color:#cde;";
          const hostIn = document.createElement("input"); hostIn.placeholder = "127.0.0.1"; hostIn.style.cssText = "flex:1;padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const portIn = document.createElement("input"); portIn.type = "number"; portIn.placeholder = "55555"; portIn.style.cssText = "width:84px;padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          hpRow.append(document.createTextNode("Host"), hostIn, document.createTextNode("Port"), portIn); host.appendChild(hpRow);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const save = document.createElement("button"); save.textContent = "\uD83D\uDD0C Connect / Save"; save.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const refresh = document.createElement("button"); refresh.textContent = "\u21BB Refresh"; refresh.style.cssText = "padding:4px 12px;background:#3a4a6a;color:#cde;border:1px solid #5a6a8a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          row.append(save, refresh, msg); host.appendChild(row);
          const stat = document.createElement("div"); stat.style.cssText = "font-size:11px; color:#9bd6ff; font-family:ui-monospace,monospace; white-space:pre-wrap; min-height:14px;"; host.appendChild(stat);
          const paint = (s) => {
              if (!s || s.error && !s.connected) { stat.textContent = s && s.error ? ("(" + s.error + ")") : "(bridge unreachable)"; return; }
              if (!s.connected) { stat.textContent = "not connected \u2014 is Starfield running via sfse_loader with the Console API plugin?"; return; }
              if (!s.ready) { stat.textContent = "connected to " + s.host + ":" + s.port + " \u2014 waiting for data\u2026"; return; }
              const p = s.player || {};
              const hp = p.health != null ? Math.round(p.health) : "?";
              const o2 = p.o2 != null ? (Math.round(p.o2) + "%") : "?";
              const lvl = p.level != null ? p.level : "?";
              const pos = p.pos ? (" \u00b7 @(" + [p.pos.x, p.pos.y, p.pos.z].map(n => n != null ? Math.round(n) : "?").join(", ") + ")") : "";
              stat.textContent = "Level " + lvl + "  HP " + hp + "  O\u2082 " + o2 + pos;
          };
          const loadStatus = async () => { try { const st = await window.starfield.status(); enChk.checked = !!st.enabled; if (st.host) hostIn.value = st.host; if (st.port) portIn.value = st.port; } catch {} paint(await window.starfield.state()); };
          loadStatus();
          save.addEventListener("click", async () => { msg.textContent = "saving\u2026"; msg.style.color = "#8b97a8"; try { const j = await window.starfield.setEnabled(enChk.checked, hostIn.value.trim() || "127.0.0.1", parseInt(portIn.value, 10) || 55555); msg.textContent = j.ok ? (enChk.checked ? "\u2713 enabled" : "\u2713 disabled") : "failed"; msg.style.color = j.ok ? "#9fe88f" : "#f88"; setTimeout(async () => paint(await window.starfield.state()), 1500); } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
          refresh.addEventListener("click", async () => { paint(await window.starfield.state()); });
      },
    },
] });

// v1065 — Game HUD & display theme. Auto-show player vitals on the avatar HUD when
// a game connector (Fallout 4 / Starfield) has data, and optionally green-theme the
// in-engine view (Pip-Boy CRT). The green filter affects the local on-screen render
// only (the spectator/mirror capture stays untinted).
// v1112 — Effects tab: direct bloom + CRT control, independent of the perf preset.
_schema.push({ id: "effects", label: "Effects (bloom / CRT)", icon: "\u2728", controls: [
    { id: "bloomOn", label: "Bloom glow", hint: "Soft glow on bright/emissive surfaces (sun, lava, markers). NOTE: the 'Auto' quality preset can switch this off to hold FPS \u2014 pick a fixed preset (Settings \u2192 Performance) to keep it on.", type: "toggle",
      get: () => { try { return main.bloomPass ? main.bloomPass._enabled !== false : (localStorage.getItem("voxelengine.bloom.on") !== "0"); } catch { return true; } },
      set: (v) => { try { if (main.bloomPass) main.bloomPass._enabled = !!v; localStorage.setItem("voxelengine.bloom.on", v ? "1" : "0"); } catch {} window.kpop?.info?.("Bloom", v ? "on" : "off"); } },
    { id: "bloomIntensity", label: "Bloom intensity", hint: "Overall glow strength", type: "slider", min: 0, max: 2, step: 0.05,
      get: () => { try { return main.bloomPass ? main.bloomPass.intensity : 0.7; } catch { return 0.7; } },
      set: (v) => { try { if (main.bloomPass) main.bloomPass.intensity = v; localStorage.setItem("voxelengine.bloom.intensity", String(v)); } catch {} } },
    { id: "bloomThreshold", label: "Bloom threshold", hint: "Lower = more surfaces glow; higher = only the brightest pixels", type: "slider", min: 0, max: 1, step: 0.05,
      get: () => { try { return main.bloomPass ? main.bloomPass.threshold : 0.55; } catch { return 0.55; } },
      set: (v) => { try { if (main.bloomPass) main.bloomPass.threshold = v; localStorage.setItem("voxelengine.bloom.threshold", String(v)); } catch {} } },
    { id: "crtOn", label: "CRT / phosphor pass", hint: "Scanlines + barrel curve + phosphor tint (follows the in-game effect color). Opt-in.", type: "toggle",
      get: () => { try { return !!(window.phosphor && window.phosphor.status && window.phosphor.status().enabled); } catch { return false; } },
      set: (v) => { try { window.phosphor && window.phosphor.set(!!v); } catch {} } },
]});

// v1444 — merged "Weather Radar / Aircraft (ADS-B)" section. Both feature groups
// live here. The on/off toggles are ALLOW flags (default on): being allowed never
// auto-runs on boot — radar/aircraft/weather-sync only activate when an app calls
// for them AND a location is available (no unsolicited geolocation / network pulls).
_schema.push({ id: "airspace", label: "Weather Radar / Aircraft (ADS-B)", icon: "\u25C9", controls: [
    // ---- Weather Radar ----
    { id: "radarOn", label: "Show NEXRAD radar", hint: "NOAA NEXRAD base reflectivity over your area (Iowa Mesonet WMS), as a draggable scope with range rings + auto-refresh. ON = allowed (default); it shows when an app needs it or you toggle it, and only if a location is available (Real Terrain or geolocation). Never fetches on boot just for being on.", type: "toggle",
      get: () => { try { return !!(window.radar && window.radar.status().allow); } catch { return true; } },
      set: (v) => { try { window.radar.setAllow(!!v); if (v) window.radar.request(); } catch {} } },
    { id: "radarRange", label: "Range (\u00B0)", hint: "Half-width of the radar box in degrees (~69 mi per degree)", type: "slider", min: 0.4, max: 3, step: 0.1,
      get: () => { try { return window.radar.status().cfg.rangeDeg; } catch { return 1.1; } },
      set: (v) => { try { window.radar.config({ rangeDeg: v }); } catch {} } },
    { id: "radarWeatherSync", label: "Real weather \u2192 world", hint: "Pin the in-world weather (rain / snow / storm) to live conditions at your location, from Open-Meteo. ON = allowed (default); applies when an app asks or you toggle it, only if a location is available. Uncheck to release.", type: "toggle",
      get: () => { try { return !!(window.radar && window.radar.status().syncAllow); } catch { return true; } },
      set: (v) => { try { window.radar.setSyncAllow(!!v); if (v) window.radar.requestSync(); } catch {} } },
    // ---- Aircraft (ADS-B) ----
    { id: "adsbOn", label: "Show live aircraft", hint: "Real planes near your location (or the loaded Real Terrain centre) over the world, from adsb.lol. ON = allowed (default); loads when an app needs it or you toggle it, and only with the bridge online + a location. Never fetches on boot just for being on.", type: "toggle",
      get: () => { try { return !!(window.adsb && window.adsb.status().allow); } catch { return true; } },
      set: (v) => { try { window.adsb.setAllow(!!v); if (v) window.adsb.request(); } catch {} } },
    { id: "adsbDist", label: "Range (nm)", hint: "How far out to pull aircraft (nautical miles)", type: "slider", min: 10, max: 120, step: 5,
      get: () => { try { return window.adsb.status().cfg.distNm; } catch { return 40; } },
      set: (v) => { try { window.adsb.config({ distNm: v }); } catch {} } },
    { id: "adsbScale", label: "Map scale (vox/km)", hint: "Higher spreads planes wider over the world; lower pulls local airspace in tighter", type: "slider", min: 2, max: 20, step: 1,
      get: () => { try { return window.adsb.status().cfg.voxPerKm; } catch { return 6; } },
      set: (v) => { try { window.adsb.config({ voxPerKm: v }); } catch {} } },
    { id: "adsbAlt", label: "Altitude scale (vox/1000ft)", hint: "How high cruising traffic sits above the terrain", type: "slider", min: 1, max: 12, step: 1,
      get: () => { try { return window.adsb.status().cfg.voxPer1000ft; } catch { return 4; } },
      set: (v) => { try { window.adsb.config({ voxPer1000ft: v }); } catch {} } },
    { id: "adsbModels3D", label: "Show plane models (3D)", hint: "Render live aircraft as 3D models in the world view (procedural jet / airliner / turboprop / prop / heli by default; assign your own .glb per type below). Off = name labels only.", type: "toggle",
      get: () => { try { return !!(window.adsb && window.adsb.status().models3D); } catch { return true; } },
      set: (v) => { try { window.adsb.setModels3D(!!v); } catch {} } },
    { id: "planeModels", type: "custom", label: "Plane models by type (.glb)",
      render: (host) => {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const note = document.createElement("div"); note.style.cssText = "color:#7a8290; font-size:11px;";
          note.innerHTML = "Assign a library model per aircraft type \u2014 a sci-fi jet for jets, a biplane for props, a UFO for unknown\u2026 Leave on <b>(procedural)</b> for the built-in silhouette.";
          host.appendChild(note);
          const classes = (window.planeMesh && window.planeMesh.CLASSES) || ["airliner", "jet", "turboprop", "prop", "heli", "unknown"];
          const cur = (window.planeMesh && window.planeMesh.models && window.planeMesh.models()) || {};
          const buildRows = (assets) => {
              for (const cls of classes) {
                  const row = document.createElement("label"); row.style.cssText = "display:flex; align-items:center; gap:8px; font-size:11px; color:#9bb0c8;";
                  const lab = document.createElement("span"); lab.textContent = cls; lab.style.cssText = "width:78px; text-transform:capitalize;";
                  const sel = document.createElement("select"); sel.style.cssText = "flex:1; min-width:0; background:#0a0e14; color:#cde; border:1px solid #456; border-radius:5px; padding:4px;";
                  const o0 = document.createElement("option"); o0.value = ""; o0.textContent = "(procedural)"; sel.appendChild(o0);
                  for (const a of assets) { const id = a.id || a.assetId; if (!id) continue; const o = document.createElement("option"); o.value = id; o.textContent = a.name || (a.meta && a.meta.name) || id; if (cur[cls] && cur[cls].glb === id) o.selected = true; sel.appendChild(o); }
                  sel.onchange = () => { try { window.planeMesh && window.planeMesh.setModel(cls, sel.value || null); } catch {} };
                  row.appendChild(lab); row.appendChild(sel); host.appendChild(row);
              }
          };
          // v1515 — options come from BOTH the curated asset library AND the
          // GPU_Assets folder (the user's dropped .glb, also served from an
          // external assets dir). Folder drops used to be invisible here even
          // though the viewers list them; now they're selectable per type.
          (async () => {
              const out = []; const seen = new Set();
              const push = (id, name, isPlane) => { if (!id || seen.has(id)) return; seen.add(id); out.push({ id, name: (isPlane ? "\u2708 " : "") + (name || id), plane: !!isPlane }); };
              try {
                  const fr = await fetch("/GPU_Assets/list", { cache: "no-store" }).then(r => r.json());
                  if (fr && fr.ok && Array.isArray(fr.files)) for (const fn of fr.files) push("/GPU_Assets/" + fn, fn);
              } catch {}
              try {
                  const r = await Promise.resolve(window.assetLibrary && window.assetLibrary.list && window.assetLibrary.list({ type: "mesh" }));
                  let a = Array.isArray(r) ? r : (r && (r.items || r.assets)) || [];
                  a = a.filter(x => !x.meta || !x.meta.type || x.meta.type === "mesh");
                  for (const x of a) push(x.id || x.assetId, x.name || (x.meta && x.meta.name), Array.isArray(x.tags) && x.tags.includes("plane"));   // v1525 — role read: flag "plane"-tagged (Roles matrix)
              } catch {}
              out.sort((p, q) => (q.plane ? 1 : 0) - (p.plane ? 1 : 0));   // v1525 — plane-tagged to the top of each type picker
              buildRows(out);
          })();
      } },
]});
// v1115 — WLED reactive lighting. No-ops until an IP is saved.
_schema.push({ id: "wled", label: "WLED Lights", icon: "\uD83D\uDCA1", controls: [
    { id: "wledCfg", type: "custom", label: "Addressable RGB (WLED over WiFi)",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:7px;";
          const mkBtn = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = `padding:5px 12px;background:${bg};color:#cfe;border:1px solid ${bd};border-radius:5px;cursor:pointer;font-size:11px;`; return b; };
          const hexToRgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return [255, 255, 255]; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Drive a <b>WLED</b> strip/controller over your LAN. Enter its IP, Save, then Identify. Turn on "React to engine events" to flash red on kaiju attacks, pulse green on defeats, gold on level-ups, and tint to the weather. No device yet? It ships ready \u2014 add the IP whenever.';
          host.appendChild(hint);

          const ipWrap = document.createElement("label"); ipWrap.style.cssText = "display:flex; flex-direction:column; gap:2px; font-size:11px; color:#9bb0c8;";
          const ipIn = document.createElement("input"); ipIn.type = "text"; ipIn.placeholder = "192.168.11.50"; ipIn.autocomplete = "off";
          ipIn.style.cssText = "width:100%;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          ipWrap.append(Object.assign(document.createElement("span"), { textContent: "WLED device IP" }), ipIn); host.appendChild(ipWrap);

          const row1 = document.createElement("div"); row1.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const saveBtn = mkBtn("Save", "#2a4d3a", "#4a7d5a"), idBtn = mkBtn("\uD83D\uDD0D Identify", "#3a4a6a", "#5a6a8a"), onBtn = mkBtn("On", "#3a4a6a", "#5a6a8a"), offBtn = mkBtn("Off", "#3a4a6a", "#5a6a8a");
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-width:130px;";
          row1.append(saveBtn, idBtn, onBtn, offBtn, msg); host.appendChild(row1);

          const row2 = document.createElement("div"); row2.style.cssText = "display:flex; gap:8px; align-items:center; flex-wrap:wrap;";
          const colorIn = document.createElement("input"); colorIn.type = "color"; colorIn.value = "#ff8040"; colorIn.style.cssText = "width:40px;height:26px;border:none;background:none;cursor:pointer;";
          const briIn = document.createElement("input"); briIn.type = "range"; briIn.min = "1"; briIn.max = "255"; briIn.value = "160"; briIn.style.cssText = "width:120px;accent-color:#ffcf6b;";
          row2.append(document.createTextNode("Color"), colorIn, document.createTextNode("Bright"), briIn); host.appendChild(row2);

          const reactRow = document.createElement("label"); reactRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const reactChk = document.createElement("input"); reactChk.type = "checkbox";
          reactRow.append(reactChk, document.createTextNode("React to engine events (kaiju flash / defeat pulse / weather tint)")); host.appendChild(reactRow);

          (async () => { try { const c = await window.wled.getConfig(); if (c && c.ip) ipIn.value = c.ip; const st = window.wled.status && window.wled.status(); if (st) reactChk.checked = !!st.react; } catch {} })();
          saveBtn.addEventListener("click", async () => { msg.textContent = "saving\u2026"; msg.style.color = "#8b97a8"; const j = await window.wled.config({ ip: ipIn.value.trim() }); msg.textContent = j && j.hasDevice ? "\u2713 saved" : "saved (no IP)"; msg.style.color = "#9fe88f"; });
          idBtn.addEventListener("click", async () => { msg.textContent = "pinging\u2026"; msg.style.color = "#8b97a8"; const j = await window.wled.info(); if (j && j.ok) { msg.textContent = `\u2713 ${j.name || "WLED"} \u00B7 ${j.leds || "?"} LEDs \u00B7 v${j.ver || "?"}`; msg.style.color = "#9fe88f"; window.wled.color(hexToRgb(colorIn.value), +briIn.value); } else { msg.textContent = "\u2717 " + ((j && j.error) || "no device"); msg.style.color = "#f88"; } });
          onBtn.addEventListener("click", () => window.wled.power(true));
          offBtn.addEventListener("click", () => window.wled.power(false));
          colorIn.addEventListener("input", () => window.wled.color(hexToRgb(colorIn.value), +briIn.value));
          briIn.addEventListener("input", () => window.wled.color(hexToRgb(colorIn.value), +briIn.value));
          reactChk.addEventListener("change", () => window.wled.react(reactChk.checked));
      } },
]});

_schema.push({ id: "gameHudTheme", label: "Game HUD & Theme", icon: "🎮", controls: [
    { id: "gameHudCfg", type: "custom", label: "Player vitals on the avatar + Pip-Boy theme",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'When Fallout&nbsp;4 or Starfield is linked and sending data, show HP/AP (or HP/O\u2082) on the avatar HUD (pinned to the demo-chrome, so it rides along wherever the avatar panel appears). The Pip-Boy theme green-tints the in-engine view.';
          host.appendChild(hint);
          const mk = (label, key, opts) => {
              const wrap = document.createElement("label"); wrap.style.cssText = "display:flex; gap:10px; align-items:center; font-size:12px; color:#cde;";
              const sel = document.createElement("select"); sel.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
              opts.forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); });
              wrap.append(document.createTextNode(label), sel); host.appendChild(wrap);
              sel.dataset.key = key; return sel;
          };
          const hudSel = mk("Avatar HUD", "hud", [["auto", "Auto (show when a game is linked)"], ["on", "Always on"], ["off", "Off"]]);
          const themeSel = mk("Pip-Boy theme", "theme", [["auto", "Auto (green when Fallout 4 linked)"], ["on", "Always green"], ["off", "Off"]]);
          const avatarSel = mk("Avatar display", "avatar", [["auto", "Auto (game mode when linked: Fallout green / Starfield blue)"], ["on", "Game mode always"], ["off", "Normal"]]);
          const castRow = document.createElement("label"); castRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde;";
          const castChk = document.createElement("input"); castChk.type = "checkbox";
          try { castChk.checked = localStorage.getItem("voxelengine.castGreen") !== "0"; } catch { castChk.checked = true; }
          castRow.append(castChk, document.createTextNode("Also tint the cast / mirror green (bakes into spectator + Discord + phone)")); host.appendChild(castRow);
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;"; host.appendChild(msg);
          castChk.addEventListener("change", () => { try { localStorage.setItem("voxelengine.castGreen", castChk.checked ? "1" : "0"); msg.textContent = "\u2713 saved"; msg.style.color = "#9fe88f"; } catch {} });
          const phRow = document.createElement("label"); phRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#cde; margin-top:2px;";
          const phChk = document.createElement("input"); phChk.type = "checkbox";
          phRow.append(phChk, document.createTextNode("GL phosphor pass \u2014 real CRT (barrel, scanlines, glow; tint follows the in-game color)")); host.appendChild(phRow);
          const phNote = document.createElement("div"); phNote.style.cssText = "font-size:10px; color:#7a8290;"; host.appendChild(phNote);
          try { const ps = window.phosphor && window.phosphor.status(); phChk.checked = !!(ps && ps.enabled); if (ps && !ps.ok) { phChk.disabled = true; phNote.textContent = "(unavailable on this GPU \u2014 shader failed to compile)"; } } catch {}
          phChk.addEventListener("change", () => { try { const r = window.phosphor.set(phChk.checked); if (!r || !r.ok) { phChk.checked = false; phNote.textContent = (r && r.error) || "unavailable"; phNote.style.color = "#f88"; } else { phNote.textContent = phChk.checked ? "\u2713 CRT pass on (replaces the CSS filter)" : "off"; phNote.style.color = "#7a8290"; } } catch (e) {} });
          // v1084 — live CRT tuning sliders (persist to localStorage; applied on load).
          const phWrap = document.createElement("div"); phWrap.style.cssText = "display:flex; flex-direction:column; gap:3px; margin:2px 0 2px 22px;";
          const PKEY = "voxelengine.phosphor";
          const savedPh = (() => { try { return JSON.parse(localStorage.getItem(PKEY) || "{}") || {}; } catch { return {}; } })();
          const persistPh = (k, v) => { try { const cur = JSON.parse(localStorage.getItem(PKEY) || "{}") || {}; cur[k] = v; localStorage.setItem(PKEY, JSON.stringify(cur)); } catch {} };
          const phStatus = (window.phosphor && window.phosphor.status && window.phosphor.status()) || {};
          const SLIDERS = [["tintAmt", "Tint", 0, 1, 0.01], ["scan", "Scanlines", 0, 0.6, 0.01], ["barrel", "Curvature", 0, 0.3, 0.005], ["aberration", "Aberration", 0, 4, 0.1], ["vignette", "Vignette", 0, 1.2, 0.02], ["bloom", "Glow", 0, 0.5, 0.01]];
          SLIDERS.forEach(([key, label, mn, mx, st]) => {
              const row = document.createElement("label"); row.style.cssText = "display:flex; gap:8px; align-items:center; font-size:10px; color:#9bb;";
              const nm = document.createElement("span"); nm.textContent = label; nm.style.cssText = "width:74px;";
              const rng = document.createElement("input"); rng.type = "range"; rng.min = mn; rng.max = mx; rng.step = st; rng.style.cssText = "flex:1;";
              const val = (savedPh[key] != null) ? savedPh[key] : (phStatus[key] != null ? phStatus[key] : mn);
              rng.value = val;
              const out = document.createElement("span"); out.style.cssText = "width:34px; text-align:right; font-family:ui-monospace,monospace; color:#7a8290;"; out.textContent = (+val).toFixed(2);
              rng.addEventListener("input", () => { const v = parseFloat(rng.value); out.textContent = v.toFixed(2); try { window.phosphor.config({ [key]: v }); } catch {} persistPh(key, v); });
              row.append(nm, rng, out); phWrap.appendChild(row);
          });
          host.appendChild(phWrap);
          try { const c = window.gameHud.config(); hudSel.value = c.hud || "auto"; themeSel.value = c.theme || "auto"; avatarSel.value = c.avatar || "auto"; } catch {}
          const apply = () => { try { window.gameHud.set({ hud: hudSel.value, theme: themeSel.value, avatar: avatarSel.value }); msg.textContent = "\u2713 saved"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } };
          hudSel.addEventListener("change", apply); themeSel.addEventListener("change", apply); avatarSel.addEventListener("change", apply);
      },
    },
] });

// v1070 — Processes & Commands: an allow-list of programs the engine can start /
// stop / restart / send input to (from here, or by voice/Twitch: "start <name>",
// "stop <name>", "restart <name>"). Drive Starfield's console too: "starfield <cmd>".
_schema.push({ id: "processes", label: "Processes & Commands", icon: "⚙", controls: [
    { id: "procGate", type: "custom", label: "Safety gate",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Master switch for running programs. While <b>off</b>, nothing can be started/stopped/restarted (you can still edit the list). Set an optional <b>PIN</b> to require it for every start/stop/restart and for editing the list (it\\u2019s sent automatically from this device and on voice/Twitch commands).';
          host.appendChild(hint);
          const enRow = document.createElement("label"); enRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const enChk = document.createElement("input"); enChk.type = "checkbox";
          enRow.append(enChk, document.createTextNode("Process control enabled")); host.appendChild(enRow);
          const pinRow = document.createElement("div"); pinRow.style.cssText = "display:flex; gap:6px; align-items:center; flex-wrap:wrap;";
          const pinIn = document.createElement("input"); pinIn.type = "password"; pinIn.placeholder = "PIN (blank = none)"; pinIn.style.cssText = "width:140px;padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          const curIn = document.createElement("input"); curIn.type = "password"; curIn.placeholder = "current PIN (if set)"; curIn.style.cssText = "width:140px;padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace; display:none;";
          const save = document.createElement("button"); save.textContent = "Save"; save.style.cssText = "padding:4px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:5px;cursor:pointer;font-size:11px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex:1; min-height:14px;";
          pinRow.append(pinIn, curIn, save, msg); host.appendChild(pinRow);
          // v3112 -- A FAILED LOAD USED TO READ AS "THE GATE IS OFF", AND SAVE WROTE THAT BACK.
          // The catch was empty, so an unreachable /proc/gate left enChk at its unchecked default -- which is
          // indistinguishable from the server having said the gate IS disabled. The Save handler below sends
          // { enabled: enChk.checked }, so a user who could not reach the server and pressed Save WOULD HAVE
          // TURNED THE PIN GATE OFF WITHOUT EVER CHOOSING TO. v3093 settled this for the avatar -- a lost
          // bridge reads UNKNOWN, not idle -- and this control never got the same treatment.
          // v3113 -- v3112 wrote this guard out by hand HERE and again for the OpenRGB mirror below, which made
          // two copies of one judgement before the ink was dry. ui/knownState.js is the single owner now, and
          // the census says it is needed: 45 controls in this tree ROUND-TRIP (loaded from the server and read
          // back into a request body), of which these two were the only guarded ones.
          // The import lives INSIDE the async functions: this enclosing scope is synchronous, and a top-level
          // `await import` here is a SyntaxError that tools/check.mjs catches -- which it did, before shipping.
          let gateKnown = false;
          const load = async () => {
              const { loadKnownState } = await import("../ui/knownState.js");
              gateKnown = await loadKnownState("/proc/gate", (j) => {
                  if (!j || !j.gate) throw new Error("no gate in reply");
                  enChk.checked = !!j.gate.enabled;
                  curIn.style.display = j.gate.hasPin ? "" : "none";
                  pinIn.placeholder = j.gate.hasPin ? "new PIN (blank clears)" : "PIN (blank = none)";
              }, { controls: [enChk], save, message: msg, label: "gate state" });
          };
          load();
          save.addEventListener("click", async () => {
              // v3113 -- REFUSE RATHER THAN WRITE A DEFAULT, through the shared rule. If the load never
            // succeeded, enChk holds a browser default and not the user's intent, and sending it would
            // silently disable the gate. The disabled button is the courtesy; this is the rule.
            const { saveAllowed } = await import("../ui/knownState.js");
            if (!saveAllowed(gateKnown, msg, "gate state")) return;
            const body = { enabled: enChk.checked };
              if (pinIn.value !== "" || curIn.style.display !== "none") { body.pin = pinIn.value; body.currentPin = curIn.value; }
              const j = await (await fetch("/proc/gate", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(body) })).json();
              if (j.ok) { try { if (body.pin !== undefined) localStorage.setItem("voxelengine.procPin", body.pin || ""); } catch {} msg.textContent = "\u2713 saved"; msg.style.color = "#9fe88f"; pinIn.value = ""; curIn.value = ""; load(); }
              else { msg.textContent = j.error || "failed"; msg.style.color = "#f88"; }
          });
          enChk.addEventListener("change", () => { /* require Save to apply (PIN may be needed) */ });
      },
    },
    { id: "procCfg", type: "custom", label: "Programs the engine can run",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Define programs, then start/stop/restart them here \\u2014 or by voice / Twitch chat: <code>start &lt;name&gt;</code>, <code>stop &lt;name&gt;</code>, <code>restart &lt;name&gt;</code>. Also <code>starfield &lt;console command&gt;</code> drives the game. Only programs you list run (never a raw command from the network). Needs the master switch on (above).';
          host.appendChild(hint);
          const listWrap = document.createElement("div"); listWrap.style.cssText = "display:flex; flex-direction:column; gap:6px;"; host.appendChild(listWrap);
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;"; host.appendChild(msg);
          let procs = [];
          const PIN = () => (localStorage.getItem("voxelengine.procPin") || "");
          const H = () => ({ "Content-Type": "application/json", "x-proc-pin": PIN() });
          const btn = (txt, col) => { const b = document.createElement("button"); b.textContent = txt; b.style.cssText = "padding:3px 9px;background:#16202c;color:" + (col||"#cde") + ";border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:11px;"; return b; };
          const postCfg = async () => { const j = await (await fetch("/proc/config", { method:"POST", headers: H(), body: JSON.stringify({ processes: procs.map(p=>({ id:p.id, label:p.label, cmd:p.cmd, args:p.args, cwd:p.cwd, autoRestart:p.autoRestart })) }) })).json(); if (j && j.processes) procs = j.processes; else if (!j.ok) { msg.textContent = j.error || "failed"; msg.style.color = "#f88"; } return j; };
          async function refresh() { try { const j = await (await fetch("/proc/list", { cache:"no-store" })).json(); procs = (j && j.processes) || []; } catch { msg.textContent = "(bridge offline)"; return; } render(); }
          function render() {
              listWrap.innerHTML = "";
              if (!procs.length) { const e = document.createElement("div"); e.style.cssText = "font-size:11px;color:#7a8290;"; e.textContent = "No programs yet \u2014 add one below."; listWrap.appendChild(e); }
              procs.forEach(p => {
                  const row = document.createElement("div"); row.style.cssText = "border:1px solid #23303f;border-radius:8px;padding:7px 9px;background:#0e131b;display:flex;flex-direction:column;gap:5px;";
                  const top = document.createElement("div"); top.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;";
                  const dot = document.createElement("span"); dot.textContent = p.running ? "\u25CF" : "\u25CB"; dot.style.color = p.running ? "#9fe88f" : "#6b7686";
                  const name = document.createElement("b"); name.textContent = p.label; name.style.cssText = "font-size:12px;color:#cde;";
                  const meta = document.createElement("span"); meta.style.cssText = "font-size:10px;color:#7a8290;font-family:ui-monospace,monospace;"; meta.textContent = (p.running ? ("pid " + p.pid) : (p.lastCode!=null ? ("exited " + p.lastCode) : "idle")) + " \u00b7 " + p.cmd + (p.args&&p.args.length?(" " + p.args.join(" ")):"");
                  top.append(dot, name, meta); row.appendChild(top);
                  const acts = document.createElement("div"); acts.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;align-items:center;";
                  const bStart = btn("\u25B6 Start", "#9fe88f"), bStop = btn("\u23F9 Stop", "#ffb4b4"), bRestart = btn("\u21BB Restart"), bDel = btn("\u2715", "#f88");
                  const auto = document.createElement("label"); auto.style.cssText="font-size:10px;color:#8b97a8;display:flex;gap:4px;align-items:center;"; const ac=document.createElement("input"); ac.type="checkbox"; ac.checked=!!p.autoRestart; auto.append(ac, document.createTextNode("auto-restart"));
                  const act = async (url) => { msg.textContent="\u2026"; const j=await (await fetch(url,{method:"POST",headers:H(),body:JSON.stringify({id:p.id})})).json(); msg.textContent=j.ok?"\u2713":(j.error||"failed"); msg.style.color=j.ok?"#9fe88f":"#f88"; setTimeout(refresh,800); };
                  bStart.onclick = () => act("/proc/start"); bStop.onclick = () => act("/proc/stop"); bRestart.onclick = () => act("/proc/restart");
                  bDel.onclick = async () => { procs = procs.filter(x=>x.id!==p.id); const j = await postCfg(); if (j.ok!==false) { msg.textContent="\u2713 removed"; msg.style.color="#9fe88f"; } render(); };
                  ac.onchange = async () => { p.autoRestart = ac.checked; await postCfg(); };
                  acts.append(bStart, bStop, bRestart, auto, bDel); row.appendChild(acts);
                  const sendRow = document.createElement("div"); sendRow.style.cssText="display:flex;gap:5px;align-items:center;";
                  const si = document.createElement("input"); si.placeholder="send to stdin\u2026"; si.style.cssText="flex:1;padding:4px 7px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:5px;font:11px ui-monospace,monospace;";
                  const sb = btn("Send"); sb.onclick = async () => { if(!si.value.trim())return; const j=await (await fetch("/proc/send",{method:"POST",headers:H(),body:JSON.stringify({id:p.id,text:si.value})})).json(); msg.textContent=j.ok?("\u2713 sent"):(j.error||"failed"); msg.style.color=j.ok?"#9fe88f":"#f88"; si.value=""; };
                  sendRow.append(si, sb); row.appendChild(sendRow);
                  listWrap.appendChild(row);
              });
          }
          const add = document.createElement("div"); add.style.cssText = "border:1px dashed #2a3340;border-radius:8px;padding:8px 9px;display:flex;flex-direction:column;gap:5px;margin-top:4px;";
          const addTitle = document.createElement("div"); addTitle.style.cssText="font-size:11px;color:#9bd6ff;"; addTitle.textContent="Add a program"; add.appendChild(addTitle);
          const mkIn = (ph) => { const i=document.createElement("input"); i.placeholder=ph; i.style.cssText="padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; return i; };
          const inLabel = mkIn("name (e.g. Notepad)"), inCmd = mkIn("command (e.g. notepad.exe  or  C:\\\\path\\\\app.exe)"), inArgs = mkIn("args, space-separated (optional)"), inCwd = mkIn("working dir (optional)");
          const addBtn = btn("\u002B Add", "#9fe88f");
          addBtn.onclick = async () => {
              if (!inCmd.value.trim()) { msg.textContent="command required"; msg.style.color="#f88"; return; }
              procs.push({ id:"", label: inLabel.value.trim() || inCmd.value.trim(), cmd: inCmd.value.trim(), args: inArgs.value.trim() ? inArgs.value.trim().split(/\s+/) : [], cwd: inCwd.value.trim() || null, autoRestart:false });
              const j = await postCfg(); msg.textContent = (j.ok!==false) ? "\u2713 added" : (j.error||"failed"); msg.style.color = (j.ok!==false) ? "#9fe88f" : "#f88";
              inLabel.value=inCmd.value=inArgs.value=inCwd.value=""; render();
          };
          add.append(inLabel, inCmd, inArgs, inCwd, addBtn); host.appendChild(add);
          refresh();
      },
    },
] });

// v1076 — manual RGB control: list every device/light the bridge can see
// (OpenRGB controllers + HA light.* entities), pick a color, and apply it to a
// checkbox selection or broadcast to ALL. Distinct from the automatic solar /
// game follows (those preempt manual colors while active).
window.rgb = {
    status:  () => fetch("/rgb/status", { cache: "no-store" }).then(r => r.json()),
    devices: () => fetch("/rgb/devices", { cache: "no-store" }).then(r => r.json()),
    set:     (id, color) => fetch("/rgb/set", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, color }) }).then(r => r.json()),
    all:     (color) => fetch("/rgb/all", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ color }) }).then(r => r.json()),
    off:     (id) => fetch("/rgb/off", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).then(r => r.json()),
    offAll:  () => fetch("/rgb/off-all", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(r => r.json()),
};
// v1207 — Home: full-house Home Assistant control. Pulls the live entity list via
// /ha/states (the long-lived token stays on the bridge) and drives lights, switches,
// climate (thermostat / AC) and temp/humidity sensors via /ha/call.
window.ha = window.ha || {
    states: (domain) => fetch("/ha/states" + (domain ? ("?domain=" + domain) : ""), { cache: "no-store" }).then(r => r.json()).catch(() => null),
    call: (domain, service, data) => fetch("/ha/call", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain, service, data: data || {} }) }).then(r => r.json()).catch(() => null),
};
_schema.push({ id: "home", label: "Home", icon: "\uD83C\uDFE0", controls: [
    { id: "homeCtl", type: "custom", label: "Lights, switches, climate & sensors (Home Assistant)",
      render(host) {
          host.style.cssText = "display:flex;flex-direction:column;gap:12px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = "Everything Home&nbsp;Assistant can see \u2014 pulled live. Toggle lights &amp; switches, set color/brightness, read your thermostats and Govee temp/humidity sensors, and nudge AC setpoints. Set HA URL + token under the Home&nbsp;Assistant settings if nothing shows.";
          host.appendChild(hint);
          const openRow = document.createElement("div"); openRow.style.cssText = "font-size:11px;line-height:1.6;";
          const openLink = document.createElement("a"); openLink.href = "/home.html"; openLink.target = "_blank"; openLink.textContent = "\uD83D\uDCF1 Open as a standalone control page \u2192"; openLink.style.cssText = "color:#7fd1ff;text-decoration:none;"; openRow.appendChild(openLink);
          const lanLine = document.createElement("div"); lanLine.style.cssText = "color:#7a8290;"; openRow.appendChild(lanLine);
          (async () => { try { const ni = await fetch("/net/info").then(r => r.json()).catch(() => null); const ip = ni && ni.lanIps && ni.lanIps[0]; lanLine.innerHTML = ip ? ("Lightweight \u2014 runs on a phone, Android TV, or older iPad: <code style='color:#9fd;'>http://" + ip + ":8787/home.html</code>") : "Lightweight page for phone / Android TV / iPad \u2014 no 3D engine needed."; } catch {} })();
          host.appendChild(openRow);
          const rescan = document.createElement("button"); rescan.textContent = "\u21bb Rescan house"; rescan.style.cssText = "align-self:flex-start;padding:5px 12px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:11px;"; host.appendChild(rescan);

          const section = (title) => { const w = document.createElement("div"); w.style.cssText = "display:flex;flex-direction:column;gap:5px;"; const h = document.createElement("div"); h.style.cssText = "font-size:10.5px;text-transform:uppercase;letter-spacing:.6px;color:#7fd6a8;display:flex;align-items:center;gap:8px;"; const hl = document.createElement("span"); hl.textContent = title; h.appendChild(hl); const tools = document.createElement("span"); tools.style.cssText = "margin-left:auto;display:flex;gap:6px;"; h.appendChild(tools); const body = document.createElement("div"); body.style.cssText = "display:flex;flex-direction:column;gap:4px;"; w.append(h, body); host.appendChild(w); return { body, tools }; };
          const row = () => { const r = document.createElement("div"); r.style.cssText = "display:flex;align-items:center;gap:8px;padding:6px 9px;background:#0c0f14;border:1px solid #1c2531;border-radius:7px;font-size:12px;"; return r; };
          const nameEl = (t) => { const n = document.createElement("div"); n.style.cssText = "flex:1;color:#dfe7f2;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"; n.textContent = t; return n; };
          const smallBtn = (t, col) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "padding:4px 9px;border-radius:6px;border:1px solid #2a3340;background:#16202c;color:" + (col || "#cde") + ";font-size:11px;cursor:pointer;"; return b; };
          const norm = (d) => Array.isArray(d) ? { list: d, ok: true } : (d && Array.isArray(d.states) ? { list: d.states, ok: d.configured !== false } : { list: [], ok: false });

          const lights = section("Lights"); const switches = section("Switches"); const climate = section("Climate (thermostats / AC)"); const sensors = section("Temperature & humidity");
          const repoll = (fn) => setTimeout(fn, 650);

          // All on/off for lights
          const allOn = smallBtn("All on", "#9fe88f"), allOff = smallBtn("All off", "#ffb4b4");
          allOn.onclick = async () => { await window.ha.call("light", "turn_on", { entity_id: "all" }); repoll(loadLights); };
          allOff.onclick = async () => { await window.ha.call("light", "turn_off", { entity_id: "all" }); repoll(loadLights); };
          lights.tools.append(allOn, allOff);

          async function loadLights() {
              const { list, ok } = norm(await window.ha.states("light")); lights.body.innerHTML = "";
              if (!ok) { statusEl.textContent = "Home Assistant not configured \u2014 set URL + token in HA settings."; return; }
              if (!list.length) { lights.body.appendChild(nameEl("(no lights)")); }
              for (const e of list) {
                  const r = row(); const on = e.state === "on";
                  const toggle = smallBtn(on ? "On" : "Off", on ? "#021" : "#cde"); if (on) toggle.style.background = "#0c3", toggle.style.borderColor = "#2bff88";
                  toggle.onclick = async () => { await window.ha.call("light", on ? "turn_off" : "turn_on", { entity_id: e.entity_id }); repoll(loadLights); };
                  r.append(nameEl(e.name), toggle);
                  const bri = document.createElement("input"); bri.type = "range"; bri.min = "1"; bri.max = "100"; bri.value = String(Math.round(((e.brightness || 0) / 255) * 100) || (on ? 100 : 1)); bri.style.cssText = "width:78px;"; bri.title = "brightness";
                  bri.onchange = async () => { await window.ha.call("light", "turn_on", { entity_id: e.entity_id, brightness_pct: parseInt(bri.value, 10) }); repoll(loadLights); };
                  const col = document.createElement("input"); col.type = "color"; col.value = "#ffd9a0"; col.style.cssText = "width:30px;height:24px;border:1px solid #2a3340;border-radius:5px;background:#0c0f14;cursor:pointer;"; col.title = "color";
                  col.onchange = async () => { const h = col.value, rgb = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; await window.ha.call("light", "turn_on", { entity_id: e.entity_id, rgb_color: rgb }); repoll(loadLights); };
                  r.append(bri, col); lights.body.appendChild(r);
              }
          }
          async function loadSwitches() {
              const { list } = norm(await window.ha.states("switch")); switches.body.innerHTML = "";
              if (!list.length) { switches.body.appendChild(nameEl("(no switches)")); return; }
              for (const e of list) { const r = row(); const on = e.state === "on"; const t = smallBtn(on ? "On" : "Off", on ? "#021" : "#cde"); if (on) t.style.background = "#0c3", t.style.borderColor = "#2bff88"; t.onclick = async () => { await window.ha.call("switch", on ? "turn_off" : "turn_on", { entity_id: e.entity_id }); repoll(loadSwitches); }; r.append(nameEl(e.name), t); switches.body.appendChild(r); }
          }
          async function loadClimate() {
              const { list } = norm(await window.ha.states("climate")); climate.body.innerHTML = "";
              if (!list.length) { climate.body.appendChild(nameEl("(no thermostats / AC units)")); return; }
              for (const e of list) {
                  const r = row(); r.style.flexWrap = "wrap";
                  const cur = (e.current_temperature != null) ? (e.current_temperature + "\u00b0") : "\u2014";
                  const info = document.createElement("div"); info.style.cssText = "flex:1;min-width:120px;color:#dfe7f2;"; info.innerHTML = e.name + ' <span style="color:#7a8290;font-size:11px;">now ' + cur + " \u00b7 " + (e.hvac_action || e.state || "") + "</span>";
                  r.appendChild(info);
                  if (e.temperature != null) {
                      const step = e.target_temp_step || 1;
                      const minus = smallBtn("\u2212"), set = document.createElement("span"), plus = smallBtn("+");
                      set.style.cssText = "min-width:42px;text-align:center;color:#ffe0a0;"; set.textContent = e.temperature + "\u00b0";
                      const nudge = async (d) => { let t = (e.temperature || 0) + d * step; if (e.min_temp != null) t = Math.max(e.min_temp, t); if (e.max_temp != null) t = Math.min(e.max_temp, t); set.textContent = t + "\u00b0"; e.temperature = t; await window.ha.call("climate", "set_temperature", { entity_id: e.entity_id, temperature: t }); };
                      minus.onclick = () => nudge(-1); plus.onclick = () => nudge(1);
                      r.append(minus, set, plus);
                  }
                  if (Array.isArray(e.hvac_modes) && e.hvac_modes.length) {
                      const sel = document.createElement("select"); sel.style.cssText = "padding:3px 6px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font-size:11px;";
                      for (const m of e.hvac_modes) { const o = document.createElement("option"); o.value = m; o.textContent = m; if (m === e.state) o.selected = true; sel.appendChild(o); }
                      sel.onchange = async () => { await window.ha.call("climate", "set_hvac_mode", { entity_id: e.entity_id, hvac_mode: sel.value }); repoll(loadClimate); };
                      r.appendChild(sel);
                  }
                  climate.body.appendChild(r);
              }
          }
          async function loadSensors() {
              const { list } = norm(await window.ha.states("sensor")); sensors.body.innerHTML = "";
              const keep = list.filter(e => e.device_class === "temperature" || e.device_class === "humidity" || /temp|humid/i.test(e.name));
              if (!keep.length) { sensors.body.appendChild(nameEl("(no temp/humidity sensors)")); return; }
              for (const e of keep) { const r = row(); const v = document.createElement("div"); v.style.cssText = "color:#9fe0c0;font-family:ui-monospace,monospace;"; v.textContent = e.state + (e.unit ? (" " + e.unit) : ""); r.append(nameEl(e.name), v); sensors.body.appendChild(r); }
          }
          async function refreshAll() { statusEl.textContent = "reading the house\u2026"; await Promise.all([loadLights(), loadSwitches(), loadClimate(), loadSensors()]); const counts = []; if (lights.body.children.length) counts.push(lights.body.children.length + " lights"); statusEl.textContent = "Connected \u00b7 tap a control to drive it live."; }
          rescan.onclick = refreshAll;
          refreshAll();
      } },
]});

_schema.push({ id: "rgbLights", label: "RGB Lights", icon: "🌈", controls: [
    { id: "rgbManual", type: "custom", label: "Set colors / broadcast to everything",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Every OpenRGB device and Home&nbsp;Assistant <code>light.*</code> the bridge can see. Pick a color, then apply it to the checked lights or <b>broadcast to all</b>. Heads-up: the solar / game follows will repaint these while they\\u2019re active \\u2014 turn those off (Solar/Battery, Fallout&nbsp;4) for steady manual control.';
          host.appendChild(hint);
          const statusEl = document.createElement("div"); statusEl.style.cssText = "font-size:11px; color:#9bd6ff; font-family:ui-monospace,monospace;"; host.appendChild(statusEl);
          const listWrap = document.createElement("div"); listWrap.style.cssText = "display:flex; flex-direction:column; gap:4px; max-height:180px; overflow:auto; border:1px solid #23303f; border-radius:8px; padding:7px;"; host.appendChild(listWrap);
          // selection header (all / none)
          const selRow = document.createElement("div"); selRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:11px; color:#8b97a8;";
          const allBox = document.createElement("input"); allBox.type = "checkbox"; const allLbl = document.createElement("label"); allLbl.style.cssText = "display:flex;gap:5px;align-items:center;cursor:pointer;"; allLbl.append(allBox, document.createTextNode("select all"));
          const refreshBtn = document.createElement("button"); refreshBtn.textContent = "↻ rescan"; refreshBtn.style.cssText = "margin-left:auto;padding:2px 9px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:11px;";
          selRow.append(allLbl, refreshBtn); host.appendChild(selRow);
          // color row
          const colorRow = document.createElement("div"); colorRow.style.cssText = "display:flex; gap:8px; align-items:center; flex-wrap:wrap;";
          const picker = document.createElement("input"); picker.type = "color"; picker.value = "#1aff80"; picker.style.cssText = "width:46px;height:30px;border:1px solid #2a3340;border-radius:6px;background:#0c0f14;cursor:pointer;";
          const swatches = ["#ff0000","#ff8000","#ffe000","#1aff80","#00d0ff","#3060ff","#a040ff","#ff40c0","#ffffff"];
          const swWrap = document.createElement("div"); swWrap.style.cssText = "display:flex;gap:4px;flex-wrap:wrap;";
          swatches.forEach(c => { const b = document.createElement("button"); b.style.cssText = "width:20px;height:20px;border-radius:4px;border:1px solid #2a3340;cursor:pointer;background:" + c + ";"; b.onclick = () => { picker.value = c; }; swWrap.appendChild(b); });
          colorRow.append(picker, swWrap); host.appendChild(colorRow);
          // action buttons
          const actRow = document.createElement("div"); actRow.style.cssText = "display:flex; gap:6px; flex-wrap:wrap;";
          const mkBtn = (txt, col) => { const b = document.createElement("button"); b.textContent = txt; b.style.cssText = "padding:5px 11px;background:#16202c;color:" + (col || "#cde") + ";border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:11px;"; return b; };
          const bApply = mkBtn("Apply to selected", "#9fe88f"), bAll = mkBtn("⚡ Broadcast to ALL", "#ffe08a"), bOffSel = mkBtn("Off selected"), bOffAll = mkBtn("Off all", "#ffb4b4");
          actRow.append(bApply, bAll, bOffSel, bOffAll); host.appendChild(actRow);
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;"; host.appendChild(msg);

          let devices = [];
          const checks = new Map();
          const selectedIds = () => devices.filter(d => checks.get(String(d.id)) && checks.get(String(d.id)).checked).map(d => d.id);
          const setMsg = (t, ok) => { msg.textContent = t; msg.style.color = ok === false ? "#f88" : (ok ? "#9fe88f" : "#8b97a8"); };

          async function loadStatus() {
              try {
                  const s = await window.rgb.status();
                  if (s && s.active) { statusEl.innerHTML = "backend: " + s.active + (s.config && s.config.solarFollow ? " \u00b7 solar-follow ON" : "") + (s.config && s.config.gameFollow ? " \u00b7 game-follow ON" : ""); return; }
                  // no backend — is OpenRGB even installed? (detect via the auto-install registry)
                  let orgb = null; try { const li = await window.autoInstall.list(); orgb = (li && li.items || []).find(x => x.id === "openrgb"); } catch {}
                  if (orgb && orgb.installed) statusEl.innerHTML = '<span style="color:#e8c45a">OpenRGB is installed but not reachable</span> \u2014 start it and turn on <b>SDK Server</b> (OpenRGB \u2192 SDK Server tab \u2192 Start), or set up HA <code>light.*</code> lights.';
                  else statusEl.innerHTML = '<span style="color:#caa05a">OpenRGB not detected.</span> <a href="' + ((orgb && orgb.link) || "https://openrgb.org/#download") + '" target="_blank" rel="noopener" style="color:#9bd6ff;">Get OpenRGB \u2197</a> &middot; then enable its <b>SDK Server</b>. (Or use Home Assistant <code>light.*</code> lights.)';
              } catch { statusEl.textContent = "(bridge offline)"; }
          }
          async function loadDevices() {
              listWrap.innerHTML = ""; checks.clear();
              try { const j = await window.rgb.devices(); devices = (j && j.devices) || []; } catch { setMsg("(bridge offline)", false); return; }
              if (!devices.length) { const e = document.createElement("div"); e.style.cssText = "font-size:11px;color:#7a8290;"; e.textContent = "No devices/lights found. Start OpenRGB (with SDK Server enabled) or add HA light.* entities."; listWrap.appendChild(e); return; }
              devices.forEach(d => {
                  const row = document.createElement("label"); row.style.cssText = "display:flex;gap:8px;align-items:center;font-size:12px;color:#cde;cursor:pointer;";
                  const cb = document.createElement("input"); cb.type = "checkbox"; checks.set(String(d.id), cb);
                  const swatch = document.createElement("button"); swatch.title = "apply current color to just this one"; swatch.style.cssText = "width:16px;height:16px;border-radius:3px;border:1px solid #2a3340;background:#222;cursor:pointer;";
                  swatch.onclick = async (ev) => { ev.preventDefault(); const r = await window.rgb.set(d.id, picker.value); setMsg(r.ok ? ("set " + (d.name || d.id)) : (r.error || "failed"), r.ok); };
                  const name = document.createElement("span"); name.textContent = d.name || ("device " + d.id); name.style.flex = "1";
                  const leds = document.createElement("span"); leds.style.cssText = "font-size:10px;color:#7a8290;"; if (d.leds) leds.textContent = d.leds + " LEDs";
                  row.append(cb, swatch, name, leds); listWrap.appendChild(row);
              });
          }
          allBox.addEventListener("change", () => { checks.forEach(cb => { cb.checked = allBox.checked; }); });
          refreshBtn.addEventListener("click", () => { loadStatus(); loadDevices(); });
          bApply.addEventListener("click", async () => { const ids = selectedIds(); if (!ids.length) return setMsg("nothing selected", false); setMsg("applying…"); let ok = 0; for (const id of ids) { try { const r = await window.rgb.set(id, picker.value); if (r.ok) ok++; } catch {} } setMsg("✓ set " + ok + "/" + ids.length, ok > 0); });
          bAll.addEventListener("click", async () => { setMsg("broadcasting…"); try { const r = await window.rgb.all(picker.value); setMsg(r.ok ? ("✓ broadcast to " + r.count + "/" + r.total) : (r.error || "failed"), r.ok); } catch (e) { setMsg("failed", false); } });
          bOffSel.addEventListener("click", async () => { const ids = selectedIds(); if (!ids.length) return setMsg("nothing selected", false); setMsg("turning off…"); let ok = 0; for (const id of ids) { try { const r = await window.rgb.off(id); if (r.ok) ok++; } catch {} } setMsg("✓ off " + ok + "/" + ids.length, ok > 0); });
          bOffAll.addEventListener("click", async () => { setMsg("turning all off…"); try { const r = await window.rgb.offAll(); setMsg(r.ok ? ("✓ off " + r.count + "/" + r.total) : "failed", r.ok); } catch { setMsg("failed", false); } });
          loadStatus(); loadDevices();
      },
    },
] });

// v1077 — multimodal broadcast: one call fires a message as voice (avatar + house
// speakers), a picture/video on the in-engine screen wall (optionally cast to a
// TV), and a toast. Used by the battery-full auto-announce and the Broadcasts
// composer. Each channel degrades independently.
window.broadcast = async function (opts) {
    opts = opts || {};
    const text = String(opts.text || "").trim();
    const did = [];
    if ((opts.toast !== false) && text) { try { window._toaster && window._toaster.show({ title: opts.title || "\uD83D\uDCE2 Broadcast", msg: text, type: "system", duration: opts.duration || 6000 }); did.push("toast"); } catch {} }
    if ((opts.speak !== false) && text) {
        try { window.pipAvatar && window.pipAvatar.speak && window.pipAvatar.speak({ Text: text }); } catch {}
        try { await fetch("/ha/speaker/say", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) }); did.push("speak"); } catch {}
    }
    if (opts.video) { try { window.screenWall && window.screenWall.showVideo && window.screenWall.showVideo(opts.video); did.push("video"); } catch {} }
    else if (opts.image) { try { window.screenWall && window.screenWall.showImage && window.screenWall.showImage(opts.image); did.push("image"); } catch {} }
    if (opts.cast) { try { const media = opts.video || opts.image; if (media) { await fetch("/ha/cast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: opts.cast, url: media, type: opts.video ? "url" : "image" }) }); did.push("cast"); } } catch {} }
    return { ok: true, did };
};

// v1077 — battery-full watcher: rising-edge over a threshold fires a configured
// broadcast (debounced 10min). Config in localStorage (Settings -> Broadcasts).
(function batteryFullBroadcast() {
    const KEY = "voxelengine.batteryFull";
    const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
    let lastPct = null, firedAt = 0;
    setInterval(() => {
        const cfg = get(); if (!cfg.enabled) { lastPct = null; return; }
        let pct = null; try { pct = window.solar && window.solar.pct && window.solar.pct(); } catch {}
        if (pct == null || isNaN(pct)) return;
        const thr = (typeof cfg.threshold === "number" && cfg.threshold > 0) ? cfg.threshold : 100;
        if (lastPct != null && lastPct < thr && pct >= thr && (Date.now() - firedAt) > 10 * 60 * 1000) {
            firedAt = Date.now();
            try { window.broadcast({ title: "\uD83D\uDD0B Battery Full", text: cfg.text || "Battery is full.", image: cfg.image || "", video: cfg.video || "", cast: cfg.cast || "", speak: cfg.speak !== false, toast: cfg.toast !== false }); } catch {}
        }
        lastPct = pct;
    }, 60000);
})();

_schema.push({ id: "broadcasts", label: "Broadcasts", icon: "📢", controls: [
    { id: "bcCompose", type: "custom", label: "Compose & send a broadcast",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:7px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Fire a message as voice (avatar + house speakers), a picture or video on the screen wall, and a toast \\u2014 all at once. Leave a field blank to skip that channel.';
          host.appendChild(hint);
          const mkIn = (ph) => { const i = document.createElement("input"); i.placeholder = ph; i.style.cssText = "padding:6px 9px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:12px ui-monospace,monospace;"; return i; };
          const tIn = mkIn("message text, e.g. Battery is full."); const imgIn = mkIn("image URL (optional)"); const vidIn = mkIn("video URL (optional)"); const castIn = mkIn("cast to media_player (optional, e.g. media_player.living_room_tv_3)");
          host.append(tIn, imgIn, vidIn, castIn);
          const opts = document.createElement("div"); opts.style.cssText = "display:flex; gap:14px; font-size:11px; color:#cde;";
          const spk = document.createElement("input"); spk.type = "checkbox"; spk.checked = true; const spkL = document.createElement("label"); spkL.style.cssText = "display:flex;gap:5px;align-items:center;"; spkL.append(spk, document.createTextNode("speak"));
          const tst = document.createElement("input"); tst.type = "checkbox"; tst.checked = true; const tstL = document.createElement("label"); tstL.style.cssText = "display:flex;gap:5px;align-items:center;"; tstL.append(tst, document.createTextNode("toast"));
          opts.append(spkL, tstL); host.appendChild(opts);
          const send = document.createElement("button"); send.textContent = "\uD83D\uDCE2 Send broadcast now"; send.style.cssText = "align-self:flex-start;padding:6px 14px;background:#2a3d4d;color:#cfe;border:1px solid #3a5d6d;border-radius:6px;cursor:pointer;font-size:12px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;";
          host.append(send, msg);
          send.addEventListener("click", async () => { if (!tIn.value.trim() && !imgIn.value.trim() && !vidIn.value.trim()) { msg.textContent = "nothing to send"; msg.style.color = "#f88"; return; } msg.textContent = "sending\u2026"; msg.style.color = "#8b97a8"; try { const r = await window.broadcast({ text: tIn.value, image: imgIn.value.trim(), video: vidIn.value.trim(), cast: castIn.value.trim(), speak: spk.checked, toast: tst.checked }); msg.textContent = "\u2713 sent (" + (r.did.join(", ") || "nothing") + ")"; msg.style.color = "#9fe88f"; } catch (e) { msg.textContent = "error"; msg.style.color = "#f88"; } });
      },
    },
    { id: "bcBattery", type: "custom", label: "Auto-announce: Battery is Full",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:7px;";
          const KEY = "voxelengine.batteryFull";
          const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
          const set = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} };
          const cfg = get();
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'When the solar battery crosses the threshold (rising edge), fire the broadcast above automatically. Debounced to once per 10&nbsp;min. Reads the same battery&nbsp;% as the solar lights.';
          host.appendChild(hint);
          const enRow = document.createElement("label"); enRow.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
          const en = document.createElement("input"); en.type = "checkbox"; en.checked = !!cfg.enabled; enRow.append(en, document.createTextNode("Enable battery-full announcement")); host.appendChild(enRow);
          const mkIn = (ph, val) => { const i = document.createElement("input"); i.placeholder = ph; if (val != null) i.value = val; i.style.cssText = "padding:6px 9px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:12px ui-monospace,monospace;"; return i; };
          const thr = mkIn("threshold % (default 100)", cfg.threshold != null ? cfg.threshold : ""); thr.type = "number"; thr.min = "1"; thr.max = "100";
          const txt = mkIn("message (default: Battery is full.)", cfg.text || ""); const img = mkIn("image URL (optional)", cfg.image || ""); const vid = mkIn("video URL (optional)", cfg.video || ""); const cast = mkIn("cast to media_player (optional)", cfg.cast || "");
          host.append(thr, txt, img, vid, cast);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:8px; align-items:center;";
          const save = document.createElement("button"); save.textContent = "Save"; save.style.cssText = "padding:5px 14px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:12px;";
          const test = document.createElement("button"); test.textContent = "Test now"; test.style.cssText = "padding:5px 12px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:12px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8;";
          row.append(save, test, msg); host.appendChild(row);
          const collect = () => ({ enabled: en.checked, threshold: parseFloat(thr.value) || 100, text: txt.value.trim(), image: img.value.trim(), video: vid.value.trim(), cast: cast.value.trim(), speak: true, toast: true });
          save.addEventListener("click", () => { set(collect()); msg.textContent = "\u2713 saved"; msg.style.color = "#9fe88f"; });
          test.addEventListener("click", async () => { const c = collect(); msg.textContent = "testing\u2026"; msg.style.color = "#8b97a8"; try { await window.broadcast({ title: "\uD83D\uDD0B Battery Full", text: c.text || "Battery is full.", image: c.image, video: c.video, cast: c.cast }); msg.textContent = "\u2713 fired"; msg.style.color = "#9fe88f"; } catch { msg.textContent = "error"; msg.style.color = "#f88"; } });
      },
    },
] });

_schema.push({ id: "showcaseExport", label: "Showcase Export", icon: "\uD83D\uDCE6", controls: [
    { id: "exportFrontEnd", type: "custom", label: "Export SweK Game FrontEnd",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = "Package a clean, shareable front-end into <b>SweK Game FrontEnd.zip</b> in your Downloads. Pick the demos and the landing-page text below, then export. Excludes dev / VBA / connector files; nothing in your project is modified.";
          host.appendChild(hint);
          const field = (labelTxt, input) => { const w = document.createElement("div"); w.style.cssText = "display:flex; flex-direction:column; gap:3px;"; const l = document.createElement("div"); l.style.cssText = "font-size:10px; color:#9bb;"; l.textContent = labelTxt; w.append(l, input); return w; };
          const titleIn = document.createElement("input"); titleIn.value = "SweK Engine"; titleIn.style.cssText = "padding:6px 9px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:12px ui-monospace,monospace;";
          const copyIn = document.createElement("textarea"); copyIn.rows = 2; copyIn.value = "A real-time 3D engine demo. Click below to enter, then pick a demo from the menu."; copyIn.style.cssText = "padding:6px 9px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:12px ui-monospace,monospace;resize:vertical;";
          host.append(field("Landing title", titleIn), field("Landing copy", copyIn));
          const DEFAULTS = ["testfire_skirmish", "city_builder", "kaiju_attacks_city", "aquarium", "rigged_showcase", "multiplayer_ogre", "ocean_ecosystem", "boids"];
          const ll = document.createElement("div"); ll.style.cssText = "font-size:10px; color:#9bb; margin-top:2px;"; ll.textContent = "Demos to include:"; host.appendChild(ll);
          const box = document.createElement("div"); box.style.cssText = "max-height:180px; overflow:auto; border:1px solid #2a3340; border-radius:6px; padding:6px; display:flex; flex-direction:column; gap:3px; background:#0a0d12;";
          const checks = {};
          let demos = []; try { demos = DEMO_MODES.filter(d => d.id && d.id !== "dealer_choice" && typeof d.start === "function").map(d => ({ id: d.id, label: d.label || d.id })); } catch {}
          const seen = new Set(); demos = demos.filter(d => !seen.has(d.id) && seen.add(d.id)).sort((a, b) => (a.label > b.label ? 1 : -1));
          for (const d of demos) { const row = document.createElement("label"); row.style.cssText = "display:flex; gap:7px; align-items:center; font-size:11px; color:#cde; cursor:pointer;"; const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = DEFAULTS.includes(d.id); checks[d.id] = cb; row.append(cb, document.createTextNode(d.label)); box.appendChild(row); }
          host.appendChild(box);
          const tools = document.createElement("div"); tools.style.cssText = "display:flex; gap:8px;";
          const mkT = (t, fn) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "padding:3px 10px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:11px;"; b.addEventListener("click", fn); return b; };
          tools.append(mkT("All on", () => { for (const k in checks) checks[k].checked = true; }), mkT("All off", () => { for (const k in checks) checks[k].checked = false; }), mkT("Reset", () => { for (const k in checks) checks[k].checked = DEFAULTS.includes(k); }));
          host.appendChild(tools);
          const btn = document.createElement("button"); btn.textContent = "\uD83D\uDCE6 Export SweK Game FrontEnd.zip"; btn.style.cssText = "align-self:flex-start;margin-top:4px;padding:7px 16px;background:#2a3d4d;color:#cfe;border:1px solid #3a5d6d;border-radius:6px;cursor:pointer;font-size:12px;";
          const msg = document.createElement("div"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px; word-break:break-all;";
          host.append(btn, msg);
          btn.addEventListener("click", async () => {
              const chosen = Object.keys(checks).filter(k => checks[k].checked);
              if (!chosen.length) { msg.style.color = "#f88"; msg.textContent = "Pick at least one demo."; return; }
              btn.disabled = true; msg.style.color = "#8b97a8"; msg.textContent = "Packaging\u2026 this can take a moment";
              try { const r = await fetch("/showcase/export", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ demos: chosen, title: titleIn.value.trim() || "SweK Engine", copy: copyIn.value.trim() }) }).then(x => x.json());
                  if (r && r.ok) { msg.style.color = "#9fe88f"; msg.textContent = "\u2713 Saved " + (Math.round(r.bytes / 1048576 * 10) / 10) + " MB (" + r.demos.length + " demos) \u2192 " + r.path; }
                  else { msg.style.color = "#f88"; msg.textContent = "Error: " + ((r && r.error) || "failed"); }
              } catch (e) { msg.style.color = "#f88"; msg.textContent = "Error: " + e.message; }
              btn.disabled = false;
          });
          const btnItch = document.createElement("button"); btnItch.textContent = "\uD83C\uDF10 Export itch.io build (static HTML5)"; btnItch.style.cssText = "align-self:flex-start;margin-top:4px;padding:7px 16px;background:#3a2d4d;color:#e8d4ff;border:1px solid #5d3a6d;border-radius:6px;cursor:pointer;font-size:12px;";
          host.append(btnItch);
          btnItch.addEventListener("click", async () => {
              const chosen = Object.keys(checks).filter(k => checks[k].checked);
              btnItch.disabled = true; msg.style.color = "#8b97a8"; msg.textContent = "Building static itch.io zip\u2026 this can take a moment";
              try { const r = await fetch("/showcase/export-itch", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ demos: chosen, title: titleIn.value.trim() || "SweK Engine" }) }).then(x => x.json());
                  if (r && r.ok) { msg.style.color = "#d8b8ff"; msg.textContent = "\u2713 itch build " + (Math.round(r.bytes / 1048576 * 10) / 10) + " MB \u2192 " + r.path + "  (upload to itch.io, tick 'play in browser')"; }
                  else { msg.style.color = "#f88"; msg.textContent = "Error: " + ((r && r.error) || "failed"); }
              } catch (e) { msg.style.color = "#f88"; msg.textContent = "Error: " + e.message; }
              btnItch.disabled = false;
          });
      },
    },
] });

// v1078 — Custom avatar GLB: register a downloaded .glb (e.g. a Creative-Commons
// Pip-Boy from Sketchfab) as an avatar choice. It plugs into the existing avatar
// favorites pipeline (voxelEngine.kpopFavorites), so it shows up in the avatar
// pickers and loads via the same path as the built-ins.
_schema.push({ id: "customAvatar", label: "Custom Avatar (GLB)", icon: "🧍", controls: [
    { id: "glbReg", type: "custom", label: "Use a downloaded .glb as your avatar",
      render(host) {
          const DC_KEY = "voxelEngine.demoChrome", FAV_KEY = "voxelEngine.kpopFavorites";
          const getFavs = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || "[]") || []; } catch { return []; } };
          const setFavs = (a) => { try { localStorage.setItem(FAV_KEY, JSON.stringify(a)); } catch {} };
          const useAvatar = (url) => { try { const s = JSON.parse(localStorage.getItem(DC_KEY) || "{}"); s.avatar = url; localStorage.setItem(DC_KEY, JSON.stringify(s)); } catch {} };
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Two ways to point at a model:<br>1) Drop the <code>.glb</code> in your external assets folder (Runtime/assets dir) \\u2014 it\\u2019s served at <code>/GPU_Assets/&lt;name&gt;.glb</code>.<br>2) Paste a direct URL to a <code>.glb</code>.<br>Then it joins the avatar pickers (Avatar Settings). <b>Note:</b> Sketchfab Pip-Boys are Creative-Commons <i>fan</i> models of Bethesda\\u2019s design \\u2014 fine for personal/portfolio use, not commercial.';
          host.appendChild(hint);
          const mkIn = (ph) => { const i = document.createElement("input"); i.placeholder = ph; i.style.cssText = "padding:6px 9px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:12px ui-monospace,monospace;"; return i; };
          const labelIn = mkIn("name (e.g. Pip-Boy)"); const urlIn = mkIn("/GPU_Assets/PipBoy.glb  or  https://…/model.glb");
          host.append(labelIn, urlIn);
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:7px; flex-wrap:wrap;";
          const addBtn = document.createElement("button"); addBtn.textContent = "Add to avatar choices"; addBtn.style.cssText = "padding:5px 12px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:12px;";
          const useBtn = document.createElement("button"); useBtn.textContent = "Add + use as my avatar"; useBtn.style.cssText = "padding:5px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:12px;";
          row.append(addBtn, useBtn); host.appendChild(row);
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;"; host.appendChild(msg);
          const listWrap = document.createElement("div"); listWrap.style.cssText = "display:flex; flex-direction:column; gap:4px; margin-top:4px;"; host.appendChild(listWrap);
          const renderList = () => {
              listWrap.innerHTML = "";
              const favs = getFavs().filter(f => /\.glb($|\?)/i.test(f.url || ""));
              if (!favs.length) { const e = document.createElement("div"); e.style.cssText = "font-size:11px;color:#7a8290;"; e.textContent = "No custom GLBs registered yet."; listWrap.appendChild(e); return; }
              const head = document.createElement("div"); head.style.cssText = "font-size:10px;color:#7a8290;text-transform:uppercase;letter-spacing:1px;"; head.textContent = "Registered GLB avatars"; listWrap.appendChild(head);
              favs.forEach(f => {
                  const r = document.createElement("div"); r.style.cssText = "display:flex;gap:8px;align-items:center;font-size:11px;color:#cde;";
                  const nm = document.createElement("span"); nm.textContent = f.label || f.url; nm.style.flex = "1"; nm.style.fontFamily = "ui-monospace,monospace";
                  const use = document.createElement("button"); use.textContent = "use"; use.style.cssText = "padding:2px 8px;background:#16202c;color:#9fe88f;border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:10px;";
                  const del = document.createElement("button"); del.textContent = "✕"; del.style.cssText = "padding:2px 7px;background:#16202c;color:#f88;border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:10px;";
                  use.onclick = () => { useAvatar(f.url); msg.textContent = "✓ set as avatar — reload demos to see it"; msg.style.color = "#9fe88f"; };
                  del.onclick = () => { setFavs(getFavs().filter(x => x.url !== f.url)); renderList(); msg.textContent = "✓ removed"; msg.style.color = "#9fe88f"; };
                  r.append(nm, use, del); listWrap.appendChild(r);
              });
          };
          const doAdd = () => { const url = urlIn.value.trim(); if (!url) { msg.textContent = "GLB URL/path required"; msg.style.color = "#f88"; return null; } if (!/\.glb($|\?)/i.test(url)) { msg.textContent = "expected a .glb URL/path"; msg.style.color = "#f88"; return null; } const label = labelIn.value.trim() || url.split("/").pop().replace(/\.glb.*$/i, ""); const favs = getFavs(); if (!favs.some(f => f.url === url)) favs.push({ label, url }); setFavs(favs); renderList(); return url; };
          addBtn.onclick = () => { const u = doAdd(); if (u) { msg.textContent = "✓ added — it’s in the avatar pickers (reopen Settings)"; msg.style.color = "#9fe88f"; labelIn.value = urlIn.value = ""; } };
          useBtn.onclick = () => { const u = doAdd(); if (u) { useAvatar(u); msg.textContent = "✓ added + set as avatar — reload demos to see it"; msg.style.color = "#9fe88f"; labelIn.value = urlIn.value = ""; } };
          renderList();
      },
    },
] });

// v1079 — engine state -> lights. Drives ALL RGB lights (/rgb/all) in reaction to
// engine + smart-home events: weather tint, day/night warm/cool, Fallout low-HP
// red pulse, and a motion/doorbell flash. Opt-in; conflicts with the solar/game
// follows and the manual RGB panel (they all paint the same lights), so use one
// driver at a time. window.haScene(id) fires a Home Assistant scene.
// v1524 — role read: avatar cycle <- "favorite" tag. Library assets tagged
// "favorite" (in the Roles matrix) flow into the kpopFavorites store so they show
// up in every avatar picker/cycle that already reads it. Tag-sourced entries use a
// /assets/glb?id= URL (loadable via the v1522 raw-GLB route); they're added when
// tagged and pruned when untagged, leaving the user's own favorites untouched.
async function syncAvatarFavorites() {
    const store = window.kpopFavorites, lib = window.assetLibrary;
    if (!store || !store.list || !store.add || !lib || !lib.list) return;
    let r; try { r = await Promise.resolve(lib.list({ type: "mesh" })); } catch { return; }
    const arr = Array.isArray(r) ? r : (r && (r.items || r.assets)) || [];
    const tagged = new Map();   // id -> { url, label }
    for (const a of arr) {
        const id = a && (a.id || a.assetId);
        if (id && Array.isArray(a.tags) && a.tags.includes("favorite")) {
            tagged.set(String(id), { url: "/assets/glb?id=" + encodeURIComponent(id), label: a.name || a.label || ("asset " + String(id).slice(0, 6)) });
        }
    }
    const isTagUrl = (u) => String(u || "").indexOf("/assets/glb?") === 0;
    const idFromUrl = (u) => { const m = /[?&]id=([^&]+)/.exec(String(u || "")); return m ? decodeURIComponent(m[1]) : null; };
    let existing = []; try { existing = store.list() || []; } catch {}
    // add newly-tagged
    for (const [, info] of tagged) { try { if (!store.has(info.url)) store.add(info.url, info.label); } catch {} }
    // prune tag-sourced favorites that are no longer tagged
    for (const f of existing) { if (isTagUrl(f.url)) { const id = idFromUrl(f.url); if (id && !tagged.has(id)) { try { store.remove(f.url); } catch {} } } }
}
window.syncAvatarFavorites = syncAvatarFavorites;
(function _initFavSync() {
    let tries = 0;
    const tick = () => {
        if (window.kpopFavorites && window.assetLibrary && window.assetLibrary.list) { syncAvatarFavorites(); return; }
        if (tries++ < 40) setTimeout(tick, 500);   // wait up to ~20s for the library client to come up
    };
    tick();
})();

// v1523 / v1533 — VMware VM power control (vmrun) client helpers. Drives /vm/* on
// the bridge. Now TARGET-AWARE: pass a base URL (a discovered peer like
// "http://192.168.10.109:8787") to control THAT machine's VMs from here; omit it
// (or window.vm.base = "") for this PC. 2026-12-27 -- the other machine is asked
// through this page's own bridge (ui/boxDoor.js): its bridge no longer answers a
// page that is not its own.
window.vm = {
    base: "",
    _b(b) { return globalThis.boxDoor(b == null ? window.vm.base : b); },
    status:  (vmx, b)       => fetch(window.vm._b(b) + "/vm/status" + (vmx ? "?vmx=" + encodeURIComponent(vmx) : "")).then(r => r.json()),
    list:    (b)            => fetch(window.vm._b(b) + "/vm/list").then(r => r.json()),
    images:  (b)            => fetch(window.vm._b(b) + "/vm/images").then(r => r.json()),
    config:  (c, b)         => fetch(window.vm._b(b) + "/vm/config", c ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) } : undefined).then(r => r.json()),
    start:   (vmx, b, gui)  => fetch(window.vm._b(b) + "/vm/start",   { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ vmx, gui: !!gui }) }).then(r => r.json()),
    stop:    (vmx, mode, b) => fetch(window.vm._b(b) + "/vm/stop",    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ vmx, mode }) }).then(r => r.json()),
    restart: (vmx, mode, b) => fetch(window.vm._b(b) + "/vm/restart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ vmx, mode }) }).then(r => r.json()),
    reset:   (vmx, mode, b) => fetch(window.vm._b(b) + "/vm/reset",   { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ vmx, mode }) }).then(r => r.json()),
    peers:   ()             => fetch("/sync/best").then(r => r.json()).then(j => (j && j.pool) || []).catch(() => []),
};
_schema.push({ id: "weather", label: "Location / Weather", icon: "\uD83C\uDF24\uFE0F", controls: [
    // v1589 — Location pin (Geek): paste lat,lon from Google Maps; drives STATUS weather, THE WEATHER
    // forecast, NEXRAD radar and overhead aircraft. Sidesteps the http:// LAN geolocation block.
    { id: "manualLocation", type: "custom", label: "\uD83D\uDCCD Location (paste lat, lon)",
      render: (box) => {
          box.style.cssText = "display:flex; flex-direction:column; gap:6px;";
          const hint = document.createElement("div"); hint.style.cssText = "font-size:11px; color:#7a8290; line-height:1.5;";
          hint.innerHTML = "Tells the engine where you are \u2014 drives the STATUS panel + THE WEATHER forecast, NEXRAD radar and overhead aircraft. In Google Maps, right-click your spot and the first line copies as <code>41.7315, -71.4008</code>; paste it here. Avoids the browser's \u201cOnly secure origins are allowed\u201d block that stops geolocation on a plain http:// LAN page.";
          const cur = document.createElement("div"); cur.style.cssText = "font-size:11px; color:#7fffb0; background:#06200f; border:1px solid #1aa257; border-radius:6px; padding:6px 9px; word-break:break-all;"; cur.textContent = "checking\u2026";
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; align-items:center;";
          const inp = document.createElement("input"); inp.placeholder = "41.7315, -71.4008"; inp.style.cssText = "flex:1; min-width:160px; padding:6px 8px; background:#0c0f14; color:#e8eef8; border:1px solid #2a3340; border-radius:6px; font:12px ui-monospace,monospace;";
          const setB = document.createElement("button"); setB.textContent = "Set"; setB.style.cssText = "padding:6px 12px; background:#2a4d3a; color:#cfe; border:1px solid #4a7d5a; border-radius:6px; cursor:pointer; font-size:12px;";
          const geoB = document.createElement("button"); geoB.textContent = "Use this device"; geoB.style.cssText = "padding:6px 12px; background:#2a3a5a; color:#cfe; border:1px solid #4a5a8a; border-radius:6px; cursor:pointer; font-size:12px;";
          const clrB = document.createElement("button"); clrB.textContent = "Clear pin"; clrB.style.cssText = "padding:6px 12px; background:#3a3a4a; color:#cde; border:1px solid #5a5a6a; border-radius:6px; cursor:pointer; font-size:12px;";
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; flex-basis:100%;";
          row.append(inp, setB, geoB, clrB); box.append(hint, cur, row, msg);
          const EL = () => window.engineLocation;
          const showCur = () => { try { const m = EL() && EL().manual && EL().manual(); const c = EL() && EL().cached && EL().cached(); const loc = m || c; cur.textContent = loc ? ("\uD83D\uDCCD " + (+loc.lat).toFixed(5) + ", " + (+loc.lon).toFixed(5) + "  \u00b7 " + (m ? "pinned" : ("auto \u2014 " + (loc.source || "?")))) : "(none yet \u2014 paste a lat, lon below or tap Use this device)"; } catch { cur.textContent = "(location system unavailable)"; } };
          showCur();
          setB.addEventListener("click", () => { try { const loc = EL().setManual(inp.value.trim()); msg.style.color = "#9fe88f"; msg.textContent = "\u2713 pinned " + loc.lat.toFixed(5) + ", " + loc.lon.toFixed(5) + " \u2014 STATUS weather, radar & aircraft will use it"; inp.value = ""; showCur(); try { window.irl && window.irl.autoClouds && window.irl.autoClouds(); } catch {} } catch (e) { msg.style.color = "#f88"; msg.textContent = "\u2717 " + ((e && e.message) || "bad input"); } });
          geoB.addEventListener("click", async () => { msg.style.color = "#9fb3cc"; msg.textContent = "asking the browser\u2026"; try { if (!navigator.geolocation) throw new Error("no geolocation in this browser"); const p = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000, maximumAge: 600000 })); const loc = EL().setManual(p.coords.latitude, p.coords.longitude); msg.style.color = "#9fe88f"; msg.textContent = "\u2713 got it: " + loc.lat.toFixed(5) + ", " + loc.lon.toFixed(5); showCur(); } catch (e) { const s = String((e && e.message) || e); msg.style.color = "#f88"; msg.textContent = /secure|origin/i.test(s) ? "\u2717 the browser blocks location on a http:// LAN page \u2014 paste a lat, lon above instead" : ("\u2717 " + s); } });
          clrB.addEventListener("click", () => { try { EL().clearManual(); } catch {} msg.style.color = "#ffcf6b"; msg.textContent = "\u2713 pin cleared \u2014 back to auto (Real Terrain / IP detection)"; showCur(); });
      } },
    { id: "wxCfg", type: "custom", label: "Live weather (open-meteo)",
      render(host) {
          host.style.cssText = "display:flex;flex-direction:column;gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "font-size:11px;color:#8b97a8;line-height:1.5;"; hint.innerHTML = "The STATUS panel shows live weather (temperature + humidity + conditions) from open-meteo for the location below. No API key needed. Needs internet on the machine viewing the engine.";
          const unitRow = document.createElement("div"); unitRow.style.cssText = "display:flex;gap:14px;align-items:center;font-size:12px;color:#cde;";
          const mkRadio = (val, lbl) => { const l = document.createElement("label"); l.style.cssText = "display:flex;gap:5px;align-items:center;cursor:pointer;"; const r = document.createElement("input"); r.type = "radio"; r.name = "wxUnitSel"; r.value = val; l.append(r, document.createTextNode(lbl)); return { l, r }; };
          const f = mkRadio("f", "\u00b0F"), c = mkRadio("c", "\u00b0C");
          const cur = (localStorage.getItem("voxelengine.wxUnit") || "f").toLowerCase(); (cur === "c" ? c : f).r.checked = true;
          unitRow.append(document.createTextNode("Units:"), f.l, c.l);
          const refetch = () => { try { window._hud && window._hud._fetchLiveWx && window._hud._fetchLiveWx(); } catch {} };
          const onUnit = () => { try { localStorage.setItem("voxelengine.wxUnit", c.r.checked ? "c" : "f"); refetch(); } catch {} };
          f.r.onchange = onUnit; c.r.onchange = onUnit;
          const locRow = document.createElement("div"); locRow.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:center;";
          const mkIn = (ph, v) => { const i = document.createElement("input"); i.placeholder = ph; i.value = v || ""; i.style.cssText = "width:120px;padding:5px 7px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; return i; };
          const lat = mkIn("latitude", localStorage.getItem("voxelengine.wxLat") || "");
          const lon = mkIn("longitude", localStorage.getItem("voxelengine.wxLon") || "");
          const save = document.createElement("button"); save.textContent = "Save"; save.style.cssText = "padding:5px 11px;background:#16302a;color:#9fe88f;border:1px solid #2a4a3a;border-radius:6px;cursor:pointer;font-size:11px;";
          const useLoc = document.createElement("button"); useLoc.textContent = "\uD83D\uDCCD Use my location"; useLoc.style.cssText = "padding:5px 11px;background:#1a2536;color:#9ed5ff;border:1px solid #2a4060;border-radius:6px;cursor:pointer;font-size:11px;";
          const stat = document.createElement("div"); stat.style.cssText = "font-size:11px;color:#8b97a8;min-height:14px;";
          locRow.append(lat, lon, save, useLoc);
          const doSave = () => { try { localStorage.setItem("voxelengine.wxLat", lat.value.trim()); localStorage.setItem("voxelengine.wxLon", lon.value.trim()); stat.textContent = "\u2713 saved \u2014 STATUS will refresh"; stat.style.color = "#9fe88f"; refetch(); } catch {} };
          save.onclick = doSave;
          useLoc.onclick = () => { if (!navigator.geolocation) { stat.textContent = "geolocation unavailable in this browser"; stat.style.color = "#caa05a"; return; } stat.textContent = "locating\u2026"; stat.style.color = "#8b97a8"; navigator.geolocation.getCurrentPosition(p => { lat.value = p.coords.latitude.toFixed(4); lon.value = p.coords.longitude.toFixed(4); doSave(); }, e => { stat.textContent = "\u2717 " + ((e && e.message) || "location denied"); stat.style.color = "#f88"; }); };
          host.append(hint, unitRow, locRow, stat);
      } },
] });
_schema.push({ id: "homeAssistantVm", label: "Home Assistant / VMs", icon: "\uD83D\uDDA5\uFE0F", controls: [
    // v1558 — the former left-edge "Home Assistant" minitab is merged in here. Mounts the
    // live HA status / bridge / phone-reachability panel (built once at boot) inside this
    // section. Guarded: if it isn't available the row just shows a hint.
    { id: "haInfoEmbed", type: "custom", label: "\uD83C\uDFE0 Home Assistant status",
      render(host) {
          try {
              const r = window._haInfoRoot;
              if (!r) { host.textContent = "(Home Assistant panel not mounted)"; host.style.cssText = "font-size:11px;color:#8b97a8;"; return; }
              const s = r.style; s.position = "static"; s.top = s.left = s.right = s.bottom = "auto"; s.display = "block"; s.width = "100%"; s.maxWidth = "none";
              host.appendChild(r);
          } catch (e) { host.textContent = "(HA panel error: " + ((e && e.message) || e) + ")"; host.style.cssText = "font-size:11px;color:#f88;"; }
      } },
    { id: "vmCtl", type: "custom", label: "Power-control VMware VMs (vmrun) — this PC or a peer",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
          hint.innerHTML = 'Start / stop / restart <b>VMware Workstation / Player</b> VMs via <code>vmrun</code> \u2014 on <b>this PC</b> or on a <b>peer engine</b> (e.g. from your Mac, stop the PC\u2019s Home Assistant VM to free it up, or start a Bliss Android VM). Each machine\u2019s VM images are configured locally below. Needs VMware on the target machine; ESXi / Proxmox aren\u2019t handled.';
          host.appendChild(hint);

          // --- target picker (This PC + discovered peers) ---
          const tRow = document.createElement("div"); tRow.style.cssText = "display:flex;gap:7px;align-items:center;flex-wrap:wrap;";
          const tLbl = document.createElement("span"); tLbl.textContent = "Target:"; tLbl.style.cssText = "font-size:12px;color:#9aa;";
          const target = document.createElement("select"); target.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font-size:12px;flex:1;min-width:160px;";
          const optSelf = document.createElement("option"); optSelf.value = ""; optSelf.textContent = "This PC (local)"; target.appendChild(optSelf);
          const rescan = document.createElement("button"); rescan.textContent = "\u21bb peers"; rescan.title = "rescan the LAN for peer engines"; rescan.style.cssText = "padding:5px 10px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:11px;";
          tRow.append(tLbl, target, rescan); host.appendChild(tRow);

          // --- image list for the current target ---
          const imgWrap = document.createElement("div"); imgWrap.style.cssText = "display:flex;flex-direction:column;gap:6px;";
          host.appendChild(imgWrap);
          const status = document.createElement("div"); status.style.cssText = "font-size:11px;color:#8b97a8;min-height:15px;";
          host.appendChild(status);
          const say = (t, ok) => { status.textContent = t; status.style.color = ok === false ? "#f88" : ok === true ? "#9fe88f" : "#8b97a8"; };
          const baseNow = () => target.value || "";

          function imageRow(img) {
              const row = document.createElement("div"); row.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:5px 7px;background:#0c1118;border:1px solid #1f2733;border-radius:7px;";
              const dot = document.createElement("span"); dot.style.cssText = "width:9px;height:9px;border-radius:50%;background:#666;flex:0 0 auto;";
              const nm = document.createElement("span"); nm.textContent = img.name; nm.style.cssText = "font-size:12.5px;color:#e8eef8;font-weight:600;min-width:90px;";
              const pth = document.createElement("span"); pth.textContent = img.vmx; pth.title = img.vmx; pth.style.cssText = "font-size:10px;color:#5c6675;font-family:ui-monospace,monospace;flex:1;min-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
              const mk = (txt, col) => { const b = document.createElement("button"); b.textContent = txt; b.style.cssText = "padding:4px 9px;background:#16202c;color:" + (col || "#cde") + ";border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:11px;"; return b; };
              const bS = mk("Start", "#9fe88f"), bX = mk("Stop", "#f4b58f"), bR = mk("Restart", "#9fd0ff");
              // v1585 — optional GUI start: watch the VM boot in a real VMware window (default is headless nogui).
              const guiWrap = document.createElement("label"); guiWrap.title = "Start with the VMware window visible (default is headless nogui). Handy to watch an HA VM boot."; guiWrap.style.cssText = "display:flex;align-items:center;gap:3px;font-size:10.5px;color:#8b97a8;cursor:pointer;user-select:none;";
              const guiCk = document.createElement("input"); guiCk.type = "checkbox"; guiCk.style.cssText = "margin:0;cursor:pointer;";
              guiWrap.append(guiCk, document.createTextNode("window"));
              // v1585 — readiness phase (off / booting / ready), separate from the raw power dot.
              const phEl = document.createElement("span"); phEl.style.cssText = "font-size:10.5px;font-family:ui-monospace,monospace;min-width:56px;";
              row.append(dot, nm, pth, phEl, guiWrap, bS, bX, bR);
              const PH = { off: ["#777", "off", "#8b97a8"], running: ["#4ad07a", "on", "#9fe88f"], booting: ["#e3c552", "booting\u2026", "#e3c552"], ready: ["#4ad07a", "ready \u2713", "#9fe88f"] };
              const refresh = () => window.vm.status(img.vmx, baseNow()).then(s => {
                  if (!s || !s.ok) { dot.style.background = "#a33"; phEl.textContent = ""; phEl.title = (s && s.error) || ""; return; }
                  const phase = s.phase || (s.running ? "running" : "off");
                  const p = PH[phase] || PH.off;
                  dot.style.background = p[0]; phEl.textContent = p[1]; phEl.style.color = p[2];
                  phEl.title = "tools: " + (s.tools || "n/a") + (s.ip ? " \u00b7 ip " + s.ip : "");
                  bS.disabled = !!s.running; bX.disabled = !s.running;
                  bS.style.opacity = s.running ? .5 : 1; bX.style.opacity = s.running ? 1 : .5;
              }).catch(() => { dot.style.background = "#a33"; phEl.textContent = ""; });
              // v1585 — start/restart kick off a guest boot; re-poll a few times so the phase climbs to "ready".
              const act = (fn, label) => { say(img.name + ": " + label + "\u2026"); fn().then(r => { say((r && r.ok ? "\u2713 " : "\u2717 ") + img.name + " " + label + (r && r.error ? ": " + r.error : ""), !!(r && r.ok)); [1500, 6000, 16000, 32000].forEach(t => setTimeout(refresh, t)); }).catch(() => say(img.name + " " + label + " failed", false)); };
              bS.onclick = () => act(() => window.vm.start(img.vmx, baseNow(), guiCk.checked), "start" + (guiCk.checked ? " (window)" : ""));
              bX.onclick = () => act(() => window.vm.stop(img.vmx, "soft", baseNow()), "stop");
              bR.onclick = () => act(() => window.vm.restart(img.vmx, "soft", baseNow()), "restart");
              refresh();
              return row;
          }

          function loadImages() {
              imgWrap.innerHTML = "";
              const loading = document.createElement("div"); loading.textContent = "loading VMs\u2026"; loading.style.cssText = "font-size:11px;color:#8b97a8;"; imgWrap.appendChild(loading);
              window.vm.images(baseNow()).then(j => {
                  imgWrap.innerHTML = "";
                  const list = (j && j.images) || [];
                  if (!list.length) { const e = document.createElement("div"); e.textContent = baseNow() ? "(peer has no VM images configured)" : "(no VM images configured \u2014 add one below)"; e.style.cssText = "font-size:11px;color:#8b97a8;"; imgWrap.appendChild(e); }
                  else for (const img of list) imgWrap.appendChild(imageRow(img));
                  manageBox.style.display = baseNow() ? "none" : "block";   // edit images on the LOCAL box only
              }).catch(() => { imgWrap.innerHTML = ""; const e = document.createElement("div"); e.textContent = "(target unreachable)"; e.style.cssText = "font-size:11px;color:#f88;"; imgWrap.appendChild(e); });
          }

          // --- local image manager (only for This PC) ---
          const manageBox = document.createElement("div"); manageBox.style.cssText = "display:block;border-top:1px solid #1f2733;margin-top:6px;padding-top:8px;";
          const mTitle = document.createElement("div"); mTitle.textContent = "Manage this PC\u2019s VM images"; mTitle.style.cssText = "font-size:11px;color:#7a8290;margin-bottom:6px;";
          const mList = document.createElement("div"); mList.style.cssText = "display:flex;flex-direction:column;gap:5px;";
          manageBox.append(mTitle, mList);
          host.appendChild(manageBox);

          const mkInput = (ph, w) => { const i = document.createElement("input"); i.placeholder = ph; i.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;" + (w ? "flex:" + w + ";min-width:0;" : ""); return i; };
          function editRow(name, vmx) {
              const r = document.createElement("div"); r.style.cssText = "display:flex;gap:5px;align-items:center;";
              const n = mkInput("name (e.g. Home Assistant)", "0 0 130px"); n.value = name || "";
              const p = mkInput("C:\\VMs\\HomeAssistant\\haos.vmx", "1"); p.value = vmx || "";
              const br = document.createElement("button"); br.textContent = "\uD83D\uDCC1"; br.title = "browse this machine for a .vmx file (instead of pasting the path)"; br.style.cssText = "padding:4px 9px;background:#16202c;color:#9ed5ff;border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:12px;";
              br.onclick = () => { const cur = p.value.trim(); const start = cur ? cur.replace(/[\\/][^\\/]*$/, "") : ""; window.pickServerPath({ mode: "file", ext: ["vmx"], start }).then(sel => { if (sel) { p.value = sel; if (!n.value.trim()) n.value = sel.replace(/^.*[\\/]/, "").replace(/\.vmx$/i, ""); } }).catch(() => {}); };
              const del = document.createElement("button"); del.textContent = "\u2715"; del.title = "remove"; del.style.cssText = "padding:4px 9px;background:#2a1416;color:#f4a;border:1px solid #4a2030;border-radius:5px;cursor:pointer;font-size:12px;";
              del.onclick = () => r.remove();
              r._get = () => ({ name: n.value.trim(), vmx: p.value.trim() });
              r.append(n, p, br, del); return r;
          }
          const mBtns = document.createElement("div"); mBtns.style.cssText = "display:flex;gap:7px;margin-top:6px;align-items:center;flex-wrap:wrap;";
          const addBtn = document.createElement("button"); addBtn.textContent = "+ image"; addBtn.style.cssText = "padding:5px 11px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:11px;";
          const saveBtn = document.createElement("button"); saveBtn.textContent = "Save images"; saveBtn.style.cssText = "padding:5px 11px;background:#16302a;color:#9fe88f;border:1px solid #2a4a3a;border-radius:6px;cursor:pointer;font-size:11px;";
          // v1559 — pull .vmx paths straight from VMware's own files so you never retype them.
          const scanBtn = document.createElement("button"); scanBtn.textContent = "\uD83D\uDD0D Scan VMware for my VMs"; scanBtn.title = "Read VMware's preferences.ini / favorites.vmls (and vmrun list) on this PC and add any .vmx machines found"; scanBtn.style.cssText = "padding:5px 11px;background:#1a2536;color:#9ed5ff;border:1px solid #2a4060;border-radius:6px;cursor:pointer;font-size:11px;";
          const scanMsg = document.createElement("span"); scanMsg.style.cssText = "font-size:10px;color:#8b97a8;";
          mBtns.append(addBtn, saveBtn, scanBtn, scanMsg); manageBox.appendChild(mBtns);
          addBtn.onclick = () => mList.appendChild(editRow("", ""));
          saveBtn.onclick = () => {
              const imgs = [...mList.children].map(r => r._get && r._get()).filter(x => x && x.vmx);
              window.vm.config({ images: imgs }, "").then(() => { say("\u2713 images saved", true); loadImages(); }).catch(() => say("save failed", false));
          };
          // v1559 — scan this PC's VMware files and add any .vmx not already listed.
          scanBtn.onclick = () => {
              const norm = (p) => String(p || "").replace(/\\/g, "/").toLowerCase().replace(/\.vmx$/i, "");
              scanMsg.textContent = "scanning\u2026"; scanMsg.style.color = "#8b97a8";
              fetch("/vm/discover").then(r => r.json()).then(j => {
                  if (!j || !j.ok) { scanMsg.textContent = "\u2717 " + ((j && j.error) || "scan failed"); scanMsg.style.color = "#f88"; return; }
                  const have = new Set([...mList.children].map(r => r._get && norm(r._get().vmx)).filter(Boolean));
                  let added = 0;
                  for (const d of (j.discovered || [])) {
                      if (have.has(norm(d.vmx))) continue;
                      // drop a leftover blank row before adding real ones
                      const blanks = [...mList.children].filter(r => r._get && !r._get().vmx); blanks.forEach(b => b.remove());
                      mList.appendChild(editRow(d.name, d.vmx)); have.add(norm(d.vmx)); added++;
                  }
                  const total = (j.discovered || []).length;
                  if (!total) scanMsg.textContent = "no VMs found in VMware's files on this PC" + (j.platform && j.platform !== "win32" ? " (Windows/Workstation only for preferences.ini)" : "");
                  else scanMsg.textContent = "found " + total + " \u00b7 added " + added + " new \u2014 review, then Save images";
                  scanMsg.style.color = added ? "#9fe88f" : "#caa05a";
              }).catch(e => { scanMsg.textContent = "\u2717 " + (e && e.message || "scan error"); scanMsg.style.color = "#f88"; });
          };
          function loadManage() {
              mList.innerHTML = "";
              window.vm.config(null, "").then(c => {
                  const imgs = (c && Array.isArray(c.images) && c.images.length) ? c.images
                      : (c && c.vmxPath ? [{ name: "", vmx: c.vmxPath }] : []);
                  if (!imgs.length) mList.appendChild(editRow("", ""));
                  else for (const i of imgs) mList.appendChild(editRow(i.name, i.vmx));
              }).catch(() => mList.appendChild(editRow("", "")));
          }

          function loadPeers() {
              window.vm.peers().then(pool => {
                  const cur = target.value;
                  target.innerHTML = "";
                  const o0 = document.createElement("option"); o0.value = ""; o0.textContent = "This PC (local)"; target.appendChild(o0);
                  for (const p of pool) {
                      if (p.self) continue;
                      const o = document.createElement("option"); o.value = String(p.url || "").replace(/\/+$/, "");
                      o.textContent = (p.label || p.url) + (p.version ? "  \u00b7 v" + p.version : "");
                      target.appendChild(o);
                  }
                  if ([...target.options].some(o => o.value === cur)) target.value = cur;
              }).catch(() => {});
          }

          target.onchange = () => { window.vm.base = baseNow(); loadImages(); };
          rescan.onclick = loadPeers;
          loadPeers(); loadManage(); loadImages();
      },
    },
] });

window.haScene = (entity_id) => fetch("/ha/call", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain: "scene", service: "turn_on", data: { entity_id } }) }).then(r => r.json());
window.rgbReactions = (() => {
    const KEY = "voxelengine.rgbReactions";
    const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
    const setRaw = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} };
    const all = (hex) => { try { fetch("/rgb/all", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ color: hex }) }); } catch {} };
    const WEATHER = { clear: "ffd27f", sunny: "ffd27f", cloudy: "7d8a9c", rain: "2f63a8", storm: "1d2c52", snow: "cfe8ff", blizzard: "e6f3ff", mist: "8fa0b0", fog: "8fa0b0" };
    let resting = "ffd27f", flashing = false, lowOn = false, lowPhase = false;
    function flash(hex, ms) { const c = get(); if (!c.enabled) return; flashing = true; all(hex || "ffffff"); setTimeout(() => { flashing = false; all(resting); }, ms || 600); }
    function onWeather(e) { const c = get(); if (!c.enabled || !c.weather) return; const k = e && e.detail && e.detail.kind; const hex = WEATHER[k]; if (hex) { resting = hex; if (!flashing) all(hex); } }
    function onMotion() { const c = get(); if (!c.enabled || !c.motion) return; flash("ffffff", 500); }
    let lastKaiju = 0;
    function onKaijuAttack(e) { const c = get(); if (!c.enabled || !c.kaiju) return; const now = Date.now(); if (now - lastKaiju < 300) return; lastKaiju = now; flash((e && e.detail && e.detail.color) || "ff2020", 320); }
    function onKaijuDefeated() { const c = get(); if (!c.enabled || !c.kaiju) return; flash("ffffff", 600); }
    window.addEventListener("engine:weatherChanged", onWeather);
    window.addEventListener("engine:haMotion", onMotion);
    window.addEventListener("engine:kaijuAttack", onKaijuAttack);
    window.addEventListener("engine:kaijuDefeated", onKaijuDefeated);
    function onFoLevel() { const c = get(); if (!c.enabled || !c.fallout) return; flash("ffd700", 650); }
    function onFoVats()  { const c = get(); if (!c.enabled || !c.fallout) return; flash("30ff80", 480); }
    function onFoRadio() { const c = get(); if (!c.enabled || !c.fallout) return; flash("30c0ff", 380); }
    function onFoDeath() { const c = get(); if (!c.enabled || !c.fallout) return; flash("ff0000", 900); }
    window.addEventListener("engine:falloutLevelUp", onFoLevel);
    window.addEventListener("engine:falloutVats", onFoVats);
    window.addEventListener("engine:falloutRadio", onFoRadio);
    window.addEventListener("engine:falloutDeath", onFoDeath);
    setInterval(() => {
        const c = get(); if (!c.enabled || flashing) return;
        if (c.daynight) { try { const t = window.dayNight && window.dayNight.t; if (typeof t === "number") { const day = t >= 0.25 && t < 0.75; resting = day ? "ffd27f" : "26345f"; if (!c.weather) all(resting); } } catch {} }
        if (c.lowhp) { try { const s = window.fallout && window.fallout.state && window.fallout.state(); Promise.resolve(s).then(st => { if (!st || !st.ready || !st.player) { return; } const hp = st.player.CurrHP, mx = st.player.MaxHP; if (hp == null || !mx) return; const frac = hp / mx; if (frac < 0.3) { lowPhase = !lowPhase; all(lowPhase ? "ff1010" : resting); lowOn = true; } else if (lowOn) { all(resting); lowOn = false; } }).catch(() => {}); } catch {} }
    }, 1500);
    return { config: get, set: (c) => { setRaw(Object.assign(get(), c || {})); return get(); }, flash, resting: (hex) => { if (hex) resting = hex; return resting; } };
})();

_schema.push({ id: "engineLights", label: "Engine → Lights", icon: "💡", controls: [
    { id: "rgbReact", type: "custom", label: "React to engine + smart-home events",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:7px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'Paint all RGB lights from live engine state. <b>Heads-up:</b> this fights the solar / game follows and the manual RGB panel \\u2014 they all drive the same lights, so run one at a time. Needs OpenRGB running or HA <code>light.*</code> entities.';
          host.appendChild(hint);
          const cfg = window.rgbReactions.config();
          const mkChk = (label, key, hintTxt) => {
              const wrap = document.createElement("label"); wrap.style.cssText = "display:flex; gap:8px; align-items:center; font-size:12px; color:#cde;";
              const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!cfg[key];
              wrap.append(cb, document.createTextNode(label)); host.appendChild(wrap);
              if (hintTxt) { const h = document.createElement("div"); h.style.cssText = "font-size:10px;color:#7a8290;margin:-4px 0 2px 24px;"; h.textContent = hintTxt; host.appendChild(h); }
              cb.dataset.key = key; return cb;
          };
          const en = mkChk("Enabled (master)", "enabled");
          const wx = mkChk("Weather → light color", "weather", "clear=warm, rain=blue, storm=deep, snow=icy white…");
          const dn = mkChk("Day / night → warm / cool", "daynight", "daytime warm amber, night cool blue (polls the sky clock)");
          const hp = mkChk("Fallout low HP → red pulse", "lowhp", "pulses red under 30% HP while Fallout 4 is linked");
          const mo = mkChk("Motion / doorbell → flash", "motion", "white flash on an HA motion/doorbell event");
          const kj = mkChk("Kaiju attack → flash (attack color)", "kaiju", "flashes the attack\u2019s color on each kaiju ranged attack; white pop on a kaiju death");
          const fo = mkChk("Fallout events → flash", "fallout", "level-up gold, VATS green, radio cyan, death red (Fallout 4 linked)");
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;";
          const row = document.createElement("div"); row.style.cssText = "display:flex; gap:7px; flex-wrap:wrap; margin-top:2px;";
          const testBtn = document.createElement("button"); testBtn.textContent = "Test flash"; testBtn.style.cssText = "padding:5px 12px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:12px;";
          row.append(testBtn); host.append(row, msg);
          const save = () => { window.rgbReactions.set({ enabled: en.checked, weather: wx.checked, daynight: dn.checked, lowhp: hp.checked, motion: mo.checked, kaiju: kj.checked, fallout: fo.checked }); msg.textContent = "\u2713 saved"; msg.style.color = "#9fe88f"; };
          [en, wx, dn, hp, mo, kj, fo].forEach(cb => cb.addEventListener("change", save));
          testBtn.addEventListener("click", () => { window.rgbReactions.set({ enabled: true }); en.checked = true; window.rgbReactions.flash("ff1010", 700); msg.textContent = "\u2713 flashed (if lights are connected)"; msg.style.color = "#9fe88f"; });
          // HA scene trigger
          const scWrap = document.createElement("div"); scWrap.style.cssText = "display:flex; gap:6px; align-items:center; margin-top:8px; padding-top:8px; border-top:1px solid #23303f; flex-wrap:wrap;";
          const scIn = document.createElement("input"); scIn.placeholder = "scene.movie_night"; scIn.style.cssText = "flex:1;min-width:140px;padding:6px 9px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:12px ui-monospace,monospace;";
          const scBtn = document.createElement("button"); scBtn.textContent = "Fire HA scene"; scBtn.style.cssText = "padding:6px 12px;background:#2a3d4d;color:#cfe;border:1px solid #3a5d6d;border-radius:6px;cursor:pointer;font-size:12px;";
          scBtn.addEventListener("click", async () => { if (!scIn.value.trim()) return; try { const j = await window.haScene(scIn.value.trim()); msg.textContent = j && j.ok !== false ? "\u2713 scene fired" : "scene failed"; msg.style.color = j && j.ok !== false ? "#9fe88f" : "#f88"; } catch { msg.textContent = "error"; msg.style.color = "#f88"; } });
          scWrap.append(scIn, scBtn); host.appendChild(scWrap);
          const scHint = document.createElement("div"); scHint.style.cssText = "font-size:10px;color:#7a8290;"; scHint.textContent = "Fire any Home Assistant scene on demand (window.haScene('scene.x') in the console too)."; host.appendChild(scHint);
      },
    },
] });

// v1080 — HA Triggers: map any Home Assistant motion/occupancy/presence sensor to
// an engine action. This is how an Alexa (or any) presence sensor drives the
// engine: surface the device's presence in HA as a binary_sensor (device_class
// occupancy/presence), and a rule here fires a toast / announcement / broadcast /
// light flash / HA scene / kaiju when it trips. The bridge now forwards those
// sensors over /ha/stream (v1080), alongside motion.
window.haTriggers = (() => {
    const KEY = "voxelengine.haTriggers";
    const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch { return []; } };
    const set = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch {} };
    let es = null; const seen = new Map(); const lastFire = {};
    function fire(rule, ev) {
        const now = Date.now(); if (now - (lastFire[rule.id] || 0) < (rule.cooldownMs || 15000)) return; lastFire[rule.id] = now;
        const name = ev.name || ev.entity_id;
        const text = (rule.param && rule.action !== "flash" && rule.action !== "scene") ? rule.param.replace(/\{name\}/g, name) : (name + (ev.type === "presence" ? " — presence" : " — motion"));
        try {
            switch (rule.action) {
                case "toast": window._toaster && window._toaster.show({ title: "\uD83D\uDCCD " + name, msg: text, type: "system", duration: 5000 }); break;
                case "announce": try { window.pipAvatar && window.pipAvatar.speak && window.pipAvatar.speak({ Text: text }); } catch {} fetch("/ha/speaker/say", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) }).catch(() => {}); break;
                case "broadcast": window.broadcast && window.broadcast({ title: "\uD83D\uDCE2 " + name, text }); break;
                case "flash": window.rgbReactions && window.rgbReactions.flash(rule.param || "ffffff", 800); break;
                case "scene": window.haScene && window.haScene(rule.param); break;
                case "kaiju": try { window.kaijuSim && window.kaijuSim.start && window.kaijuSim.start(); } catch {} break;
            }
        } catch {}
        try { window.dispatchEvent(new CustomEvent("engine:haTrigger", { detail: { rule, ev } })); } catch {}
    }
    function onEvent(d) {
        if (!d || !d.entity_id || (d.type !== "motion" && d.type !== "presence" && d.type !== "presence_clear")) return;
        seen.set(d.entity_id, { name: d.name || d.entity_id, type: d.type, at: Date.now() });
        for (const r of get()) { if (r.enabled === false) continue; const evMatch = d.type === "presence_clear" ? (r.event === "presence_clear") : ((!r.event || r.event === "any") || r.event === d.type); const idMatch = !r.match || d.entity_id.toLowerCase().includes(String(r.match).toLowerCase()); if (evMatch && idMatch) fire(r, d); }
    }
    function connect() { if (es) { try { es.close(); } catch {} } if (typeof EventSource === "undefined") return; try { es = new EventSource("/ha/stream"); es.onmessage = (m) => { let d; try { d = JSON.parse(m.data); } catch { return; } onEvent(d); }; } catch {} }
    connect();
    return { rules: get, save: set, connect, seen: () => [...seen.entries()].map(([id, v]) => ({ id, ...v })), fire, _emit: onEvent };
})();

_schema.push({ id: "haTriggers", label: "HA Triggers", icon: "📍", controls: [
    { id: "haTrigCfg", type: "custom", label: "Presence / motion sensor → engine action",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px; line-height:1.5;";
          hint.innerHTML = 'Fire an engine action when an HA <b>motion</b>, <b>occupancy</b>, or <b>presence</b> sensor trips. <b>Alexa:</b> if an Echo\\u2019s presence is exposed to Home Assistant as a <code>binary_sensor</code> (occupancy/presence), a rule here reacts to someone entering the room. Match by part of the entity id; leave blank to match any.';
          host.appendChild(hint);
          const listWrap = document.createElement("div"); listWrap.style.cssText = "display:flex; flex-direction:column; gap:5px;"; host.appendChild(listWrap);
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;";
          const ACTIONS = [["toast", "toast"], ["announce", "speak it"], ["broadcast", "broadcast (voice+pic)"], ["flash", "flash lights"], ["scene", "fire HA scene"], ["kaiju", "spawn kaiju"]];
          const EVENTS = [["any", "motion or presence"], ["presence", "presence/occupancy"], ["presence_clear", "presence cleared (room empty)"], ["motion", "motion only"]];
          const renderRules = () => {
              listWrap.innerHTML = "";
              const rules = window.haTriggers.rules();
              if (!rules.length) { const e = document.createElement("div"); e.style.cssText = "font-size:11px;color:#7a8290;"; e.textContent = "No rules yet — add one below."; listWrap.appendChild(e); return; }
              rules.forEach(r => {
                  const row = document.createElement("div"); row.style.cssText = "display:flex;gap:8px;align-items:center;font-size:11px;color:#cde;border:1px solid #23303f;border-radius:7px;padding:5px 8px;flex-wrap:wrap;";
                  const en = document.createElement("input"); en.type = "checkbox"; en.checked = r.enabled !== false; en.title = "enabled";
                  const desc = document.createElement("span"); desc.style.flex = "1"; desc.style.fontFamily = "ui-monospace,monospace";
                  const actLbl = (ACTIONS.find(a => a[0] === r.action) || [r.action, r.action])[1];
                  desc.textContent = (r.match || "(any)") + " · " + (r.event || "any") + " → " + actLbl + (r.param ? (' "' + r.param + '"') : "");
                  const del = document.createElement("button"); del.textContent = "\u2715"; del.style.cssText = "padding:2px 7px;background:#16202c;color:#f88;border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:10px;";
                  en.onchange = () => { const all = window.haTriggers.rules(); const t = all.find(x => x.id === r.id); if (t) { t.enabled = en.checked; window.haTriggers.save(all); } };
                  del.onclick = () => { window.haTriggers.save(window.haTriggers.rules().filter(x => x.id !== r.id)); renderRules(); };
                  row.append(en, desc, del); listWrap.appendChild(row);
              });
          };
          // add form
          const add = document.createElement("div"); add.style.cssText = "border:1px dashed #2a3340;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px;";
          const mkIn = (ph) => { const i = document.createElement("input"); i.placeholder = ph; i.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; return i; };
          const mkSel = (opts) => { const sel = document.createElement("select"); sel.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;"; opts.forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); }); return sel; };
          const mIn = mkIn("entity match, e.g. living_room  (blank = any)");
          const evSel = mkSel(EVENTS); const acSel = mkSel(ACTIONS);
          const pIn = mkIn('param: message text / hex color / scene.id (use {name})');
          const addBtn = document.createElement("button"); addBtn.textContent = "+ Add rule"; addBtn.style.cssText = "align-self:flex-start;padding:5px 12px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:12px;";
          addBtn.onclick = () => { const rules = window.haTriggers.rules(); rules.push({ id: "r" + Date.now().toString(36), match: mIn.value.trim(), event: evSel.value, action: acSel.value, param: pIn.value.trim(), enabled: true, cooldownMs: 15000 }); window.haTriggers.save(rules); mIn.value = pIn.value = ""; renderRules(); msg.textContent = "\u2713 rule added"; msg.style.color = "#9fe88f"; };
          add.append(mIn, evSel, acSel, pIn, addBtn); host.appendChild(add);
          // seen entities helper
          const seenWrap = document.createElement("div"); seenWrap.style.cssText = "display:flex;flex-direction:column;gap:3px;margin-top:4px;";
          const seenBtn = document.createElement("button"); seenBtn.textContent = "Show sensors seen so far"; seenBtn.style.cssText = "align-self:flex-start;padding:3px 10px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:5px;cursor:pointer;font-size:11px;";
          const seenList = document.createElement("div"); seenList.style.cssText = "font-size:10px;color:#7a8290;font-family:ui-monospace,monospace;";
          seenBtn.onclick = () => { const sn = window.haTriggers.seen(); seenList.innerHTML = sn.length ? sn.map(e => e.id + " (" + e.type + ")").join("<br>") : "(none seen yet — trip a sensor)"; };
          seenWrap.append(seenBtn, seenList); host.appendChild(seenWrap);
          host.appendChild(msg);
          renderRules();
      },
    },
] });

// v1085 — KPop Listener control minitab: on/off (toasts), launch/stop the
// listener process (PowerShell or Python), mute TTS, and review the clipboard
// capture queue (recent snippets the clip-saver grabbed). Talks to window.kpop +
// the bridge /kpop/* routes.
_schema.push({ id: "kpopListener", label: "KPop Listener", icon: "📋", controls: [
    { id: "kpopCtl", type: "custom", label: "Clipboard listener control",
      render(host) {
          host.style.cssText = "display:flex; flex-direction:column; gap:8px;";
          const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290; font-size:11px;";
          hint.innerHTML = 'The PowerShell/Python clipboard listener watches for code snippets and saves them. Start/stop it, toggle its toasts + TTS, and review what it has captured.';
          host.appendChild(hint);
          const statusEl = document.createElement("div"); statusEl.style.cssText = "font-size:12px; font-family:ui-monospace,monospace;"; host.appendChild(statusEl);
          // engine select + launch/stop
          const launchRow = document.createElement("div"); launchRow.style.cssText = "display:flex; gap:7px; align-items:center; flex-wrap:wrap;";
          const engSel = document.createElement("select"); engSel.style.cssText = "padding:5px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
          [["powershell", "PowerShell"], ["python", "Python"]].forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; engSel.appendChild(o); });
          const mkBtn = (txt, col) => { const b = document.createElement("button"); b.textContent = txt; b.style.cssText = "padding:5px 11px;background:#16202c;color:" + (col || "#cde") + ";border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:12px;"; return b; };
          const launchBtn = mkBtn("▶ Launch", "#9fe88f"), stopBtn = mkBtn("⏹ Stop", "#ffb4b4");
          launchRow.append(engSel, launchBtn, stopBtn); host.appendChild(launchRow);
          // toggles
          const togRow = document.createElement("div"); togRow.style.cssText = "display:flex; gap:16px; flex-wrap:wrap; font-size:12px; color:#cde;";
          const enLbl = document.createElement("label"); enLbl.style.cssText = "display:flex;gap:6px;align-items:center;"; const enChk = document.createElement("input"); enChk.type = "checkbox"; try { enChk.checked = !!(window.kpop && window.kpop.isEnabled && window.kpop.isEnabled()); } catch {} enLbl.append(enChk, document.createTextNode("Toasts enabled"));
          const muLbl = document.createElement("label"); muLbl.style.cssText = "display:flex;gap:6px;align-items:center;"; const muChk = document.createElement("input"); muChk.type = "checkbox"; try { muChk.checked = !!(window.kpop && window.kpop.isMuted && window.kpop.isMuted()); } catch {} muLbl.append(muChk, document.createTextNode("Mute TTS"));
          togRow.append(enLbl, muLbl); host.appendChild(togRow);
          const actRow = document.createElement("div"); actRow.style.cssText = "display:flex; gap:7px; flex-wrap:wrap;";
          const testBtn = mkBtn("Test toast"); actRow.append(testBtn); host.appendChild(actRow);
          const msg = document.createElement("span"); msg.style.cssText = "font-size:11px; color:#8b97a8; min-height:14px;"; host.appendChild(msg);
          // queue
          const qHead = document.createElement("div"); qHead.style.cssText = "display:flex; gap:8px; align-items:center; margin-top:6px; padding-top:6px; border-top:1px solid #23303f;";
          const qTitle = document.createElement("b"); qTitle.textContent = "Clipboard queue"; qTitle.style.cssText = "font-size:12px; color:#cde; flex:1;";
          const qRefresh = mkBtn("↻"), qClear = mkBtn("Clear", "#f88");
          qHead.append(qTitle, qRefresh, qClear); host.appendChild(qHead);
          const qList = document.createElement("div"); qList.style.cssText = "display:flex; flex-direction:column; gap:4px; max-height:200px; overflow:auto;"; host.appendChild(qList);

          const setMsg = (t, ok) => { msg.textContent = t; msg.style.color = ok === false ? "#f88" : (ok ? "#9fe88f" : "#8b97a8"); };
          async function refreshStatus() {
              try { const s = await (await fetch("/kpop/status", { cache: "no-store" })).json(); const run = s && s.running, stale = s && s.stale; statusEl.innerHTML = run ? '<span style="color:#9fe88f">\u25CF listener running</span>' : (stale ? '<span style="color:#ffd884">\u25D0 stale (recently seen)</span>' : '<span style="color:#6b7686">\u25CB not running</span>'); }
              catch { statusEl.textContent = "(bridge offline)"; }
          }
          async function refreshQueue() {
              try { const j = await (await fetch("/kpop/queue", { cache: "no-store" })).json(); const items = (j && j.items) || []; qList.innerHTML = "";
                  if (!items.length) { const e = document.createElement("div"); e.style.cssText = "font-size:11px;color:#7a8290;"; e.textContent = "Queue empty — captures appear here once the clip-saver grabs a snippet."; qList.appendChild(e); return; }
                  items.forEach(it => { const row = document.createElement("div"); row.style.cssText = "border:1px solid #23303f;border-radius:7px;padding:6px 8px;background:#0e131b;";
                      const top = document.createElement("div"); top.style.cssText = "display:flex;gap:8px;font-size:11px;"; const fn = document.createElement("b"); fn.textContent = it.file || "(unnamed)"; fn.style.cssText = "color:#9bd6ff;flex:1;font-family:ui-monospace,monospace;word-break:break-all;"; const meta = document.createElement("span"); meta.style.cssText = "color:#7a8290;font-size:10px;white-space:nowrap;"; const t = it.at ? new Date(it.at).toLocaleTimeString() : ""; meta.textContent = (it.size ? (it.size + "b · ") : "") + t; top.append(fn, meta); row.appendChild(top);
                      if (it.preview) { const pv = document.createElement("div"); pv.style.cssText = "font-size:10px;color:#8b97a8;font-family:ui-monospace,monospace;white-space:pre-wrap;max-height:42px;overflow:hidden;margin-top:3px;"; pv.textContent = it.preview; row.appendChild(pv); }
                      qList.appendChild(row); });
              } catch { qList.innerHTML = '<div style="font-size:11px;color:#f88">queue unreachable</div>'; }
          }
          launchBtn.addEventListener("click", async () => { setMsg("launching…"); try { const r = await (await fetch("/kpop/launch?engine=" + engSel.value, { method: "POST" })).json(); setMsg(r && (r.ok || r.pid) ? ("\u2713 launched (" + engSel.value + (r.pid ? (" pid " + r.pid) : "") + ")") : (r && r.error || "failed"), !(r && r.error)); } catch { setMsg("failed", false); } setTimeout(refreshStatus, 800); });
          stopBtn.addEventListener("click", async () => { setMsg("stopping…"); try { const r = await (await fetch("/kpop/stop", { method: "POST" })).json(); setMsg("\u2713 stopped", true); } catch { setMsg("failed", false); } setTimeout(refreshStatus, 800); });
          enChk.addEventListener("change", () => { try { window.kpop && window.kpop.setEnabled(enChk.checked); setMsg(enChk.checked ? "\u2713 toasts on" : "toasts off", true); } catch {} });
          muChk.addEventListener("change", () => { try { window.kpop && window.kpop.setMuted(muChk.checked); setMsg(muChk.checked ? "\u2713 TTS muted" : "TTS unmuted", true); } catch {} });
          testBtn.addEventListener("click", () => { try { window.kpop && window.kpop.info && window.kpop.info("KPop test", "Listener panel test toast"); setMsg("\u2713 sent", true); } catch { setMsg("kpop client not ready", false); } });
          qRefresh.addEventListener("click", refreshQueue);
          qClear.addEventListener("click", async () => { try { await fetch("/kpop/queue/clear", { method: "POST" }); refreshQueue(); setMsg("\u2713 cleared", true); } catch {} });
          refreshStatus(); refreshQueue();
          const iv = setInterval(refreshStatus, 4000); host._kpopIv = iv;
      },
    },
] });

// v1045 — fold the KPop-panel gauge toggles (the "Avatar Gauges" section) into
// the single Avatar Settings tab, so every avatar/gauge setting lives together.
(() => {
    const g = _schema.find(s => s && s.id === "avatarGauges");
    const a = _schema.find(s => s && s.id === "avatar");
    if (g && a) { a.controls.push(...g.controls); const i = _schema.indexOf(g); if (i >= 0) _schema.splice(i, 1); }
})();

// v1050 — group the Connectors section by topic with full-width header rows,
// reordering related controls together (Discord, Twitch, Camera, AI/data keys,
// Sheets). Done by id post-build so each control keeps its closure; all groups
// stay visible in one scrollable panel (no hide-others sub-tabs yet).
(() => {
    const sec = _schema.find(s => s && s.id === "discord");   // the Connectors section
    if (!sec || !Array.isArray(sec.controls)) return;
    const byId = {}; for (const c of sec.controls) if (c && c.id) byId[c.id] = c;
    const hdr = (title, key) => ({ id: "_grp_" + key, type: "custom", label: title, render(host) {
        host.style.cssText = "padding:0; border:0;";
        const d = document.createElement("div"); d.textContent = title;
        d.style.cssText = "margin:16px 0 2px; padding:5px 6px; font-size:11px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#9bd6ff; border-top:1px solid rgba(120,180,255,0.18); border-bottom:1px solid rgba(120,180,255,0.28);";
        host.appendChild(d);
    } });
    const groups = [
        { title: "🔗 Get started", key: "start", ids: ["setupLinks"] },
        { title: "💬 Discord", key: "discord", ids: ["discordWebhook", "discordVoice"] },
        { title: "🟣 Twitch", key: "twitch", ids: ["twitchChat", "twitchEvents"] },
        { title: "📷 Camera", key: "camera", ids: ["ipCamera"] },
        { title: "🔑 AI & service keys", key: "keys", ids: ["geminiKey", "otherKey", "fmpKey", "aiKeyStatus", "genAsset"] },
        { title: "📊 Google Sheets", key: "sheets", ids: ["sheetsCreds", "sheetsTest"] },
    ];
    const out = [], used = new Set();
    for (const g of groups) {
        const members = g.ids.map(id => byId[id]).filter(Boolean);
        if (!members.length) continue;
        out.push(hdr(g.title, g.key));
        for (const m of members) { out.push(m); used.add(m.id); }
    }
    for (const c of sec.controls) if (c && c.id && !used.has(c.id) && !/^_grp_/.test(c.id)) out.push(c);   // keep any uncategorised control
    sec.controls = out;
})();

// v1093 — split the World/terrain tabs into their own "Terrain Settings" panel.
// _schema stays the full list (remote phone control + describe/apply still use it);
// each PC hub renders a filtered view of it.
// v1494 — consolidate Settings categories (from Geek's screenshots): dedupe the tabs that
// shared an id (so their 2nd tab was unreachable) and merge related tabs together, recovering
// any controls that were stranded. Runs on _schema before the terrain/main split + the sort.
(function consolidateSettingsSchema() {
    const all = (id) => _schema.filter((s) => s && s.id === id);
    const first = (id) => _schema.find((s) => s && s.id === id);
    const drop = (sec) => { const i = _schema.indexOf(sec); if (i >= 0) _schema.splice(i, 1); };
    const mergeDupes = (id, prepend) => {
        const dl = all(id); if (dl.length < 2) return;
        const keep = dl[0];
        for (let k = 1; k < dl.length; k++) {
            keep.controls = prepend ? (dl[k].controls || []).concat(keep.controls || []) : (keep.controls || []).concat(dl[k].controls || []);
            drop(dl[k]);
        }
    };
    const mergeInto = (srcId, dstId) => {
        const src = first(srcId), dst = first(dstId);
        if (src && dst && src !== dst) { dst.controls = (dst.controls || []).concat(src.controls || []); drop(src); }
    };
    mergeDupes("assets", true);            // two "Assets" -> one (folder + gmail-safe controls to the front)
    mergeDupes("kpopListener", false);     // two "KPop Listener" -> one (recovers the clipboard-listener control)
    { const s = first("autostart"); if (s) s.label = "Demo list"; }                 // Auto-start -> Demo list
    mergeInto("avatarGaugeToggles", "avatar");                                       // Avatar Gauges -> Avatar Settings
    mergeInto("customAvatar", "avatar");                                             // Custom Avatar (GLB) -> Avatar Settings
    // v1560 — PalChat (M1<->M2) is an avatar feature: move it from Assets into Avatar Settings.
    try { const _s = first("assets"), _d = first("avatar"); if (_s && _d && Array.isArray(_s.controls)) { const _i = _s.controls.findIndex(c => c && c.id === "palChat"); if (_i >= 0) { const [_c] = _s.controls.splice(_i, 1); (_d.controls = _d.controls || []).push(_c); } } } catch {}
    // v1560 — markitdown / Firecrawl / Immich became standalone Applications (Markdown, Immich);
    // drop their controls from Settings -> Assets so they live in one place.
    try { const _a = first("assets"); if (_a && Array.isArray(_a.controls)) _a.controls = _a.controls.filter(c => !c || !["docToMarkdown", "webToMarkdown", "immichPhotos"].includes(c.id)); } catch {}
    { const s = first("sttVoice"); if (s) s.label = "Speech (STT) / Voice (TTS)"; }  // Speech (STT) + Voice (TTS) merge
    mergeInto("ttsVoice", "sttVoice");
})();

const TERRAIN_TAB_IDS = ["world", "terrain", "lava", "lahar", "water", "storms", "freeze", "slide", "fire", "quake"];
const _terrainSchema = _schema.filter((t) => TERRAIN_TAB_IDS.includes(t.id));
const _mainSchema = _schema.filter((t) => !TERRAIN_TAB_IDS.includes(t.id));
const settingsHub = new SettingsHub(_mainSchema);
const terrainHub = new SettingsHub(_terrainSchema);
window.terrainSettings = {
    open:   () => terrainHub.open(),
    close:  () => terrainHub.close(),
    toggle: () => terrainHub.toggle(),
};
window.settings = {
    open:   (catId) => settingsHub.open(catId),
    close:  () => settingsHub.close(),
    toggle: () => settingsHub.toggle(),
};
// v1576 — open Settings, optionally jumped straight to a section. The standalone Outlook Rules
// app calls window.opener.openSettings("emailRules") from its "Email Rules" link.
window.openSettings = (catId) => { try { settingsHub.open(catId); } catch {} };
// Deep link: /index.html#settings=<catId> (or ?settings=<catId>) opens that section once booted.
try {
    const _ds = ((location.hash.match(/[#&]settings=([A-Za-z0-9_]+)/) || location.search.match(/[?&]settings=([A-Za-z0-9_]+)/) || [])[1]) || "";
    // v1817 — optional &panel=<controlId> scrolls to a specific control within the section
    // (e.g. ?settings=discord&panel=drivePanel lands on Connectors and scrolls to Google Drive).
    const _dp = ((location.hash.match(/[#&]panel=([A-Za-z0-9_]+)/) || location.search.match(/[?&]panel=([A-Za-z0-9_]+)/) || [])[1]) || "";
    if (_ds) setTimeout(() => {
        try { settingsHub.open(_ds); } catch {}
        if (_dp) setTimeout(() => {
            try {
                // controls render with a data-ctl-id; scroll the matching one into view + flash it
                const el = document.querySelector('[data-ctl-id="' + _dp + '"]') || document.getElementById("ctl_" + _dp);
                if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.style.transition = "background 0.3s"; const _bg = el.style.background; el.style.background = "rgba(90,200,255,0.12)"; setTimeout(() => { el.style.background = _bg; }, 1400); }
            } catch {}
        }, 300);
    }, 400);
} catch {}

// v850 — Remote settings control. The phone "PC Settings" tab requests
// a description of the schema via `settings:describe`; PC replies with
// `settings:schema` carrying a JSON-safe snapshot. The phone sends
// `settings:set {tabId, controlId, value}` for each change; PC applies
// + replies with `settings:setResult` so the phone can confirm or revert.
try {
    bridge.on("settings:describe", () => {
        try {
            const payload = describeSettingsSchema(_schema);
            bridge.emit("settings:schema", { ok: true, schema: payload, ts: Date.now() });
        } catch (e) {
            bridge.emit("settings:schema", { ok: false, error: e?.message ?? String(e) });
        }
    });
    bridge.on("settings:set", (msg) => {
        const tabId  = String(msg?.tabId  ?? "");
        const ctrlId = String(msg?.controlId ?? "");
        const value  = msg?.value;
        const result = applySettingsValue(_schema, tabId, ctrlId, value);
        // Reply with both the result AND a hint of which control was
        // hit so the phone can correlate even if multiple requests are
        // in flight.
        bridge.emit("settings:setResult", {
            ...result, tabId, controlId: ctrlId, ts: Date.now(),
        });
    });
} catch (e) {
    console.warn("[v850] settings remote wiring failed:", e?.message ?? e);
}

// Keep graphics toggles live the instant they change in either panel.
// v434 — toggling smooth terrain forces a chunk re-mesh in the new style.
try {
    renderer.smoothTerrain = gfxSettings.get("mc_terrain");
    if (renderer.smoothTerrain) {
        console.log("%c[MC] smooth terrain is ON (persisted setting from a prior session). The world is being marched into faceted triangles instead of blocky voxels. Run smoothTerrain(false) + reload to go back to blocky.", "color:#e9a");
    }
    gfxSettings.onChange((key) => {
        if (key === "mc_terrain") {
            renderer.smoothTerrain = gfxSettings.get("mc_terrain");
            renderer.meshes.clear();   // missing meshes rebuild next frame
            console.log(`[MC] smooth terrain ${renderer.smoothTerrain ? "ON" : "OFF"} — rebuilding chunks`);
        }
    });
} catch {}
window.smoothTerrain = (on = true) => { try { gfxSettings.set("mc_terrain", on); } catch {} };
// Open affordance: a tab (replaces hunting through menubars). v447 — moved
// to the BOTTOM edge at the right so it sits in the bottom-right corner with
// the arrow pointing up (▲), grouped with the eye toggle.
const settingsTab = createMiniTab({
    edge: "bottom",
    label: "⚙ SETTINGS",
    color: "voyager",
    onClick: () => settingsHub.toggle(),
});
try { settingsTab.id = "swek-settings-minitab"; settingsTab.style.left = "auto"; settingsTab.style.right = "48px"; } catch {}
try { settingsTab.style.display = "none"; } catch {}   // v1974 — SETTINGS now lives in the bottom-left icon rail; hide the old bottom-right tab
console.log("[SETTINGS] consolidated panel ready — top '⚙ SETTINGS' tab or window.settings.open()");
// v1093 — Terrain Settings mini-tab, placed just LEFT of the Settings tab. Shown
// only on demos that render terrain (demo.terrain === true) or Blank World;
// hidden on unrelated demos.
const terrainTab = createMiniTab({
    edge: "bottom",
    label: "\uD83C\uDF0D World Settings",
    color: "voyager",
    onClick: () => terrainHub.toggle(),
});
const _placeTerrainTab = () => {
    // v1574 — TERRAIN moved to the RIGHT-edge rail; minitabLayout auto-stacks it, so clear any manual placement.
    try { terrainTab.style.left = "auto"; terrainTab.style.right = "auto"; } catch {}
};
const _terrainDemoShows = (demo) => !!(demo && (demo.terrain === true || demo.id === "blank_sandbox"));
let _terrainTabShown = null;
const _updateTerrainTab = () => {
    try {
        const show = _terrainDemoShows(demoManager.current);
        terrainTab.style.display = show ? "" : "none";
        if (show) { if (!_terrainTabShown) _placeTerrainTab(); }        // when it comes, and not twice a second: ui/minitabLayout.js puts it in its place
        else if (_terrainTabShown) { try { terrainHub.close(); } catch {} }
        _terrainTabShown = show;
    } catch {}
};
_updateTerrainTab();
window.addEventListener("resize", _placeTerrainTab);
setInterval(_updateTerrainTab, 500);
console.log("[TERRAIN SETTINGS] split out \u2014 '\u26F0 TERRAIN' tab (terrain demos only) or window.terrainSettings.open()");
// v436 — retire the standalone GFX tab/panel: the hub now covers every
// graphics toggle plus frustum cull + quality presets. gfxSettings stays
// as the data layer; we just hide its now-redundant open affordance.
try { if (gfxSettings._tab) gfxSettings._tab.style.display = "none"; } catch {}

// Round 219 — WAD level transition loop. When the player walks into an
// open exit portal, generate a fresh level via Ollama and restart FPS
// at the new spawn. Reuses the same prompt by default, so successive
// dungeons feel cohesive; user can override by setting
// window.fps._nextLevelPrompt before clearing.
fpsShooter.onExitEntered(() => {
    const prompt = fpsShooter._nextLevelPrompt
                || fpsShooter.levelName
                || "an underground dungeon with traps and treasure";
    // Round 221 — if autopilot was active when the player walked
    // through the exit, keep it active across the level transition
    // (so the AI plays through multiple dungeons in sequence).
    const wasAutoplay = fpsAutopilot.active;
    // Round 222 — bump the dungeon level counter + escalate bot density
    // ever so gently (0.7 at LV1, 0.9 at LV5, capped at 1.2 at LV10+).
    fpsShooter.levelNumber++;
    const lvl = fpsShooter.levelNumber;
    const density = Math.min(1.2, 0.7 + (lvl - 1) * 0.05);
    // Brief delay so audio cue + toast read before the world shifts
    setTimeout(async () => {
        fpsShooter.stop();
        try {
            await fpsShooter.start({
                wadLevel: prompt,
                spawnBots: true,
                botDensity: density,
            });
            if (wasAutoplay) {
                setTimeout(() => fpsAutopilot.engage(), 1200);
            }
        } catch (e) {
            console.warn("[FPS] next-level transition failed:", e?.message ?? e);
        }
    }, 900);
});
}
