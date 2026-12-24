#!/usr/bin/env python3
# WebGLEngine/tools/plumeToRaw.py -- stage 11a's reader of the measured plume (brain/FLY_DAY_DEMO_WIP.md 19.2). Run it with python3 -I:
#   python3 -I tools/plumeToRaw.py <the .hdf5 file> <a new, empty directory>
# It opens the file (data only: h5py reads it, nothing in it is run), accepts it only if /dataset_1 has the code's extents (MATLAB's [406 216 3600], which h5py shows as (3600, 216, 406)), a
# float32 or float64 type, and no infinite value, and writes:
#   plume.raw    the values in the dataset's own order (h5py's [t][x][y], y fastest), little-endian, of the stored width;
#   header.json  the source's name, size and sha256, the dataset's shape and type, the raw file's size and sha256, and the h5py and HDF5 versions.
# It prints only those, and the names, shapes and types of the file's top-level datasets: nothing about the values (19.3 reports them from the run file).
# --shape T,X,Y (the gate's small test files only) takes another shape, and the header says so; tools/flyPlumeRun.mjs's registered run refuses any header without the code's extents.
import hashlib, json, os, sys

import h5py
import numpy as np

SHAPE, DATASET, FRAMES_AT_ONCE = (3600, 216, 406), "/dataset_1", 100


def stop(msg):
    print(f"STOP: {msg}", flush=True)
    sys.exit(2)


def main():
    args, shape = sys.argv[1:], SHAPE
    if len(args) == 4 and args[0] == "--shape":
        try:
            shape = tuple(int(v) for v in args[1].split(","))
        except ValueError:
            stop("--shape takes T,X,Y")
        if len(shape) != 3 or min(shape) < 1:
            stop("--shape takes T,X,Y")
        args = args[2:]
    if len(args) != 2:
        stop("usage: python3 -I tools/plumeToRaw.py [--shape T,X,Y] <file.hdf5> <new empty dir>")
    src, out = args
    if os.path.exists(out) and os.listdir(out):
        stop(f"{out} is not empty")
    os.makedirs(out, exist_ok=True)
    h = hashlib.sha256()
    with open(src, "rb") as f:
        for block in iter(lambda: f.read(1 << 24), b""):
            h.update(block)
    src_sha, src_bytes = h.hexdigest(), os.path.getsize(src)
    print(f"source {os.path.basename(src)}: {src_bytes} bytes, sha256 {src_sha}", flush=True)
    with h5py.File(src, "r") as f:
        for name in f.keys():
            obj = f[name]
            print(f"  /{name}: " + (f"dataset {obj.shape} {obj.dtype}" if isinstance(obj, h5py.Dataset) else type(obj).__name__), flush=True)
        if DATASET not in f or not isinstance(f[DATASET], h5py.Dataset):
            stop(f"no dataset {DATASET}")
        ds = f[DATASET]
        if tuple(ds.shape) != shape:
            stop(f"{DATASET} is {tuple(ds.shape)}, not {shape}")
        if ds.dtype.kind != "f" or ds.dtype.itemsize not in (4, 8):
            stop(f"{DATASET} is {ds.dtype}, not float32 or float64")
        width = ds.dtype.itemsize
        le = np.dtype("<f4" if width == 4 else "<f8")
        raw_path, rh, infinite = os.path.join(out, "plume.raw"), hashlib.sha256(), 0
        with open(raw_path, "wb") as w:
            for t0 in range(0, shape[0], FRAMES_AT_ONCE):
                block = np.ascontiguousarray(ds[t0:t0 + FRAMES_AT_ONCE], dtype=le)
                infinite += int(np.isinf(block).sum())
                b = block.tobytes()
                rh.update(b)
                w.write(b)
        if infinite:
            os.remove(raw_path)
            stop(f"{DATASET} holds {infinite} infinite values")
        header = {
            "note": "brain/FLY_DAY_DEMO_WIP.md 19.2: the measured plume, as tools/plumeToRaw.py wrote it",
            "source": os.path.basename(src), "sourceBytes": src_bytes, "sourceSha256": src_sha,
            "dataset": DATASET, "shape": list(shape), **({} if shape == SHAPE else {"testShape": True}), "dtype": "float32" if width == 4 else "float64", "storedDtype": str(ds.dtype),
            "order": "h5py [t][x][y], y fastest, little-endian", "raw": "plume.raw", "rawBytes": os.path.getsize(raw_path), "rawSha256": rh.hexdigest(),
            "h5py": h5py.__version__, "hdf5": h5py.version.hdf5_version,
        }
    with open(os.path.join(out, "header.json"), "w") as w:
        json.dump(header, w, indent=1)
        w.write("\n")
    print(json.dumps(header, indent=1), flush=True)


main()
