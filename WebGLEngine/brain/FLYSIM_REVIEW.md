# pskeough/flysim and the owner's other repos: read 2026-12-17

Shallow clones of `pskeough/flysim` (last commit 2026-12-13) and four of the owner's other repositories. **Read, not run.** For flysim I read the README, `THIRD_PARTY_NOTICES.md`, the LICENSE, and the headers of `flysim/brain.py`, `nociception.py` and `pharma.py`. I did **not** read its working paper (`docs/paper/fly-embodiment-working-paper.pdf`), `app.py`, the web page or the mind server's code.

## What flysim is

A Windows desktop app: the **FlyWire v783 whole-brain connectome of an adult fruit fly (138,639 neurons, 15.1 million connections) run as a leaky integrate-and-fire model, spike by spike**, driving a MuJoCo model of the fly's body (flygym / FlyBody) in a small arena. A local Qwen3-4B language model writes the fly's first-person thoughts, with the body's drives (pain, danger, hunger, thirst, heat, cold, arousal) added to the model's activations at layer 18 as steering vectors. Energy, water and temperature economy, eight drugs that change synaptic weights by transmitter class, and death. A three.js front end on `127.0.0.1:8765`.

## Licence, per part (this decides what may be lifted)

| Part | Terms | Consequence |
|---|---|---|
| flysim's own code and files | **MIT** (LICENSE: "Copyright (c) 2026 Patrick Keough") | May be vendored or ported with the notice. |
| Shiu et al. 2024 model repo (code) | MIT (per his notices) | The equations are published anyway. |
| FlyWire connectivity parquet and annotations (downloaded by `install.bat`) | the model repo states no separate data licence; the annotations repo has **no LICENSE file** | Do not commit these. Fetch on demand, hash-pinned, as his installer does. |
| FlyWire Codex exports **shipped in his repo** (`data/flywire/*.csv.gz`, 5.3 + 1.7 + 0.9 MB) | **No licence stated**; his notices say the underlying EM images were released under **CC BY-NC 4.0** | Treat as non-commercial until shown otherwise. **Not to be copied into this tree.** |
| Qwen3-4B, llama.cpp, flygym, MuJoCo, Warp | Apache-2.0 / MIT, plus NVIDIA CUDA redistributables | Normal terms; we would not redistribute the CUDA DLLs. |

## What we already have that this touches

We already hold fly circuits, in JS and as small JSON files: `vendor/male-cns/` (Janelia male-CNS giant-fiber, LC11, LC10, compass and steering circuits, with `PROVENANCE.md`), `vendor/hemibrain/`, `fly-connectome.html` ("34 real neurons ... the Giant Fiber escape circuit"), and `brain/flyEmdLplc2Gf.mjs`, plus the LPLC2 series merged as line B. flysim's looming path is the same biology (LPLC2 and LC4 driving the giant fibre; its giant-fibre spikes trigger take-off). **The difference is scale and animal:** ours are tens of neurons from the male CNS; his is the whole FlyWire (female) brain.

## Integration, idea, code, data

* **Integration (cheapest): link, and run it on the rig as its own app.** It is a self-contained Windows install (`install.bat`, then `run.bat`) that downloads about 3 GB (Qwen3-4B 2.5 GB, llama.cpp 147 + 391 MB, the connectome 101 + 3 MB, annotations 32 MB). Its stated minimum is an NVIDIA GPU with 6 GB, and the rig has a GTX 1080 with 8 GB. **UNCHECKED:** his notes say the CUDA 13 llama.cpp build needs Turing or newer and driver 580+, and a GTX 1080 is Pascal; the CUDA 12 build (driver 551.61+) or the CPU path may be the only options, and whether Warp's brain kernels run on Pascal I have not checked.
* **Idea lift (best value): a whole-brain oracle for our small circuits.** His LIF model could be run headless to produce spike traces for a looming drive on LPLC2/LC4 and the giant fibre, which our 34-neuron circuit could be compared against. That is a real validation question (does the subcircuit's behaviour survive the rest of the brain?). **Caveat:** FlyWire v783 and the male CNS are different animals and different sexes, so a mismatch would not prove either wrong.
* **Idea lift: his controls.** His circuit checks are "silencing the entry set or the read-out must remove the signal with the injury unchanged; opto must produce it with no injury" (`nociception.py`). That is the red-then-green sabotage habit of our gates, applied to a circuit. Our fly pages could carry the same silence/activate rows.
* **Idea lift: transmitter-class drug model.** `pharma.py` scales synaptic weights by the sender's predicted transmitter class (after Eckstein et al. 2024) with Hill-curve dose-response and one-compartment pharmacokinetics, and says plainly what it cannot do (no metabotropic signalling, no receptor subtypes, no glia, no plasticity). The constants are marked "ours", which is the same honesty our rounds use.
* **Code lift (MIT, Python):** `brain.py` (the Shiu LIF model, 457 lines, numba CPU and Warp CUDA backends with the same semantics) is the one module worth porting, and the model is a short published set of equations (dv/dt = (v0 - v + g + I)/t_mbr; spike at -45 mV, reset to -52, refractory 2.2 ms, synaptic delay 1.8 ms, 0.275 mV per synapse). A WebGPU compute port would follow the pattern of `render/heidlerWgsl.mjs`. The language-model half (llama.cpp driven through ctypes against fixed struct offsets for release b10435, steering vectors extracted for one exact GGUF) is fragile and tied to that file; I would not lift it.
* **Data lift: do not.** See the licence table. If the connectome is wanted, the user fetches it, as his installer does.

## His other repos (26 in total; the listing was complete)

I cloned four. Most are LLM-evaluation papers with data and "receipts" (psych_scope, plausible-patients, The-Granularity-Gap and others), which share our habit of gating claims; I did not read them.

| Repo | Licence | What it is | Fit |
|---|---|---|---|
| `claude_mind` | **no LICENSE file in the clone** (all rights reserved) | A private memory system for Claude Code: vector and graph indexes over an Obsidian vault, nightly loops that grade yesterday's memory injections against what helped, bi-temporal facts, contradiction flags, retiring old episodes to a cold tier | Ideas only. The closest to our own memory and knowledge-index work. |
| `Mimesis_Voice_Clone` | Apache-2.0 | Writes in a person's voice, but selects among candidate drafts by stylometric distance to the author's own corpus instead of the model's opinion of itself; runs as an MCP server | Idea: **a discriminator outside the model chooses**, which is the rule our gates already follow. Liftable. |
| `scriptorium` | MIT | Text to a narrated film: an LLM plans shots, Qwen-Image paints stills, MiniMax animates, ffmpeg joins; Windows scripts, two 16 GB cards, about 60 GB of weights | Heavy; not a fit for the rig's 8 GB card. |
| `dlss5-post` | MIT (his wrapper); it drives other people's DLSS tools | NVIDIA neural rendering over finished video and a live window mirror | Windows and RTX specific. Not a fit. |

## Backlog

`tools/ship/nextRounds.mjs`: `flysim-whole-brain-oracle`, `flysim-on-the-rig`, `lif-model-in-wgsl-from-shiu`, `claude-mind-memory-ideas`.
