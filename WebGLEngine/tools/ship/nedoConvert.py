# tools/ship/nedoConvert.py -- H97. Run ONCE, by hand, with PyTorch on the CPU; no gate and no rig step runs it.
#
#   python -I tools/ship/nedoConvert.py <checkpoint.pt> <out-dir>
#
# Converts NeDO's released network weights (github.com/zhojyu/nedo, Apache-2.0) to plain float32 arrays:
# <out-dir>/nedo-2026-12-08.f32.bin (every tensor, little-endian, in the checkpoint's order) and
# <out-dir>/nedo-2026-12-08.manifest.json (names, shapes, offsets, the network config, both sha256s).
# The checkpoint is loaded with weights_only=True, so it cannot run code.
import hashlib, json, struct, sys
from pathlib import Path

import torch


def main(src, out):
    src, out = Path(src), Path(out)
    raw = src.read_bytes()
    checkpoint = torch.load(src, map_location="cpu", weights_only=True)
    blob, tensors, offset = bytearray(), [], 0
    for name, value in checkpoint["network"].items():
        flat = value.detach().to(torch.float32).contiguous().reshape(-1).tolist()
        blob += struct.pack("<%df" % len(flat), *flat)
        tensors.append({"name": name, "shape": list(value.shape), "offset": offset, "count": len(flat)})
        offset += len(flat)
    stem = "nedo-" + src.stem
    (out / (stem + ".f32.bin")).write_bytes(bytes(blob))
    manifest = {
        "source": "github.com/zhojyu/nedo checkpoints/" + src.name,
        "upstreamCommit": "5f9e94f583e08d7ce4c195ea3aca3c5883dafaa4",
        "licence": "Apache-2.0",
        "checkpointSha256": hashlib.sha256(raw).hexdigest(),
        "binSha256": hashlib.sha256(bytes(blob)).hexdigest(),
        "config": checkpoint["config"]["network"],
        "parameters": offset,
        "tensors": tensors,
    }
    (out / (stem + ".manifest.json")).write_text(json.dumps(manifest, indent=1) + "\n")
    print(stem, offset, manifest["binSha256"])


if __name__ == "__main__":
    main(*sys.argv[1:3])
