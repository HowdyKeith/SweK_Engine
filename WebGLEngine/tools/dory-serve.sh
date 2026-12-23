#!/usr/bin/env bash
# dory-serve.sh -- serve NVIDIA's Nemotron-Labs Dory 2.0 4B to SweK's "Dory" LLM backend (ai/llmBackends.js) on http://127.0.0.1:8081
#
#   Windows: double-click "Root Utils\START_DORY.bat", which runs this inside WSL 2. Windows reaches the server at the same address.
#   Linux:   bash WebGLEngine/tools/dory-serve.sh
#
#   --loops N   how often Dory runs its looped layers per token, 1 to 4 (default 2, NVIDIA's advice; 1 is fastest, 4 is most accurate)
#   --cpu       no GPU: works anywhere, slowly (5 tokens a second on 4 cores: a caption takes seconds, a level 4 minutes)
#
# The first run builds the server and downloads the model (3.4 GB) into ~/.swek-dory; later runs only start it. Nothing is installed for you: if
# a package is missing, this prints the commands that install it and stops.
#
# WHY IT BUILDS ONE: no llama.cpp release can load Dory 2.0 yet (support is the draft ggml-org/llama.cpp#32766), so this builds the commit that
# NVIDIA's model card pins, with the card's own flags. Once a release can load it:
#   DORY_REPO=https://github.com/ggml-org/llama.cpp.git DORY_COMMIT=<tag> bash dory-serve.sh
# DORY_GGUF=/path/to/model.gguf serves another file, DORY_HOME moves ~/.swek-dory.
#
# CHECKED 2026-12-23, on Linux: all of it with --cpu and the real Dory, at 1, 2 and 4 loops, answering SweK's captions and levels well and its 3D objects
# badly; and that the branch compiles with CUDA 12.9 for a GTX 1080. NOT CHECKED: a real GPU, and WSL 2.
set -euo pipefail

REPO="${DORY_REPO:-https://github.com/shan18/llama.cpp.git}"
COMMIT="${DORY_COMMIT:-c7a2009584dce855eb7dece379010e89f1ceb521}"
MODEL_URL="https://huggingface.co/netprojects/Nemotron-Labs-Dory2.0-4B-GGUF/resolve/5f4c3ff3cbfacf3e965e1728b6901357b083245f/Nemotron-Labs-Dory2.0-4B-Q6_K.gguf"
MODEL_SHA256="38039c116773c8a9ff158e9f96f8d6bf517f13f57d0724d2ba0c02c624715bcf"
DIR="${DORY_HOME:-$HOME/.swek-dory}"
PORT=8081

say() { echo "[dory] $1"; shift; for line in "$@"; do echo "         $line"; done; }
stop() { say "$@" >&2; exit 1; }

LOOPS=2; CPU=""
while [ $# -gt 0 ]; do
    case "$1" in
        --loops) LOOPS="${2:-}"; [ $# -lt 2 ] || shift ;;
        --cpu) CPU=1 ;;
        *) stop "unknown option: $1" "use --loops 1, 2, 3 or 4, and --cpu" ;;
    esac
    shift
done
case "$LOOPS" in [1-4]) ;; *) stop "--loops takes 1, 2, 3 or 4" ;; esac
MODEL="${DORY_GGUF:-$DIR/${MODEL_URL##*/}}"
[ -z "${DORY_GGUF:-}" ] || [ -f "$MODEL" ] || stop "no such file: $MODEL"

# WSL appends the Windows PATH, and CMake would look for libraries beside the programs it finds there.
PATH="$(printf %s "$PATH" | tr ':' '\n' | grep -v '^/mnt/' | paste -sd:)"

if curl -sf -m 2 "http://127.0.0.1:$PORT/v1/models" 2>/dev/null | grep -q '"dory"'; then
    say "already running on http://127.0.0.1:$PORT"; exit 0
fi

# ---- what this machine has ----
NEED=()
for t in git cmake g++ make curl; do
    command -v "$t" >/dev/null || { NEED+=("sudo apt update && sudo apt install -y git cmake build-essential curl"); break; }
done

