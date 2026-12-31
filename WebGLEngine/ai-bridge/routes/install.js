// WebGLEngine/ai-bridge/routes/install.js -- 2026-12-30 -- /install ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 3 places, so there are 3 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, _applyTrellisPatch, _comfyRoot, _macosVersion, _TRELLIS_PATCHES, loadInstallCatalog }) {

    // Round 339 — POST /install/exec
    //
    // Executes an install step from the front-end Install Panel. The
    // browser never sends raw commands — it sends an item id, and the
    // bridge looks up the canonical command set from a server-side
    // catalog. This means the user can curate which steps are safe to
    // automate, and a hostile page can't pipe `rm -rf` through.
    //
    // Request body: { id, dryRun?: bool }
    // Response:     { ok, id, ran:[{cmd, exitCode, stdout, stderr}], elapsed_ms }
    //
    // Notes:
    //   - Only items with non-empty `cmds` arrays are runnable
    //   - Comment-only entries (lines starting with "#") are skipped
    //   - Each command runs to completion before the next starts
    //   - Hard cap of 60s per individual command (most are <5s)
    //   - Dangerous patterns (rm -rf /, format, del /s) are rejected
    //     server-side as a second line of defense
    // v652 — POST /install/uninstall  { id, dryRun? }
    //   Auto-derives uninstall commands from the catalog entry's install
    //   commands. Supports two safe patterns:
    //     1. git-clone into custom_nodes  → Remove-Item -Recurse -Force <path>
    //     2. pip install <pkg>            → <python> -m pip uninstall -y <pkg>
    //   Returns { ok, id, derived: [cmds], ran: [...] }. When dryRun=true,
    //   returns the derived commands without running them so the UI can
    //   show a preview + confirmation. Entries that don't match either
    //   pattern return ok=false with the items it couldn't derive.
    //   Same destructive-pattern guard as /install/exec — defense in depth.
    if (req.method === "POST" && req.url === "/install/uninstall") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 4096) { res.writeHead(413); res.end("body too large"); req.destroy(); } });
        req.on("end", async () => {
            let data; try { data = JSON.parse(body || "{}"); }
            catch { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "invalid_json" })); return; }
            const id = String(data.id || "").trim();
            const dryRun = !!data.dryRun;
            // Look up the catalog entry
            const catalog = loadInstallCatalog();
            const item = catalog && catalog[id];
            if (!item || !Array.isArray(item.cmds)) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "no_cmds_for_id", id })); return;
            }
            // Derive uninstall commands from install commands.
            const derived = [];
            const skipped = [];
            for (const raw of item.cmds) {
                const cmd = String(raw).trim();
                if (!cmd || cmd.startsWith("#")) continue;
                // Pattern 1: git clone <url> <path>  OR  git clone <url>  (last token after a 'cd <dir>' chain)
                //  We look for `git clone https://...repo.git`. If the cmd also has `cd <dir>` before it,
                //  the clone target is <dir>\<repo-name>.
                const cloneMatch = cmd.match(/git\s+clone\s+(?:--depth=?\d+\s+)?(?:--single-branch\s+)?(?:--recursive\s+)?(?:--branch=?\S+\s+)?(https?:\/\/\S+?)(?:\.git)?(?:\s+(\S+))?/i);
                if (cloneMatch) {
                    const url  = cloneMatch[1];
                    const dest = cloneMatch[2];
                    let repoDir;
                    if (dest && !dest.startsWith("-")) {
                        repoDir = dest;
                    } else {
                        // Derive repo name from the URL's last path segment.
                        const m = url.match(/\/([^/]+?)(?:\.git)?$/);
                        const repoName = m ? m[1] : null;
                        if (!repoName) { skipped.push({ cmd, reason: "couldn't extract repo name" }); continue; }
                        // If the install cmd starts with `cd <baseDir>`, the clone target is <baseDir>\<repoName>.
                        const cdMatch = cmd.match(/^cd\s+([A-Za-z]:\\[^;]+?)(?:\s*;|\s*&&)/);
                        repoDir = cdMatch ? (cdMatch[1].trim() + "\\" + repoName) : repoName;
                    }
                    derived.push(`if (Test-Path '${repoDir.replace(/'/g, "''")}') { Remove-Item -Recurse -Force '${repoDir.replace(/'/g, "''")}'; Write-Host 'removed ${repoDir.replace(/'/g, "''")}' } else { Write-Host 'not present: ${repoDir.replace(/'/g, "''")}' }`);
                    continue;
                }
                // Pattern 2: <python> -m pip install <pkg> [<pkg2> ...]
                const pipMatch = cmd.match(/(.+?\bpython(?:\.exe)?)\s+-m\s+pip\s+install\s+(.+)$/i);
                if (pipMatch) {
                    const pyExe = pipMatch[1].trim();
                    // Strip pip flags + URLs, keep package names + version specs
                    const rest = pipMatch[2].split(/\s+/).filter(t => t && !t.startsWith("-") && !t.startsWith("http") && !t.startsWith("git+") && !t.startsWith("./") && !/\.whl$/i.test(t));
                    if (rest.length) {
                        // Normalize "pkg==1.2.3" → "pkg"
                        const names = rest.map(t => t.split(/[=<>!~@]/)[0]).filter(Boolean);
                        derived.push(`& '${pyExe.replace(/'/g, "''")}' -m pip uninstall -y ${names.join(" ")}`);
                        continue;
                    }
                }
                skipped.push({ cmd: cmd.slice(0, 120), reason: "no uninstall pattern" });
            }
            if (derived.length === 0) {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, id, error: "no_safe_uninstall_pattern_matched", skipped }));
                return;
            }
            // Same destructive-pattern guard as /install/exec
            const DANGER = /\b(rm\s+-rf\s+\/|format\s+[a-z]:|del\s+\/[sf]\s|rd\s+\/s\s|shutdown\b|remove-item\s+-recurse\s+-force\s+['"]?[a-z]:\\?['"]?\s*$)/i;
            for (const cmd of derived) {
                if (DANGER.test(cmd)) { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "dangerous_uninstall_command", id, cmd })); return; }
            }
            if (dryRun) {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, id, dryRun: true, derived, skipped }));
                return;
            }
            // Execute sequentially (best-effort — errors on individual cmds are returned, not thrown).
            const { exec } = require("child_process");
            const ran = [];
            const isWin = process.platform === "win32";
            for (const cmd of derived) {
                const r = await new Promise((resolve) => {
                    const shellCmd = isWin ? `powershell.exe -NoProfile -Command "${cmd.replace(/"/g, '\\"')}"` : cmd;
                    exec(shellCmd, { timeout: 120_000, maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
                        resolve({ cmd, exitCode: err ? (err.code ?? 1) : 0, stdout: String(stdout || "").slice(0, 8192), stderr: String(stderr || "").slice(0, 8192) });
                    });
                });
                ran.push(r);
            }
            const allOk = ran.every(r => r.exitCode === 0);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: allOk, id, derived, ran, skipped }));
        });
        return;
    }

    if (req.method === "POST" && req.url === "/install/exec") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
            if (body.length > 4096) {
                res.writeHead(413); res.end("body too large");
                req.destroy();
            }
        });
        req.on("end", async () => {
            let data;
            try { data = JSON.parse(body || "{}"); }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid_json" }));
                return;
            }
            const id = String(data.id || "").trim();
            const dryRun = !!data.dryRun;

            // v471 — code-patch items are applied in Node (fs + regex),
            // idempotently, instead of shelling out. Catches them before the
            // catalog/cmds lookup so they don't need (fragile) PowerShell cmds.
            if (_TRELLIS_PATCHES[id]) {
                if (dryRun) {
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: true, id, dryRun: true, patch: true, file: _TRELLIS_PATCHES[id].file }));
                    return;
                }
                const comfyRoot = _comfyRoot();
                const r = _applyTrellisPatch(comfyRoot, id);
                const dumpText = (r.dump && r.dump.length)
                    ? `\n\n--- lines mentioning "${_TRELLIS_PATCHES[id].keyword}" (paste back if it still misses) ---\n${r.dump.join("\n")}`
                    : "";
                res.writeHead(200, { "Content-Type": "application/json" });
                // Shape it like an exec result so the panel renders it uniformly.
                res.end(JSON.stringify({
                    ok: r.ok, id, patch: true, status: r.status, detail: r.detail, dump: r.dump || null,
                    ran: [{ cmd: `patch ${id} → ${r.file || _TRELLIS_PATCHES[id].file}`,
                            exitCode: r.ok ? 0 : 1,
                            stdout: r.ok ? `${r.status}: ${r.detail}` : "",
                            stderr: r.ok ? "" : `${r.status}: ${r.detail}${dumpText}` }],
                }));
                return;
            }

            const item = loadInstallCatalog()[id];
            if (!item) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "unknown_id", id }));
                return;
            }
            // v3334 -- *** THE ROW GETS TO REFUSE BEFORE A SINGLE COMMAND RUNS. *** Until now the only way a
            // catalog entry could say "this machine cannot run this" was English in its description, which no
            // check reads and no button honours -- so app-apple-container's Mac path happily recommended
            // Apple-Silicon software to an Intel Mac. `requires` is DATA, and this is the one place that reads
            // it. Rows without a `requires` behave exactly as they did, so nothing regresses.
            try {
                const pr = require("../platformRequires.js");
                if (item.requires) {
                    const env = { platform: process.platform, arch: process.arch, macosVersion: _macosVersion() };
                    const verdict = pr.checkRequires(item.requires, env);
                    if (!verdict.ok) {
                        const why = pr.explain(id, verdict, item.requires);
                        console.log("[install] " + why);
                        res.writeHead(409, { "Content-Type": "application/json" });
                        // 409, not 400: the request was well formed and the row is real. THE MACHINE IS THE
                        // PROBLEM, and a 400 would have somebody looking for a typo in their own request.
                        res.end(JSON.stringify({ ok: false, error: "requirements_not_met", id, unmet: verdict.unmet, why,
                                                 ran: [{ cmd: "(refused before running)", exitCode: 1, stdout: "", stderr: why }] }));
                        return;
                    }
                }
            } catch (e) {
                // A refusal engine that throws must not become a way to install anything. Fail CLOSED.
                console.log("[install] requirement check threw: " + (e && e.message));
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "requirement_check_failed", id, why: "the requirement check threw, and an unchecked requirement is not a satisfied one: " + (e && e.message) }));
                return;
            }
            // v1255 (#20) — platform-aware command set: prefer cmdsMac on macOS /
            // cmdsLinux on Linux when the catalog provides them, else fall back to cmds
            // (the Windows default). Read into a local so the cached catalog isn't mutated.
            const cmds = (process.platform === "darwin" && Array.isArray(item.cmdsMac) && item.cmdsMac.length) ? item.cmdsMac
                       : (process.platform === "linux" && Array.isArray(item.cmdsLinux) && item.cmdsLinux.length) ? item.cmdsLinux
                       : item.cmds;
            if (!Array.isArray(cmds) || cmds.length === 0) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "no_commands_for_id", id }));
                return;
            }
            // Filter out comment-only lines
            const actionable = cmds.filter(c => {
                const t = String(c).trim();
                return t && !t.startsWith("#");
            });
            if (actionable.length === 0) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "comment_only", id, cmds }));
                return;
            }
            // Second-line safety: reject obvious destructive patterns
            const DANGER = /\b(rm\s+-rf\s+\/|format\s+[a-z]:|del\s+\/[sf]\s|rd\s+\/s\s|shutdown\b)/i;
            for (const cmd of actionable) {
                if (DANGER.test(cmd)) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "dangerous_command", id, cmd }));
                    return;
                }
            }
            if (dryRun) {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, id, dryRun: true, cmds: actionable }));
                return;
            }
            // Execute sequentially. Use PowerShell on Windows so `cd`,
            // semicolons, and the various invocation styles work.
            const { exec } = require("child_process");
            // v480 — per-item timeout. Source builds (cubvh) clone submodules
            // and compile CUDA for minutes; the old flat 60s cap killed them
            // mid-fetch (the user's 60040ms exit). Honor item.timeoutMs, cap 30m.
            const cmdTimeoutMs = Math.min(
                (item.timeoutMs && Number.isFinite(item.timeoutMs)) ? item.timeoutMs : 60_000,
                30 * 60_000);
            const t0 = Date.now();
            const ran = [];
            const isWin = process.platform === "win32";
            for (const cmd of actionable) {
                // v1089 — {{BRIDGE}} resolves to the ai-bridge dir so catalog
                // entries can run vendored installers (e.g. installers/bun-install.ps1)
                // regardless of the bridge's working directory.
                const cmdResolved = cmd.replace(/\{\{BRIDGE\}\}/g, __dirname);
                const r = await new Promise((resolve) => {
                    const shellCmd = isWin
                        ? `powershell.exe -NoProfile -Command "${cmdResolved.replace(/"/g, '\\"')}"`
                        : cmdResolved;
                    exec(shellCmd, { timeout: cmdTimeoutMs, maxBuffer: 16 * 1024 * 1024 }, (err, stdout, stderr) => {
                        const timedOut = err && err.killed;
                        resolve({
                            cmd,
                            exitCode: err ? (err.code ?? 1) : 0,
                            stdout: String(stdout || "").slice(0, 32_768),
                            stderr: String(stderr || err?.message || "").slice(0, 32_768)
                                + (timedOut ? `\n[bridge] killed after ${Math.round(cmdTimeoutMs/1000)}s timeout — for long CUDA builds run this in your own PowerShell instead` : ""),
                        });
                    });
                });
                ran.push(r);
                // Stop the chain on first failure so the user sees the real error
                if (r.exitCode !== 0) break;
            }
            const elapsed_ms = Date.now() - t0;
            console.log(`[install/exec] ${id} → ${ran.length} cmd${ran.length === 1 ? "" : "s"}, ${elapsed_ms}ms`);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, id, ran, elapsed_ms }));
        });
        req.on("error", () => {
            try { res.writeHead(500); res.end("error"); } catch {}
        });
        return;
    }

    // Round 339 — GET /install/catalog (v347: now reads from editable JSON file)
    // Returns the server-side install catalog (id → cmds, ping, etc).
    // The browser can compare this against its own catalog to detect
    // drift, and use it to know which items are safely runnable. Also
    // returns the on-disk file path so the user knows where to edit.
    // v1592 — GET /install/gpu: detect the NVIDIA card's name, VRAM and compute capability, classify the
    // architecture, and return per-arch torch/CUDA + which Krea 2 Turbo quant fits. Lets OTHER people with
    // newer cards (Turing/Ampere/Ada/Blackwell) get correct guidance, not the Pascal-only defaults.
    if (req.method === "GET" && req.url === "/install/gpu") {
        const reply = (g) => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(g)); };
        // v1594 — shared Ollama LLM picker. Given a memory BUDGET in GB (dedicated VRAM, or unified-memory
        // headroom on a Mac), return the model tier that fits at Q4_K_M (the default quant). Verified
        // 2026-06-24: 8GB->7-8B, 12GB->14B, 16GB->20-27B, 24GB->32B, 48GB->70B. Tags from ollama.com/library.
        const ollamaPicks = (budgetGb) => {
            const b = budgetGb || 0;
            if (b >= 44) return { tier: "70B-class (Q4)", models: "llama3.3:70b, qwen2.5:72b (or gpt-oss:120b with offload)", tags: ["llama3.3:70b", "qwen2.5:72b"], note: "Workstation tier - near GPT-4-turbo locally. 48GB is the safe number." };
            if (b >= 22) return { tier: "32B-class (Q4)", models: "qwen3:32b, qwen2.5-coder:32b (best local coder), gemma3:27b, deepseek-r1:32b", tags: ["qwen3:32b", "qwen2.5-coder:32b", "gemma3:27b", "deepseek-r1:32b"], note: "The 24GB sweet spot - big jump over 8B." };
            if (b >= 15) return { tier: "20-27B-class (Q4)", models: "gpt-oss:20b, gemma3:27b (tight), qwen3-coder:30b (MoE, ~3B active)", tags: ["gpt-oss:20b", "gemma3:27b", "qwen3-coder:30b"], note: "16GB tier - 27B dense is a tight squeeze; MoE/20B run comfortably." };
            if (b >= 11) return { tier: "12-14B-class (Q4)", models: "qwen3:14b, gemma3:12b, phi4:14b, deepseek-r1:14b (or llama4:scout 17B MoE ~10GB)", tags: ["qwen3:14b", "gemma3:12b", "phi4:14b", "deepseek-r1:14b"], note: "12GB tier - strong reasoning with longer context." };
            if (b >= 7) return { tier: "7-8B-class (Q4)", models: "llama3.1:8b (safe default), qwen3:8b, qwen2.5-coder:7b (code), deepseek-r1:8b", tags: ["llama3.1:8b", "qwen3:8b", "qwen2.5-coder:7b", "deepseek-r1:8b"], note: "The sweet spot - full GPU speed ~40 tok/s at Q4_K_M." };
            if (b >= 5) return { tier: "3-4B-class (Q4)", models: "qwen3:4b, phi4-mini (3.8B), gemma3:4b, llama3.2:3b", tags: ["qwen3:4b", "phi4-mini", "gemma3:4b", "llama3.2:3b"], note: "Near-7B quality at ~2.5-3GB; fast and responsive." };
            return { tier: "1-2B small", models: "llama3.2:1b, gemma3:1b, qwen3:1.7b", tags: ["llama3.2:1b", "gemma3:1b", "qwen3:1.7b"], note: "Edge/on-device tier; basic chat + tool routing." };
        };
        if (process.platform === "darwin") {
            // v1594 — real Apple accounting: chip + unified memory, then the SAME Ollama picker (unified
            // memory lets a Mac run larger models than a same-size dedicated GPU). Krea via MPS/MLX, no fp8.
            require("child_process").exec("sysctl -n machdep.cpu.brand_string hw.memsize", { timeout: 5000 }, (e, out) => {
                const lines = String(out || "").trim().split(/\r?\n/);
                const chip = (lines[0] || "").trim() || "Mac";
                const memGb = Math.round((parseInt((lines[1] || "0").replace(/[^0-9]/g, ""), 10) || 0) / (1024 * 1024 * 1024));
                const apple = /Apple\s*M/i.test(chip);
                if (!apple) {
                    reply({ ok: true, gpu: chip, vendor: "AppleIntel", vramGb: memGb, computeCap: "", arch: "Intel Mac", fp8: false,
                        recommend: { torchCuda: "Intel Mac - no CUDA, no Metal LLM accel for big models. Ollama runs CPU-only (slow); ComfyUI is CPU/eGPU only.", kreaQuant: "GGUF small or skip", kreaNote: "CPU-only diffusion is very slow - prefer a CUDA/ROCm box or an Apple Silicon Mac.", comfyMin: "0.26.0", ollama: ollamaPicks(Math.max(2, memGb - 6)) } });
                    return;
                }
                const budget = Math.max(2, Math.round(memGb * 0.7));   // ~30% headroom for macOS + apps
                let kreaQuant, kreaNote;
                if (memGb >= 48) { kreaQuant = "bf16 / Raw (full)"; kreaNote = "Plenty of unified memory for the full bf16 transformer via ComfyUI MPS or an MLX build."; }
                else if (memGb >= 24) { kreaQuant = "bf16 Turbo or GGUF"; kreaNote = "24-32GB unified holds bf16 Turbo (tight); GGUF is the safe pick."; }
                else if (memGb >= 16) { kreaQuant = "GGUF Q4/Q5"; kreaNote = "16GB unified - use a GGUF quant via ComfyUI MPS."; }
                else { kreaQuant = "GGUF Q4 (small) or skip"; kreaNote = "Under 16GB unified - small GGUF only."; }
                const o = ollamaPicks(budget); o.note = o.note + " Apple unified memory runs larger models than a same-size dedicated GPU; MLX accel in Ollama needs 32GB+.";
                reply({ ok: true, gpu: chip, vendor: "Apple", vramGb: memGb, computeCap: "", arch: "Apple Silicon (" + chip.replace(/^Apple\s*/i, "") + ")", fp8: false,
                    recommend: {
                        torchCuda: "Metal / MPS, NOT CUDA. ComfyUI runs on Mac via MPS, or use an MLX build. No fp8 accel (Metal has no fp8) - use bf16/GGUF. Ollama runs NATIVELY on Metal.",
                        kreaQuant, kreaNote, comfyMin: "0.26.0 (Krea 2 built-in; runs on Mac via MPS / MLX)", ollama: o
                    } });
            });
            return;
        }
        let done = false; const finish = (g) => { if (done) return; done = true; reply(g); };
        // v1593 — AMD fallback. nvidia-smi found nothing, so check for a Radeon and return the ROCm path
        // (NOT CUDA). AMD support is NOT universal - it's an RDNA/ROCm story with no fp8.
        const classifyAmd = (name, vramGb) => {
            const n = name || "";
            let arch = "AMD GPU", rdna = "";
            if (/9070|\b9\d{3}\b|RDNA ?4/i.test(n)) { arch = "RDNA4 (Radeon 9000)"; rdna = "rdna4"; }
            else if (/79\d0|78\d0|77\d0|76\d0|\b7\d{3}\b|RDNA ?3/i.test(n)) { arch = "RDNA3 (Radeon 7000)"; rdna = "rdna3"; }
            else if (/69\d0|68\d0|67\d0|66\d0|\b6\d{3}\b|RDNA ?2/i.test(n)) { arch = "RDNA2 (Radeon 6000)"; rdna = "rdna2"; }
            else if (/57\d0|56\d0|55\d0|\b5\d{3}\b|RDNA ?1/i.test(n)) { arch = "RDNA1 (Radeon 5000)"; rdna = "rdna1"; }
            else if (/Vega|Radeon VII|GCN/i.test(n)) { arch = "GCN / Vega"; rdna = "gcn"; }
            const officialOk = (rdna === "rdna4" || rdna === "rdna3");
            const torchPath = "ROCm, NOT CUDA. " + (officialOk
                ? "Easiest: official ComfyUI Desktop ROCm (v0.7.0+, currently ROCm 7.1.1; install the AMD ROCm 7.1.1 Preview driver, run with --use-pytorch-cross-attention)."
                : "Pre-RDNA3 card - the official Desktop ROCm targets RDNA3/4; use patientx-cfz/comfyui-rocm or ComfyUI-Zluda instead.")
                + " Broad community option (GCN5/Vega..RDNA4, Windows, auto-installs ROCm+PyTorch): patientx-cfz/comfyui-rocm. CHECK the AMD compatibility matrix - 'AMD GPU' does NOT mean full support.";
            let kreaQuant, kreaNote;
            if (vramGb >= 16) { kreaQuant = "BF16 or GGUF (NOT fp8)"; kreaNote = "RDNA can't run NVIDIA fp8 - use BF16/FP16 or a GGUF quant; comfyui-rocm's INT8-Fast is often faster than fp8 elsewhere."; }
            else if (vramGb >= 8) { kreaQuant = "GGUF Q4/Q5 (NOT fp8)"; kreaNote = "RDNA can't run fp8 - use a GGUF quant. Some RDNA cards underutilize the GPU on GGUF; a BF16 safetensors may run better if it fits."; }
            else if (vramGb > 0) { kreaQuant = "GGUF Q4 (offload) or skip"; kreaNote = "Low VRAM + no fp8 - heavy offload needed."; }
            else { kreaQuant = "GGUF or BF16 (NOT fp8)"; kreaNote = "VRAM unknown - pick a GGUF/BF16 quant sized to your card; fp8 won't run on RDNA."; }
            const oAmd = ollamaPicks(vramGb); oAmd.note = oAmd.note + " On AMD, Ollama uses its ROCm/llama.cpp backend on supported Radeons, else CPU.";
            finish({ ok: true, gpu: name, vendor: "AMD", vramGb: vramGb || 0, computeCap: "", arch, fp8: false,
                recommend: { torchCuda: torchPath, kreaQuant, kreaNote, comfyMin: "0.26.0 (Krea 2 built-in); on AMD via ComfyUI Desktop ROCm v0.7.0+ or comfyui-rocm", ollama: oAmd } });
        };
        const probeAmd = () => {
            try {
                if (process.platform === "win32") {
                    const ps = "$v = Get-CimInstance Win32_VideoController | Where-Object { $_.Name -match 'Radeon|AMD|RX ' } | Select-Object -First 1; if ($v) { $ram=0; try { $r = Get-ItemProperty 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\*' -ErrorAction SilentlyContinue | Where-Object { $_.'HardwareInformation.qwMemorySize' -gt 0 } | Select-Object -First 1; if ($r) { $ram = $r.'HardwareInformation.qwMemorySize' } } catch {}; Write-Output ($v.Name + '|' + $ram) }";
                    require("child_process").execFile("powershell", ["-NoProfile", "-NonInteractive", "-Command", ps], { timeout: 6000 }, (e2, out2) => {
                        const line = ((out2 || "").trim().split(/\r?\n/)[0] || "");
                        const ix = line.lastIndexOf("|");
                        if (ix < 0) { finish({ ok: true, gpu: "", note: "No NVIDIA or AMD GPU detected. CPU-only." }); return; }
                        const nm = line.slice(0, ix).trim();
                        const vramGb = Math.round((parseInt(line.slice(ix + 1).replace(/[^0-9]/g, ""), 10) || 0) / (1024 * 1024 * 1024));
                        if (!nm) { finish({ ok: true, gpu: "", note: "No NVIDIA or AMD GPU detected. CPU-only." }); return; }
                        classifyAmd(nm, vramGb);
                    });
                } else {
                    require("child_process").exec("lspci 2>/dev/null | grep -iE 'VGA|3D|Display' | grep -iE 'AMD|ATI|Radeon' | head -1", { timeout: 6000 }, (e3, out3) => {
                        const line = (out3 || "").trim();
                        if (!line) { finish({ ok: true, gpu: "", note: "No NVIDIA or AMD GPU detected (CPU-only or non-NVIDIA/AMD)." }); return; }
                        classifyAmd(line.replace(/^.*?:\s*/, "").trim() || "AMD GPU", 0);
                    });
                }
            } catch (e) { finish({ ok: true, gpu: "", note: "GPU probe failed: " + String(e && (e.message || e)) }); }
        };
        try {
            require("child_process").execFile("nvidia-smi", ["--query-gpu=name,memory.total,compute_cap", "--format=csv,noheader"], { timeout: 5000 }, (err, stdout) => {
                if (err || !stdout || !stdout.trim()) { probeAmd(); return; }
                const parts = stdout.trim().split(/\r?\n/)[0].split(",");
                const name = (parts[0] || "").trim();
                const vramGb = Math.round((parseInt((parts[1] || "").replace(/[^0-9]/g, ""), 10) || 0) / 1024);
                const cc = (parts[2] || "").trim();   // e.g. "6.1", "8.9", "12.0"
                const ccNum = parseFloat(cc) || 0;
                let arch = "unknown", fp8 = false, torchCuda = "cu126 or cu128 (stock ComfyUI portable)";
                if (ccNum >= 12.0) { arch = "Blackwell (RTX 50xx)"; fp8 = true; torchCuda = "cu128 REQUIRED (torch 2.7+); use the LATEST ComfyUI portable - older cu126 builds throw 'no kernel image for sm_120'"; }
                else if (ccNum >= 9.0) { arch = "Hopper"; fp8 = true; torchCuda = "cu128 (torch 2.7+)"; }
                else if (ccNum >= 8.9) { arch = "Ada (RTX 40xx)"; fp8 = true; torchCuda = "cu126 or cu128 (stock portable) - has fp8 acceleration"; }
                else if (ccNum >= 8.0) { arch = "Ampere (RTX 30xx / A-series)"; fp8 = false; torchCuda = "cu126 or cu128 (stock portable)"; }
                else if (ccNum >= 7.5) { arch = "Turing (RTX 20xx / GTX 16xx)"; fp8 = false; torchCuda = "cu126 or cu128 (stock portable)"; }
                else if (ccNum >= 7.0) { arch = "Volta"; fp8 = false; torchCuda = "cu126 (stock portable)"; }
                else if (ccNum >= 6.0) { arch = "Pascal (GTX 10xx)"; fp8 = false; torchCuda = "cu126 - current stable torch still ships sm_61; the hand-tuned 2.x/cu126 build is preserved (no fp8 on Pascal)"; }
                // Krea 2 Turbo quant fit by VRAM (transformer sizes: bf16 24.8GB / fp8 12GB / GGUF Q4 ~6.5GB).
                let kreaQuant, kreaNote;
                if (vramGb >= 24) { kreaQuant = "bf16 (full) or fp8"; kreaNote = "Full Raw/bf16 quality fits."; }
                else if (vramGb >= 14) { kreaQuant = "fp8 (12GB transformer)"; kreaNote = "fp8 Turbo fits; encode-then-free keeps peak near 12GB."; }
                else if (vramGb >= 8) { kreaQuant = "GGUF Q4/Q5 + ComfyUI-GGUF"; kreaNote = "Tight on 8GB - use a GGUF quant; on Pascal expect slow (no fp8), on a newer 8GB card it's quick."; }
                else { kreaQuant = "GGUF Q4 (offload) or skip"; kreaNote = "Under 8GB - heavy CPU offload needed; consider a smaller model."; }
                finish({ ok: true, gpu: name, vramGb, computeCap: cc, arch, fp8, recommend: { torchCuda, kreaQuant, kreaNote, comfyMin: "0.26.0 (built-in Krea 2 support, no custom node)", ollama: ollamaPicks(vramGb) } });
            });
        } catch (e) { finish({ ok: true, gpu: "", note: "GPU probe failed: " + String(e && (e.message || e)) }); }
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { _checkInstallItem, _comfyRoot, _dirSize, _isRemoteReq, _pipSet, _sizeCache, _sizeTargetPath, fs, INSTALL_CATALOG_PATH, live, loadInstallCatalog, sendJson }) {

    // v4778 -- GET/POST /install/fsr-caches. Keith: "access /install from there if the user chooses ... an install
    // FSR caches page." The FSR frame-generation caches (WebGLEngine/fsr-caches/, about 300 MB) no longer ride in the
    // release zip; GET reports each file present / missing / bad against fsr-caches/manifest.json with the total
    // download, POST fetches the missing or bad ones from the release tag and keeps a file only when its sha256
    // matches. All of it lives in tools/ship/fsrCaches.mjs so a gate drives the same handler against a local
    // server: names outside the manifest are refused and nothing is written outside the folder.
    // SWEK_FSR_CACHES_BASE overrides the source URL (a mirror, or a gate's fixture server).
    if (req.url.split("?")[0] === "/install/fsr-caches" && (req.method === "GET" || req.method === "POST")) {
        // A POST writes 300 MB into the engine folder, so it is the host's call: a tunnel session may look, not install.
        if (req.method === "POST" && _isRemoteReq(req)) { sendJson({ ok: false, error: "not available to remote sessions" }, 403); return; }
        import("../../tools/ship/fsrCaches.mjs")
            .then((m) => m.handleRoute(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); } catch {} });
        return;
    }

    if (req.method === "GET" && req.url === "/install/catalog") {
        const catalog = loadInstallCatalog();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            ok: true,
            ids: Object.keys(catalog),
            catalog,
            platform: process.platform,   // v1246 — bridge OS, so the panel can flag/dim items that don't apply
            sourcePath: INSTALL_CATALOG_PATH,
            mtime: live._installCatalogMtime,
            lastError: live._installCatalogLastError,
        }));
        return;
    }

    // v470 — GET /install/check
    //
    // Verifies node/python/model items against the actual filesystem (and pip
    // list) so the panel reflects real disk state instead of cleared-localStorage
    // checkboxes. Returns { ok, comfyRoot, rootExists, pipKnown,
    // statuses: { id: "installed"|"missing"|"unknown"|"manual"|"ping" } }.
    if (req.method === "GET" && req.url.split("?")[0] === "/install/check") {
        const catalog   = loadInstallCatalog();
        const comfyRoot  = _comfyRoot();
        let rootExists = false;
        try { rootExists = fs.existsSync(comfyRoot); } catch {}
        const needPy   = Object.keys(catalog).some(id => id.startsWith("py-"));
        const pipSet   = (rootExists && needPy) ? _pipSet(comfyRoot) : null;
        const statuses = {};
        for (const [id, entry] of Object.entries(catalog)) {
            if (id.startsWith("_")) continue;
            statuses[id] = rootExists ? _checkInstallItem(id, entry, comfyRoot, pipSet) : "unknown";
        }
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" });
        res.end(JSON.stringify({ ok: true, comfyRoot, rootExists, pipKnown: !!pipSet, statuses }));
        return;
    }

    // v560 — GET /install/size?id=<id>
    // Measures the on-disk footprint of ONE item (file size, or capped
    // recursive dir size for node folders / package dirs). Returns bytes:null
    // when the item has no clean single target (pip packages, patches, flags)
    // or isn't present. Cached by path+mtime so it's cheap to re-poll.
    if (req.method === "GET" && req.url.split("?")[0] === "/install/size") {
        const q = new URL(req.url, "http://x").searchParams;
        const id = q.get("id") || "";
        const catalog = loadInstallCatalog();
        const entry = catalog[id];
        const comfyRoot = _comfyRoot();
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" });
        if (!entry) { res.end(JSON.stringify({ ok: false, error: "unknown_id", id })); return; }
        let target = null;
        try { target = _sizeTargetPath(id, entry, comfyRoot); } catch {}
        if (!target) { res.end(JSON.stringify({ ok: true, id, bytes: null, reason: "no_filesystem_target" })); return; }
        let stat = null;
        try { stat = fs.existsSync(target) ? fs.statSync(target) : null; } catch {}
        if (!stat) { res.end(JSON.stringify({ ok: true, id, bytes: null, path: target, reason: "not_present" })); return; }
        const sig = target + "|" + stat.mtimeMs + "|" + (stat.isFile() ? stat.size : "dir");
        if (_sizeCache.has(sig)) {
            res.end(JSON.stringify({ ok: true, id, path: target, cached: true, ..._sizeCache.get(sig) }));
            return;
        }
        const result = stat.isFile() ? { bytes: stat.size, files: 1, truncated: false } : _dirSize(target);
        _sizeCache.set(sig, result);
        res.end(JSON.stringify({ ok: true, id, path: target, ...result }));
        return;
    }

    // Round 352 — POST /install/audit
    //
    // Browser sends its list of UI item IDs; bridge compares against the
    // server-side catalog and returns:
    //   { missing: [ids in UI but NOT in catalog],
    //     extra:   [ids in catalog but NOT in UI],
    //     manual:  [ids marked manual: true in catalog],
    //     totalUi, totalCatalog }
    //
    // Closes the gap that hit the user in v347 testing — UI was showing
    // model-* / patch-* / node-trellis2 buttons that returned "unknown_id"
    // because the catalog didn't have them. v352 added 18 new catalog
    // entries; this endpoint surfaces any remaining drift.
    if (req.method === "POST" && req.url === "/install/audit") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 100000) req.destroy(); });
        req.on("end", () => {
            let uiIds = [];
            try {
                const parsed = JSON.parse(body || "{}");
                uiIds = Array.isArray(parsed.uiIds) ? parsed.uiIds.map(String) : [];
            } catch (e) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "bad JSON in body" }));
                return;
            }
            const catalog = loadInstallCatalog();
            const catIds = Object.keys(catalog);
            const uiSet  = new Set(uiIds);
            const catSet = new Set(catIds);
            const missing = uiIds.filter(id => !catSet.has(id));
            const extra   = catIds.filter(id => !uiSet.has(id));
            const manual  = catIds.filter(id => catalog[id]?.manual === true);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: true,
                missing, extra, manual,
                totalUi: uiIds.length,
                totalCatalog: catIds.length,
                sourcePath: INSTALL_CATALOG_PATH,
            }));
        });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { _installHistory, ENGINE_ROOT, sendJson }) {
    if (req.method === "GET" && req.url === "/install/history") {
        // WHAT THE BROWSER CANNOT MEASURE, SERVED TO THE BROWSER. Newest first, with new-build and restart
        // averages KEPT APART -- one average over both would describe neither.
        try { return sendJson(_installHistory.report(ENGINE_ROOT)); }
        catch (e) { return sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
    }
    return NEXT;
};
