"""WebGLEngine/tools/ship/nedoConvertBodies.py -- H178. The Newton developers' two NeDO checkpoints (particles in local frames, and
rigid bodies) to our <stem>.f32.bin + <stem>.manifest.json, and their recorded reference tensors to one JSON file for our gate.

    python3 -I tools/ship/nedoConvertBodies.py <folder with the four .pt files> physics/learned/nedo

Source: https://github.com/newton-physics/newton-neural/pull/8 @ 64911417bcb9b3fcd5105087c52ba47da4ac3733, Apache-2.0:
newton_neural/_src/nedo/weights/nedo_{deformable,rigid}.pt and newton_neural/tests/reference/nedo_{deformable,rigid}_parity.pt.
Needs numpy, not PyTorch. The reader unpickles nothing but tensors and plain containers: any other name is refused.
"""
import collections, hashlib, json, os, pickle, sys, zipfile
import numpy as np

COMMIT = "64911417bcb9b3fcd5105087c52ba47da4ac3733"
SHA = {"nedo_deformable.pt": "11fa281bfa2ab8ab1f95cc37f8f547c54a741297f90e9ccb58b104c077806005", "nedo_rigid.pt": "1fd90fe10844e9aa858500e9fa2243c9273fc727d7dcd8e10f8027f074fad4be"}
TYPES = {"FloatStorage": "<f4", "DoubleStorage": "<f8", "LongStorage": "<i8", "IntStorage": "<i4", "BoolStorage": "?"}


def read(path):
    archive = zipfile.ZipFile(path)
    index = next(n for n in archive.namelist() if n.endswith("data.pkl"))
    root = index[: -len("data.pkl")]

    def rebuild(storage, offset, size, stride, *_):
        if not size:
            return storage[offset].item()
        flat = storage[offset:]
        return np.lib.stride_tricks.as_strided(flat, shape=size, strides=[s * flat.itemsize for s in stride]).copy()

    class Reader(pickle.Unpickler):
        def find_class(self, module, name):
            if (module, name) == ("torch._utils", "_rebuild_tensor_v2"):
                return rebuild
            if module == "torch" and name in TYPES:
                return name
            if (module, name) == ("collections", "OrderedDict"):
                return collections.OrderedDict
            raise pickle.UnpicklingError(f"refused: {module}.{name}")

        def persistent_load(self, pid):
            _, kind, key, _, count = pid
            return np.frombuffer(archive.read(root + "data/" + key), dtype=TYPES[kind], count=count)

    return Reader(archive.open(index)).load()


def tensors_of(node):
    """The state dict: the mapping whose keys are the network's tensor names."""
    if isinstance(node, dict):
        if "input_encoder.0.weight" in node:
            return node
        for value in node.values():
            found = tensors_of(value)
            if found is not None:
                return found
    return None


def convert(source, name, stem, out, kind):
    path = os.path.join(source, name)
    digest = hashlib.sha256(open(path, "rb").read()).hexdigest()
    if digest != SHA[name]:
        raise SystemExit(f"{name}: sha256 {digest}, expected {SHA[name]}")
    data = read(path)
    state = tensors_of(data)
    settings = data["manifest"]["settings"] if isinstance(data.get("manifest"), dict) else json.loads(data["manifest"])["settings"]
    entries, chunks, offset = [], [], 0
    for key, value in state.items():
        flat = value.astype("<f4").ravel()
        if not np.isfinite(flat).all():
            raise SystemExit(f"{name}: {key} is not finite")
        entries.append({"name": key, "shape": list(value.shape), "offset": offset, "count": int(flat.size)})
        chunks.append(flat.tobytes())
        offset += int(flat.size)
    blob = b"".join(chunks)
    open(os.path.join(out, stem + ".f32.bin"), "wb").write(blob)
    manifest = {"source": f"github.com/newton-physics/newton-neural/pull/8 newton_neural/_src/nedo/weights/{name}", "upstreamCommit": COMMIT, "licence": "Apache-2.0", "kind": kind,
                "checkpointSha256": digest, "binSha256": hashlib.sha256(blob).hexdigest(), "config": settings, "parameters": offset, "tensors": entries}
    open(os.path.join(out, stem + ".manifest.json"), "w").write(json.dumps(manifest, indent=1) + "\n")
    print(stem, offset, "parameters", json.dumps(settings))


def plain(node):
    if isinstance(node, dict):
        return {str(k): plain(v) for k, v in node.items()}
    if isinstance(node, (list, tuple)):
        return [plain(v) for v in node]
    if isinstance(node, np.ndarray):
        flat = node.ravel()
        return [float(np.format_float_positional(v, unique=True)) if node.dtype == np.float32 else v for v in flat] if node.dtype == np.float32 else flat.tolist()
    return node


if __name__ == "__main__":
    source, out = sys.argv[1], sys.argv[2]
    convert(source, "nedo_deformable.pt", "nedo-local-pr8", out, "deformable, local frames")
    convert(source, "nedo_rigid.pt", "nedo-rigid-pr8", out, "rigid bodies")
    soft, rigid = read(os.path.join(source, "nedo_deformable_parity.pt")), read(os.path.join(source, "nedo_rigid_parity.pt"))
    soft["iterations"] = [soft["iterations"][0], soft["iterations"][-1]]
    json.dump({"source": f"newton-neural/pull/8 @ {COMMIT}, newton_neural/tests/reference, Apache-2.0", "deformable": plain(soft), "rigid": plain(rigid)}, open(os.path.join(out, "nedo-bodies-parity.json"), "w"), separators=(",", ":"))