MODE=cpu; FLAGS=()
if [ -z "$CPU" ]; then
    SMI="$(command -v nvidia-smi || echo /usr/lib/wsl/lib/nvidia-smi)"
    GPU="$("$SMI" --query-gpu=name --format=csv,noheader 2>/dev/null)" || stop "no NVIDIA GPU answers here." \
        "On Windows: update the NVIDIA driver there, and check that 'wsl -l -v' says VERSION 2. No driver goes inside WSL." \
        "To run on the processor instead, slowly: --cpu"
    # GTX 1080 = 6.1. Empty if this nvidia-smi cannot say: llama.cpp then builds for every GPU its toolkit supports.
    CAPS="$("$SMI" --query-gpu=compute_cap --format=csv,noheader 2>/dev/null | grep -xE '[0-9]+\.[0-9]' | sort -uV || true)"
    say "GPU: $(echo "$GPU" | paste -sd, ) ${CAPS:+(compute capability $(echo "$CAPS" | paste -sd, ))}"

    # CUDA 13 dropped every GPU below 7.5, the GTX 10 series included.
    OLD=""; [ -z "$CAPS" ] || [ "$(printf '%s\n7.5\n' "$CAPS" | sort -V | head -1)" = 7.5 ] || OLD=1
    NVCC=""
    for c in "$(command -v nvcc || true)" /usr/local/cuda-12*/bin/nvcc /usr/local/cuda/bin/nvcc; do
        [ -x "$c" ] || continue
        MAJOR="$("$c" --version | sed -nE 's/.*release ([0-9]+)\..*/\1/p')"
        [ -z "$OLD" ] || [ "${MAJOR:-0}" -lt 13 ] || { say "skipping $c: CUDA $MAJOR cannot build for this GPU"; continue; }
        NVCC="$c"; break
    done
    if [ -z "$NVCC" ]; then
        UBUNTU="$(. /etc/os-release; echo "$ID$VERSION_ID" | tr -d .)"
        case "$UBUNTU" in
            ubuntu2204|ubuntu2404) NEED+=(
                "curl -fLO https://developer.download.nvidia.com/compute/cuda/repos/$UBUNTU/x86_64/cuda-keyring_1.1-1_all.deb"
                "sudo dpkg -i cuda-keyring_1.1-1_all.deb && sudo apt update"
                "sudo apt install -y cuda-toolkit-12-9"
                "(3.9 GB. Not Ubuntu's own nvidia-cuda-toolkit: it brings a Linux driver, which NVIDIA says must not go into WSL.)") ;;
            *) stop "this needs CUDA 12.9, which NVIDIA packages for Ubuntu 22.04 and 24.04. This is $UBUNTU." \
                "On Windows: wsl --install -d Ubuntu-24.04   START_DORY.bat then uses it by itself." ;;
        esac
    else
        PATH="$(dirname "$NVCC"):$PATH"
        MODE="cuda$(echo "$CAPS" | tr -d . | paste -sd-)"
        FLAGS=(-DGGML_CUDA=ON -DGGML_CUDA_GRAPHS=ON -DGGML_NATIVE=OFF)
        [ -z "$CAPS" ] || FLAGS+=("-DCMAKE_CUDA_ARCHITECTURES=$(echo "$CAPS" | tr -d . | paste -sd';')")
    fi
fi
[ ${#NEED[@]} -eq 0 ] || stop "something is missing. Run these in this Linux, then start me again:" "${NEED[@]}"

# ---- the server: built once per commit and GPU ----
SRC="$DIR/llama.cpp-${COMMIT:0:9}"; BUILD="$SRC/build-$MODE"; SERVER="$BUILD/bin/llama-server"
if [ ! -x "$SERVER" ]; then
    if [ ! -f "$SRC/CMakeLists.txt" ]; then
        say "fetching $REPO at $COMMIT"
        git init -q "$SRC"
        git -C "$SRC" fetch -q --depth 1 "$REPO" "$COMMIT"
        git -C "$SRC" checkout -q --detach FETCH_HEAD
    fi
    say "building the server in $BUILD (once; this takes a while)"
    HF_UI_VERSION=b12110 cmake -S "$SRC" -B "$BUILD" -DCMAKE_BUILD_TYPE=Release "${FLAGS[@]}" \
        -DLLAMA_BUILD_SERVER=ON -DLLAMA_BUILD_TESTS=OFF -DLLAMA_BUILD_EXAMPLES=OFF -DLLAMA_BUILD_APP=OFF \
        -DLLAMA_BUILD_UI=OFF -DLLAMA_USE_PREBUILT_UI=ON
    # A compile job takes up to 0.7 GB, and WSL 2 gets half the PC's memory: one job per free GB, up to one per core.
    JOBS="$(awk -v n="$(nproc)" '/^MemAvailable/ { j = int($2 / 1048576); print (j < 1 ? 1 : j > n ? n : j) }' /proc/meminfo)"
    cmake --build "$BUILD" --target llama-server --parallel "$JOBS"
fi

# ---- the model: kept only if its checksum is right; a broken download resumes ----
if [ ! -f "$MODEL" ]; then
    say "downloading the model (3.4 GB)"
    curl -fL -C - --retry 5 -o "$MODEL.part" "$MODEL_URL"
    echo "$MODEL_SHA256  $MODEL.part" | sha256sum -c --quiet - || { rm -f "$MODEL.part"; stop "the download was damaged, so it was deleted. Start me again."; }
    mv "$MODEL.part" "$MODEL"
fi

# NVIDIA's launch, with half its context (16384 tokens: SweK's longest prompt is about 2800) to leave GPU memory for the engine's own graphics.
say "starting on http://127.0.0.1:$PORT with $LOOPS loop(s). Ctrl+C stops it." "In SweK: Settings, LLM / AI Models, Local LLM backend: dory"
exec "$SERVER" -m "$MODEL" --alias dory --host 127.0.0.1 --port "$PORT" -ngl 999 \
    --ctx-size 16384 --parallel 1 --batch-size 512 --ubatch-size 512 --cache-type-k f16 --cache-type-v f16 \
    --flash-attn on --no-context-shift --jinja --reasoning on --temp 1.0 --top-p 0.95 --top-k 0 --min-p 0 --repeat-penalty 1 \
    --override-kv "dory2.num_loops=int:$LOOPS,dory2.recurrent_kv_cache_mode=str:per_loop"
